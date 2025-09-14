import { Module } from '@nestjs/common';
import { EnrollmentController } from './enrollment.controller.js';
import { EnrollmentService } from './enrollment.service.js';
import { models } from '../../DB/Database.models.js';
import { JwtService } from '@nestjs/jwt';
import { DBMethods } from '../../DB/DBMethods.js';
import { EmailService } from '../../utils/email.service.js';

@Module({
    imports: [models],
    controllers: [EnrollmentController],
    providers: [EnrollmentService, JwtService, DBMethods, EmailService]
})
export class EnrollmentModule {}
