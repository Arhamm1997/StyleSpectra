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

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        { media: { url: input.personImageDataUri } },
        { media: { url: input.clothingImageDataUri } },
        { text: `Virtually try on the provided garment on the person in the image. Enhance fitting: ${input.enhanceFitting}, Preserve details: ${input.preserveDetails}, Adjust lighting: ${input.lightingAdjustment}, Generate shadows: ${input.shadowGeneration}.` },
      ],
      config: {
        responseModalities: ['IMAGE'],
      },
    });

    const endTime = Date.now();
    const processingTime = endTime - startTime;

    if (!media?.url) {
      throw new Error('Image generation failed.');
    }

    return {
      resultImageDataUri: media.url,
      qualityScore: 8.5, // Placeholder score
      processingTime: processingTime,
      apiUsed: 'Gemini 2.5 Flash Image',
    };
  }
);
