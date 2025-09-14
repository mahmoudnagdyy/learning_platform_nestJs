// {
//   "_id": ObjectId,
//   "userId": ObjectId,   // ref -> users
//   "courseId": ObjectId, // ref -> courses
//   "enrolledAt": ISODate,
//   "status": "active" // active | completed | cancelled
// }

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { User } from "./user.schema.js";
import { Course } from "./course.schema.js";


@Schema({ timestamps: true })
export class Enrollment {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: User;

  @Prop({
    type: Types.ObjectId,
    ref: 'Course',
    required: true,
  })
  courseId: Course;

  @Prop({
    type: String,
    enum: ['pinding', 'enrolled', 'completed', 'cancelled'],
    default: 'pinding',
  })
  status: string;
}  


export const enrollmentSchema = SchemaFactory.createForClass(Enrollment)