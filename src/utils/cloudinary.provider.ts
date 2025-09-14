import { BadRequestException } from '@nestjs/common';
import {v2 as cloudinary} from 'cloudinary'


cloudinary.config({
  cloud_name: 'ddbxrwwmz',
  api_key: '797827295144815',
  api_secret: 'AatKcubDyFThFk_I_lIixiIF81s',
});

export const allExtenstions = {
  image: ['image/png', 'image/jpg', 'image/jpeg'],
  vedio: ['vedio/mp4'],
  audio: ['audio/mp3'],
  file: ['application/pdf'],
};


export const fileFilter = (allowedExtension: string[]) => {
  return (req: any, file: any, cb: any) => {
    if(allowedExtension.includes(file.mimetype)){
      return cb(null, true)
    }
    cb(new BadRequestException('In-valid Extension'), false)
  }
}


export {cloudinary}