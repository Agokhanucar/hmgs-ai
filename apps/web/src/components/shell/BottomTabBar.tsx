'use client';

import { Box } from '@mantine/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { STUDENT_NAV, isActive } from './nav-items';
import classes from './shell.module.css';

/** Phone-only student navigation; the desktop uses the sidebar instead. */
export function BottomTabBar() {
  const pathname = usePathname();
  return (
    <Box component="nav" aria-label="Alt menü" hiddenFrom="sm" className={classes.tabBar}>
      {STUDENT_NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={classes.tab}
          data-active={isActive(pathname, item) || undefined}
          aria-current={isActive(pathname, item) ? 'page' : undefined}
        >
          <item.icon size={20} stroke={1.7} />
          {item.shortLabel ?? item.label}
        </Link>
      ))}
    </Box>
  );
}
