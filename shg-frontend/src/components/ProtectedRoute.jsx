import { Navigate } from 'react-router-dom';
import { isAuthenticated, getUserRole } from '../utils/auth';

const ProtectedRoute = ({ children, roles }) => {

 if(!isAuthenticated()) {
  return <Navigate to="/login" replace />;
 }

 if(roles && !roles.includes(getUserRole())) {
  return <Navigate to="/" replace />;
 }

 return children;
};

export default ProtectedRoute;