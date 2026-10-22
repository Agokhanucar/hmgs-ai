import type { Metadata } from 'next';
import { ComingSoon } from '@/components/shell/ComingSoon';

export const metadata: Metadata = { title: 'Konu anlatımı · HMGS AI' };

export default function TopicsPage() {
  return (
    <ComingSoon
      title="Konu anlatımı"
      description="Anayasa Hukuku konuları, madde metinleriyle birlikte burada olacak. Henüz hazır değil."
    />
  );
}
