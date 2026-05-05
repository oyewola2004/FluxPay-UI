import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = 'https://localhost:7008/api';

const api = axios.create({
  baseURL: 'https://localhost:7008/api', // Double check this port!
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach JWT & API Key
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fluxpay_token');
  const apiKey = localStorage.getItem('fluxpay_api_key'); 
  
  console.log("Headers Check - Token:", !!token, "API Key:", !!apiKey);

  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (apiKey) config.headers['x-api-key'] = apiKey;
  
  return config;
});

// Response Interceptor: Handle Refresh Token & Global Errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // --- FIX: Don't attempt refresh for Auth endpoints ---
    if (originalRequest.url.includes('/auth/')) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      // ... rest of your refresh logic
    }
    return Promise.reject(error);
  }
);

export default api;