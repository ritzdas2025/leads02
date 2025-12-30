'use server';

import { generateLeadsFromRegion } from '@/ai/flows/generate-leads-from-region';
import { prioritizeLeadsBasedOnLikelihood } from '@/ai/flows/prioritize-leads-based-on-likelihood';
import { verifyLeadContactInformation } from '@/ai/flows/verify-lead-contact-information';
import type { Lead, VerificationStatus } from './types';

export async function generateLeadsAction(
  region: string,
  numberOfLeads: number
) {
  try {
    const leads = await generateLeadsFromRegion({ region, numberOfLeads });
    return { success: true, data: leads };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate leads.' };
  }
}

export async function verifyLeadAction(lead: Omit<Lead, 'id'>) {
  try {
    const result = await verifyLeadContactInformation({
      companyName: lead.companyName,
      callingNo: lead.callingNo,
      emailId: lead.emailId,
      address: lead.address,
    });
    const status: VerificationStatus = result.isValid ? 'Verified' : 'Invalid';
    return {
      success: true,
      data: { status, reason: result.reason },
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: 'Failed to verify lead.',
      data: { status: 'Invalid' as VerificationStatus, reason: 'AI verification failed.' }
    };
  }
}

export async function prioritizeLeadsAction(leads: Lead[]) {
  try {
    // The AI flow expects a specific input structure
    const leadsToPrioritize = leads.map(l => ({
      companyName: l.companyName,
      callingNo: l.callingNo,
      emailId: l.emailId,
      address: l.address,
      location: l.location,
    }));
    
    const prioritized = await prioritizeLeadsBasedOnLikelihood(leadsToPrioritize);

    // Map the results back to our lead IDs
    const prioritizedLeadsMap = new Map(
      prioritized.map(p => [
        p.lead.companyName + p.lead.callingNo, 
        { score: p.score, reason: p.reason }
      ])
    );
    
    const updatedLeads = leads.map(lead => {
      const key = lead.companyName + lead.callingNo;
      const priorityInfo = prioritizedLeadsMap.get(key);
      if (priorityInfo) {
        return {
          ...lead,
          priorityScore: priorityInfo.score,
          priorityReason: priorityInfo.reason,
        };
      }
      return lead;
    });

    return { success: true, data: updatedLeads };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to prioritize leads.' };
  }
}
