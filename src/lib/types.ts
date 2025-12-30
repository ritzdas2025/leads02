export type VerificationStatus = 'Verified' | 'Invalid' | 'Unverified' | 'Verifying...';

export type Lead = {
  id: string;
  companyName: string;
  callingNo: string;
  emailId: string;
  address: string;
  location: string;
  verificationStatus: VerificationStatus;
  verificationReason: string;
  priorityScore: number;
  priorityReason: string;
};

export const PRIORITIZED_REGIONS = ['India', 'Rajasthan', 'Uttar Pradesh', 'Bihar'];
