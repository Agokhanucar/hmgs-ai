import type { Metadata } from 'next';
import { ComingSoon } from '@/components/shell/ComingSoon';

export const metadata: Metadata = { title: 'Denemeler · HMGS AI' };

export default function ExamsPage() {
  return (
    <ComingSoon
      title="Denemeler"
      description="Süreli deneme sınavları burada olacak. Henüz hazır değil."
    />
  );
}
