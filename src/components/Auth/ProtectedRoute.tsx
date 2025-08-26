import React from 'react';
import { useAuth } from './AuthProvider';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'psychologist';
  restrictToEmail?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole,
  restrictToEmail 
}) => {
  const { user, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (requiredRole && userRole !== requiredRole && userRole !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">
            Доступ заборонено
          </h1>
          <p className="text-muted-foreground">
            У вас немає прав для перегляду цієї сторінки.
          </p>
        </div>
      </div>
    );
  }

  if (restrictToEmail && user?.email !== restrictToEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">
            Доступ заборонено
          </h1>
          <p className="text-muted-foreground">
            У вас немає прав для перегляду цієї сторінки.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};