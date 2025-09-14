import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Enrollment } from '../../DB/schemas/enrollment.schema.js';
import { Model } from 'mongoose';
import { DBMethods } from '../../DB/DBMethods.js';
import { Course } from '../../DB/schemas/course.schema.js';
import { paymentMethod, retriveSession } from '../../utils/payment.service.js';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../DB/schemas/user.schema.js';
import { EmailService } from '../../utils/email.service.js';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectModel(Enrollment.name) private enrollmentModel: Model<Enrollment>,
    private DBMethods: DBMethods,
    @InjectModel(Course.name) private courseModel: Model<Course>,
    private jwt: JwtService,
    @InjectModel(User.name) private userModel: Model<User>,
    private emailService: EmailService,
  ) {}

  async addEnrollmentService(req: any, res: any) {
    const { courseId } = req.body;

    const checkCourse = await this.DBMethods.findDocument(this.courseModel, {
      _id: courseId,
    });
    if (!checkCourse) {
      throw new BadRequestException('Course Not Found');
    }

    const checkEnrollment = await this.DBMethods.findDocument(
      this.enrollmentModel,
      {
        courseId,
        userId: req.user._id,
        status: {
          $in: ['enrolled', 'pinding'],
        },
      },
    ); 

    if (checkEnrollment) {
      throw new BadRequestException('User Already Enrolled In This Course');
    }

    const enrollment = await this.DBMethods.createDocument(
      this.enrollmentModel,
      { courseId, userId: req.user._id },
    );
    if (!enrollment) {
      throw new BadRequestException('Add Enrollment Failed');
    }

    const paymentToken = this.jwt.sign(
      { id: enrollment._id },
      { secret: process.env.PAYMENT_TOKEN_SIGNATURE, expiresIn: '1d' },
    );

    const paymentSession = await paymentMethod({
      paymentToken,
      courseName: checkCourse.title,
      category: checkCourse.category,
      currency: 'EGP',
      amount: checkCourse.price,
      quantity: 1,
    });
    if (!paymentSession) {
      throw new BadRequestException('Payment Failed');
    }

    return res.send({
      message: 'Enrollment Added',
      enrollment,
      sessionUrl: paymentSession.url,
    });
  }

  async paymentSuccessService(req: any, res: any) {
    const { session_id } = req.query;
    const { token } = req.params;
    const session = await retriveSession(session_id);

    const decoded = this.jwt.verify(token, {
      secret: process.env.PAYMENT_TOKEN_SIGNATURE,
    });

    if (!decoded) {
      throw new BadRequestException('Token Expired');
    }

    const enrollment = await this.DBMethods.findDocument(this.enrollmentModel, {
      _id: decoded.id,
    });
    if (!enrollment) {
      throw new BadRequestException('Enrollment Removed');
    }

    if (enrollment.status != 'pinding') {
      throw new BadRequestException(
        'Payment Done Successfully, You Can Enter The Course Now.',
      );
    }

    if (session.payment_status == 'paid') {
      enrollment.status = 'enrolled';
    }

    await enrollment.save();
    const course = await this.DBMethods.findDocument(this.courseModel, {
      _id: enrollment.courseId,
    });
    const user = await this.DBMethods.findDocument(this.userModel, {
      _id: enrollment.userId,
    });
    this.emailService.sendEmail({
      to: user.email,
      subject: 'Enrolled To Course',
      html: `
            <p>You have been enrolled in <strong>${course.title}</strong> course successfully.</p>
        `,
    });

    course.studentsCount += 1

    await course.save()

    return res.send({
      message: 'You have been enrolled in this course successfully!',
      enrollment,
    });
  }

  async paymentCancelService(req: any, res: any) {
    const { token } = req.params;
    const { session_id } = req.query;

    const session = await retriveSession(session_id);

    const decoded = this.jwt.verify(token, {
      secret: process.env.PAYMENT_TOKEN_SIGNATURE,
    });
    if (!decoded) {
      throw new BadRequestException('Token Expired');
    }

    const enrollment = await this.DBMethods.findDocument(this.enrollmentModel, {
      _id: decoded.id,
    });
    if (session.payment_status == 'unpaid') {
      enrollment.status = 'cancelled';
    }

    await enrollment.save();
    const course = await this.DBMethods.findDocument(this.courseModel, {
      _id: enrollment.courseId,
    });
    const user = await this.DBMethods.findDocument(this.userModel, {
      _id: enrollment.userId,
    });
    this.emailService.sendEmail({
      to: user.email,
      subject: 'Cancel Enrollment',
      html: `
            <p>Your enrollment in <strong>${course.title}</strong> course canceled.</p>
        `,
    });
    return res.send({
      message: 'Payment Failed, Your Enrollment Canceled!',
    });
  }

  async completeCourseService(req: any, res: any) {
    const { enrollmentId } = req.params;

    const enrollment = await this.DBMethods.updataDocument(
      this.enrollmentModel,
      { _id: enrollmentId, status: 'enrolled' },
      { status: 'completed' },
    );
    if (!enrollment) {
      throw new BadRequestException('Complete Course Failed Or Enrollment Status Is Completed');
    }

    const course = await this.DBMethods.findDocument(this.courseModel, {
      _id: enrollment.courseId,
    });
    
    this.emailService.sendEmail({
      to: req.user.email,
      subject: 'Course Completed',
      html: `Congratolations, You Have Completed <strong>${course.title}</strong> Course.`,
    });

    return res.json({ message: 'Course Completed', enrollment });
  }
}
