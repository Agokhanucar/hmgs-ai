import { z } from 'zod';

export const ROLES = ['student', 'editor', 'admin'] as const;
export const roleSchema = z.enum(ROLES);
export type Role = z.infer<typeof roleSchema>;

/** Roles allowed to use the editor panel (/admin). */
export const EDITOR_ROLES: readonly Role[] = ['editor', 'admin'];

// Messages are Turkish because they are shown to users as form errors.
const email = z.email('Geçerli bir e-posta adresi gir.').trim().toLowerCase();
const password = z
  .string()
  .min(8, 'Şifre en az 8 karakter olmalı.')
  .max(128, 'Şifre en fazla 128 karakter olabilir.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Şifreni gir.'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email,
  password,
  displayName: z
    .string()
    .trim()
    .min(2, 'Adın en az 2 karakter olmalı.')
    .max(60, 'Adın en fazla 60 karakter olabilir.'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const authUserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  displayName: z.string(),
  role: roleSchema,
});
export type AuthUser = z.infer<typeof authUserSchema>;

/** Claims inside the access token (JWT). Kept small: it travels with every request. */
export const accessTokenPayloadSchema = z.object({
  sub: z.uuid(),
  email: z.email(),
  role: roleSchema,
  name: z.string(),
});
export type AccessTokenPayload = z.infer<typeof accessTokenPayloadSchema>;

/** What auth-service returns to the gateway after login/register/refresh. Never sent to browsers. */
export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresIn: number;
}

export const refreshRequestSchema = z.object({ refreshToken: z.string().min(1) });
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

export const userIdRequestSchema = z.object({ userId: z.uuid() });
export type UserIdRequest = z.infer<typeof userIdRequestSchema>;

/** auth-service signs access tokens with these; the gateway rejects tokens without them. */
export const JWT_ISSUER = 'hmgs-auth-service';
export const JWT_AUDIENCE = 'hmgs-api';

/**
 * Cookies set by the gateway.
 * - access: httpOnly JWT, sent with every API call.
 * - refresh: httpOnly opaque token, only sent to /api/v1/auth.
 * - session: NOT httpOnly, no secret inside. Lets the web app's proxy know a session
 *   probably exists (for redirects) after the short-lived access cookie expired.
 */
export const AUTH_COOKIES = {
  access: 'hmgs_access',
  refresh: 'hmgs_refresh',
  session: 'hmgs_session',
} as const;

/** Request/response patterns served by auth-service. */
export const AUTH_PATTERNS = {
  register: 'auth-service.user.register',
  login: 'auth-service.user.login',
  me: 'auth-service.user.get',
  refresh: 'auth-service.session.refresh',
  logout: 'auth-service.session.revoke',
} as const;
