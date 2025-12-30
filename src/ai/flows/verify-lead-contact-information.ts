'use server';

/**
 * @fileOverview Verifies the contact information of a lead using AI to ensure validity and accuracy.
 *
 * - verifyLeadContactInformation - A function that verifies lead contact information.
 * - VerifyLeadContactInformationInput - The input type for the verifyLeadContactInformation function.
 * - VerifyLeadContactInformationOutput - The return type for the verifyLeadContactInformation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyLeadContactInformationInputSchema = z.object({
  companyName: z.string().describe('The name of the company.'),
  callingNo: z.string().describe('The calling phone number of the lead.'),
  emailId: z.string().email().describe('The email address of the lead.'),
  address: z.string().describe('The address of the lead.'),
});

export type VerifyLeadContactInformationInput = z.infer<
  typeof VerifyLeadContactInformationInputSchema
>;

const VerifyLeadContactInformationOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the contact information is valid.'),
  reason: z.string().describe('The reason for the validity determination.'),
});

export type VerifyLeadContactInformationOutput = z.infer<
  typeof VerifyLeadContactInformationOutputSchema
>;

export async function verifyLeadContactInformation(
  input: VerifyLeadContactInformationInput
): Promise<VerifyLeadContactInformationOutput> {
  return verifyLeadContactInformationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyLeadContactInformationPrompt',
  input: {schema: VerifyLeadContactInformationInputSchema},
  output: {schema: VerifyLeadContactInformationOutputSchema},
  prompt: `You are an AI expert in verifying contact information for leads.

You will receive the following information about a lead:

Company Name: {{{companyName}}}
Calling No: {{{callingNo}}}
Email Id: {{{emailId}}}
Address: {{{address}}}

Determine if the provided contact information is valid and accurate. Provide a reason for your determination.

Output your response in JSON format.
`,
});

const verifyLeadContactInformationFlow = ai.defineFlow(
  {
    name: 'verifyLeadContactInformationFlow',
    inputSchema: VerifyLeadContactInformationInputSchema,
    outputSchema: VerifyLeadContactInformationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
