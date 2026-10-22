import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { GatewayHealth } from '@hmgs/contracts';
import { Public } from '../auth/decorators.js';
import { HealthService } from './health.service.js';

@Controller('health')
@Public()
@SkipThrottle()
export class HealthController {
  constructor(private readonly health: HealthService) {}

  /** System-wide health. Returns 503 when NATS or any service is down. */
  @Get()
  async check(): Promise<GatewayHealth> {
    const result = await this.health.check();
    if (result.status === 'down') throw new ServiceUnavailableException(result);
    return result;
  }
}
