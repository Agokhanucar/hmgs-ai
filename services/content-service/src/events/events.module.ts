import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import type { Env } from '../config/env.js';

/** NATS client used to publish events for other services (fire-and-forget). */
export const EVENTS_CLIENT = Symbol('EVENTS_CLIENT');

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: EVENTS_CLIENT,
        inject: [ConfigService],
        useFactory: (config: ConfigService<Env, true>) => ({
          transport: Transport.NATS,
          options: { servers: [config.get('NATS_URL', { infer: true })] },
        }),
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class EventsModule {}
