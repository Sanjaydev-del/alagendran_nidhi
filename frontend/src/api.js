import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Auto-attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const branchId = localStorage.getItem('selected_branch');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (branchId) config.headers['x-branch-id'] = branchId;
  return config;
});

// Auto handle global errors and 401/403 states
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Session validation
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    // UX Error mapping
    let errorMessage = "A system error occurred. Please try again.";
    if (error.response?.data) {
      if (typeof error.response.data.message === 'string') {
        errorMessage = error.response.data.message;
      } else if (typeof error.response.data === 'string') {
        // Prevent raw HTML/JSON string splillover if possible, but use it if short
        errorMessage = error.response.data.length < 100 ? error.response.data : "Invalid server response.";
      }
    } else if (error.message) {
      errorMessage = error.message;
    }

    // Don't toast 401 unauth directly here because redirect happens
    if (error.response?.status !== 401) {
      toast.error(errorMessage);
    }
    
    return Promise.reject(error);
  }
);

export default api;
