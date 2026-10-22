import { Injectable } from '@nestjs/common';
import {
  LAWS,
  type Actor,
  type QuestionDto,
  type QuestionQueueDto,
  type QuestionStatus,
  type ReviewAction,
  type ValidQuestionInput,
} from '@hmgs/contracts';
import { rpcError } from '../common/rpc.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { questionInclude, toQuestionDto, type QuestionRow } from './question.mapper.js';

const STATUSES: QuestionStatus[] = ['draft', 'approved', 'published', 'rejected'];

/**
 * Editorial workflow. Allowed transitions:
 *   draft ──approve──▶ approved ──publish──▶ published
 *   draft/approved ──reject──▶ rejected ──(edit)──▶ draft
 * Editing an approved question sends it back to draft: it must be reviewed again.
 */
@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(status?: QuestionStatus): Promise<QuestionQueueDto> {
    const [rows, grouped] = await Promise.all([
      this.prisma.question.findMany({
        where: status ? { status } : { status: { in: ['draft', 'approved'] } },
        include: questionInclude,
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
      this.prisma.question.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<
      QuestionStatus,
      number
    >;
    for (const group of grouped) counts[group.status] = group._count._all;
    return { items: rows.map(toQuestionDto), counts };
  }

  async get(id: string): Promise<QuestionDto> {
    return toQuestionDto(await this.find(id));
  }

  async create(actor: Actor, input: ValidQuestionInput): Promise<QuestionDto> {
    await this.assertTopicFitsCitations(input);
    const row = await this.prisma.question.create({
      data: {
        ...this.questionData(input),
        createdById: actor.id,
        createdByName: actor.name,
        options: { create: input.options },
        citations: { create: input.citations.map((citation, order) => ({ ...citation, order })) },
      },
      include: questionInclude,
    });
    return toQuestionDto(row);
  }

  /** Any editor may edit; authorship stays with the original author (actor kept for a future audit log). */
  async update(id: string, _actor: Actor, input: ValidQuestionInput): Promise<QuestionDto> {
    const current = await this.find(id);
    if (current.status === 'published') {
      throw rpcError(409, 'Yayındaki bir soru düzenlenemez. Önce yayından kaldırılmalı.');
    }
    await this.assertTopicFitsCitations(input);

    // Replace options and citations in one transaction; the edit makes it a fresh draft.
    const [, , , row] = await this.prisma.$transaction([
      this.prisma.questionOption.deleteMany({ where: { questionId: id } }),
      this.prisma.questionCitation.deleteMany({ where: { questionId: id } }),
      this.prisma.question.update({
        where: { id },
        data: {
          ...this.questionData(input),
          status: 'draft',
          approvedById: null,
          approvedByName: null,
          approvedAt: null,
          rejectionReason: null,
          options: { create: input.options },
          citations: {
            create: input.citations.map((citation, order) => ({ ...citation, order })),
          },
        },
      }),
      this.prisma.question.findUniqueOrThrow({ where: { id }, include: questionInclude }),
    ]);
    return toQuestionDto(row);
  }

  async review(
    id: string,
    actor: Actor,
    action: ReviewAction,
    reason?: string,
  ): Promise<QuestionDto> {
    const current = await this.find(id);
    const data = this.transition(current, actor, action, reason);

    // Guard against two editors acting at once: only update if the status is still what we saw.
    const { count } = await this.prisma.question.updateMany({
      where: { id, status: current.status },
      data,
    });
    if (count !== 1)
      throw rpcError(409, 'Soru bu sırada başka biri tarafından değiştirildi. Sayfayı yenile.');
    return this.get(id);
  }

  private transition(
    current: QuestionRow,
    actor: Actor,
    action: ReviewAction,
    reason?: string,
  ): Prisma.QuestionUpdateManyMutationInput {
    switch (action) {
      case 'approve':
        if (current.status !== 'draft')
          throw rpcError(409, 'Yalnızca taslak sorular onaylanabilir.');
        // Four-eyes principle: legal content needs a second person to check it.
        if (current.createdById === actor.id) {
          throw rpcError(403, 'Kendi yazdığın soruyu onaylayamazsın. Başka bir editör onaylamalı.');
        }
        return {
          status: 'approved',
          approvedById: actor.id,
          approvedByName: actor.name,
          approvedAt: new Date(),
        };
      case 'publish':
        if (current.status !== 'approved') {
          throw rpcError(409, 'Yalnızca onaylı sorular yayınlanabilir.');
        }
        return { status: 'published', publishedAt: new Date() };
      case 'reject':
        if (current.status !== 'draft' && current.status !== 'approved') {
          throw rpcError(409, 'Yalnızca taslak veya onaylı sorular reddedilebilir.');
        }
        if (!reason || reason.trim().length < 5) throw rpcError(400, 'Reddetme sebebini yaz.');
        return { status: 'rejected', rejectionReason: reason.trim() };
    }
  }

  private questionData(input: ValidQuestionInput) {
    return {
      topicId: input.topicId,
      difficulty: input.difficulty,
      stem: input.stem,
      negativeTerm: input.negativeTerm,
      correctKey: input.correctKey,
      explanation: input.explanation,
    };
  }

  /** The topic must exist and its law must match the cited law. */
  private async assertTopicFitsCitations(input: ValidQuestionInput): Promise<void> {
    const topic = await this.prisma.topic.findUnique({
      where: { id: input.topicId },
      include: { subject: true },
    });
    if (!topic) throw rpcError(400, 'Seçilen konu bulunamadı.');
    const lawCode = topic.subject.lawCode as keyof typeof LAWS;
    const foreign = input.citations.find((citation) => citation.law !== lawCode);
    if (foreign) throw rpcError(400, `Bu dersin dayanak maddeleri ${lawCode} kaynaklı olmalı.`);
  }

  private async find(id: string): Promise<QuestionRow> {
    const row = await this.prisma.question.findUnique({ where: { id }, include: questionInclude });
    if (!row) throw rpcError(404, 'Soru bulunamadı.');
    return row;
  }
}
