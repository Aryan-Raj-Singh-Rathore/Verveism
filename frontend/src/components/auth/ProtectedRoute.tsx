import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, user } = useAuth();

  useEffect(() => {
    console.log('ProtectedRoute Check:', {
      isAuthenticated,
      isAdmin,
      requireAdmin,
      userRole: user?.role
    });
  }, [isAuthenticated, isAdmin, requireAdmin, user]);

  if (!isAuthenticated) {
    toast.error('Please login to access this page');
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    toast.error('Access denied. Admin privileges required.');
    console.error('Admin access denied. User role:', user?.role);
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
