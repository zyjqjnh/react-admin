import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Status } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import type { PublicUserResponse } from '../types';
import type { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
      include: { roles: { select: { id: true } } },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    if (user.status !== Status.active) throw new UnauthorizedException('账号已禁用');
    return this.createAuthResult(this.toPublicUser(user), await this.getUserMenus(user.id));
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { username: dto.username } });
    if (existing) {
      throw new BadRequestException('用户名已存在');
    }
    const viewerRole = await this.prisma.role.findUnique({ where: { code: 'viewer' } });
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        password: await bcrypt.hash(dto.password, 10),
        nickname: dto.nickname,
        email: dto.email,
        status: Status.active,
        roles: viewerRole ? { connect: [{ id: viewerRole.id }] } : undefined,
      },
      include: { roles: { select: { id: true } } },
    });
    return this.createAuthResult(this.toPublicUser(user), await this.getUserMenus(user.id));
  }

  async profile(userId: number) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { roles: { select: { id: true } } },
    });
    return {
      user: this.toPublicUser(user),
      menus: await this.getUserMenus(user.id),
    };
  }

  async menus(userId: number) {
    return this.getUserMenus(userId);
  }

  private createAuthResult(user: PublicUserResponse, menus: Array<{
    id: number;
    title: string;
    path: string;
    icon: string;
    parentId: number | null;
    order: number;
    status: Status;
  }>) {
    return {
      accessToken: this.jwtService.sign({ sub: user.id, username: user.username }),
      user,
      menus,
    };
  }

  private async getUserMenus(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          where: { status: Status.active },
          include: {
            menus: {
              where: { status: Status.active },
            },
          },
        },
      },
    });
    const menuMap = new Map<number, {
      id: number;
      title: string;
      path: string;
      icon: string;
      parentId: number | null;
      order: number;
      status: Status;
    }>();
    for (const role of user?.roles ?? []) {
      for (const menu of role.menus) {
        menuMap.set(menu.id, {
          id: menu.id,
          title: menu.title,
          path: menu.path,
          icon: menu.icon,
          parentId: menu.parentId,
          order: menu.order,
          status: menu.status,
        });
      }
    }
    return [...menuMap.values()].sort((a, b) => a.order - b.order || a.id - b.id);
  }

  private toPublicUser(user: {
    id: number;
    username: string;
    nickname: string;
    email: string;
    avatar: string | null;
    status: Status;
    createdAt: Date;
    roles: { id: number }[];
  }): PublicUserResponse {
    return {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      email: user.email,
      avatar: user.avatar,
      status: user.status,
      roleIds: user.roles.map((role) => role.id),
      createdAt: user.createdAt.toISOString(),
    };
  }
}
