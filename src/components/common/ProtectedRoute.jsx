import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageSpinner from './PageSpinner';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ roles }) {
  const { isAuth, role } = useAuth();
  const { initialized } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized) return <PageSpinner />;
  if (!isAuth) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(role))
    return <Navigate to="/" replace />;

  return <Outlet />;
}
