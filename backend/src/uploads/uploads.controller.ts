import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import { AuthGuard } from '../auth/auth.guard';

const avatarDir = join(process.cwd(), 'backend', 'uploads', 'avatars');

function ensureAvatarDir() {
  if (!existsSync(avatarDir)) mkdirSync(avatarDir, { recursive: true });
}

@Controller('uploads')
@UseGuards(AuthGuard)
export class UploadsController {
  @Post('avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          ensureAvatarDir();
          callback(null, avatarDir);
        },
        filename: (_req, file, callback) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          callback(null, `avatar-${suffix}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      limits: { fileSize: 2 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          callback(new BadRequestException('只能上传图片文件'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  uploadAvatar(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('请选择头像图片');
    return {
      url: `/uploads/avatars/${file.filename}`,
    };
  }
}
