"use client";

import { useState, useCallback, ReactNode } from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ImageUploaderProps {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  onImageUpload: (base64: string | null) => void;
  image: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  id,
  title,
  description,
  icon,
  onImageUpload,
  image,
}) => {
  const { toast } = useToast();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
          toast({
            variant: "destructive",
            title: "File too large",
            description: "Please upload an image smaller than 10MB.",
          });
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          onImageUpload(reader.result as string);
        };
        reader.onerror = () => {
          toast({
            variant: "destructive",
            title: "Error reading file",
            description: "There was an issue processing your image.",
          });
        };
        reader.readAsDataURL(file);
      }
    },
    [onImageUpload, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp"] },
    multiple: false,
  });
  
  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageUpload(null);
  }

  if (image) {
    return (
      <div className="relative group aspect-square w-full rounded-lg overflow-hidden border-2 border-dashed border-border flex items-center justify-center bg-muted/20">
        <Image src={image} alt={title} layout="fill" objectFit="contain" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <Button variant="destructive" size="icon" onClick={clearImage} aria-label="Remove image">
             <X className="h-5 w-5" />
           </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`aspect-square w-full rounded-lg border-2 border-dashed flex flex-col items-center justify-center text-center p-6 cursor-pointer transition-colors
        ${isDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-primary/5"}`}
    >
      <input {...getInputProps()} id={id} />
      <div className="p-4 bg-primary/10 rounded-full mb-4">{icon}</div>
      <h3 className="font-semibold text-lg text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
      <div className="mt-4 text-sm text-accent font-semibold flex items-center gap-2">
        <Upload className="w-4 h-4" />
        <span>{isDragActive ? "Drop to upload" : "Drag & drop or click to upload"}</span>
      </div>
    </div>
  );
};

export default ImageUploader;
