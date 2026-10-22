import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { EDITOR_ROLES, type AuthUser, type LoginInput, type RegisterInput } from '@hmgs/contracts';
import { ApiError, apiFetch } from '@/lib/api';

export const meQuery = queryOptions({
  queryKey: ['auth', 'me'],
  // A 401 here (after the automatic refresh attempt) simply means "not signed in".
  queryFn: async (): Promise<AuthUser | null> => {
    try {
      return await apiFetch<AuthUser>('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  staleTime: 5 * 60_000,
  retry: false,
});

/** The signed-in user, or null. */
export function useCurrentUser() {
  const query = useQuery(meQuery);
  const user = query.data ?? null;
  return { ...query, user, isEditor: !!user && EDITOR_ROLES.includes(user.role) };
}

/** Only allow same-site relative paths, so ?next= can't send users to another site. */
export function safeNextPath(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
}

function useSignIn(path: '/auth/login' | '/auth/register') {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (input: { body: LoginInput | RegisterInput; next: string | null }) =>
      apiFetch<{ user: AuthUser }>(path, { method: 'POST', body: input.body, skipRefresh: true }),
    onSuccess: ({ user }, { next }) => {
      queryClient.setQueryData(meQuery.queryKey, user);
      router.replace(safeNextPath(next));
      router.refresh();
    },
  });
}

export const useLogin = () => useSignIn('/auth/login');
export const useRegister = () => useSignIn('/auth/register');

/** Deletes the session cookies via the web app itself (works even if the gateway is down). */
const clearLocalSession = () => fetch('/session/clear', { method: 'POST' }).catch(() => undefined);

function useLeaveSession() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return async (redirectTo: string) => {
    await clearLocalSession();
    // Drop every cached response: the next user must not see this user's data.
    queryClient.clear();
    router.replace(redirectTo);
    router.refresh();
  };
}

export function useLogout() {
  const leave = useLeaveSession();
  return useMutation({
    mutationFn: () => apiFetch<void>('/auth/logout', { method: 'POST', skipRefresh: true }),
    onSettled: () => leave('/login'),
  });
}

/**
 * On protected pages: if the server says we're not signed in (cookie left over from an
 * expired or revoked session), clean up and go to the login page instead of showing an
 * empty shell.
 */
export function useRedirectWhenSignedOut() {
  const { data, isPending, isError } = useQuery(meQuery);
  const pathname = usePathname();
  const leave = useLeaveSession();
  const signedOut = !isPending && !isError && data === null;

  useEffect(() => {
    if (signedOut) void leave(`/login?next=${encodeURIComponent(pathname)}`);
    // `leave` is left out on purpose (new function every render); signedOut/pathname are the triggers.
  }, [signedOut, pathname]);
}
