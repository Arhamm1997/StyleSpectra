export type QualityLevel = 'standard' | 'high' | 'ultra';

export interface TryOnSettings {
  qualityLevel: QualityLevel;
  clothingType: string;
  enhanceFitting: boolean;
  preserveDetails: boolean;
  lightingAdjustment: boolean;
  shadowGeneration: boolean;
  enable3D: boolean;
}

export interface TryOnResult {
  resultImageDataUri: string;
  qualityScore: number;
  processingTime: number;
  apiUsed: string;
}
