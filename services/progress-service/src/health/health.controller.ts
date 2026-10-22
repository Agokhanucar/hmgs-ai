import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { healthPattern, type ServiceHealth } from '@hmgs/contracts';
import { HealthService } from './health.service.js';
import { SERVICE_NAME } from '../service.js';

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  /** HTTP probe for humans, Docker and orchestrators. Returns 503 when a dependency is down. */
  @Get()
  async http(): Promise<ServiceHealth> {
    const result = await this.health.check();
    if (result.status === 'down') throw new ServiceUnavailableException(result);
    return result;
  }

  /** NATS probe used by the api-gateway to aggregate system health. */
  @MessagePattern(healthPattern(SERVICE_NAME))
  nats(): Promise<ServiceHealth> {
    return this.health.check();
  }
}
