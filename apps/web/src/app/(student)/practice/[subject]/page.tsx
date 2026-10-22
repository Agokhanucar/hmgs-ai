import type { Metadata } from 'next';
import { PracticeView } from '@/features/practice/components/PracticeView';

export const metadata: Metadata = { title: 'Soru çöz · HMGS AI' };

// [subject] is a dynamic segment: /practice/constitutional-law → subject = "constitutional-law"
export default async function PracticePage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  return <PracticeView subject={subject} />;
}
