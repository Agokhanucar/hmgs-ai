import type { Metadata } from 'next';
import { QuestionForm } from '@/features/questions/components/QuestionForm';

export const metadata: Metadata = { title: 'Yeni soru · HMGS AI' };

export default function NewQuestionPage() {
  return <QuestionForm />;
}
