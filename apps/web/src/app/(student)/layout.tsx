import type { ReactNode } from 'react';
import { AppFrame } from '@/components/shell/AppFrame';

// "(student)" is a route group: it shares this layout but does not appear in the URL.
// Signed-out visitors are redirected to /login by src/proxy.ts.
export default function StudentLayout({ children }: { children: ReactNode }) {
  return <AppFrame variant="student">{children}</AppFrame>;
}
