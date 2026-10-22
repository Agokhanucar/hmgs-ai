import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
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

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: () => apiFetch<void>('/auth/logout', { method: 'POST', skipRefresh: true }),
    onSettled: () => {
      // Drop every cached response: the next user must not see this user's data.
      queryClient.clear();
      router.replace('/login');
      router.refresh();
    },
  });
}
