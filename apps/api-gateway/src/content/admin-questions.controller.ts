import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  CONTENT_PATTERNS,
  questionInputSchema,
  questionStatusSchema,
  rejectInputSchema,
  type AccessTokenPayload,
  type Actor,
  type QuestionDto,
  type QuestionQueueDto,
  type ReviewAction,
  type ValidQuestionInput,
} from '@hmgs/contracts';
import { CurrentUser, Roles } from '../auth/decorators.js';
import { ServiceClient } from '../common/service-client.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';

const toActor = (user: AccessTokenPayload): Actor => ({
  id: user.sub,
  name: user.name,
  role: user.role,
});

/** Question authoring and the approval workflow. Editors and admins only. */
@Roles('editor', 'admin')
@Controller('admin/questions')
export class AdminQuestionsController {
  constructor(private readonly services: ServiceClient) {}

  @Get()
  list(
    @Query('status', new ZodValidationPipe(questionStatusSchema.optional()))
    status?: QuestionDto['status'],
  ): Promise<QuestionQueueDto> {
    return this.services.send(CONTENT_PATTERNS.listQuestions, { status });
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string): Promise<QuestionDto> {
    return this.services.send(CONTENT_PATTERNS.getQuestion, { id });
  }

  @Post()
  create(
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(questionInputSchema)) input: ValidQuestionInput,
  ): Promise<QuestionDto> {
    return this.services.send(CONTENT_PATTERNS.createQuestion, { actor: toActor(user), input });
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(questionInputSchema)) input: ValidQuestionInput,
  ): Promise<QuestionDto> {
    return this.services.send(CONTENT_PATTERNS.updateQuestion, {
      id,
      actor: toActor(user),
      input,
    });
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/approve')
  approve(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AccessTokenPayload) {
    return this.review(id, user, 'approve');
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/publish')
  publish(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AccessTokenPayload) {
    return this.review(id, user, 'publish');
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/reject')
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(rejectInputSchema)) body: { reason: string },
  ) {
    return this.review(id, user, 'reject', body.reason);
  }

  private review(
    id: string,
    user: AccessTokenPayload,
    action: ReviewAction,
    reason?: string,
  ): Promise<QuestionDto> {
    return this.services.send(CONTENT_PATTERNS.reviewQuestion, {
      id,
      actor: toActor(user),
      action,
      reason,
    });
  }
}
