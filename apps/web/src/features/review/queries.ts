import { notifications } from '@mantine/notifications';
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  QuestionDto,
  QuestionInput,
  QuestionQueueDto,
  ReviewAction,
  SubjectDto,
} from '@hmgs/contracts';
import { apiFetch } from '@/lib/api';

export const reviewKeys = {
  all: ['admin', 'questions'] as const,
  queue: () => [...reviewKeys.all, 'queue'] as const,
  detail: (id: string) => [...reviewKeys.all, 'detail', id] as const,
};

/** Drafts and approved questions waiting for an editor, plus counts per status. */
export const reviewQueueQuery = queryOptions({
  queryKey: reviewKeys.queue(),
  queryFn: () => apiFetch<QuestionQueueDto>('/admin/questions'),
  staleTime: 0,
});

export const questionQuery = (id: string) =>
  queryOptions({
    queryKey: reviewKeys.detail(id),
    queryFn: () => apiFetch<QuestionDto>(`/admin/questions/${id}`),
  });

export const subjectsQuery = queryOptions({
  queryKey: ['subjects'],
  queryFn: () => apiFetch<SubjectDto[]>('/subjects'),
  staleTime: 60 * 60_000,
});

const SUCCESS_MESSAGE: Record<ReviewAction, string> = {
  approve: 'Soru onaylandı. Yayınlanmayı bekliyor.',
  publish: 'Soru yayınlandı. Öğrenciler artık çözebilir.',
  reject: 'Soru reddedildi. Yazar düzenleyip tekrar gönderebilir.',
};

/** approve / publish / reject, then refresh every admin question view. */
export function useReviewAction(action: ReviewAction) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      apiFetch<QuestionDto>(`/admin/questions/${id}/${action}`, {
        method: 'POST',
        body: action === 'reject' ? { reason } : {},
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      notifications.show({ message: SUCCESS_MESSAGE[action], color: 'green' });
    },
    onError: (error) => notifications.show({ message: error.message, color: 'red' }),
  });
}

/** Creates a new draft, or saves edits (which send the question back to draft). */
export function useSaveQuestion(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: QuestionInput) =>
      apiFetch<QuestionDto>(id ? `/admin/questions/${id}` : '/admin/questions', {
        method: id ? 'PUT' : 'POST',
        body: input,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      notifications.show({
        message: id
          ? 'Değişiklikler kaydedildi. Soru tekrar onay bekliyor.'
          : 'Soru taslak olarak kaydedildi. Başka bir editörün onayını bekliyor.',
        color: 'green',
      });
    },
  });
}
