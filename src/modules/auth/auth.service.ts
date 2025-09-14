import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../../DB/schemas/user.schema.js';
import { DBMethods } from '../../DB/DBMethods.js';
import { EmailService } from '../../utils/email.service.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt'

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private DBMethods: DBMethods,
    private EmailService: EmailService,
    private jwt: JwtService,
  ) {}

  async signupService(req: any, res: any) {
    const { name, email, password, confirmPassword, gender, role, bio } =
      req.body;

    const checkUser = await this.DBMethods.findDocument(this.userModel, {
      email,
    });
    if (checkUser) {
      throw new BadRequestException('Email already exists');
    }

    const user = await this.DBMethods.addUser(this.userModel, {
      name,
      email,
      password,
      gender,
      role,
      bio,
    });

    const token = this.jwt.sign(
      { id: user._id },
      { secret: 'Isak', expiresIn: '1d' },
    );

    const html = `
        <p>Please click on the link below to confirm your email</p>
        <a href="${req.protocol}://${req.headers.host}/auth/confirmEmail/${token}">Confirm Email</a>
    `;

    this.EmailService.sendEmail({
      to: email,
      subject: 'Confirm Your Email',
      html,
    });

    return res.send({ message: 'Done', user });
  }

  async confirmEmailService(req: any, res: any) {
    const { token } = req.params;

    const decoded = this.jwt.verify(token, { secret: 'Isak' });
    if (!decoded) {
      throw new BadRequestException('In-valid Token');
    }

    const user = await this.DBMethods.findDocument(this.userModel, {
      _id: decoded.id,
    });
    if (!user) {
      throw new BadRequestException('User Not Found');
    }

    if (user.isConfirmed) {
      throw new BadRequestException('Email Confirmed, You Can Login');
    }

    const newUser = await this.DBMethods.updataDocument(
      this.userModel,
      { _id: decoded.id },
      { isConfirmed: true },
    );
    if (!newUser) {
      throw new BadRequestException('Update User Failed');
    }
    return res.send({ message: 'Done', newUser });
  }

  async loginService(body: any, res: any) {
    const { email, password } = body;

    const checkUser = await this.DBMethods.findDocument(this.userModel, {
      email,
    });
    if (!checkUser) {
      throw new BadRequestException('Email Does Not Exist');
    }

    const checkPassword = bcrypt.compareSync(password, checkUser.password);
    if (!checkPassword) {
      throw new BadRequestException('Wrong Email Or Password');
    }

    if (!checkUser.isConfirmed) {
      throw new BadRequestException('Please Confirm Your Email First');
    }

    const token = this.jwt.sign(
      { id: checkUser._id },
      { secret: process.env.AUTH_TOKEN_SIGNATURE, expiresIn: '1d' },
    );

    return res.json({ message: 'Done', token });
  }
}
