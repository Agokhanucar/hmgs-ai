import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type {
  AccessTokenPayload,
  AuthSession,
  AuthUser,
  LoginInput,
  RegisterInput,
} from '@hmgs/contracts';
import { rpcError } from '../common/rpc.js';
import type { Env } from '../config/env.js';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword, verifyPassword } from './passwords.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export const toAuthUser = (user: User): AuthUser => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  role: user.role,
});

@Injectable()
export class AuthService {
  private readonly accessTtlSeconds: number;
  private readonly refreshTtlDays: number;
  /** Used to spend the same time on unknown emails, so login timing doesn't reveal which emails exist. */
  private readonly dummyHash: Promise<string>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    config: ConfigService<Env, true>,
  ) {
    this.accessTtlSeconds = config.get('ACCESS_TOKEN_TTL_SECONDS', { infer: true });
    this.refreshTtlDays = config.get('REFRESH_TOKEN_TTL_DAYS', { infer: true });
    this.dummyHash = hashPassword(randomBytes(16).toString('hex'));
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw rpcError(409, 'Bu e-posta adresiyle zaten bir hesap var.');

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        displayName: input.displayName,
        passwordHash: await hashPassword(input.password),
        // Self-registration always creates students; editor/admin are granted, never chosen.
        role: 'student',
      },
    });
    return this.createSession(user);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    const valid = user
      ? await verifyPassword(user.passwordHash, input.password)
      : await verifyPassword(await this.dummyHash, input.password).then(() => false);

    // Same message for both cases: don't tell an attacker which emails are registered.
    if (!user || !valid) throw rpcError(401, 'E-posta veya şifre hatalı.');
    return this.createSession(user);
  }

  /** Rotation: every refresh token works once and is replaced by a new one. */
  async refresh(refreshToken: string): Promise<AuthSession> {
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(refreshToken) },
      include: { user: true },
    });
    if (!record || record.revokedAt || record.expiresAt <= new Date()) {
      throw rpcError(401, 'Oturumun sona erdi. Tekrar giriş yap.');
    }

    // Conditional update makes rotation atomic: of two parallel refreshes only one wins.
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: record.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (count !== 1) throw rpcError(401, 'Oturumun sona erdi. Tekrar giriş yap.');

    return this.createSession(record.user);
  }

  async logout(refreshToken: string): Promise<{ ok: true }> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw rpcError(404, 'Kullanıcı bulunamadı.');
    return toAuthUser(user);
  }

  private async createSession(user: User): Promise<AuthSession> {
    const payload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.displayName,
    };
    const accessToken = await this.jwt.signAsync(payload, { expiresIn: this.accessTtlSeconds });

    // Refresh token is opaque random data, not a JWT: it is only ever checked against the database.
    const refreshToken = randomBytes(32).toString('base64url');
    const refreshTtlMs = this.refreshTtlDays * DAY_MS;
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + refreshTtlMs),
      },
    });

    return {
      user: toAuthUser(user),
      accessToken,
      accessTokenExpiresIn: this.accessTtlSeconds,
      refreshToken,
      refreshTokenExpiresIn: refreshTtlMs / 1000,
    };
  }
}
