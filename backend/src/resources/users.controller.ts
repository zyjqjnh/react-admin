import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Prisma, Status } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from './resource.dto';

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(
    @Query('username') username?: string,
    @Query('email') email?: string,
    @Query('status') status?: Status,
  ) {
    const where: Prisma.UserWhereInput = {
      username: username ? { contains: username } : undefined,
      email: email ? { contains: email } : undefined,
      status: status === Status.active || status === Status.disabled ? status : undefined,
    };
    const users = await this.prisma.user.findMany({
      where,
      orderBy: { id: 'asc' },
      include: { roles: { select: { id: true } } },
    });
    return users.map((user) => this.toPublicUser(user));
  }

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        password: await bcrypt.hash(dto.password, 10),
        nickname: dto.nickname,
        email: dto.email,
        avatar: dto.avatar || null,
        status: dto.status ?? Status.active,
        roles: { connect: (dto.roleIds ?? []).map((id) => ({ id })) },
      },
      include: { roles: { select: { id: true } } },
    });
    return this.toPublicUser(user);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    const { roleIds, ...data } = dto;
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...data,
        roles: roleIds ? { set: roleIds.map((roleId) => ({ id: roleId })) } : undefined,
      },
      include: { roles: { select: { id: true } } },
    });
    return this.toPublicUser(user);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.prisma.user.delete({ where: { id } });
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
  }) {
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
