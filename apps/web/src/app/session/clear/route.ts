import { AUTH_COOKIES } from '@hmgs/contracts';
import { NextResponse } from 'next/server';

/**
 * Local fallback for signing out. Cookies are scoped by host, not port, so this
 * localhost:3000 route can delete the cookies the gateway (localhost:4000) wrote.
 * Used when the gateway can't be reached, so a user is never stuck in a dead session.
 */
export function POST(): NextResponse {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete({ name: AUTH_COOKIES.access, path: '/' });
  response.cookies.delete({ name: AUTH_COOKIES.session, path: '/' });
  response.cookies.delete({ name: AUTH_COOKIES.refresh, path: '/api/v1/auth' });
  return response;
}
