import { z } from 'zod';

export const healthStatusSchema = z.enum(['up', 'down']);
export type HealthStatus = z.infer<typeof healthStatusSchema>;

/** Shape returned by every service's GET /health and `<service>.health` message. */
export const serviceHealthSchema = z.object({
  service: z.string(),
  status: healthStatusSchema,
  uptimeSeconds: z.number(),
  timestamp: z.iso.datetime(),
  checks: z.record(z.string(), healthStatusSchema),
});
export type ServiceHealth = z.infer<typeof serviceHealthSchema>;

/** Shape returned by the gateway's GET /health (aggregated over NATS). */
export const gatewayHealthSchema = serviceHealthSchema.extend({
  services: z.record(z.string(), healthStatusSchema),
});
export type GatewayHealth = z.infer<typeof gatewayHealthSchema>;
