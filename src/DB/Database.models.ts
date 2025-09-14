import { MongooseModule } from "@nestjs/mongoose";
import { User, userSchema } from "./schemas/user.schema.js";
import { Course, courseSchema } from "./schemas/course.schema.js";
import { Lesson, lessonSchema } from "./schemas/lesson.schema.js";
import { Enrollment, enrollmentSchema } from "./schemas/enrollment.schema.js";


export const models = MongooseModule.forFeature(
    [
        { name: User.name, schema: userSchema },
        { name: Course.name, schema: courseSchema },
        { name: Lesson.name, schema: lessonSchema },
        { name: Enrollment.name, schema: enrollmentSchema },
    ]
)