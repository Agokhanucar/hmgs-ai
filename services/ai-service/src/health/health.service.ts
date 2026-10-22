import { Injectable } from '@nestjs/common';
import type { HealthStatus, ServiceHealth } from '@hmgs/contracts';
import { PrismaService } from '../prisma/prisma.service.js';
import { SERVICE_NAME } from '../service.js';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<ServiceHealth> {
    const [database, pgvector] = await Promise.all([this.checkDatabase(), this.checkPgvector()]);
    return {
      service: SERVICE_NAME,
      status: database === 'up' && pgvector === 'up' ? 'up' : 'down',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      checks: { database, pgvector },
    };
  }

  private async checkDatabase(): Promise<HealthStatus> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return 'up';
    } catch {
      return 'down';
    }
  }

  /** RAG depends on the pgvector extension being installed in hmgs_ai. */
  private async checkPgvector(): Promise<HealthStatus> {
    try {
      const rows = await this.prisma.$queryRaw<
        { extname: string }[]
      >`SELECT extname FROM pg_extension WHERE extname = 'vector'`;
      return rows.length > 0 ? 'up' : 'down';
    } catch {
      return 'down';
    }
  }
}
