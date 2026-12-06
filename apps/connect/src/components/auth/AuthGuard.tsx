import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useProviders } from '@/contexts/Providers';

interface AuthGuardProps {
  children: ReactNode;
  requireProfile?: boolean;
  fallbackPath?: string;
}

export function AuthGuard({ children, requireProfile = true, fallbackPath = '/login' }: AuthGuardProps) {
  const { user, session, loading, profile } = useAuthStore();
  const { loading: providersLoading } = useProviders();
  const location = useLocation();

  if (loading || providersLoading) {
    return null;
  }

  if (!user || !session) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  if (requireProfile && !profile) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}