import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  
  // Check localStorage directly
  const token = localStorage.getItem('fluxpay_token');

  if (loading) {
    return <div className="h-screen flex items-center justify-center">Checking Session...</div>;
  }

  // If there's no state AND no token in storage, kick them out
  if (!isAuthenticated && !token) {
    // Save the location they were trying to go to
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;