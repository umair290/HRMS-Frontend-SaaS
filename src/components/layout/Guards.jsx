import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function AuthGuard({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function RoleGuard({ minRole, children }) {
  const { isMinRole } = useAuth();
  if (!isMinRole(minRole)) return <div className="p-12 text-center text-gray-400 text-sm">Access denied — insufficient permissions</div>;
  return children;
}

export function ModuleGuard({ moduleKey, children }) {
  const { hasModule } = useAuth();
  if (!hasModule(moduleKey)) return <div className="p-12 text-center text-gray-400 text-sm">This module is not enabled for your company</div>;
  return children;
}
