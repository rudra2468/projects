import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { auth } = useAuth();

  // Not logged in → Customer login
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Admin only → Home page for non-admins
  if (adminOnly && auth.user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}
