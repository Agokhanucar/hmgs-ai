/** Every backend service that listens on NATS. The value is also its NATS queue group. */
export const SERVICE_NAMES = [
  'auth-service',
  'content-service',
  'ai-service',
  'progress-service',
] as const;

export type ServiceName = (typeof SERVICE_NAMES)[number];
