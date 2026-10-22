import { Module } from '@nestjs/common';
import { PracticeController } from '../practice/practice.controller.js';
import { PracticeService } from '../practice/practice.service.js';
import { SubjectsController } from '../subjects/subjects.controller.js';
import { QuestionsController } from './questions.controller.js';
import { QuestionsService } from './questions.service.js';

@Module({
  controllers: [QuestionsController, PracticeController, SubjectsController],
  providers: [QuestionsService, PracticeService],
})
export class QuestionsModule {}
