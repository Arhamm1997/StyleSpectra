"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Download,
  SlidersHorizontal,
  Sparkles,
  User,
  Shirt,
  ZoomIn,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ImageUploader from "@/components/style-spectra/image-uploader";
import SettingsPanel from "@/components/style-spectra/settings-panel";
import ResultsPanel from "@/components/style-spectra/results-panel";
import LoadingOverlay from "@/components/style-spectra/loading-overlay";
import { type TryOnSettings, type TryOnResult, type QualityLevel } from "@/lib/types";
import { selectOptimalTryOnApi } from "@/ai/flows/select-optimal-try-on-api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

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
    enable3D: false,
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
    let stepInterval: NodeJS.Timeout | null = null;
    const updateProgress = () => {
        setProcessingProgress(prev => {
            if (prev >= 95) {
                if (stepInterval) clearInterval(stepInterval);
                return 95; // Stop at 95% until API call finishes
            }
            const nextVal = prev + 2;
            const currentStepIndex = Math.floor(nextVal / (100 / (steps.length - 1)));
            setProcessingStatus(steps[currentStepIndex] || "Finalizing...");
            return nextVal;
        });
    };
    stepInterval = setInterval(updateProgress, 100);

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

      if (stepInterval) clearInterval(stepInterval);
      setResult(apiResult);
      setProcessingProgress(100);
      setProcessingStatus("Complete!");
      
       toast({
        title: "Success!",
        description: "Your virtual try-on is complete.",
        action: <CheckCircle2 className="text-green-500" />,
      });
    } catch (error) {
      if (stepInterval) clearInterval(stepInterval);
      console.error("Error during try-on process:", error);
      toast({
        variant: "destructive",
        title: "Processing Failed",
        description: "An error occurred while generating the try-on. Please try again.",
        action: <AlertCircle className="text-white" />,
      });
      setIsProcessing(false); // Make sure to turn off processing on failure
      setProcessingProgress(0);
    } finally {
        if (stepInterval) clearInterval(stepInterval);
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Column 1 & 2: Inputs */}
          <Card className="lg:col-span-2">
            <CardHeader>
               <CardTitle>
                Create Your Virtual Try-On
               </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-center flex items-center justify-center gap-2"><User className="h-5 w-5"/> Person</h3>
                    <ImageUploader
                      id="person-image"
                      title="Person image"
                      description="A clear, well-lit photo of a person works best."
                      icon={<User className="w-8 h-8 text-muted-foreground" />}
                      onImageUpload={setPersonImage}
                      image={personImage}
                    />
                </div>
                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-center flex items-center justify-center gap-2"><Shirt className="h-5 w-5"/> Garment</h3>
                    <ImageUploader
                      id="clothing-image"
                      title="Garment image"
                      description="A high-resolution product image is recommended."
                      icon={<Shirt className="w-8 h-8 text-muted-foreground" />}
                      onImageUpload={setClothingImage}
                      image={clothingImage}
                    />
                </div>
            </CardContent>
          </Card>
          
          {/* Column 3: Result */}
          <div className="lg:col-span-1 row-start-1 lg:row-start-auto">
             {result && !isProcessing ? (
                <ResultsPanel 
                  result={result} 
                  onRetry={handleRetry} 
                  is3DEnabled={settings.enable3D}
                />
              ) : (
                <Card className="sticky top-8">
                  <CardHeader>
                     <CardTitle className="flex items-center gap-2">
                      <Sparkles className="text-primary"/>
                      Your Result
                     </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-[3/4] w-full rounded-lg border-2 border-dashed flex flex-col items-center justify-center text-center p-6 bg-muted/20">
                       {isProcessing ? (
                        <>
                           <Sparkles className="w-12 h-12 text-muted-foreground mb-4 animate-pulse"/>
                           <h3 className="font-semibold text-lg text-foreground">Generating...</h3>
                           <p className="text-sm text-muted-foreground mt-1">This might take a moment.</p>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-12 h-12 text-muted-foreground mb-4"/>
                          <h3 className="font-semibold text-lg text-foreground">Result</h3>
                          <p className="text-sm text-muted-foreground mt-1">Your generated image will appear here.</p>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
          </div>
        </div>

        <div className="mt-8">
          <SettingsPanel 
             settings={settings}
             onSettingsChange={setSettings}
             clothingTypes={clothingTypes}
             qualityLevels={qualityLevels}
          />
        </div>

        <div className="flex justify-center mt-8">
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
