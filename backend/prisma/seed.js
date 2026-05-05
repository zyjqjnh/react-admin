const { PrismaClient, Status } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const permissions = [
    { id: 1, name: '查看用户', code: 'user:read', resource: 'user', action: 'read' },
    { id: 2, name: '创建用户', code: 'user:create', resource: 'user', action: 'create' },
    { id: 3, name: '更新用户', code: 'user:update', resource: 'user', action: 'update' },
    { id: 4, name: '删除用户', code: 'user:delete', resource: 'user', action: 'delete' },
    { id: 5, name: '查看角色', code: 'role:read', resource: 'role', action: 'read' },
    { id: 6, name: '更新角色', code: 'role:update', resource: 'role', action: 'update' },
    { id: 7, name: '查看菜单', code: 'menu:read', resource: 'menu', action: 'read' },
    { id: 8, name: '更新权限', code: 'permission:update', resource: 'permission', action: 'update' },
  ];

  const menus = [
    { id: 1, title: '工作台', path: '/dashboard', icon: 'DashboardOutlined', order: 1 },
    { id: 2, title: '用户管理', path: '/users', icon: 'TeamOutlined', order: 2 },
    { id: 3, title: '角色管理', path: '/roles', icon: 'SafetyCertificateOutlined', order: 3 },
    { id: 4, title: '菜单管理', path: '/menus', icon: 'ProfileOutlined', order: 4 },
    { id: 5, title: '权限管理', path: '/permissions', icon: 'KeyOutlined', order: 5 },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { code: permission.code },
      update: permission,
      create: permission,
    });
  }

  for (const menu of menus) {
    await prisma.menu.upsert({
      where: { id: menu.id },
      update: { ...menu, status: Status.active },
      create: { ...menu, status: Status.active },
    });
  }

  await prisma.role.upsert({
    where: { code: 'admin' },
    update: {
      name: '超级管理员',
      description: '拥有全部管理权限',
      status: Status.active,
      permissions: { set: permissions.map((item) => ({ id: item.id })) },
      menus: { set: menus.map((item) => ({ id: item.id })) },
    },
    create: {
      id: 1,
      name: '超级管理员',
      code: 'admin',
      description: '拥有全部管理权限',
      status: Status.active,
      permissions: { connect: permissions.map((item) => ({ id: item.id })) },
      menus: { connect: menus.map((item) => ({ id: item.id })) },
    },
  });

  await prisma.role.upsert({
    where: { code: 'operator' },
    update: {
      name: '运营人员',
      description: '负责日常业务配置',
      status: Status.active,
      permissions: { set: [{ id: 1 }, { id: 2 }, { id: 5 }, { id: 6 }] },
      menus: { set: [{ id: 1 }, { id: 2 }, { id: 4 }] },
    },
    create: {
      id: 2,
      name: '运营人员',
      code: 'operator',
      description: '负责日常业务配置',
      status: Status.active,
      permissions: { connect: [{ id: 1 }, { id: 2 }, { id: 5 }, { id: 6 }] },
      menus: { connect: [{ id: 1 }, { id: 2 }, { id: 4 }] },
    },
  });

  await prisma.role.upsert({
    where: { code: 'viewer' },
    update: {
      name: '只读访客',
      description: '只能查看基础数据',
      status: Status.disabled,
      permissions: { set: [{ id: 1 }, { id: 5 }] },
      menus: { set: [{ id: 1 }, { id: 2 }] },
    },
    create: {
      id: 3,
      name: '只读访客',
      code: 'viewer',
      description: '只能查看基础数据',
      status: Status.disabled,
      permissions: { connect: [{ id: 1 }, { id: 5 }] },
      menus: { connect: [{ id: 1 }, { id: 2 }] },
    },
  });

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      nickname: '超级管理员',
      email: 'admin@example.com',
      status: Status.active,
      roles: { set: [{ id: 1 }] },
    },
    create: {
      id: 1,
      username: 'admin',
      password: await bcrypt.hash('admin123', 10),
      nickname: '超级管理员',
      email: 'admin@example.com',
      status: Status.active,
      roles: { connect: [{ id: 1 }] },
    },
  });

  await prisma.user.upsert({
    where: { username: 'editor' },
    update: {
      nickname: '内容运营',
      email: 'editor@example.com',
      status: Status.active,
      roles: { set: [{ id: 2 }] },
    },
    create: {
      id: 2,
      username: 'editor',
      password: await bcrypt.hash('editor123', 10),
      nickname: '内容运营',
      email: 'editor@example.com',
      status: Status.active,
      roles: { connect: [{ id: 2 }] },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
