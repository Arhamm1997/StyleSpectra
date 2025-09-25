'use server';
/**
 * @fileOverview A garment description AI agent.
 *
 * - generateGarmentDescription - A function that handles the garment description process.
 * - GenerateGarmentDescriptionInput - The input type for the generateGarmentDescription function.
 * - GenerateGarmentDescriptionOutput - The return type for the generateGarmentDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateGarmentDescriptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a garment, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateGarmentDescriptionInput = z.infer<typeof GenerateGarmentDescriptionInputSchema>;

const GenerateGarmentDescriptionOutputSchema = z.object({
  description: z.string().describe('The description of the garment.'),
});
export type GenerateGarmentDescriptionOutput = z.infer<typeof GenerateGarmentDescriptionOutputSchema>;

export async function generateGarmentDescription(input: GenerateGarmentDescriptionInput): Promise<GenerateGarmentDescriptionOutput> {
  return generateGarmentDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateGarmentDescriptionPrompt',
  input: {schema: GenerateGarmentDescriptionInputSchema},
  output: {schema: GenerateGarmentDescriptionOutputSchema},
  prompt: `You are an expert fashion consultant.

You will use this information to generate a description of the garment.

Use the following as the primary source of information about the garment.

Photo: {{media url=photoDataUri}}`,
});

const generateGarmentDescriptionFlow = ai.defineFlow(
  {
    name: 'generateGarmentDescriptionFlow',
    inputSchema: GenerateGarmentDescriptionInputSchema,
    outputSchema: GenerateGarmentDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
