"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Download,
  Rotate3d,
  Save,
  Share2,
  SlidersHorizontal,
  Sparkles,
  User,
  Shirt,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ImageUploader from "@/components/style-spectra/image-uploader";
import SettingsPanel from "@/components/style-spectra/settings-panel";
import ResultsPanel from "@/components/style-spectra/results-panel";
import LoadingOverlay from "@/components/style-spectra/loading-overlay";
import { type TryOnSettings, type TryOnResult, type QualityLevel } from "@/lib/types";
import { selectOptimalTryOnApi } from "@/ai/flows/select-optimal-try-on-api";
import { useToast } from "@/hooks/use-toast";

const clothingTypes = [
  'auto', 'shirt', 'dress', 'pants', 'jacket', 'skirt', 'sweater', 'coat'
];

const qualityLevels: { value: QualityLevel; label: string; time: string }[] = [
    { value: 'standard', label: 'Standard', time: '15-30s' },
    { value: 'high', label: 'High', time: '30-60s' },
    { value: 'ultra', label: 'Ultra', time: '1-3 mins' },
];

export default function Home() {
  const { toast } = useToast();
  const [personImage, setPersonImage] = useState<string | null>(null);
  const [clothingImage, setClothingImage] = useState<string | null>(null);

  const [settings, setSettings] = useState<TryOnSettings>({
    qualityLevel: "ultra",
    clothingType: "auto",
    enhanceFitting: true,
    preserveDetails: true,
    lightingAdjustment: true,
    shadowGeneration: true,
    enable3D: false, // 3D view disabled to match screenshot
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState("Initializing...");
  const [result, setResult] = useState<TryOnResult | null>(null);

  const handleProcess = async () => {
    if (!personImage || !clothingImage) {
      toast({
        variant: "destructive",
        title: "Missing Images",
        description: "Please upload both a person and a clothing image.",
      });
      return;
    }

    setIsProcessing(true);
    setResult(null);

    const steps = [
      "Analyzing images...",
      "Detecting body pose...",
      "Fitting clothing to body...",
      "Generating ultra-high quality result...",
      "Finalizing...",
    ];
    
    // Simulate processing steps for visual feedback
    for (let i = 0; i < steps.length; i++) {
        setProcessingProgress((i / (steps.length -1)) * 100);
        setProcessingStatus(steps[i]);
        if (i < steps.length - 1) { // Don't wait on the last step
            await new Promise(resolve => setTimeout(resolve, 800 * (i + 1))); 
        }
    }

    try {
      const apiResult = await selectOptimalTryOnApi({
        personImageDataUri: personImage,
        clothingImageDataUri: clothingImage,
        qualityLevel: settings.qualityLevel,
        enhanceFitting: settings.enhanceFitting,
        preserveDetails: settings.preserveDetails,
        lightingAdjustment: settings.lightingAdjustment,
        shadowGeneration: settings.shadowGeneration,
        clothingType: settings.clothingType,
      });

      setResult(apiResult);
      setProcessingProgress(100); // Ensure progress is at 100 on success
      setProcessingStatus("Complete!");
      
       toast({
        title: "Success!",
        description: "Your virtual try-on is complete.",
        action: <CheckCircle2 className="text-green-500" />,
      });
    } catch (error) {
      console.error("Error during try-on process:", error);
      toast({
        variant: "destructive",
        title: "Processing Failed",
        description: "An error occurred while generating the try-on. Please try again.",
        action: <AlertCircle className="text-white" />,
      });
    } finally {
      // Short delay to allow user to see the "Complete!" status before fading out
      setTimeout(() => {
        setIsProcessing(false);
        setProcessingProgress(0);
      }, 1000);
    }
  };

  const handleRetry = () => {
    setResult(null);
  };
  
  const canProcess = personImage && clothingImage && !isProcessing;

  return (
    <div className="min-h-screen w-full bg-background font-body text-foreground">
      {isProcessing && (
        <LoadingOverlay progress={processingProgress} statusText={processingStatus} />
      )}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Upload Person Image */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-center">Step 1. Upload a person image <Download className="inline-block h-5 w-5"/></h2>
            <ImageUploader
              id="person-image"
              title="Person image"
              description="A clear, well-lit photo of a person works best."
              icon={<User className="w-8 h-8 text-muted-foreground" />}
              onImageUpload={setPersonImage}
              image={personImage}
            />
          </div>

          {/* Column 2: Upload Garment Image */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-center">Step 2. Upload a garment image <Download className="inline-block h-5 w-5"/></h2>
            <ImageUploader
              id="clothing-image"
              title="Garment image"
              description="A high-resolution product image is recommended."
              icon={<Shirt className="w-8 h-8 text-muted-foreground" />}
              onImageUpload={setClothingImage}
              image={clothingImage}
            />
          </div>
          
          {/* Column 3: Result */}
          <div className="space-y-4">
              <h2 className="text-xl font-semibold text-center">Step 3. Press "Run" to get try-on results</h2>
              {result && !isProcessing ? (
                <div className="relative group aspect-square w-full rounded-lg overflow-hidden border-2 border-dashed border-border flex items-center justify-center bg-muted/20">
                   <Image src={result.resultImageDataUri} alt="Try-on result" layout="fill" objectFit="contain" />
                   <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="outline" onClick={() => { /* handle fullscreen */ }}><ZoomIn className="h-4 w-4"/></Button>
                      <Button size="icon" variant="outline" onClick={() => { /* handle download */}}><Download className="h-4 w-4"/></Button>
                   </div>
                </div>
              ) : (
                <div className="aspect-square w-full rounded-lg border-2 border-dashed flex flex-col items-center justify-center text-center p-6 bg-muted/20">
                  <Sparkles className="w-12 h-12 text-muted-foreground mb-4"/>
                  <h3 className="font-semibold text-lg text-foreground">Result</h3>
                  <p className="text-sm text-muted-foreground mt-1">Your generated image will appear here.</p>
                </div>
              )}
          </div>
        </div>

        <div className="flex justify-center pt-8">
            <Button
              size="lg"
              onClick={handleProcess}
              disabled={!canProcess}
              className="w-full max-w-md font-bold text-lg"
            >
              {isProcessing ? "Generating..." : "Run"}
              <Sparkles className="ml-2 h-5 w-5" />
            </Button>
          </div>
      </main>
    </div>
  );
}
