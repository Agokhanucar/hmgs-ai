'use client';

import { Anchor, AppShell, Badge, Burger, Group, NavLink, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useCurrentUser, useRedirectWhenSignedOut } from '@/features/auth/queries';
import { reviewQueueQuery } from '@/features/review/queries';
import { BottomTabBar } from './BottomTabBar';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { UserMenu } from './UserMenu';
import { EDITOR_NAV, STUDENT_NAV, isActive, type NavItem } from './nav-items';
import classes from './shell.module.css';

interface Props {
  children: ReactNode;
  /** 'student' shows the bottom tab bar on phones; 'admin' uses a wider content column */
  variant: 'student' | 'admin';
}

function NavSection({
  title,
  items,
  pathname,
  badges,
  onNavigate,
}: {
  title: string;
  items: NavItem[];
  pathname: string;
  badges?: Record<string, number>;
  onNavigate: () => void;
}) {
  return (
    <Stack gap={2}>
      <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em" px="sm" pb={4}>
        {title}
      </Text>
      {items.map((item) => {
        const count = badges?.[item.href];
        return (
          <NavLink
            key={item.href}
            component={Link}
            href={item.href}
            label={item.label}
            leftSection={<item.icon size={18} stroke={1.7} />}
            rightSection={
              item.soon ? (
                <Text fz="xs" c="dimmed">
                  yakında
                </Text>
              ) : count ? (
                <Badge size="sm" color="bordo" variant="light" circle>
                  {count}
                </Badge>
              ) : null
            }
            active={isActive(pathname, item)}
            disabled={item.soon}
            onClick={onNavigate}
          />
        );
      })}
    </Stack>
  );
}

export function AppFrame({ children, variant }: Props) {
  const pathname = usePathname();
  const [opened, { toggle, close }] = useDisclosure();
  const { isEditor } = useCurrentUser();
  useRedirectWhenSignedOut();
  // Same query as the review screen: TanStack Query shares the cached result.
  const { data: queue } = useQuery({ ...reviewQueueQuery, enabled: isEditor });
  const draftCount = queue?.items.filter((item) => item.status === 'draft').length ?? 0;

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: 248, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
    >
      <AppShell.Header px="md">
        <Group h="100%" justify="space-between">
          <Group gap="sm">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label="Menüyü aç"
            />
            <Anchor component={Link} href="/" underline="never" c="inherit">
              <Group gap={6} align="baseline">
                <Text ff="heading" fw={700} fz="lg">
                  HMGS AI
                </Text>
                <Text ff="monospace" fz="xs" c="bordo">
                  Anayasa
                </Text>
              </Group>
            </Anchor>
          </Group>
          <Group gap="xs">
            <ColorSchemeToggle />
            <UserMenu />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <Stack gap="lg">
          <NavSection title="Çalışma" items={STUDENT_NAV} pathname={pathname} onNavigate={close} />
          {isEditor && (
            <NavSection
              title="Editör"
              items={EDITOR_NAV}
              pathname={pathname}
              badges={{ '/admin/review': draftCount }}
              onNavigate={close}
            />
          )}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main
        className={`${classes.main} ${variant === 'student' ? classes.withTabBar : ''}`}
      >
        <div className={`${classes.content} ${variant === 'admin' ? classes.wide : ''}`}>
          {children}
        </div>
      </AppShell.Main>

      {variant === 'student' && <BottomTabBar />}
    </AppShell>
  );
}
