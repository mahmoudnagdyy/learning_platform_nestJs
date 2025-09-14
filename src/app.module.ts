import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { MailerModule } from '@nestjs-modules/mailer';
import { CourseModule } from './modules/course/course.module.js';
import { LessonModule } from './modules/lesson/lesson.module.js';
import { EnrollmentController } from './modules/enrollment/enrollment.controller';
import { EnrollmentService } from './modules/enrollment/enrollment.service';
import { EnrollmentModule } from './modules/enrollment/enrollment.module';

@Module({
  imports: [
    AuthModule,
    CourseModule,
    LessonModule,
    EnrollmentModule,
    MongooseModule.forRoot(process.env.DB_LOCAL_URL!),
    MailerModule.forRoot({
      transport: {
        service: 'gmail',
        auth: {
          user: process.env.EMAIL,
          pass: process.env.PASSWORD,
        },
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
