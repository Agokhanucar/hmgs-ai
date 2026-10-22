import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4001),
  NATS_URL: z.url().default('nats://localhost:4222'),
  DATABASE_URL: z.url(),
  // Shared with api-gateway, which verifies the tokens. Generate with: openssl rand -base64 48
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
});

export type Env = z.infer<typeof envSchema>;

/** Fails fast on startup when the environment is invalid. */
export const validateEnv = (raw: Record<string, unknown>): Env => envSchema.parse(raw);
