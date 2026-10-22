import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Logger,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import {
  AUTH_COOKIES,
  AUTH_PATTERNS,
  type AccessTokenPayload,
  type AuthSession,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
  loginSchema,
  registerSchema,
} from '@hmgs/contracts';
import type { Request, Response } from 'express';
import { ServiceClient } from '../common/service-client.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import type { Env } from '../config/env.js';
import { CurrentUser, Public } from './decorators.js';
import { clearSessionCookies, setSessionCookies } from './session-cookies.js';

/**
 * Browser-facing auth API. Tokens never appear in response bodies:
 * they are written to httpOnly cookies that page scripts cannot read.
 */
@Controller('auth')
export class AuthController {
  private readonly secureCookies: boolean;
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly services: ServiceClient,
    config: ConfigService<Env, true>,
  ) {
    this.secureCookies = config.get('NODE_ENV', { infer: true }) === 'production';
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerSchema)) body: RegisterInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: AuthUser }> {
    const session = await this.services.send<AuthSession>(AUTH_PATTERNS.register, body);
    setSessionCookies(res, session, this.secureCookies);
    return { user: session.user };
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: AuthUser }> {
    const session = await this.services.send<AuthSession>(AUTH_PATTERNS.login, body);
    setSessionCookies(res, session, this.secureCookies);
    return { user: session.user };
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: AuthUser }> {
    const refreshToken = readRefreshCookie(req);
    if (!refreshToken) {
      clearSessionCookies(res, this.secureCookies);
      throw new UnauthorizedException('Oturumun sona erdi. Tekrar giriş yap.');
    }
    try {
      const session = await this.services.send<AuthSession>(AUTH_PATTERNS.refresh, {
        refreshToken,
      });
      setSessionCookies(res, session, this.secureCookies);
      return { user: session.user };
    } catch (error) {
      if (error instanceof HttpException && error.getStatus() === HttpStatus.UNAUTHORIZED) {
        clearSessionCookies(res, this.secureCookies);
      }
      throw error;
    }
  }

  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    // Cookies are cleared first and unconditionally: signing out must work even when
    // auth-service is down. The refresh token then simply expires on its own.
    clearSessionCookies(res, this.secureCookies);
    const refreshToken = readRefreshCookie(req);
    if (!refreshToken) return;
    try {
      await this.services.send(AUTH_PATTERNS.logout, { refreshToken });
    } catch (error) {
      this.logger.warn(`Could not revoke refresh token: ${String(error)}`);
    }
  }

  @Get('me')
  me(@CurrentUser() user: AccessTokenPayload): Promise<AuthUser> {
    return this.services.send<AuthUser>(AUTH_PATTERNS.me, { userId: user.sub });
  }
}

function readRefreshCookie(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, string> | undefined;
  return cookies?.[AUTH_COOKIES.refresh];
}
