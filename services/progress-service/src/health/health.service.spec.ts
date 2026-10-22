import { HealthService } from './health.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

const prismaWith = (queryRaw: () => Promise<unknown>) =>
  ({ $queryRaw: queryRaw }) as unknown as PrismaService;

describe('HealthService', () => {
  it('reports up when the database answers', async () => {
    const health = new HealthService(prismaWith(() => Promise.resolve([1])));
    const result = await health.check();
    expect(result.status).toBe('up');
    expect(result.checks).toEqual({ database: 'up' });
  });

  it('reports down when the database is unreachable', async () => {
    const health = new HealthService(prismaWith(() => Promise.reject(new Error('ECONNREFUSED'))));
    const result = await health.check();
    expect(result.status).toBe('down');
    expect(result.checks).toEqual({ database: 'down' });
  });
});
