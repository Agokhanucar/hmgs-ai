import type { ServiceName } from './services.js';

/**
 * Request/response message patterns (gateway -> service).
 * Convention: `<service>.<resource>.<action>`, e.g. `content.question.get`.
 */
export const healthPattern = (service: ServiceName) => `${service}.health` as const;
