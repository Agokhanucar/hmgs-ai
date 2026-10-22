import type { RpcException } from '@nestjs/microservices';
import type { Actor } from '@hmgs/contracts';
import type { PrismaService } from '../prisma/prisma.service.js';
import { QuestionsService } from './questions.service.js';

const author: Actor = { id: '11111111-1111-4111-8111-111111111111', name: 'Yazar', role: 'editor' };
const reviewer: Actor = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Onaylayan',
  role: 'editor',
};

/** One question row in memory, enough for review() and its re-read. */
function fakePrisma(status: string) {
  const row = {
    id: 'q1',
    status,
    createdById: author.id,
    createdByName: author.name,
    approvedById: null as string | null,
    approvedByName: null as string | null,
    approvedAt: null as Date | null,
    publishedAt: null as Date | null,
    rejectionReason: null as string | null,
    topicId: 't1',
    difficulty: 'medium',
    stem: 'Soru',
    negativeTerm: '',
    correctKey: 'A',
    explanation: 'Açıklama',
    createdAt: new Date(),
    updatedAt: new Date(),
    topic: {
      id: 't1',
      name: 'Konu',
      subject: { slug: 'constitutional-law', name: 'Anayasa', lawCode: 'AY' },
    },
    options: [],
    citations: [],
  };
  return {
    row,
    prisma: {
      question: {
        findUnique: async () => ({ ...row }),
        updateMany: async ({ where, data }: { where: { status: string }; data: object }) => {
          if (where.status !== row.status) return { count: 0 };
          Object.assign(row, data);
          return { count: 1 };
        },
      },
    } as unknown as PrismaService,
  };
}

const errorOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return null;
  } catch (error) {
    return (error as RpcException).getError() as { statusCode: number; message: string };
  }
};

describe('QuestionsService.review (editorial workflow)', () => {
  it('approves a draft written by someone else', async () => {
    const { prisma, row } = fakePrisma('draft');
    const result = await new QuestionsService(prisma).review('q1', reviewer, 'approve');
    expect(result.status).toBe('approved');
    expect(row.approvedByName).toBe('Onaylayan');
  });

  it('does not let an editor approve their own question (four-eyes)', async () => {
    const { prisma } = fakePrisma('draft');
    const error = await errorOf(new QuestionsService(prisma).review('q1', author, 'approve'));
    expect(error?.statusCode).toBe(403);
  });

  it('publishes only approved questions', async () => {
    const { prisma } = fakePrisma('draft');
    const error = await errorOf(new QuestionsService(prisma).review('q1', reviewer, 'publish'));
    expect(error?.statusCode).toBe(409);
  });

  it('requires a reason to reject', async () => {
    const { prisma } = fakePrisma('draft');
    const error = await errorOf(new QuestionsService(prisma).review('q1', reviewer, 'reject'));
    expect(error?.statusCode).toBe(400);
  });

  it('records the rejection reason', async () => {
    const { prisma, row } = fakePrisma('approved');
    await new QuestionsService(prisma).review('q1', reviewer, 'reject', 'Madde metni eksik.');
    expect(row.status).toBe('rejected');
    expect(row.rejectionReason).toBe('Madde metni eksik.');
  });
});
