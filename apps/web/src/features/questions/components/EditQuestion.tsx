'use client';

import { Alert, Skeleton, Stack } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { LinkButton } from '@/components/LinkButton';
import { questionQuery } from '@/features/review/queries';
import { QuestionForm } from './QuestionForm';

export function EditQuestion({ id }: { id: string }) {
  const { data: question, isPending, error } = useQuery(questionQuery(id));

  if (isPending) return <Skeleton h={480} />;
  if (error) return <Alert color="red">{error.message}</Alert>;
  if (question.status === 'published') {
    return (
      <Stack gap="md" align="flex-start">
        <Alert color="yellow" title="Yayındaki soru düzenlenemez">
          Öğrencilerin çözdüğü bir soruyu değiştirmek istatistikleri bozar. Yayından kaldırma
          özelliği eklenince bu soru düzenlenebilecek.
        </Alert>
        <LinkButton href="/admin/review" variant="default">
          Onay kuyruğuna dön
        </LinkButton>
      </Stack>
    );
  }
  // key: reset the form if the question is reloaded with new data
  return <QuestionForm key={question.updatedAt} question={question} />;
}
