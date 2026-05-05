import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertPermissionDto } from './resource.dto';

@Controller('permissions')
@UseGuards(AuthGuard)
export class PermissionsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.permission.findMany({ orderBy: { id: 'asc' } });
  }

  @Post()
  create(@Body() dto: UpsertPermissionDto) {
    return this.prisma.permission.create({ data: dto });
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpsertPermissionDto) {
    return this.prisma.permission.update({ where: { id }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.prisma.permission.delete({ where: { id } });
  }
}
