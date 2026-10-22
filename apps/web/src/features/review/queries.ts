import { notifications } from '@mantine/notifications';
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewApi } from './mock';

export const reviewQueueQuery = queryOptions({
  queryKey: ['review', 'queue'],
  queryFn: reviewApi.getQueue,
  staleTime: 0,
});

type ReviewAction = 'approve' | 'publish' | 'reject' | 'fixCitation';

const SUCCESS_MESSAGE: Record<ReviewAction, string> = {
  approve: 'Soru onaylandı. Yayınlanmayı bekliyor.',
  publish: 'Soru yayınlandı. Öğrenciler artık görebilir.',
  reject: 'Soru reddedildi ve kuyruktan çıkarıldı.',
  fixCitation: 'Atıf düzeltildi. Artık onaylayabilirsin.',
};

/** Runs one editorial action, then refetches the queue so every view stays in sync. */
export function useReviewAction(action: ReviewAction) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewApi[action](id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reviewQueueQuery.queryKey });
      notifications.show({ message: SUCCESS_MESSAGE[action], color: 'green' });
    },
    onError: (error) => {
      notifications.show({ message: error.message, color: 'red' });
    },
  });
}
