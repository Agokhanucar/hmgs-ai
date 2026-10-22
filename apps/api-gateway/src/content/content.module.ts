import { Module } from '@nestjs/common';
import { ServiceClient } from '../common/service-client.js';
import { AdminQuestionsController } from './admin-questions.controller.js';
import { StudentContentController } from './student.controller.js';

@Module({
  controllers: [StudentContentController, AdminQuestionsController],
  providers: [ServiceClient],
})
export class ContentModule {}
