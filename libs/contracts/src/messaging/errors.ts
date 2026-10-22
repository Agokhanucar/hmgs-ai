import { z } from 'zod';

/**
 * Error shape a service throws over NATS (inside RpcException).
 * The gateway turns it into an HTTP error with the same status code.
 */
export const serviceErrorSchema = z.object({
  statusCode: z.number().int(),
  message: z.string(),
});
export type ServiceError = z.infer<typeof serviceErrorSchema>;
