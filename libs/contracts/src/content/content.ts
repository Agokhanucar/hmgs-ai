import { z } from 'zod';
import { roleSchema } from '../auth/auth.js';

/** HMGS questions have four options (A–D). Change here if the exam format changes. */
export const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;
export const optionKeySchema = z.enum(OPTION_KEYS, {
  message: `Geçerli bir şık seç (${OPTION_KEYS.join(', ')}).`,
});
export type OptionKey = z.infer<typeof optionKeySchema>;

export const difficultySchema = z.enum(['easy', 'medium', 'hard']);
export type Difficulty = z.infer<typeof difficultySchema>;

/** taslak → onaylı → yayında; rejected questions can be edited back into a draft. */
export const questionStatusSchema = z.enum(['draft', 'approved', 'published', 'rejected']);
export type QuestionStatus = z.infer<typeof questionStatusSchema>;

/** Laws we can cite. Only the Constitution for now (2709 sayılı Anayasa, articles 1–177). */
export const LAWS = {
  AY: { name: '2709 sayılı Türkiye Cumhuriyeti Anayasası', maxArticle: 177 },
} as const;
export const lawCodeSchema = z.enum(['AY']);
export type LawCode = z.infer<typeof lawCodeSchema>;

// ---------- Input (editor form → gateway → content-service) ----------

export const citationInputSchema = z.object({
  law: lawCodeSchema,
  article: z.coerce
    .number({ message: 'Madde numarası gir.' })
    .int('Madde numarası tam sayı olmalı.')
    .min(1, 'Madde numarası 1 ile 177 arasında olmalı.')
    .max(LAWS.AY.maxArticle, 'Madde numarası 1 ile 177 arasında olmalı.'),
  quote: z
    .string()
    .trim()
    .min(5, 'Maddenin ilgili metnini aynen yapıştır.')
    .max(2000, 'Alıntı en fazla 2000 karakter olabilir.'),
});
export type CitationInput = z.infer<typeof citationInputSchema>;

export const questionInputSchema = z
  .object({
    topicId: z.uuid('Bir konu seç.'),
    difficulty: difficultySchema,
    stem: z
      .string()
      .trim()
      .min(15, 'Soru metni en az 15 karakter olmalı.')
      .max(1500, 'Soru metni en fazla 1500 karakter olabilir.'),
    /** Negative word in the stem ("yer almaz"), underlined like in printed exams. Optional. */
    negativeTerm: z.string().trim().max(40, 'En fazla 40 karakter.').default(''),
    options: z
      .array(
        z.object({
          key: optionKeySchema,
          text: z.string().trim().min(1, 'Şık boş olamaz.').max(500, 'Şık en fazla 500 karakter.'),
        }),
      )
      .length(OPTION_KEYS.length, `Tam ${OPTION_KEYS.length} şık olmalı.`),
    correctKey: optionKeySchema,
    explanation: z
      .string()
      .trim()
      .min(30, 'Açıklama en az 30 karakter olmalı.')
      .max(4000, 'Açıklama en fazla 4000 karakter olabilir.'),
    // Content rule: no explanation without the law article it relies on.
    citations: z
      .array(citationInputSchema)
      .min(1, 'En az bir dayanak madde ekle.')
      .max(5, 'En fazla 5 dayanak madde eklenebilir.'),
  })
  .superRefine((value, ctx) => {
    value.options.forEach((option, index) => {
      if (option.key !== OPTION_KEYS[index]) {
        ctx.addIssue({
          code: 'custom',
          path: ['options', index, 'key'],
          message: `Şıklar ${OPTION_KEYS.join(', ')} sırasında olmalı.`,
        });
      }
    });
    const texts = value.options.map((option) => option.text.toLocaleLowerCase('tr'));
    if (new Set(texts).size !== texts.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'İki şık aynı olamaz.' });
    }
    if (value.negativeTerm && !value.stem.includes(value.negativeTerm)) {
      ctx.addIssue({
        code: 'custom',
        path: ['negativeTerm'],
        message: 'Bu ifade soru metninde aynen geçmeli.',
      });
    }
  });
