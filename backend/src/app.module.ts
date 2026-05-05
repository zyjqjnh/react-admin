import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { PrismaService } from './prisma/prisma.service';
import { UsersController } from './resources/users.controller';
import { RolesController } from './resources/roles.controller';
import { MenusController } from './resources/menus.controller';
import { PermissionsController } from './resources/permissions.controller';
import { DashboardController } from './dashboard/dashboard.controller';
import { UploadsController } from './uploads/uploads.controller';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'react-admin-dev-secret',
      signOptions: { expiresIn: '8h' },
    }),
  ],
  controllers: [
    AuthController,
    UsersController,
    RolesController,
    MenusController,
    PermissionsController,
    DashboardController,
    UploadsController,
  ],
  providers: [AuthService, PrismaService],
})
export class AppModule {}
