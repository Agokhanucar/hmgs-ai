import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  NATS_URL: z.url().default('nats://localhost:4222'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((value) => value.split(',').map((origin) => origin.trim())),
  THROTTLE_TTL_MS: z.coerce.number().int().positive().default(60_000),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),
  NATS_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(3_000),
  // Same value as auth-service; the gateway only verifies tokens, it never issues them.
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
});

export type Env = z.infer<typeof envSchema>;

/** Fails fast on startup when the environment is invalid. */
export const validateEnv = (raw: Record<string, unknown>): Env => envSchema.parse(raw);
