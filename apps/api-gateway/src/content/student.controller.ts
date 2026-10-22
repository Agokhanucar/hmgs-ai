import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { z } from 'zod';
import {
  CONTENT_PATTERNS,
  answerInputSchema,
  type AccessTokenPayload,
  type AnswerInput,
  type AnswerResultDto,
  type PracticeQuestionDto,
  type SubjectDto,
} from '@hmgs/contracts';
import { CurrentUser } from '../auth/decorators.js';
import { ServiceClient } from '../common/service-client.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';

const nextBodySchema = z.object({ excludeIds: z.array(z.uuid()).max(500).default([]) });

/** Endpoints for any signed-in user. */
@Controller()
export class StudentContentController {
  constructor(private readonly services: ServiceClient) {}

  @Get('subjects')
  subjects(): Promise<SubjectDto[]> {
    return this.services.send(CONTENT_PATTERNS.listSubjects, {});
  }

  /** POST so the list of already-seen question ids can travel in the body. */
  @HttpCode(HttpStatus.OK)
  @Post('practice/:subjectSlug/next')
  next(
    @Param('subjectSlug') subjectSlug: string,
    @Body(new ZodValidationPipe(nextBodySchema)) body: z.infer<typeof nextBodySchema>,
  ): Promise<PracticeQuestionDto | null> {
    return this.services.send(CONTENT_PATTERNS.nextPracticeQuestion, {
      subjectSlug,
      excludeIds: body.excludeIds,
    });
  }

  @HttpCode(HttpStatus.OK)
  @Post('practice/answers')
  answer(
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(answerInputSchema)) answer: AnswerInput,
  ): Promise<AnswerResultDto> {
    return this.services.send(CONTENT_PATTERNS.checkAnswer, { userId: user.sub, answer });
  }
}
