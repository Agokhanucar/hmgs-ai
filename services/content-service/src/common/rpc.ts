import { RpcException } from '@nestjs/microservices';
import type { ServiceError } from '@hmgs/contracts';
import type { z } from 'zod';

/** Error that crosses NATS; the gateway maps statusCode to the HTTP response. */
export const rpcError = (statusCode: number, message: string) =>
  new RpcException({ statusCode, message } satisfies ServiceError);

/** Validates an incoming NATS payload. Never trust the caller, even the gateway. */
export function parsePayload<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw rpcError(400, result.error.issues[0]?.message ?? 'Geçersiz istek.');
  }
  return result.data;
}
