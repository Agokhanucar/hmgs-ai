import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import {
  type GatewayHealth,
  type HealthStatus,
  SERVICE_NAMES,
  type ServiceHealth,
  type ServiceName,
  healthPattern,
} from '@hmgs/contracts';
import { firstValueFrom, timeout } from 'rxjs';
import type { Env } from '../config/env.js';
import { NATS_CLIENT } from '../nats/nats-client.module.js';

@Injectable()
export class HealthService {
  private readonly requestTimeoutMs: number;

  constructor(
    @Inject(NATS_CLIENT) private readonly nats: ClientProxy,
    config: ConfigService<Env, true>,
  ) {
    this.requestTimeoutMs = config.get('NATS_REQUEST_TIMEOUT_MS', { infer: true });
  }

  /** Gateway health plus every service's health, asked over NATS in parallel. */
  async check(): Promise<GatewayHealth> {
    const nats = await this.checkNats();
    const results = await Promise.all(
      SERVICE_NAMES.map(async (name) => [name, await this.checkService(name)] as const),
    );
    const services = Object.fromEntries(results) as Record<ServiceName, HealthStatus>;
    const allUp = nats === 'up' && results.every(([, status]) => status === 'up');

    return {
      service: 'api-gateway',
      status: allUp ? 'up' : 'down',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      checks: { nats },
      services,
    };
  }

  private async checkNats(): Promise<HealthStatus> {
    try {
      await this.nats.connect();
      return 'up';
    } catch {
      return 'down';
    }
  }

  private async checkService(name: ServiceName): Promise<HealthStatus> {
    try {
      const reply = await firstValueFrom(
        this.nats.send<ServiceHealth>(healthPattern(name), {}).pipe(timeout(this.requestTimeoutMs)),
      );
      return reply.status;
    } catch {
      return 'down';
    }
  }
}
