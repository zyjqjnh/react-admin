import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Status } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertRoleDto } from './resource.dto';

@Controller('roles')
@UseGuards(AuthGuard)
export class RolesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const roles = await this.prisma.role.findMany({
      orderBy: { id: 'asc' },
      include: {
        permissions: { select: { id: true } },
        menus: { select: { id: true } },
      },
    });
    return roles.map((role) => this.toRoleResponse(role));
  }

  @Post()
  async create(@Body() dto: UpsertRoleDto) {
    const role = await this.prisma.role.create({
      data: {
        name: dto.name,
        code: dto.code,
        description: dto.description ?? '',
        status: dto.status ?? Status.active,
        permissions: { connect: (dto.permissionIds ?? []).map((id) => ({ id })) },
        menus: { connect: (dto.menuIds ?? []).map((id) => ({ id })) },
      },
      include: {
        permissions: { select: { id: true } },
        menus: { select: { id: true } },
      },
    });
    return this.toRoleResponse(role);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpsertRoleDto) {
    const role = await this.prisma.role.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        description: dto.description ?? '',
        status: dto.status ?? Status.active,
        permissions: { set: (dto.permissionIds ?? []).map((permissionId) => ({ id: permissionId })) },
        menus: { set: (dto.menuIds ?? []).map((menuId) => ({ id: menuId })) },
      },
      include: {
        permissions: { select: { id: true } },
        menus: { select: { id: true } },
      },
    });
    return this.toRoleResponse(role);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.prisma.role.delete({ where: { id } });
  }

  private toRoleResponse(role: {
    id: number;
    name: string;
    code: string;
    description: string;
    status: Status;
    permissions: { id: number }[];
    menus: { id: number }[];
  }) {
    return {
      id: role.id,
      name: role.name,
      code: role.code,
      description: role.description,
      status: role.status,
      permissionIds: role.permissions.map((item) => item.id),
      menuIds: role.menus.map((item) => item.id),
    };
  }
}
