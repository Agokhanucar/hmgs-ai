import { ForbiddenException, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AUTH_COOKIES, JWT_AUDIENCE, JWT_ISSUER, type AccessTokenPayload } from '@hmgs/contracts';
import { IS_PUBLIC_KEY, ROLES_KEY, type AuthenticatedRequest } from './decorators.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';

const SECRET = 'test-secret-that-is-long-enough-1234567890';
const jwt = new JwtService({ secret: SECRET });

const student: AccessTokenPayload = {
  sub: '7d0f6a43-5f6e-4f53-9d3a-1c2b3a4d5e6f',
  email: 'ogrenci@hmgs.local',
  role: 'student',
  name: 'Elif',
};

function contextFor(
  request: Partial<AuthenticatedRequest>,
  metadata: Record<string, unknown> = {},
) {
  const reflector = new Reflector();
  vi.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => metadata[key as string]);
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { reflector, context };
}

const sign = (payload: object, options: { secret?: string; issuer?: string } = {}) =>
  jwt.signAsync(payload, {
    secret: options.secret ?? SECRET,
    issuer: options.issuer ?? JWT_ISSUER,
    audience: JWT_AUDIENCE,
    expiresIn: 60,
  });

describe('JwtAuthGuard', () => {
  it('lets @Public() routes through without a token', async () => {
    const { reflector, context } = contextFor({ headers: {} }, { [IS_PUBLIC_KEY]: true });
    await expect(new JwtAuthGuard(jwt, reflector).canActivate(context)).resolves.toBe(true);
  });

  it('rejects a request without a token', async () => {
    const { reflector, context } = contextFor({ headers: {}, cookies: {} });
    await expect(new JwtAuthGuard(jwt, reflector).canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('accepts a valid cookie token and attaches the user', async () => {
    const request: Partial<AuthenticatedRequest> = {
      headers: {},
      cookies: { [AUTH_COOKIES.access]: await sign(student) },
    };
    const { reflector, context } = contextFor(request);
    await expect(new JwtAuthGuard(jwt, reflector).canActivate(context)).resolves.toBe(true);
    expect(request.user).toMatchObject({ sub: student.sub, role: 'student' });
  });

  it('rejects a token signed with another secret or issuer', async () => {
    for (const token of [
      await sign(student, { secret: 'another-secret-that-is-long-enough-12345' }),
      await sign(student, { issuer: 'someone-else' }),
    ]) {
      const { reflector, context } = contextFor({
        headers: {},
        cookies: { [AUTH_COOKIES.access]: token },
      });
      await expect(new JwtAuthGuard(jwt, reflector).canActivate(context)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    }
  });
});

describe('RolesGuard', () => {
  it('blocks a student from an editor-only route', () => {
    const { reflector, context } = contextFor(
      { user: student },
      { [ROLES_KEY]: ['editor', 'admin'] },
    );
    expect(() => new RolesGuard(reflector).canActivate(context)).toThrow(ForbiddenException);
  });

  it('allows an editor', () => {
    const { reflector, context } = contextFor(
      { user: { ...student, role: 'editor' } },
      { [ROLES_KEY]: ['editor', 'admin'] },
    );
    expect(new RolesGuard(reflector).canActivate(context)).toBe(true);
  });
});
