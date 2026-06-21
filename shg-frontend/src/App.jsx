import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { isAuthenticated } from "./utils/auth";

// Layout 
import MainLayout from './layout/MainLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ShgList from './pages/ShgList';
import ShgDetail from './pages/ShgDetail';
import AddShg from './pages/AddShg';
import EditShg from './pages/EditShg';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import UserManagement from './pages/UserManagement';
import MasterData from './pages/MasterData';
import ChangePassword from './pages/ChangePassword';
import NotFound from './pages/Notfound';
import ProtectedRoute from "./components/ProtectedRoute";

// Wrapper that checks auth on every render
const PublicRoute = ({ children }) => {
  return isAuthenticated() ? <Navigate to="/" replace /> : children;
};

function App() {

  return(
    <BrowserRouter>
      <Routes>
        {/* Public Login Page */ }
        {/* Login — redirect to dashboard if already logged in */}
        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }/>

        {/* All other pages inside MainLayout */}

        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard/>} />
          <Route path="shgs" element={<ShgList/>}/>
          <Route path="shgs/:id" element={<ShgDetail/>}/>

          <Route path="shgs/add" element={
            <ProtectedRoute roles={['Admin', 'Officer']}>
              <AddShg />
            </ProtectedRoute>
          } />

          <Route path="shgs/edit/:id" element={
            <ProtectedRoute roles={[ 'Admin', 'Officer' ]}>
              <EditShg/>
            </ProtectedRoute>
          }/>

          <Route path="analytics" element={<Analytics/>} />
          <Route path="reports" element={<Reports/>} />

          <Route path="users" element={
            <ProtectedRoute roles={[ 'Admin' ]}>
              <UserManagement />
            </ProtectedRoute>
          }/>       

          <Route path="master" element={
            <ProtectedRoute roles={[ 'Admin']}>
              <MasterData/>
            </ProtectedRoute>
          } />

          <Route path="change-password" element={
            <ProtectedRoute roles={[ 'Admin', 'Officer']}>
              <ChangePassword/>
            </ProtectedRoute>
          } />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound/>} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;