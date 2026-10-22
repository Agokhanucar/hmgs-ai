import { queryOptions } from '@tanstack/react-query';
import { practiceApi } from './mock';

export const currentQuestionQuery = (subject: string) =>
  queryOptions({
    queryKey: ['practice', subject, 'current'],
    queryFn: () => practiceApi.getCurrentQuestion(subject),
    retry: false,
  });
