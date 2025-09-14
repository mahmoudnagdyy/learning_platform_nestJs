import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Course } from '../../DB/schemas/course.schema.js';
import { Model } from 'mongoose';
import { DBMethods } from '../../DB/DBMethods.js';
import { cloudinary } from '../../utils/cloudinary.provider.js';
import { nanoid } from 'nanoid';
import { Lesson } from '../../DB/schemas/lesson.schema.js';

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<Course>,
    private DBMethods: DBMethods,
    @InjectModel(Lesson.name) private lessonModel: Model<Lesson>
  ) {}

  async addCourseService(req: any, res: any) {
    const { title, description, price, category } = req.body;

    if (!req.file) {
      throw new BadRequestException('Image is required');
    }

    const checkCourse = await this.DBMethods.findDocument(this.courseModel, {
      title,
      instructorID: req.user._id,
    });
    if (checkCourse) {
      throw new BadRequestException('Course Already Exist');
    }

    const custom_id = nanoid(5);

    const { public_id, secure_url } = await cloudinary.uploader.upload(
      req.file.path,
      {
        folder: `Learning_Platform/courses/${custom_id}`,
      },
    );

    const course = await this.DBMethods.createDocument(this.courseModel, {
      title,
      description,
      price,
      category,
      instructorID: req.user._id,
      thumbnail: { public_id, secure_url },
      custom_id,
    });
    return res.send({ message: 'Course Added', course });
  }

  async updateCourseService(body: any, req: any, res: any) {
    const { courseID } = req.params;
    const { title, description, price, category } = body;

    const checkCourse = await this.DBMethods.findDocument(this.courseModel, {
      _id: courseID,
    });
    if (!checkCourse) {
      throw new BadRequestException('Course Not Found');
    }

    if (!title && !description && !price && !category && !req.file) {
      throw new BadRequestException('You Must Change Any Properity');
    }

    if (title) {
      if (title.toLowerCase() === checkCourse.title) {
        throw new BadRequestException('Old and New Title Are The same');
      }
      checkCourse.title = title
    }

    if (description) {
      if (description.toLowerCase() == checkCourse.description) {
        throw new BadRequestException('Old and New Description Are The same');
      }
      checkCourse.description = description;
    }

    if (price) {
      if (price == checkCourse.price) {
        throw new BadRequestException('Old and New Price Are The same');
      }
      checkCourse.price = price;
    }

    if (category) {
      if (category.toLowerCase() == checkCourse.category) {
        throw new BadRequestException('Old and New Category Are The same');
      }
      checkCourse.category = category;
    }

    if(req.file){
      await cloudinary.uploader.destroy(checkCourse.thumbnail.public_id)
      const { public_id, secure_url } = await cloudinary.uploader.upload(
        req.file.path,
        {
          folder: `Learning_Platform/courses/${checkCourse.custom_id}`,
        },
      );
      checkCourse.thumbnail = { public_id, secure_url }; 
    }

    const course = await checkCourse.save()
    if (!course) {
      throw new BadRequestException('Update Course Failed, Try Agian');
    }
    return res.send({ message: 'Course Updated', course });
  }

  async deleteCourseService(req: any, res: any) {
    const { courseId } = req.params;

    const checkCourse = await this.DBMethods.findDocument(this.courseModel, {
      _id: courseId,
    });
    if (!checkCourse) {
      throw new BadRequestException('Course Not Found');
    }

    await cloudinary.uploader.destroy(checkCourse.thumbnail.public_id)
    await cloudinary.api.delete_folder(
      `Learning_Platform/courses/${checkCourse.custom_id}`,
    );

    const course = await this.DBMethods.deleteDocument(
      this.courseModel,
      courseId,
    );
    if (!course) {
      throw new BadRequestException('Delete Course Failed');
    }

    await this.DBMethods.deleteAllDocuments(
      this.lessonModel,
      { courseId },
    );

    return res.send({ message: 'Course Deleted' });
  }

  async getCourseByIdService(req: any, res: any) {
    const { courseID } = req.params;

    const course = await this.DBMethods.findDocument(this.courseModel, {
      _id: courseID,
    });

    if (!course) {
      throw new BadRequestException('Course Not Found');
    }

    return res.send({ message: 'Course Exist', course });
  }

  async getAllCoursesService(req: any, res: any) {
    const {pageNo} = req.query
    const courses = await this.DBMethods.paginationDocuments(this.courseModel, {}, pageNo)
    return res.send({ message: 'Done', courses });
  } 
}
