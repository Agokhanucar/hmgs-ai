import type { ReactNode } from 'react';
import { AppFrame } from '@/components/shell/AppFrame';

// "(student)" is a route group: it shares this layout but does not appear in the URL.
// TODO(auth): require a signed-in user once auth-service exists.
export default function StudentLayout({ children }: { children: ReactNode }) {
  return <AppFrame variant="student">{children}</AppFrame>;
}
