import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  EVENTS,
  type AnswerInput,
  type AnswerResultDto,
  type AnswerSubmittedEvent,
  type PracticeQuestionDto,
} from '@hmgs/contracts';
import { rpcError } from '../common/rpc.js';
import { EVENTS_CLIENT } from '../events/events.module.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { lawNameOf, questionInclude, toBase, toCitations } from '../questions/question.mapper.js';

@Injectable()
export class PracticeService {
  private readonly logger = new Logger(PracticeService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(EVENTS_CLIENT) private readonly events: ClientProxy,
  ) {}

  /**
   * A random published question the student hasn't seen in this session.
   * The answer key and explanation are NOT included: they come only after answering.
   */
  async next(subjectSlug: string, excludeIds: string[]): Promise<PracticeQuestionDto | null> {
    const where = {
      status: 'published' as const,
      topic: { subject: { slug: subjectSlug } },
    };
    const [total, candidates] = await Promise.all([
      this.prisma.question.count({ where }),
      this.prisma.question.findMany({
        where: { ...where, id: { notIn: excludeIds } },
        select: { id: true },
      }),
    ]);
    if (total === 0 && !(await this.prisma.subject.findUnique({ where: { slug: subjectSlug } }))) {
      throw rpcError(404, 'Ders bulunamadı.');
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (!pick) return null;

    const row = await this.prisma.question.findUniqueOrThrow({
      where: { id: pick.id },
      include: questionInclude,
    });
    return {
      ...toBase(row),
      approvedBy: row.approvedByName,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      totalInSubject: total,
    };
  }

  /** Checks the answer on the server and announces it for progress tracking. */
  async check(userId: string, answer: AnswerInput): Promise<AnswerResultDto> {
    const row = await this.prisma.question.findUnique({
      where: { id: answer.questionId },
      include: questionInclude,
    });
    if (!row || row.status !== 'published') throw rpcError(404, 'Soru bulunamadı.');

    const isCorrect = row.correctKey === answer.selectedKey;
    const event: AnswerSubmittedEvent = {
      eventId: randomUUID(),
      occurredAt: new Date().toISOString(),
      version: 1,
      userId,
      questionId: row.id,
      subjectSlug: row.topic.subject.slug,
      topicId: row.topicId,
      selectedKey: answer.selectedKey,
      isCorrect,
    };
    // Fire-and-forget: a missing listener must never break answering.
    this.events.emit(EVENTS.answerSubmitted, event).subscribe({
      error: (error: unknown) =>
        this.logger.warn(`answer.submitted not published: ${String(error)}`),
    });

    return {
      questionId: row.id,
      selectedKey: answer.selectedKey,
      correctKey: row.correctKey as AnswerResultDto['correctKey'],
      isCorrect,
      explanation: row.explanation,
      citations: toCitations(row),
      lawName: lawNameOf(row),
    };
  }
}
