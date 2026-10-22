import type { Citation } from '@/components/law/LawCitation';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface PracticeQuestion {
  id: string;
  subjectName: string;
  topicName: string;
  position: number;
  total: number;
  difficulty: 'kolay' | 'orta' | 'zor';
  text: string;
  /** Negative word in the stem ("yer almaz"); exam convention is to underline it */
  negativeTerm?: string;
  options: { key: OptionKey; text: string }[];
  correctKey: OptionKey;
  explanation: string;
  citations: Citation[];
  source: string;
  approvedBy: string;
  approvedAt: string;
  /** Shown after a wrong answer */
  reviewTip: { text: string; topicTitle: string };
}
