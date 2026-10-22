import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AUTH_COOKIES, JWT_AUDIENCE, JWT_ISSUER, accessTokenPayloadSchema } from '@hmgs/contracts';
import { IS_PUBLIC_KEY, type AuthenticatedRequest } from './decorators.js';

/**
 * Global guard: verifies the access token locally (no call to auth-service),
 * so authentication costs nothing per request.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractToken(request);
    if (!token) throw new UnauthorizedException('Bu işlem için giriş yapmalısın.');

    try {
      const payload: unknown = await this.jwt.verifyAsync(token, {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        algorithms: ['HS256'],
      });
      request.user = accessTokenPayloadSchema.parse(payload);
      return true;
    } catch {
      throw new UnauthorizedException('Oturumun geçersiz ya da süresi dolmuş.');
    }
  }
}

/** Browsers send the httpOnly cookie; other clients (tests, mobile) may use a Bearer header. */
function extractToken(request: AuthenticatedRequest): string | undefined {
  const cookies = request.cookies as Record<string, string> | undefined;
  const fromCookie = cookies?.[AUTH_COOKIES.access];
  if (fromCookie) return fromCookie;
  const [scheme, value] = request.headers.authorization?.split(' ') ?? [];
  return scheme === 'Bearer' ? value : undefined;
}
