import {
  GatewayTimeoutException,
  HttpException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { serviceErrorSchema } from '@hmgs/contracts';
import { TimeoutError, firstValueFrom, timeout } from 'rxjs';
import type { Env } from '../config/env.js';
import { NATS_CLIENT } from '../nats/nats-client.module.js';

/**
 * Request/response over NATS with HTTP-friendly errors:
 * - service error {statusCode, message} → same HTTP status
 * - no reply in time → 504, nobody listening → 503
 */
@Injectable()
export class ServiceClient {
  private readonly timeoutMs: number;

  constructor(
    @Inject(NATS_CLIENT) private readonly nats: ClientProxy,
    config: ConfigService<Env, true>,
  ) {
    this.timeoutMs = config.get('NATS_REQUEST_TIMEOUT_MS', { infer: true });
  }

  async send<TResult>(pattern: string, data: unknown): Promise<TResult> {
    try {
      return await firstValueFrom(
        this.nats.send<TResult>(pattern, data).pipe(timeout(this.timeoutMs)),
      );
    } catch (error) {
      throw toHttpException(error);
    }
  }
}

export function toHttpException(error: unknown): HttpException {
  const serviceError = serviceErrorSchema.safeParse(error);
  if (serviceError.success) {
    return new HttpException(serviceError.data.message, serviceError.data.statusCode);
  }
  if (error instanceof TimeoutError) {
    return new GatewayTimeoutException('Servis zamanında yanıt vermedi. Tekrar dene.');
  }
  return new ServiceUnavailableException('Servis şu anda kullanılamıyor. Biraz sonra tekrar dene.');
}
