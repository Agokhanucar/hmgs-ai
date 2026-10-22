import { Injectable } from '@nestjs/common';
import type { HealthStatus, ServiceHealth } from '@hmgs/contracts';
import { PrismaService } from '../prisma/prisma.service.js';
import { SERVICE_NAME } from '../service.js';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<ServiceHealth> {
    const database = await this.checkDatabase();
    return {
      service: SERVICE_NAME,
      status: database,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      checks: { database },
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
}
