import { AUTH_COOKIES, type AuthSession } from '@hmgs/contracts';
import type { CookieOptions, Response } from 'express';

/** The refresh cookie only travels to the auth endpoints, never to the rest of the API. */
export const REFRESH_COOKIE_PATH = '/api/v1/auth';

const base = (secure: boolean): CookieOptions => ({
  httpOnly: true,
  secure,
  // Lax: not sent on cross-site POSTs, which blocks CSRF for our state-changing requests.
  sameSite: 'lax',
});

export function setSessionCookies(res: Response, session: AuthSession, secure: boolean): void {
  res.cookie(AUTH_COOKIES.access, session.accessToken, {
    ...base(secure),
    path: '/',
    maxAge: session.accessTokenExpiresIn * 1000,
  });
  res.cookie(AUTH_COOKIES.refresh, session.refreshToken, {
    ...base(secure),
    path: REFRESH_COOKIE_PATH,
    maxAge: session.refreshTokenExpiresIn * 1000,
  });
  // Readable marker, no secret: tells the web app a session exists after the access cookie expires.
  res.cookie(AUTH_COOKIES.session, '1', {
    ...base(secure),
    httpOnly: false,
    path: '/',
    maxAge: session.refreshTokenExpiresIn * 1000,
  });
}

export function clearSessionCookies(res: Response, secure: boolean): void {
  res.clearCookie(AUTH_COOKIES.access, { ...base(secure), path: '/' });
  res.clearCookie(AUTH_COOKIES.refresh, { ...base(secure), path: REFRESH_COOKIE_PATH });
  res.clearCookie(AUTH_COOKIES.session, { ...base(secure), httpOnly: false, path: '/' });
}
