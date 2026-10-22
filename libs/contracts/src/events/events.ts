import { z } from 'zod';

/**
 * Service-to-service events (fire-and-forget, published with `emit`).
 * Convention: `<entity>.<past-tense-verb>` and a versioned payload schema.
 * answer.submitted is final (v1); question.approved is still a draft.
 */
export const EVENTS = {
  answerSubmitted: 'answer.submitted',
  questionApproved: 'question.approved',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

const eventEnvelope = z.object({
  eventId: z.uuid(),
  occurredAt: z.iso.datetime(),
  version: z.literal(1),
});

/** Published by content-service after it checks a student's answer. */
export const answerSubmittedSchema = eventEnvelope.extend({
  userId: z.uuid(),
  questionId: z.uuid(),
  subjectSlug: z.string(),
  topicId: z.uuid(),
  selectedKey: z.string(),
  isCorrect: z.boolean(),
});
export type AnswerSubmittedEvent = z.infer<typeof answerSubmittedSchema>;

export const questionApprovedSchema = eventEnvelope.extend({
  questionId: z.uuid(),
  topicId: z.uuid(),
  approvedBy: z.uuid(),
});
export type QuestionApprovedEvent = z.infer<typeof questionApprovedSchema>;
