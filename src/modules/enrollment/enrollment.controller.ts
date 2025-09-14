import { Controller, Get, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { EnrollmentService } from './enrollment.service.js';
import { AuthGuard } from '../../guards/authentication.guard.js';
import { Role, Roles, RolesGuard } from '../../guards/authurization.guard.js';

@Controller('enrollment')
export class EnrollmentController {
  constructor(private enrollmentService: EnrollmentService) {}

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.student)
  addEnrollment(@Req() req: Request, @Res() res: Response) {
    return this.enrollmentService.addEnrollmentService(req, res);
  }


  @Get('success/:token')
  paymentSuccess(
    @Req() req: Request,
    @Res() res: Response
  ){
    return this.enrollmentService.paymentSuccessService(req, res)
  }

  @Get('cancel/:token')
  paymentCancel(
    @Req() req: Request,
    @Res() res: Response
  ){
    console.log(req);
    return this.enrollmentService.paymentCancelService(req, res)
  }

  @Patch(':enrollmentId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.student)
  completeCourse(
    @Req() req: Request,
    @Res() res: Response
  ){
    return this.enrollmentService.completeCourseService(req, res)
  }

}
