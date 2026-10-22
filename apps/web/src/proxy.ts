import { AUTH_COOKIES, EDITOR_ROLES, type Role } from '@hmgs/contracts';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Optimistic redirects only. This is for UX, not security: the proxy cannot verify the
 * token's signature (it doesn't hold the secret). The api-gateway enforces every rule.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const accessToken = request.cookies.get(AUTH_COOKIES.access)?.value;
  const hasSession = Boolean(accessToken ?? request.cookies.get(AUTH_COOKIES.session)?.value);
  const isAuthPage = pathname === '/login' || pathname === '/register';

  if (isAuthPage) {
    return hasSession ? redirect(request, '/dashboard') : NextResponse.next();
  }

  if (!hasSession) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  }

  // Role is only known while the access cookie lives; otherwise the admin page checks it.
  const role = accessToken ? readRole(accessToken) : null;
  if (pathname.startsWith('/admin') && role && !EDITOR_ROLES.includes(role)) {
    return redirect(request, '/dashboard');
  }

  return NextResponse.next();
}

function redirect(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.url));
}

/** Reads the role claim without verifying the signature (see the note above). */
function readRole(token: string): Role | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const role: unknown = (JSON.parse(json) as { role?: unknown }).role;
    return typeof role === 'string' ? (role as Role) : null;
  } catch {
    return null;
  }
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/practice/:path*',
    '/exams/:path*',
    '/topics/:path*',
    '/admin/:path*',
    '/login',
    '/register',
  ],
};
