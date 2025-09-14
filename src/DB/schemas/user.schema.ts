import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import * as bcrypt from 'bcrypt';


@Schema({timestamps: true})
export class User{

    @Prop({
        type: String,
        required: true,
        minLength: 3,
        maxLength: 30
    })
    name: string

    @Prop({
        type: String,
        required: true,
        unique: true,
        lowercase: true
    })
    email: string

    @Prop({
        type: String,
        required: true,
        minLength: 8
    })
    password: string

    @Prop({
        type: String,
        required: true,
        enum: ['student', 'instructor']
    })
    role: string

    @Prop({
        type: String,
    })
    bio: string

    @Prop({
        type: String,
        default: 'N/A',
        enum: ['male', 'female', 'N/A']
    })
    gender: string

    @Prop({
        type: Boolean,
        default: false
    })
    isConfirmed: boolean
}

const userSchema = SchemaFactory.createForClass(User)

userSchema.pre('save', function(next) {
    this.password = bcrypt.hashSync(this.password, 10)
    next()
})

export { userSchema };