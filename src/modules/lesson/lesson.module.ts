import { Module } from '@nestjs/common';
import { LessonService } from './lesson.service.js';
import { LessonController } from './lesson.controller.js';
import { AuthGuard } from '../../guards/authentication.guard.js';
import { JwtService } from '@nestjs/jwt';
import { models } from '../../DB/Database.models.js';
import { DBMethods } from '../../DB/DBMethods.js';

@Module({
  imports: [models],
  controllers: [LessonController],
  providers: [LessonService, AuthGuard, JwtService, DBMethods],
})
export class LessonModule {}
