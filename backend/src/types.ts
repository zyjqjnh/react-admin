export type Status = 'active' | 'disabled';

export interface User {
  id: number;
  username: string;
  password: string;
  nickname: string;
  email: string;
  avatar?: string | null;
  status: Status;
  roleIds: number[];
  createdAt: string;
}

export interface Role {
  id: number;
  name: string;
  code: string;
  description: string;
  permissionIds: number[];
  menuIds: number[];
  status: Status;
}

export interface Menu {
  id: number;
  title: string;
  path: string;
  icon: string;
  parentId?: number | null;
  order: number;
  status: Status;
}

export interface Permission {
  id: number;
  name: string;
  code: string;
  resource: string;
  action: string;
}

export type PublicUser = Omit<User, 'password'>;

export interface PublicUserResponse {
  id: number;
  username: string;
  nickname: string;
  email: string;
  avatar?: string | null;
  status: Status;
  roleIds: number[];
  createdAt: string;
}
