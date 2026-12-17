import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

const envCandidates = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../../.env'),
];

for (const candidate of envCandidates) {
  if (fs.existsSync(candidate)) {
    dotenv.config({ path: candidate });
    break;
  }
}

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z
    .string()
    .min(1)
    .default('mongodb://vietcraft:vietcraft_dev_pass@localhost:27017/vietcraft_global?authSource=admin'),
  JWT_ACCESS_SECRET: z.string().min(16).default('dev_access_secret_vietcraft_global_2026'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dev_refresh_secret_vietcraft_global_2026'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  FX_API_URL: z.string().url().default('https://open.er-api.com/v6/latest/USD'),
  PAYMENT_MODE: z.enum(['sandbox_simulator', 'stripe', 'vnpay']).default('sandbox_simulator'),
  PAYMENT_WEBHOOK_SECRET: z.string().default('whsec_vietcraft_sandbox_hmac_secret'),
});

export const env = EnvSchema.parse(process.env);