export type QuestionInput = z.input<typeof questionInputSchema>;
export type ValidQuestionInput = z.output<typeof questionInputSchema>;

export const reviewActionSchema = z.enum(['approve', 'publish', 'reject']);
export type ReviewAction = z.infer<typeof reviewActionSchema>;

export const rejectInputSchema = z.object({
  reason: z
    .string({ message: 'Reddetme sebebini yaz.' })
    .trim()
    .min(5, 'Reddetme sebebini yaz.')
    .max(500, 'Sebep en fazla 500 karakter olabilir.'),
});

export const answerInputSchema = z.object({
  questionId: z.uuid(),
  selectedKey: optionKeySchema,
});
export type AnswerInput = z.infer<typeof answerInputSchema>;

// ---------- Output ----------

export interface Citation {
  law: LawCode;
  article: number;
  quote: string;
}

export interface PersonRef {
  id: string;
  name: string;
}

export interface TopicDto {
  id: string;
  slug: string;
  name: string;
  articleFrom: number;
  articleTo: number;
}

export interface SubjectDto {
  id: string;
  slug: string;
  name: string;
  lawCode: LawCode;
  lawName: string;
  topics: TopicDto[];
}

interface QuestionBase {
  id: string;
  subject: { slug: string; name: string };
  topic: { id: string; name: string };
  difficulty: Difficulty;
  stem: string;
  negativeTerm: string;
  options: { key: OptionKey; text: string }[];
}

/** Full question for editors, including the answer key. */
export interface QuestionDto extends QuestionBase {
  status: QuestionStatus;
  correctKey: OptionKey;
  explanation: string;
  citations: Citation[];
  createdBy: PersonRef;
  approvedBy: PersonRef | null;
  approvedAt: string | null;
  publishedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionQueueDto {
  items: QuestionDto[];
  counts: Record<QuestionStatus, number>;
}

/** What a student sees before answering: no answer key, no explanation. */
export interface PracticeQuestionDto extends QuestionBase {
  approvedBy: string | null;
  publishedAt: string | null;
  /** Published questions in this subject, for the progress bar */
  totalInSubject: number;
}

export interface AnswerResultDto {
  questionId: string;
  selectedKey: OptionKey;
  correctKey: OptionKey;
  isCorrect: boolean;
  explanation: string;
  citations: Citation[];
  lawName: string;
}

// ---------- NATS ----------

/** Who is acting; the gateway fills this from the verified access token. */
export const actorSchema = z.object({ id: z.uuid(), name: z.string(), role: roleSchema });
export type Actor = z.infer<typeof actorSchema>;

export const CONTENT_PATTERNS = {
  listSubjects: 'content-service.subject.list',
  listQuestions: 'content-service.question.list',
  getQuestion: 'content-service.question.get',
  createQuestion: 'content-service.question.create',
  updateQuestion: 'content-service.question.update',
  reviewQuestion: 'content-service.question.review',
  nextPracticeQuestion: 'content-service.practice.next',
  checkAnswer: 'content-service.practice.check',
} as const;

export const listQuestionsRequestSchema = z.object({
  status: questionStatusSchema.optional(),
});
export const getQuestionRequestSchema = z.object({ id: z.uuid() });
export const createQuestionRequestSchema = z.object({
  actor: actorSchema,
  input: questionInputSchema,
});
export const updateQuestionRequestSchema = z.object({
  id: z.uuid(),
  actor: actorSchema,
  input: questionInputSchema,
});
export const reviewQuestionRequestSchema = z.object({
  id: z.uuid(),
  actor: actorSchema,
  action: reviewActionSchema,
  reason: z.string().trim().max(500).optional(),
});
export const nextPracticeRequestSchema = z.object({
  subjectSlug: z.string().min(1),
  excludeIds: z.array(z.uuid()).max(500).default([]),
});
export const checkAnswerRequestSchema = z.object({
  userId: z.uuid(),
  answer: answerInputSchema,
});
