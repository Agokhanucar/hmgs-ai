import type { Citation } from '@/components/law/LawCitation';
import type { QuestionStatus } from '@/components/status/QuestionStatusBadge';

export interface ReviewItem {
  id: string;
  status: QuestionStatus;
  topic: string;
  createdAgo: string;
  text: string;
  options: string[];
  answerIndex: number;
  /** Explanation written by ai-service */
  aiExplanation: string;
  /** Article number the AI explanation refers to */
  citedArticle: number;
  /** Article retrieved from the law database (RAG) — the ground truth */
  citation: Citation;
  approvedBy?: string;
}

export interface ReviewQueue {
  items: ReviewItem[];
  publishedTotal: number;
}

/** The AI must cite the same article that retrieval returned; otherwise an editor has to fix it. */
export const hasSourceMismatch = (item: ReviewItem) => item.citedArticle !== item.citation.article;
