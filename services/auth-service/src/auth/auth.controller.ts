import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  AUTH_PATTERNS,
  loginSchema,
  refreshRequestSchema,
  registerSchema,
  userIdRequestSchema,
} from '@hmgs/contracts';
import { parsePayload } from '../common/rpc.js';
import { AuthService } from './auth.service.js';

/** NATS handlers. Only the api-gateway calls these; there is no public HTTP route. */
@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @MessagePattern(AUTH_PATTERNS.register)
  register(@Payload() data: unknown) {
    return this.auth.register(parsePayload(registerSchema, data));
  }

  @MessagePattern(AUTH_PATTERNS.login)
  login(@Payload() data: unknown) {
    return this.auth.login(parsePayload(loginSchema, data));
  }

  @MessagePattern(AUTH_PATTERNS.refresh)
  refresh(@Payload() data: unknown) {
    return this.auth.refresh(parsePayload(refreshRequestSchema, data).refreshToken);
  }

  @MessagePattern(AUTH_PATTERNS.logout)
  logout(@Payload() data: unknown) {
    return this.auth.logout(parsePayload(refreshRequestSchema, data).refreshToken);
  }

  @MessagePattern(AUTH_PATTERNS.me)
  me(@Payload() data: unknown) {
    return this.auth.me(parsePayload(userIdRequestSchema, data).userId);
  }
}
