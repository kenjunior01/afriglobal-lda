import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/hooks/useAuthStore';

interface AdminGuardProps {
  children: ReactNode;
  allowedRoles?: string[];
}

export function AdminGuard({ children, allowedRoles = ['super_admin', 'growth_lead', 'operations', 'risk_compliance', 'finance', 'support', 'country_lead'] }: AdminGuardProps) {
  const { user, profile } = useAuthStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = profile?.role || 'user';
  const isAdmin = allowedRoles.includes(userRole);

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}