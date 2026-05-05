import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, type AuthRequest } from './auth.guard';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  profile(@Req() request: AuthRequest) {
    return this.authService.profile(request.user!.sub);
  }

  @Get('menus')
  @UseGuards(AuthGuard)
  menus(@Req() request: AuthRequest) {
    return this.authService.menus(request.user!.sub);
  }
}
