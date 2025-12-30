'use server';

/**
 * @fileOverview A lead generation AI agent that identifies leads based on a specified region.
 *
 * - generateLeadsFromRegion - A function that generates leads from a given region.
 * - GenerateLeadsFromRegionInput - The input type for the generateLeadsFromRegion function.
 * - GenerateLeadsFromRegionOutput - The return type for the generateLeadsFromRegion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLeadsFromRegionInputSchema = z.object({
  region: z
    .string()
    .describe(
      'The region in India to search for leads in (e.g., India, Rajasthan, Uttar Pradesh, Bihar).'
    ),
  numberOfLeads: z
    .number()
    .default(5)
    .describe('The number of leads to generate.'),
});
export type GenerateLeadsFromRegionInput = z.infer<
  typeof GenerateLeadsFromRegionInputSchema
>;

const LeadDetailsSchema = z.object({
  companyName: z.string().describe('The name of the company.'),
  callingNo: z.string().describe('The phone number of the company.'),
  emailId: z.string().email().optional().describe('The email address of the company.'),
  address: z.string().describe('The address of the company.'),
});

const GenerateLeadsFromRegionOutputSchema = z.array(LeadDetailsSchema);
export type GenerateLeadsFromRegionOutput = z.infer<
  typeof GenerateLeadsFromRegionOutputSchema
>;

export async function generateLeadsFromRegion(
  input: GenerateLeadsFromRegionInput
): Promise<GenerateLeadsFromRegionOutput> {
  return generateLeadsFromRegionFlow(input);
}

const leadGenPrompt = ai.definePrompt(
  {
    name: 'leadGenPrompt',
    input: { schema: GenerateLeadsFromRegionInputSchema },
    output: { schema: GenerateLeadsFromRegionOutputSchema },
    prompt: `You are a lead generation expert for microfinance in India. Your task is to identify potential business leads in the specified region and gather their contact details from publicly available information.

If the region is 'India', search for leads across the entire country. Otherwise, limit the search to the specified state or region.

Region: {{{region}}}
Number of Leads: {{{numberOfLeads}}}
`,
  },
);


const generateLeadsFromRegionFlow = ai.defineFlow(
  {
    name: 'generateLeadsFromRegionFlow',
    inputSchema: GenerateLeadsFromRegionInputSchema,
    outputSchema: GenerateLeadsFromRegionOutputSchema,
  },
  async input => {
    const { output } = await leadGenPrompt(input);
    return output || [];
  }
);
