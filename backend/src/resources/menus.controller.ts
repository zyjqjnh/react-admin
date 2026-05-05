import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Status } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertMenuDto } from './resource.dto';

@Controller('menus')
@UseGuards(AuthGuard)
export class MenusController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.menu.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
  }

  @Post()
  async create(@Body() dto: UpsertMenuDto) {
    const order = dto.order ?? (await this.prisma.menu.count()) + 1;
    return this.prisma.menu.create({
      data: {
        title: dto.title,
        path: dto.path,
        icon: dto.icon ?? '',
        parentId: dto.parentId ?? null,
        order,
        status: dto.status ?? Status.active,
      },
    });
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpsertMenuDto) {
    return this.prisma.menu.update({
      where: { id },
      data: {
        title: dto.title,
        path: dto.path,
        icon: dto.icon ?? '',
        parentId: dto.parentId ?? null,
        order: dto.order,
        status: dto.status ?? Status.active,
      },
    });
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.prisma.menu.delete({ where: { id } });
  }
}
