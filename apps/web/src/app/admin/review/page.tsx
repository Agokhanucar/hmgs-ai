import type { Metadata } from 'next';
import { ReviewView } from '@/features/review/components/ReviewView';

export const metadata: Metadata = { title: 'Onay kuyruğu · HMGS AI' };

export default function ReviewPage() {
  return <ReviewView />;
}
