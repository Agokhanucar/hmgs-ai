import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4003),
  NATS_URL: z.url().default('nats://localhost:4222'),
  DATABASE_URL: z.url(),
  // Optional until AI features land; becomes required then.
  ANTHROPIC_API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

/** Fails fast on startup when the environment is invalid. */
export const validateEnv = (raw: Record<string, unknown>): Env => envSchema.parse(raw);
