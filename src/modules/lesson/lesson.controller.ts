import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { LessonService } from './lesson.service.js';
import type { Request, Response } from 'express';
import { AuthGuard } from '../../guards/authentication.guard.js';
import { Role, Roles, RolesGuard } from '../../guards/authurization.guard.js';
import { ZodValidationPipe } from '../../DB/pipes/zod.validationPipe.js';
import {
  addLessonSchema,
  updateLessonSchema,
} from './lesson.validationSchema.js';

@Controller('lesson')
export class LessonController {
  constructor(private lessonService: LessonService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @UsePipes(new ZodValidationPipe(addLessonSchema))
  @Roles(Role.instructor)
  @Post()
  addLesson(@Body() body: any, @Res() res: Response) {
    return this.lessonService.addLessonService(body, res);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor)
  //   @UsePipes(new ZodValidationPipe(updateLessonSchema)) -> General Validation
  @Put(':lessonId')
  updateLesson(
    @Param('lessonId') lessonId: string,
    @Body(new ZodValidationPipe(updateLessonSchema)) body: any, // Validation will be on body only
    @Res() res: Response,
  ) {
    return this.lessonService.updateLessonService(body, lessonId, res);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor)
  @Delete(':lessonId')
  deleteLesson(@Param('lessonId') lessonId: string, @Res() res: Response) {
    return this.lessonService.deleteLessonService(lessonId, res);
  }


  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor, Role.student)
  @Get('courseLessons/:courseId')
  getAllLessons(
    @Req() req: Request,
    @Res() res: any
  ){
    return this.lessonService.getAllLessonService(req, res);
  }


  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor, Role.student)
  @Get(':lessonId')
  getLesson(
    @Param('lessonId') lessonId: string,
    @Res() res: Response
  ){
    return this.lessonService.getLessonService(lessonId, res)
  }

}
