import { Body, Controller, Get, Param, Post, Req, Res, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { Request, Response } from 'express';
import { ZodValidationPipe } from '../../DB/pipes/zod.validationPipe.js';
import { signupSchema } from './auth.validationSchema.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @UsePipes(new ZodValidationPipe(signupSchema))
  signup(@Body() body:any, @Req() req: Request, @Res() res: Response) {
    return this.authService.signupService(req, res);
  }

  @Get('confirmEmail/:token')
  confirmEmail(@Req() req: Request, @Res() res: Response) {
    return this.authService.confirmEmailService(req, res);
  }

  @Post('login')
  login(@Body() body: any, @Res() res: Response) {
    return this.authService.loginService(body, res);
  }
}
