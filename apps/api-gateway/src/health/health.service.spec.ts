import type { ConfigService } from '@nestjs/config';
import type { ClientProxy } from '@nestjs/microservices';
import { SERVICE_NAMES } from '@hmgs/contracts';
import { NEVER, of, throwError } from 'rxjs';
import type { Env } from '../config/env.js';
import { HealthService } from './health.service.js';

const config = { get: () => 50 } as unknown as ConfigService<Env, true>;

const natsWith = (send: (pattern: string) => unknown, connect = () => Promise.resolve()) =>
  ({ send, connect }) as unknown as ClientProxy;

describe('HealthService (gateway)', () => {
  it('is up when every service replies up', async () => {
    const health = new HealthService(
      natsWith(() => of({ status: 'up' })),
      config,
    );
    const result = await health.check();
    expect(result.status).toBe('up');
    expect(Object.keys(result.services)).toEqual([...SERVICE_NAMES]);
  });

  it('marks a service down when it errors or times out', async () => {
    const health = new HealthService(
      natsWith((pattern) => {
        if (pattern === 'ai-service.health') return throwError(() => new Error('boom'));
        if (pattern === 'progress-service.health') return NEVER;
        return of({ status: 'up' });
      }),
      config,
    );
    const result = await health.check();
    expect(result.status).toBe('down');
    expect(result.services).toMatchObject({
      'auth-service': 'up',
      'ai-service': 'down',
      'progress-service': 'down',
    });
  });

  it('is down when NATS is unreachable', async () => {
    const health = new HealthService(
      natsWith(
        () => throwError(() => new Error('no connection')),
        () => Promise.reject(new Error('ECONNREFUSED')),
      ),
      config,
    );
    const result = await health.check();
    expect(result.checks).toEqual({ nats: 'down' });
    expect(result.status).toBe('down');
  });
});
