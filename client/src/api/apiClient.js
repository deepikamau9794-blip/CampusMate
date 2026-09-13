import axios from 'axios';
import { handleFallbackRequest } from './fallbackHandler.js';

const isVercelStatic = typeof window !== 'undefined' && 
  (window.location.hostname.includes('vercel.app') || window.location.hostname.includes('netlify.app')) && 
  !import.meta.env.VITE_API_BASE_URL;

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Token & Route to Fallback on Static Vercel
apiClient.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('campusmate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (isVercelStatic) {
      config.adapter = async (cfg) => {
        const data = await handleFallbackRequest(cfg);
        return {
          data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: cfg
        };
      };
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 405 / 404 fallback or 401 Unauthorized
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If backend returned 405 Method Not Allowed, 404 Not Found, or Network Error
    if (
      (error.response && (error.response.status === 405 || error.response.status === 404)) ||
      error.code === 'ERR_NETWORK' ||
      !error.response
    ) {
      try {
        console.warn('[API Interceptor] Backend unavailable (Status ' + (error.response?.status || 'Offline') + '), switching to client fallback engine.');
        const fallbackData = await handleFallbackRequest(error.config);
        return {
          data: fallbackData,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: error.config
        };
      } catch (fallbackErr) {
        console.error('[Fallback Error]', fallbackErr);
      }
    }

    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login if session expired
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        localStorage.removeItem('campusmate_token');
        localStorage.removeItem('campusmate_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;

