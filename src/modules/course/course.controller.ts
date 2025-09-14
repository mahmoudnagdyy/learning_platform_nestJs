import { Body, Controller, Delete, Get, Param, Post, Put, Req, Res, UploadedFile, UseGuards, UseInterceptors, UsePipes } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CourseService } from './course.service.js';
import { AuthGuard } from '../../guards/authentication.guard.js';
import { Role, Roles, RolesGuard } from '../../guards/authurization.guard.js';
import { ZodValidationPipe } from '../../DB/pipes/zod.validationPipe.js';
import { addCourseSchema, updateCourseSchema } from './course.validationSchema.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

@Controller('course')
export class CourseController {
  constructor(private courseService: CourseService) {}

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor)
  @UseInterceptors(FileInterceptor('image'))
  @UsePipes(new ZodValidationPipe(addCourseSchema))
  addCourse(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    return this.courseService.addCourseService(req, res);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor)
  @UsePipes(new ZodValidationPipe(updateCourseSchema))
  @UseInterceptors(FileInterceptor('image'))
  @Put('update/:courseID')
  updateCourse(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    return this.courseService.updateCourseService(body, req, res);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor)
  @Delete('delete/:courseId')
  deleteCourse(@Req() req: Request, @Res() res: Response) {
    return this.courseService.deleteCourseService(req, res);
  }

  @Get(':courseID')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor, Role.student)
  getCourseById(@Req() req: Request, @Res() res: Response) {
    return this.courseService.getCourseByIdService(req, res);
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.instructor, Role.student) 
  getAllCourses(@Req() req: Request, @Res() res: Response) {
    return this.courseService.getAllCoursesService(req, res);
  }
}
