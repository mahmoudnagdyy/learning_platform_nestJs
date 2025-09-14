import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { DBMethods } from '../../DB/DBMethods.js';
import { EmailService } from '../../utils/email.service.js';
import { JwtService } from '@nestjs/jwt';
import { models } from '../../DB/Database.models.js';


@Module({
  imports: [models],
  controllers: [AuthController],
  providers: [AuthService, DBMethods, EmailService, JwtService],
})
export class AuthModule {}
