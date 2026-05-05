import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

export function AuthGuard({ children }: { children: ReactNode }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" replace />;
}
