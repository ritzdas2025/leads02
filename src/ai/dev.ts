import { config } from 'dotenv';
config();

import '@/ai/flows/generate-leads-from-region.ts';
import '@/ai/flows/prioritize-leads-based-on-likelihood.ts';
import '@/ai/flows/verify-lead-contact-information.ts';