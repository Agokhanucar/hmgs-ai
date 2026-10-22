import type { ServiceHealth } from '@hmgs/contracts';

export const dynamic = 'force-dynamic';

/** Liveness probe for the web app itself (backend health lives at the gateway's /health). */
export function GET(): Response {
  const body: ServiceHealth = {
    service: 'web',
    status: 'up',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    checks: {},
  };
  return Response.json(body);
}
