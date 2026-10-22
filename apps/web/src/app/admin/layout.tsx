import type { ReactNode } from 'react';
import { AppFrame } from '@/components/shell/AppFrame';
import { RequireEditor } from '@/components/shell/RequireEditor';

// Access: proxy.ts redirects students away; RequireEditor covers the case where the
// role isn't known yet (expired access cookie). The gateway is the real enforcement.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppFrame variant="admin">
      <RequireEditor>{children}</RequireEditor>
    </AppFrame>
  );
}
