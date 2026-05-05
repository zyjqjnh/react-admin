# React Admin + NestJS

一个前后端分离的后台管理项目骨架，包含登录注册、用户管理、菜单管理、角色管理、权限管理。

## 技术栈

- Frontend: React, Vite, TypeScript, Ant Design, React Router, Axios
- Backend: NestJS, TypeScript, JWT, class-validator
- Storage: Prisma + MySQL

## 启动

```bash
npm install
copy backend\.env.example backend\.env
npm --workspace backend run prisma:migrate -- --name init
npm --workspace backend run db:seed
npm run dev
```

如果本机没有 MySQL，可以先用 Docker 启动一份：

```bash
docker compose up -d mysql
```

`backend/.env` 默认连接：

```text
mysql://root:password@localhost:3306/react_admin
```

- 前端: http://localhost:5173
- 后端: http://localhost:3000

默认管理员账号：

```text
username: admin
password: admin123
```

## API

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/profile`
- `GET/POST/PATCH/DELETE /users`
- `GET/POST/PATCH/DELETE /roles`
- `GET/POST/PATCH/DELETE /menus`
- `GET/POST/PATCH/DELETE /permissions`
