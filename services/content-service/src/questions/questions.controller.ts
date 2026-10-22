import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CONTENT_PATTERNS,
  createQuestionRequestSchema,
  getQuestionRequestSchema,
  listQuestionsRequestSchema,
  reviewQuestionRequestSchema,
  updateQuestionRequestSchema,
} from '@hmgs/contracts';
import { parsePayload } from '../common/rpc.js';
import { QuestionsService } from './questions.service.js';

/** Editor operations. The gateway only forwards these for editor/admin roles. */
@Controller()
export class QuestionsController {
  constructor(private readonly questions: QuestionsService) {}

  @MessagePattern(CONTENT_PATTERNS.listQuestions)
  list(@Payload() data: unknown) {
    return this.questions.list(parsePayload(listQuestionsRequestSchema, data).status);
  }

  @MessagePattern(CONTENT_PATTERNS.getQuestion)
  get(@Payload() data: unknown) {
    return this.questions.get(parsePayload(getQuestionRequestSchema, data).id);
  }

  @MessagePattern(CONTENT_PATTERNS.createQuestion)
  create(@Payload() data: unknown) {
    const { actor, input } = parsePayload(createQuestionRequestSchema, data);
    return this.questions.create(actor, input);
  }

  @MessagePattern(CONTENT_PATTERNS.updateQuestion)
  update(@Payload() data: unknown) {
    const { id, actor, input } = parsePayload(updateQuestionRequestSchema, data);
    return this.questions.update(id, actor, input);
  }

  @MessagePattern(CONTENT_PATTERNS.reviewQuestion)
  review(@Payload() data: unknown) {
    const { id, actor, action, reason } = parsePayload(reviewQuestionRequestSchema, data);
    return this.questions.review(id, actor, action, reason);
  }
}
