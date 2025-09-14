import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Lesson } from '../../DB/schemas/lesson.schema.js';
import { DBMethods } from '../../DB/DBMethods.js';
import { Course } from '../../DB/schemas/course.schema.js';
import { Enrollment } from '../../DB/schemas/enrollment.schema.js';

@Injectable()
export class LessonService {
  constructor(
    @InjectModel(Lesson.name) private lessonModel: Model<Lesson>,
    private DBMethods: DBMethods,
    @InjectModel(Course.name) private courseModel: Model<Course>,
    @InjectModel(Enrollment.name) private enrollmentModel: Model<Course>,
  ) {}

  async addLessonService(body: any, res: any) {
    const { courseId, title, content, videoUrl, resources } = body;

    const checkCourse = await this.DBMethods.findDocument(this.courseModel, {
      _id: body.courseId,
    });
    if (!checkCourse) {
      throw new BadRequestException('Course Not Found');
    }

    const checkLesson = await this.DBMethods.findDocument(this.lessonModel, {
      title,
      courseId,
    });
    if (checkLesson) {
      throw new BadRequestException('Title Already Exist In The Same Course');
    }

    const courseLessons = await this.DBMethods.findAllDocuments(
      this.lessonModel,
      { courseId },
    );

    const lesson = await this.DBMethods.createDocument(this.lessonModel, {
      courseId,
      title,
      content,
      videoUrl,
      resources,
      order: courseLessons?.length + 1,
    });
    if (!lesson) {
      throw new BadRequestException('Create Lesson Failed, Try Again');
    }
    return res.send({ message: 'Lesson Created', lesson });
  }

  async updateLessonService(body: any, lessonId: string, res: any) {
    const { title, content, videoUrl, resources } = body;
    const checkLesson = await this.DBMethods.findDocument(this.lessonModel, {
      _id: lessonId,
    });
    if (!checkLesson) {
      throw new BadRequestException('Lesson Not Found');
    }

    if (!title && !content && !videoUrl && !resources) {
      throw new BadRequestException('You Should Change Any Properity');
    }

    if (title) {
      if (title == checkLesson.title) {
        throw new BadRequestException('Old And New Title Are Same');
      }
      checkLesson.title = title;
    }

    if (content) {
      if (content == checkLesson.content) {
        throw new BadRequestException('Old And New Content Are Same');
      }
      checkLesson.content = content;
    }

    if (videoUrl) {
      if (videoUrl == checkLesson.videoUrl) {
        throw new BadRequestException('Old And New VideoUrl Are Same');
      }
      checkLesson.videoUrl = videoUrl;
    }

    if (resources) {
      let c = 0;
      if (resources.length == checkLesson?.resources?.length) {
        for (let i = 0; i < checkLesson.resources.length; i++) {
          if (
            resources[i].type == checkLesson.resources[i].type &&
            resources[i].url == checkLesson.resources[i].url
          ) {
            c++;
          }
        }
      }
      if (c == checkLesson.resources.length) {
        throw new BadRequestException('Old And New Resources Are Same');
      }
      checkLesson.resources = resources;
    }

    const lesson = await checkLesson.save();
    return res.send({ message: 'Lesson Updated', lesson });
  }

  async deleteLessonService(lessonId: string, res: any) {
    const checkLesson = await this.DBMethods.findDocument(this.lessonModel, {
      _id: lessonId,
    });
    if (!checkLesson) {
      throw new BadRequestException('Lesson Not Found');
    }
    const lesson = await this.DBMethods.deleteDocument(this.lessonModel, {
      _id: lessonId,
    });
    if (!lesson) {
      throw new BadRequestException('Delete Lesson Failed');
    }
    return res.send({ message: 'Lesson Deleted' });
  }

  async getAllLessonService(req: any, res: any) {
    const {courseId} = req.params
    const { pageNo } = req.query;
    
    const enrollment = await this.DBMethods.findDocument(this.enrollmentModel, {courseId, userId: req.user._id})
    if(!enrollment){
      throw new BadRequestException('You did not enrolled in this course')
    }

    if(req.user.role == 'student' && enrollment.status == 'pinding'){
      throw new BadRequestException('You Must Complete Payment Step First')
    }

    const checkCourse = await this.DBMethods.findDocument(this.courseModel, {
      _id: courseId,
    });
    if (!checkCourse) {
      throw new BadRequestException('Course Not Found');
    }
    const lessons = await this.DBMethods.paginationDocuments(this.lessonModel, {courseId}, pageNo)
    return res.json({ message: 'All Lessons', lessons });
  }

  async getLessonService(lessonId: any, res: any) {
    const lesson = await this.DBMethods.findDocument(this.lessonModel, {
      _id: lessonId,
    });
    if (!lesson) {
      throw new BadRequestException('Lesson Not Found');
    }
    return res.send({ message: 'Done', lesson });
  }
}