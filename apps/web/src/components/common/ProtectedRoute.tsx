import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { authService } from '../../features/auth/authService';
import { UserRole } from '@mindloom/shared-types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, setUser, isLoading, setLoading } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    async function fetchUser() {
      if (isAuthenticated && !user) {
        try {
          const fetchedUser = await authService.getMe();
          setUser(fetchedUser);
        } catch {
          useAuthStore.getState().logout();
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
    fetchUser();
  }, [isAuthenticated, user, setUser, setLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/404" replace />;
  }

  return <>{children}</>;
};
