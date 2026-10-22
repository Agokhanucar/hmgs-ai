import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { CONTENT_PATTERNS, LAWS, type LawCode, type SubjectDto } from '@hmgs/contracts';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller()
export class SubjectsController {
  constructor(private readonly prisma: PrismaService) {}

  @MessagePattern(CONTENT_PATTERNS.listSubjects)
  async list(): Promise<SubjectDto[]> {
    const subjects = await this.prisma.subject.findMany({
      orderBy: { order: 'asc' },
      include: { topics: { orderBy: { order: 'asc' } } },
    });
    return subjects.map((subject) => ({
      id: subject.id,
      slug: subject.slug,
      name: subject.name,
      lawCode: subject.lawCode as LawCode,
      lawName: LAWS[subject.lawCode as LawCode]?.name ?? subject.lawCode,
      topics: subject.topics.map(({ id, slug, name, articleFrom, articleTo }) => ({
        id,
        slug,
        name,
        articleFrom,
        articleTo,
      })),
    }));
  }
}
