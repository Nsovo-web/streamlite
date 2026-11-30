import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';

export default function ProtectedRoute({ children, requireProfile = false }) {
  const { user, loading } = useAuth();
  const { profile, loaded } = useProfile();
  const location = useLocation();
  if (loading || (user && requireProfile && !loaded)) return <p className="center">Loading...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (requireProfile && !profile) return <Navigate to="/profiles" replace />;
  return children;
}