export interface TopicProgress {
  id: string;
  name: string;
  /** Article range of the topic in the Constitution, e.g. "m. 101–137" */
  articles: string;
  /** Correct answer rate, 0–100 */
  accuracy: number;
}

export interface DailyActivity {
  day: string;
  solved: number;
}

export interface DashboardSummary {
  firstName: string;
  dateLabel: string;
  focusMessage: string;
  todaySet: {
    title: string;
    breakdown: string;
    estimatedMinutes: number;
    subjectSlug: string;
  };
  exam: { daysLeft: number; dateLabel: string };
  week: { solved: number; accuracy: number; streakDays: number };
  topics: TopicProgress[];
  activity: DailyActivity[];
}

export type TopicLevel = 'weak' | 'mid' | 'good';

/** Below 55% a topic counts as weak; this drives the "zayıf konu" recommendations. */
export function topicLevel(accuracy: number): TopicLevel {
  if (accuracy < 55) return 'weak';
  if (accuracy < 70) return 'mid';
  return 'good';
}
