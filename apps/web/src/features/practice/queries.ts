import { queryOptions, useMutation } from '@tanstack/react-query';
import type { AnswerInput, AnswerResultDto, PracticeQuestionDto } from '@hmgs/contracts';
import { apiFetch } from '@/lib/api';

/**
 * Next unseen published question of a subject (null when all are done).
 * The key includes the seen count so each "Sonraki soru" fetches a new one, while
 * a window refocus doesn't swap the question the student is reading.
 */
export const nextQuestionQuery = (subject: string, seenIds: string[]) =>
  queryOptions({
    queryKey: ['practice', subject, 'next', seenIds.length],
    queryFn: () =>
      apiFetch<PracticeQuestionDto | null>(`/practice/${subject}/next`, {
        method: 'POST',
        body: { excludeIds: seenIds },
      }),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });

/** The server checks the answer; the browser never receives the answer key in advance. */
export const useCheckAnswer = () =>
  useMutation({
    mutationFn: (answer: AnswerInput) =>
      apiFetch<AnswerResultDto>('/practice/answers', { method: 'POST', body: answer }),
  });
