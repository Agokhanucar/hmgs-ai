import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import type { Env } from '../config/env.js';

/** Injection token for the single NATS client the gateway uses to reach every service. */
export const NATS_CLIENT = Symbol('NATS_CLIENT');

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: NATS_CLIENT,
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
export class NatsClientModule {}
