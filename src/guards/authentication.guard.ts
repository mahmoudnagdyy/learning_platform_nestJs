import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DBMethods } from '../DB/DBMethods.js';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../DB/schemas/user.schema.js';
import { Model } from 'mongoose';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private DBMethods: DBMethods, @InjectModel(User.name) private userModel: Model<User>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const { authorization } = request.headers
    if(!authorization){
        throw new BadRequestException('Token is required')
    }

    if(!authorization.startsWith('magdy__')){
        throw new BadRequestException('In-valid token')
    }

    const token = authorization.split('magdy__')[1]

    const decoded = this.jwt.verify(token, {
      secret: process.env.AUTH_TOKEN_SIGNATURE,
    });

    if(!decoded){
        throw new BadRequestException('Token Expired')
    }

    const user = await this.DBMethods.findDocument(this.userModel, {_id: decoded.id})
    if(!user){
        throw new BadRequestException('User Not Found')
    }
    
    request.user = user
    return true
  }
}
