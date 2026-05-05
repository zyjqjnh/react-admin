import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from './shared/AppLayout';
import { AuthGuard } from './shared/AuthGuard';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';
import { RolesPage } from './pages/RolesPage';
import { MenusPage } from './pages/MenusPage';
import { PermissionsPage } from './pages/PermissionsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/',
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'roles', element: <RolesPage /> },
      { path: 'menus', element: <MenusPage /> },
      { path: 'permissions', element: <PermissionsPage /> },
    ],
  },
]);
