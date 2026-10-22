import { mockResponse } from '@/lib/mock';
import type { DashboardSummary } from './types';

const summary: DashboardSummary = {
  firstName: 'Elif',
  dateLabel: 'Perşembe, 22 Ekim',
  focusMessage: 'Bu hafta en çok Yürütme konusunda zorlandın. Bugünkü setin o konudan başlıyor.',
  todaySet: {
    title: '20 soruluk karma set',
    breakdown: '8 soru Yürütme, 6 soru Yargı, 6 soru tekrar.',
    estimatedMinutes: 25,
    subjectSlug: 'constitutional-law',
  },
  exam: { daysLeft: 74, dateLabel: '4 Ocak 2027' },
  week: { solved: 142, accuracy: 71, streakDays: 6 },
  topics: [
    { id: 'executive', name: 'Yürütme', articles: 'm. 101–137', accuracy: 48 },
    { id: 'judiciary', name: 'Yargı', articles: 'm. 138–160', accuracy: 63 },
    { id: 'legislative', name: 'Yasama', articles: 'm. 75–100', accuracy: 76 },
    { id: 'rights', name: 'Temel hak ve ödevler', articles: 'm. 12–74', accuracy: 79 },
    { id: 'general', name: 'Genel esaslar', articles: 'm. 1–11', accuracy: 88 },
  ],
  activity: [
    { day: 'Cum', solved: 18 },
    { day: 'Cmt', solved: 24 },
    { day: 'Paz', solved: 12 },
    { day: 'Pzt', solved: 30 },
    { day: 'Sal', solved: 0 },
    { day: 'Çar', solved: 36 },
    { day: 'Per', solved: 22 },
  ],
};

export const dashboardApi = {
  getSummary: () => mockResponse(summary),
};
