import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { User } from './user.schema.js';

@Schema({ timestamps: true })
export class Course {
  @Prop({
    type: String,
    required: true,
    minLength: 3,
    maxLength: 20,
    lowercase: true,
  })
  title: string;

  @Prop({
    type: String,
    minLength: 10,
    lowercase: true,
  })
  description: string;

  @Prop({
    type: String,
    required: true,
    minLength: 5,
    lowercase: true,
  })
  category: string;

  @Prop({
    type: Number,
    required: true,
    default: 0,
  })
  price: number;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  instructorID: User;

  @Prop({
    type: {
      public_id: { type: String },
      secure_url: { type: String },
    },
  })
  thumbnail: {
    public_id: string;
    secure_url: string;
  };

  @Prop({
    type: Number,
    default: 0,
  })
  studentsCount: number;

  @Prop({
    type: String,
  })
  custom_id: string;
}

export const courseSchema = SchemaFactory.createForClass(Course);