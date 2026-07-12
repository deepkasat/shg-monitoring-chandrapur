import axios from 'axios';

const API = axios.create({
 baseURL: 'http://localhost:5087/api'
});

// Automatically attach token to every request.
API.interceptors.request.use((config) => {
 const token = localStorage.getItem('token');
 if(token) {
  config.headers.Authorization = `Bearer ${token}`;
 }
 return config;
});

// Handle 401 responses globally
API.interceptors.response.use(
 (response) => response,
 (error) => {
  if(error.response?.status === 401) {
   localStorage.removeItem('token');
   localStorage.removeItem('user');
   // store msg to show on login page
   localStorage.setItem('sessionExpired', 'true');
   setTimeout(() => {
    window.location.href = '/login';
   }, 100);
  }
  return Promise.reject(error);
 }
);

export default API;