import type { Metadata } from 'next';
import { EditQuestion } from '@/features/questions/components/EditQuestion';

export const metadata: Metadata = { title: 'Soruyu düzenle · HMGS AI' };

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditQuestion id={id} />;
}
