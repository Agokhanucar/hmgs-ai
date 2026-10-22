import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { type MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';
import { SERVICE_NAME } from './service.js';

async function bootstrap(): Promise<void> {
  // Hybrid app: NATS is the real interface (questions, practice); HTTP only exposes /health.
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.connectMicroservice<MicroserviceOptions>(
    {
      transport: Transport.NATS,
      // queue group = service name, so multiple instances share the load
      options: { servers: [config.get('NATS_URL', { infer: true })], queue: SERVICE_NAME },
    },
    { inheritAppConfig: true },
  );

  app.enableShutdownHooks();
  await app.startAllMicroservices();

  const port = config.get('PORT', { infer: true });
  await app.listen(port);
  Logger.log(`${SERVICE_NAME} ready on http://localhost:${port}/health`, 'Bootstrap');
}

await bootstrap();
