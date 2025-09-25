import { config } from 'dotenv';
config();

import '@/ai/flows/generate-garment-description.ts';
import '@/ai/flows/select-optimal-try-on-api.ts';