
"use client";

import { useState } from 'react';
import Image from 'next/image';
import {
  Download,
  Share2,
  Save,
  RefreshCw,
  Rotate3d,
  ZoomIn,
  ZoomOut,
  ArrowLeft,
  ArrowRight,
  Expand,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Viewer3D from './viewer-3d';
import { type TryOnResult } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import * as Dialog from '@radix-ui/react-dialog';

interface ResultsPanelProps {
  result: TryOnResult;
  onRetry: () => void;
  is3DEnabled: boolean;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ result, onRetry, is3DEnabled }) => {
  const { toast } = useToast();
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = result.resultImageDataUri;
    link.download = `stylespectra-result-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: 'Image Downloaded', description: 'Your result has been saved to your device.' });
  };
  
  const handleShare = async () => {
    if (navigator.share && result.resultImageDataUri.startsWith('data:')) {
        try {
            const response = await fetch(result.resultImageDataUri);
            const blob = await response.blob();
            const file = new File([blob], 'stylespectra-result.png', { type: blob.type });
            await navigator.share({
                title: 'My StyleSpectra Virtual Try-On',
                text: 'Check out my new look from StyleSpectra!',
                files: [file],
            });
            toast({ title: "Shared successfully!" });
        } catch (error) {
            console.error('Sharing failed:', error);
            // Fallback to copying link if sharing files is not supported
            handleShareFallback();
        }
    } else {
        handleShareFallback();
    }
  };

  const handleShareFallback = () => {
     navigator.clipboard.writeText(window.location.href).then(() => {
         toast({ title: 'Link Copied!', description: 'A shareable link has been copied to your clipboard.' });
    }).catch(() => {
         toast({ variant: 'destructive', title: 'Failed to Copy', description: 'Could not copy the link.' });
    })
  }

  const handleSave = () => {
     toast({ title: 'Coming Soon!', description: 'Saving to gallery will be available in a future update.' });
  }

  const qualityColor = result.qualityScore >= 8 ? "text-green-500" : result.qualityScore >= 6 ? "text-yellow-500" : "text-red-500";

  return (
    <div className="space-y-6 sticky top-24">
      <Card>
          <CardHeader>
            <CardTitle>Result</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[3/4] w-full bg-muted rounded-lg overflow-hidden shadow-inner group">
              {is3DEnabled ? (
                <Viewer3D imageUrl={result.resultImageDataUri} rotation={rotation} zoom={zoom} />
              ) : (
                <Image src={result.resultImageDataUri} alt="Try-on result" fill style={{ objectFit: 'contain' }} />
              )}
              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Dialog.Root>
                    <Dialog.Trigger asChild>
                        <Button size="icon" variant="outline" className="h-7 w-7"><Expand className="h-4 w-4"/></Button>
                    </Dialog.Trigger>
                    <Dialog.Portal>
                        <Dialog.Overlay className="bg-black/80 fixed inset-0 z-50" />
                        <Dialog.Content className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vh] bg-background shadow-lg rounded-lg flex items-center justify-center">
                           <Image src={result.resultImageDataUri} alt="Try-on result enlarged" fill style={{ objectFit: 'contain' }} />
                           <Dialog.Close asChild>
                             <Button variant="ghost" size="icon" className="absolute top-2 right-2"><X /></Button>
                           </Dialog.Close>
                        </Dialog.Content>
                    </Dialog.Portal>
                  </Dialog.Root>
                  <Button size="icon" variant="outline" onClick={handleDownload} className="h-7 w-7"><Download className="h-4 w-4"/></Button>
              </div>
            </div>
          </CardContent>
      </Card>


      {is3DEnabled && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 font-headline"><Rotate3d className="w-5 h-5"/>3D Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="rotation-slider" className="font-medium">Rotation</label>
              <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => setRotation(r => (r - 15 + 360) % 360)}><ArrowLeft className="w-4 h-4"/></Button>
                <Slider id="rotation-slider" value={[rotation]} onValueChange={([val]) => setRotation(val)} max={360} step={1} />
                <Button variant="outline" size="icon" onClick={() => setRotation(r => (r + 15) % 360)}><ArrowRight className="w-4 h-4"/></Button>
              </div>
            </div>
             <div className="space-y-2">
              <label htmlFor="zoom-slider" className="font-medium">Zoom</label>
              <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}><ZoomOut className="w-4 h-4"/></Button>
                <Slider id="zoom-slider" value={[zoom]} onValueChange={([val]) => setZoom(val)} min={0.5} max={3} step={0.1} />
                <Button variant="outline" size="icon" onClick={() => setZoom(z => Math.min(3, z + 0.1))}><ZoomIn className="w-4 h-4"/></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button variant="outline" onClick={handleDownload}><Download className="mr-2 h-4 w-4" />Download</Button>
        <Button variant="outline" onClick={handleShare}><Share2 className="mr-2 h-4 w-4" />Share</Button>
        <Button variant="outline" onClick={handleSave}><Save className="mr-2 h-4 w-4" />Save</Button>
        <Button variant="destructive" onClick={onRetry}><RefreshCw className="mr-2 h-4 w-4" />Try Again</Button>
      </div>

      <Card>
         <CardHeader>
            <CardTitle className="text-lg font-headline">Result Metrics</CardTitle>
          </CardHeader>
        <CardContent className="flex justify-around items-center text-center">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Quality Score</p>
            <p className={`font-bold text-xl ${qualityColor}`}>{result.qualityScore.toFixed(1)}/10</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Processing Time</p>
            <p className="font-bold text-xl">{(result.processingTime / 1000).toFixed(1)}s</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">API Used</p>
            <p className="font-bold text-xl">{result.apiUsed}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultsPanel;
