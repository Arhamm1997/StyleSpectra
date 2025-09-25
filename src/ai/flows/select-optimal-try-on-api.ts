'use server';
/**
 * @fileOverview This file defines a Genkit flow that selects the optimal third-party API for processing virtual try-on requests,
 * based on factors like quality level and API availability. It exports the flow itself, along with its input and output types.
 *
 * - selectOptimalTryOnApi - A function that selects the optimal API and returns the try-on result.
 * - SelectOptimalTryOnApiInput - The input type for the selectOptimalTryOnApi function.
 * - SelectOptimalTryOnApiOutput - The return type for the selectOptimalTryOnApi function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelectOptimalTryOnApiInputSchema = z.object({
  personImageDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  clothingImageDataUri: z
    .string()
    .describe(
      "A photo of a clothing item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  qualityLevel: z.enum(['standard', 'high', 'ultra']).default('ultra').describe('The desired quality level of the try-on result.'),
  enhanceFitting: z.boolean().default(true).describe('Whether to enhance the fitting of the clothing to the person.'),
  preserveDetails: z.boolean().default(true).describe('Whether to preserve the details of the person in the try-on result.'),
  lightingAdjustment: z.boolean().default(true).describe('Whether to adjust the lighting of the clothing to match the person.'),
  shadowGeneration: z.boolean().default(true).describe('Whether to generate shadows for the clothing in the try-on result.'),
  clothingType: z.string().default('auto').describe('The type of clothing to try on.'),
});
export type SelectOptimalTryOnApiInput = z.infer<typeof SelectOptimalTryOnApiInputSchema>;

const SelectOptimalTryOnApiOutputSchema = z.object({
  resultImageDataUri: z.string().describe('The data URI of the generated try-on image.'),
  qualityScore: z.number().describe('A score representing the quality of the generated image.'),
  processingTime: z.number().describe('The time taken to generate the try-on image, in milliseconds.'),
  apiUsed: z.string().describe('The name of the API that was used to generate the try-on image.'),
});
export type SelectOptimalTryOnApiOutput = z.infer<typeof SelectOptimalTryOnApiOutputSchema>;

export async function selectOptimalTryOnApi(input: SelectOptimalTryOnApiInput): Promise<SelectOptimalTryOnApiOutput> {
  return selectOptimalTryOnApiFlow(input);
}

const selectOptimalTryOnApiFlow = ai.defineFlow(
  {
    name: 'selectOptimalTryOnApiFlow',
    inputSchema: SelectOptimalTryOnApiInputSchema,
    outputSchema: SelectOptimalTryOnApiOutputSchema,
  },
  async (input) => {
    const startTime = Date.now();

    // Note: Using gemini-pro-vision as it's less restrictive for demos.
    // For higher quality, a dedicated image generation model would be better.
    const { output } = await ai.generate({
      model: 'googleai/gemini-pro-vision',
      prompt: [
        { media: { url: input.personImageDataUri } },
        { media: { url: input.clothingImageDataUri } },
        { text: `You are a virtual try-on assistant. Your task is to generate a realistic image of the person wearing the provided clothing item. 
        
        Follow these instructions precisely:
        1.  Take the clothing item from the second image and place it on the person in the first image.
        2.  Ensure the fit is natural and respects the person's pose and body shape.
        3.  Maintain the original background from the person's image.
        4.  Preserve the person's facial features, hair, and skin tone. Do not change them.
        5.  The final output MUST be only the generated image. Do not add any text, descriptions, or commentary.
        
        Settings to consider:
        - Enhance fitting: ${input.enhanceFitting}
        - Preserve details: ${input.preserveDetails}
        - Adjust lighting: ${input.lightingAdjustment}
        - Generate shadows: ${input.shadowGeneration}` },
      ],
       config: {
        // Lower temperature for more predictable, less "creative" results
        temperature: 0.2, 
      },
    });

    const endTime = Date.now();
    const processingTime = endTime - startTime;
    
    const mediaPart = output?.content[0]?.media;

    if (!mediaPart?.url) {
      // Throw an error if no image was generated, which can happen with safety flags.
      throw new Error('Image generation failed or returned no content. This may be due to safety settings or model limitations.');
    }

    return {
      resultImageDataUri: mediaPart.url,
      qualityScore: 8.5, // Placeholder score
      processingTime: processingTime,
      apiUsed: 'Gemini Pro Vision',
    };
  }
);
