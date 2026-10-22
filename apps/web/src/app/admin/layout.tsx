import type { ReactNode } from 'react';
import { AppFrame } from '@/components/shell/AppFrame';

// TODO(auth): allow only 'editor' and 'admin' roles once auth-service exists.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AppFrame variant="admin">{children}</AppFrame>;
}
