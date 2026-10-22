import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CONTENT_PATTERNS,
  checkAnswerRequestSchema,
  nextPracticeRequestSchema,
} from '@hmgs/contracts';
import { parsePayload } from '../common/rpc.js';
import { PracticeService } from './practice.service.js';

@Controller()
export class PracticeController {
  constructor(private readonly practice: PracticeService) {}

  @MessagePattern(CONTENT_PATTERNS.nextPracticeQuestion)
  next(@Payload() data: unknown) {
    const { subjectSlug, excludeIds } = parsePayload(nextPracticeRequestSchema, data);
    return this.practice.next(subjectSlug, excludeIds);
  }

  @MessagePattern(CONTENT_PATTERNS.checkAnswer)
  check(@Payload() data: unknown) {
    const { userId, answer } = parsePayload(checkAnswerRequestSchema, data);
    return this.practice.check(userId, answer);
  }
}
