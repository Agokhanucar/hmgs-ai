import { queryOptions } from '@tanstack/react-query';
import { dashboardApi } from './mock';

export const dashboardSummaryQuery = queryOptions({
  queryKey: ['dashboard', 'summary'],
  queryFn: dashboardApi.getSummary,
});
