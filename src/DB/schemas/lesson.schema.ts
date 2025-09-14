import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";
import { Course } from "./course.schema.js";

@Schema({ timestamps: true })
export class Lesson {
  @Prop({
    type: String,
    required: true,
    lowercase: true,
  })
  title: string;

  @Prop({
    type: String,
    required: true,
    lowercase: true,
  })
  content: string;

  @Prop({
    type: String,
    required: true,
  })
  videoUrl: string;

  @Prop({
    type: [
      {
        type: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    default: [],
  })
  resources: { type: string; url: string }[];

  @Prop({
    type: Number,
    required: true,
  })
  order: number;

  @Prop({
    type: Types.ObjectId,
    ref: 'Course',
    required: true,
  })
  courseId: Course;
}

export const lessonSchema = SchemaFactory.createForClass(Lesson)