import {
  LAWS,
  type Citation,
  type LawCode,
  type OptionKey,
  type QuestionDto,
} from '@hmgs/contracts';
import type { Prisma } from '../generated/prisma/client.js';

/** Everything needed to build any question DTO. */
export const questionInclude = {
  topic: { include: { subject: true } },
  options: { orderBy: { key: 'asc' } },
  citations: { orderBy: { order: 'asc' } },
} as const satisfies Prisma.QuestionInclude;

export type QuestionRow = Prisma.QuestionGetPayload<{ include: typeof questionInclude }>;

export const toCitations = (row: QuestionRow): Citation[] =>
  row.citations.map((citation) => ({
    law: citation.law as LawCode,
    article: citation.article,
    quote: citation.quote,
  }));

export const lawNameOf = (row: QuestionRow): string =>
  LAWS[row.topic.subject.lawCode as LawCode]?.name ?? row.topic.subject.lawCode;

export function toBase(row: QuestionRow) {
  return {
    id: row.id,
    subject: { slug: row.topic.subject.slug, name: row.topic.subject.name },
    topic: { id: row.topic.id, name: row.topic.name },
    difficulty: row.difficulty,
    stem: row.stem,
    negativeTerm: row.negativeTerm,
    options: row.options.map((option) => ({ key: option.key as OptionKey, text: option.text })),
  };
}

export function toQuestionDto(row: QuestionRow): QuestionDto {
  return {
    ...toBase(row),
    status: row.status,
    correctKey: row.correctKey as OptionKey,
    explanation: row.explanation,
    citations: toCitations(row),
    createdBy: { id: row.createdById, name: row.createdByName },
    approvedBy:
      row.approvedById && row.approvedByName
        ? { id: row.approvedById, name: row.approvedByName }
        : null,
    approvedAt: row.approvedAt?.toISOString() ?? null,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    rejectionReason: row.rejectionReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
