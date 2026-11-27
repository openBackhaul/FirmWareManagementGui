import axios from 'axios';
import { authUtils } from '../utils/authUtils.js';

const apiClient = axios.create({
  baseURL: import.meta.env?.VITE_BACKEND_URL || '',
  timeout: 15000,
});

// Request interceptor: inject ONF correlation headers automatically
apiClient.interceptors.request.use(
  (config) => {
    const journey = config.journey || 'general';
    const standardHeaders = authUtils.getHeaders(journey);
    config.headers = {
      ...config.headers,
      ...standardHeaders,
    };
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: extract openBackhaul errorDescription and handle status codes
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const backendMessage = data?.message || data?.reason || '';

      if (status === 401 || status === 403) {
        authUtils.clearAuth();
        error.userMessage = 'Session expired or unauthorized. Please re-authenticate.';
      } else if (status === 409) {
        error.userMessage = backendMessage || 'A server with this label already exists in RunningDS.';
      } else if (status === 404) {
        error.userMessage = backendMessage || 'The requested server label was not found in RunningDS.';
      } else if (status === 462) {
        // Validation failure from p1ValidationManager (PlantUML ErrorMessage2)
        error.userMessage = backendMessage ? `Validation Rejected: ${backendMessage}` : 'Validation check failed in p1ValidationManager.';
      } else if (status === 463) {
        // Referenced by firmware resource on delete
        const refList = data['referencing-object'] ? ` (${data['referencing-object'].join(', ')})` : '';
        error.userMessage = `Cannot delete server: it is currently referenced by firmware package(s)${refList}.`;
      } else if (status === 500) {
        error.userMessage = 'RunningDS / Database error. Service failed to commit data.';
      } else {
        error.userMessage = backendMessage || `Request failed with HTTP status ${status}.`;
      }
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('Network Error')) {
      error.userMessage = 'Backend server is unreachable. Please verify network connectivity or mock server status.';
    } else {
      error.userMessage = error.message || 'An unexpected error occurred.';
    }

    return Promise.reject(error);
  }
);

export default apiClient;
