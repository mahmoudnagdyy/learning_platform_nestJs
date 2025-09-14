import { Module } from '@nestjs/common';
import { CourseService } from './course.service';
import { models } from '../../DB/Database.models.js';
import { CourseController } from './course.controller.js';
import { DBMethods } from '../../DB/DBMethods.js';
import { JwtService } from '@nestjs/jwt';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { allExtenstions, fileFilter } from '../../utils/cloudinary.provider.js';

@Module({
  imports: [
    models,
    MulterModule.register({
      storage: diskStorage({}),
      fileFilter: fileFilter(allExtenstions.image),
    }),  
  ],
  controllers: [CourseController],
  providers: [CourseService, DBMethods, JwtService],
})
export class CourseModule {}
