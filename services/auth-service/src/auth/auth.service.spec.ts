import { randomUUID } from 'node:crypto';
import type { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RpcException } from '@nestjs/microservices';
import type { Env } from '../config/env.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

interface UserRow {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  role: 'student' | 'editor' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}
interface TokenRow {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

/** Just enough of Prisma for AuthService, backed by arrays. */
function fakePrisma() {
  const users: UserRow[] = [];
  const tokens: TokenRow[] = [];
  return {
    user: {
      findUnique: async ({ where }: { where: { email?: string; id?: string } }) =>
        users.find((u) => u.email === where.email || u.id === where.id) ?? null,
      create: async ({ data }: { data: Omit<UserRow, 'id' | 'createdAt' | 'updatedAt'> }) => {
        const row = { ...data, id: randomUUID(), createdAt: new Date(), updatedAt: new Date() };
        users.push(row);
        return row;
      },
    },
    refreshToken: {
      create: async ({ data }: { data: Omit<TokenRow, 'id' | 'revokedAt'> }) => {
        const row = { ...data, id: randomUUID(), revokedAt: null };
        tokens.push(row);
        return row;
      },
      findUnique: async ({ where }: { where: { tokenHash: string } }) => {
        const row = tokens.find((t) => t.tokenHash === where.tokenHash);
        return row ? { ...row, user: users.find((u) => u.id === row.userId) } : null;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { id?: string; tokenHash?: string; revokedAt: null };
        data: { revokedAt: Date };
      }) => {
        const rows = tokens.filter(
          (t) =>
            (where.id === undefined || t.id === where.id) &&
            (where.tokenHash === undefined || t.tokenHash === where.tokenHash) &&
            t.revokedAt === null,
        );
        rows.forEach((t) => (t.revokedAt = data.revokedAt));
        return { count: rows.length };
      },
    },
  } as unknown as PrismaService;
}

const config = {
  get: (key: keyof Env) => (key === 'ACCESS_TOKEN_TTL_SECONDS' ? 900 : 30),
} as unknown as ConfigService<Env, true>;

const jwt = new JwtService({ secret: 'test-secret-that-is-long-enough-1234567890' });

const statusOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'resolved';
  } catch (error) {
    return (error as RpcException).getError() as { statusCode: number };
  }
};

describe('AuthService', () => {
  let auth: AuthService;
  const input = { email: 'elif@example.com', password: 'cokgizli123', displayName: 'Elif' };

  beforeEach(() => {
    auth = new AuthService(fakePrisma(), jwt, config);
  });

  it('registers a student and returns a signed access token', async () => {
    const session = await auth.register(input);
    expect(session.user).toMatchObject({ email: input.email, role: 'student' });
    const payload = await jwt.verifyAsync(session.accessToken);
    expect(payload).toMatchObject({ sub: session.user.id, role: 'student' });
  });

  it('rejects a second account with the same email', async () => {
    await auth.register(input);
    expect(await statusOf(auth.register(input))).toMatchObject({ statusCode: 409 });
  });

  it('rejects a wrong password and an unknown email with the same 401', async () => {
    await auth.register(input);
    const wrongPassword = await statusOf(
      auth.login({ email: input.email, password: 'yanlis-sifre' }),
    );
    const unknownEmail = await statusOf(auth.login({ email: 'yok@example.com', password: 'x' }));
    expect(wrongPassword).toEqual(unknownEmail);
    expect(wrongPassword).toMatchObject({ statusCode: 401 });
  });

  it('rotates refresh tokens: each one works exactly once', async () => {
    const first = await auth.register(input);
    const second = await auth.refresh(first.refreshToken);
    expect(second.refreshToken).not.toBe(first.refreshToken);
    expect(await statusOf(auth.refresh(first.refreshToken))).toMatchObject({ statusCode: 401 });
  });

  it('logout revokes the refresh token', async () => {
    const session = await auth.register(input);
    await auth.logout(session.refreshToken);
    expect(await statusOf(auth.refresh(session.refreshToken))).toMatchObject({ statusCode: 401 });
  });
});
