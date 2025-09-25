"use client";

import { Sparkles } from 'lucide-react';
import { Progress } from "@/components/ui/progress";

interface LoadingOverlayProps {
  progress: number;
  statusText: string;
}

const steps = [
  "Analyzing",
  "Detecting",
  "Fitting",
  "Generating",
  "Finalizing",
];

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ progress, statusText }) => {
  const activeStepIndex = Math.floor(progress / (100 / (steps.length - 1)));

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-fade-in">
      <div className="bg-card p-8 rounded-lg shadow-2xl max-w-md w-full text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-primary animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold font-headline text-primary mb-2">Processing Your Try-On</h2>
        <p className="text-muted-foreground mb-6" id="loading-status">{statusText}</p>
        
        <Progress value={progress} className="w-full h-2 mb-6" />

        <div className="flex justify-between items-center text-xs text-muted-foreground">
          {steps.map((step, index) => (
            <div key={step} className={`flex flex-col items-center gap-2 transition-opacity ${index <= activeStepIndex ? 'opacity-100' : 'opacity-40'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${index <= activeStepIndex ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {index + 1}
              </div>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
