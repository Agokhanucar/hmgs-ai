'use client';

import { Button, type ButtonProps } from '@mantine/core';
import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * A Mantine Button that navigates with Next.js Link.
 * Server components can't pass `component={Link}` themselves (functions can't cross
 * the server → client boundary), so they use this instead.
 */
export function LinkButton({
  href,
  children,
  ...props
}: ButtonProps & { href: string; children: ReactNode }) {
  return (
    <Button component={Link} href={href} {...props}>
      {children}
    </Button>
  );
}
