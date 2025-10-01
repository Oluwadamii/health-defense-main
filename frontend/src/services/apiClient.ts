import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth service
export const authService = {
  register: async (data: {
    email: string;
    password: string;
    name: string;
    role?: string;
  }) => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password });
    if (response.data.success) {
      localStorage.setItem('auth_token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  },

  getProfile: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token');
  },
};

// Security service
export const securityService = {
  uploadLogs: async (logs: any[]) => {
    const response = await apiClient.post('/security/logs/upload', { logs });
    return response.data;
  },

  getLogs: async (filters?: {
    limit?: number;
    offset?: number;
    minRiskScore?: number;
    userId?: string;
    status?: string;
  }) => {
    const response = await apiClient.get('/security/logs', { params: filters });
    return response.data;
  },

  getIncidents: async (filters?: {
    limit?: number;
    offset?: number;
    severity?: string;
    status?: string;
  }) => {
    const response = await apiClient.get('/security/incidents', { params: filters });
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await apiClient.get('/security/dashboard/stats');
    return response.data;
  },

  subscribeToEvents: (onEvent: (event: any) => void) => {
    const token = localStorage.getItem('auth_token');
    const eventSource = new EventSource(
      `${API_BASE_URL}/security/events/stream?token=${token}`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onEvent(data);
      } catch (error) {
        console.error('Failed to parse event:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('EventSource error:', error);
      eventSource.close();
    };

    return {
      close: () => eventSource.close(),
    };
  },
};

export default apiClient;

