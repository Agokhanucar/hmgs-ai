'use client';

import { Avatar, Menu, Skeleton, Text, UnstyledButton } from '@mantine/core';
import { IconLogout, IconUserExclamation } from '@tabler/icons-react';
import type { Role } from '@hmgs/contracts';
import { useCurrentUser, useLogout } from '@/features/auth/queries';

const ROLE_LABEL: Record<Role, string> = {
  student: 'Öğrenci',
  editor: 'Editör',
  admin: 'Admin',
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase('tr'))
    .join('');

/** Always offers "Çıkış yap" when a session might exist, even if the profile couldn't load. */
export function UserMenu() {
  const { user, isPending, isError } = useCurrentUser();
  const logout = useLogout();

  if (isPending) return <Skeleton circle h={34} w={34} />;
  if (!user && !isError) return null;

  return (
    <Menu position="bottom-end" width={260} shadow="md">
      <Menu.Target>
        <UnstyledButton aria-label="Hesap menüsü">
          <Avatar color={user ? 'navy' : 'yellow'} radius="xl" size={34}>
            {user ? initials(user.displayName) : <IconUserExclamation size={18} />}
          </Avatar>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>
          {user ? (
            <>
              <Text fz="sm" fw={600} c="var(--mantine-color-text)">
                {user.displayName}
              </Text>
              <Text fz="xs" c="dimmed" truncate>
                {user.email} · {ROLE_LABEL[user.role]}
              </Text>
            </>
          ) : (
            <Text fz="xs" c="dimmed">
              Hesap bilgilerin şu anda alınamıyor. Sunucu yanıt vermiyor olabilir.
            </Text>
          )}
        </Menu.Label>
        <Menu.Divider />
        <Menu.Item
          leftSection={<IconLogout size={16} />}
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          Çıkış yap
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
