'use server';

/**
 * @fileOverview This file defines a Genkit flow for prioritizing leads based on their likelihood to convert.
 *
 * - prioritizeLeadsBasedOnLikelihood - A function that takes lead data and returns a prioritized score for each lead.
 * - PrioritizeLeadsBasedOnLikelihoodInput - The input type for the prioritizeLeadsBasedOnLikelihood function.
 * - PrioritizeLeadsBasedOnLikelihoodOutput - The output type for the prioritizeLeadsBasedOnLikelihood function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LeadSchema = z.object({
  companyName: z.string().describe('The name of the company.'),
  callingNo: z.string().describe('The phone number of the lead.'),
  emailId: z.string().email().optional().describe('The email address of the lead.'),
  address: z.string().describe('The address of the lead.'),
  location: z.string().describe('The location of the lead (Rajasthan, UP, Bihar).'),
});

export type Lead = z.infer<typeof LeadSchema>;

const PrioritizeLeadsBasedOnLikelihoodInputSchema = z.array(LeadSchema).describe('An array of lead objects to prioritize.');
export type PrioritizeLeadsBasedOnLikelihoodInput = z.infer<typeof PrioritizeLeadsBasedOnLikelihoodInputSchema>;

const PrioritizeLeadsBasedOnLikelihoodOutputSchema = z.array(
  z.object({
    lead: LeadSchema,
    score: z.number().describe('A score indicating the likelihood of the lead to convert (higher is better).'),
    reason: z.string().describe('The reason for the assigned score.'),
  })
).describe('An array of leads with their associated priority scores and reasons.');
export type PrioritizeLeadsBasedOnLikelihoodOutput = z.infer<typeof PrioritizeLeadsBasedOnLikelihoodOutputSchema>;

export async function prioritizeLeadsBasedOnLikelihood(
  input: PrioritizeLeadsBasedOnLikelihoodInput
): Promise<PrioritizeLeadsBasedOnLikelihoodOutput> {
  return prioritizeLeadsBasedOnLikelihoodFlow(input);
}

const prompt = `You are an AI assistant specialized in prioritizing microfinance leads based in India (Rajasthan, UP, Bihar).

  Analyze the following leads and assign a score (0-100) to each based on its likelihood to convert, considering available information such as location, and completeness of information.

  Prioritize leads located in Bihar, UP and Rajasthan.

  Provide a short reason for each score.

  Here are the leads:
  {{#each this}}
  - Company Name: {{companyName}}, Calling No: {{callingNo}}, Email Id: {{emailId}}, Address: {{address}}, Location: {{location}}
  {{/each}}

  Return the leads with their scores and reasons in JSON format.
  `;

const prioritizeLeadsBasedOnLikelihoodFlow = ai.defineFlow(
  {
    name: 'prioritizeLeadsBasedOnLikelihoodFlow',
    inputSchema: PrioritizeLeadsBasedOnLikelihoodInputSchema,
    outputSchema: PrioritizeLeadsBasedOnLikelihoodOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({
      prompt: prompt,
      model: ai.model,
      input: input,
      output: {
        schema: PrioritizeLeadsBasedOnLikelihoodOutputSchema,
      }
    });
    return output || [];
  }
);
