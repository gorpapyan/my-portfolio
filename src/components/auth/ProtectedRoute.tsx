import { useEffect, useRef, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AdminAccessStatus } from './AdminAccessFrame';
import { adminDestination, type AdminAccessReason } from './adminAccess';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, isLoading } = useAuth();
  const { pathname, search } = useLocation();
  const admitted = useRef(false);

  useEffect(() => {
    if (!isLoading && user && isAdmin) admitted.current = true;
  }, [isLoading, user, isAdmin]);

  if (isLoading) return <AdminAccessStatus />;

  if (!user || !isAdmin) {
    const reason: AdminAccessReason = user ? 'restricted' : admitted.current ? 'ended' : 'required';
    const destination = adminDestination(pathname.toLowerCase().replace(/\/+$/, '') + search);
    return <Navigate to="/admin/login" replace state={{ destination, reason }} />;
  }

  return <>{children}</>;
}
