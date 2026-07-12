import { jwtDecode } from "jwt-decode";

export const getUser = () => {
 try {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
 } catch {
  return null;
 }
};

export const getToken = () => localStorage.getItem('token');

export const isAuthenticated = () => {
 const token = getToken();
 if(!token) return false;
 try {
  const decoded = jwtDecode(token);
  return decoded.exp > Date.now() / 1000;
 } catch {
  return false;
 }
};

export const getUserRole = () => {
 const user = getUser();
 return user?.role || null;
};

export const getUserTaluka = () => {
 const user = getUser();
 return user?.taluka || null;
};

export const logout = () => {
 if (!window.confirm('Are you sure you want to logout?')) return;
 localStorage.removeItem('token');
 localStorage.removeItem('user');
 window.location.href = '/login?loggedOut=true';
};