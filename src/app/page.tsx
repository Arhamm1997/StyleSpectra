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
    enable3D: true,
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
      <main className="container mx-auto px-4 py-8 md:py-16">
        <header className="text-center mb-12 md:mb-16">
          <h1 className="font-headline text-4xl md:text-6xl font-bold text-primary mb-2">
            StyleSpectra
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto text-balance">
            Experience ultra-realistic clothing try-on with perfect fitting and
            3D visualization.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <User className="text-primary" />
                1. Upload Your Photo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUploader
                id="person-image"
                title="Upload Your Photo"
                description="A clear, well-lit photo of a person works best."
                icon={<User className="w-12 h-12 text-muted-foreground" />}
                onImageUpload={setPersonImage}
                image={personImage}
              />
            </CardContent>
          </Card>

          <Card className="shadow-lg">
             <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <Shirt className="text-primary" />
                2. Upload Clothing Item
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUploader
                id="clothing-image"
                title="Upload Clothing Item"
                description="A high-resolution product image is recommended."
                icon={<Shirt className="w-12 h-12 text-muted-foreground" />}
                onImageUpload={setClothingImage}
                image={clothingImage}
              />
            </CardContent>
          </Card>

          <SettingsPanel
            settings={settings}
            onSettingsChange={setSettings}
            clothingTypes={clothingTypes}
            qualityLevels={qualityLevels}
          />

          <div className="flex justify-center pt-4">
            <Button
              size="lg"
              onClick={handleProcess}
              disabled={!canProcess}
              className="w-full max-w-md font-bold text-lg"
            >
              {isProcessing ? "Generating..." : "Generate Virtual Try-On"}
              <Sparkles className="ml-2 h-5 w-5" />
            </Button>
          </div>
          
          {result && !isProcessing && (
            <Card className="shadow-lg animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                   <Sparkles className="text-accent" />
                  3. Your Style, Visualized
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResultsPanel result={result} onRetry={handleRetry} is3DEnabled={settings.enable3D}/>
              </CardContent>
            </Card>
          )}
        </div>
        <footer className="text-center mt-16 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} StyleSpectra. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
}
