'use client';

import { Alert, Skeleton, Stack } from '@mantine/core';
import type { ReactNode } from 'react';
import { useCurrentUser } from '@/features/auth/queries';

/**
 * Hides editor pages from other roles. The gateway still enforces roles on every
 * request; this only avoids showing a page the user can't use.
 */
export function RequireEditor({ children }: { children: ReactNode }) {
  const { isPending, isEditor } = useCurrentUser();

  if (isPending) {
    return (
      <Stack>
        <Skeleton h={72} />
        <Skeleton h={320} />
      </Stack>
    );
  }
  if (!isEditor) {
    return (
      <Alert color="yellow" title="Bu sayfaya erişimin yok">
        Editör paneli yalnızca editör ve admin hesaplarına açık.
      </Alert>
    );
  }
  return children;
}
