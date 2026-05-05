import { http } from './http';
import type { AuthResult, Menu, Permission, Role, User } from './types';

export const authApi = {
  login: (data: { username: string; password: string }) => http.post<unknown, AuthResult>('/auth/login', data),
  register: (data: { username: string; password: string; email: string; nickname: string }) =>
    http.post<unknown, AuthResult>('/auth/register', data),
  profile: () => http.get<unknown, { user: User; menus: Menu[] }>('/auth/profile'),
  menus: () => http.get<unknown, Menu[]>('/auth/menus'),
};

export const usersApi = {
  list: (params?: { username?: string; email?: string; status?: string }) => http.get<unknown, User[]>('/users', { params }),
  create: (data: Partial<User> & { password?: string }) => http.post<unknown, User>('/users', data),
  update: (id: number, data: Partial<User>) => http.patch<unknown, User>(`/users/${id}`, data),
  remove: (id: number) => http.delete<unknown, void>(`/users/${id}`),
};

export const rolesApi = {
  list: () => http.get<unknown, Role[]>('/roles'),
  create: (data: Partial<Role>) => http.post<unknown, Role>('/roles', data),
  update: (id: number, data: Partial<Role>) => http.patch<unknown, Role>(`/roles/${id}`, data),
  remove: (id: number) => http.delete<unknown, void>(`/roles/${id}`),
};

export const menusApi = {
  list: () => http.get<unknown, Menu[]>('/menus'),
  create: (data: Partial<Menu>) => http.post<unknown, Menu>('/menus', data),
  update: (id: number, data: Partial<Menu>) => http.patch<unknown, Menu>(`/menus/${id}`, data),
  remove: (id: number) => http.delete<unknown, void>(`/menus/${id}`),
};

export const permissionsApi = {
  list: () => http.get<unknown, Permission[]>('/permissions'),
  create: (data: Partial<Permission>) => http.post<unknown, Permission>('/permissions', data),
  update: (id: number, data: Partial<Permission>) => http.patch<unknown, Permission>(`/permissions/${id}`, data),
  remove: (id: number) => http.delete<unknown, void>(`/permissions/${id}`),
};

export const dashboardApi = {
  stats: () =>
    http.get<unknown, { users: number; roles: number; menus: number; permissions: number }>('/dashboard/stats'),
};

export const uploadApi = {
  avatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return http.post<unknown, { url: string }>('/uploads/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
