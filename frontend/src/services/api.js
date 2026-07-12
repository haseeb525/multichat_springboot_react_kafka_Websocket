import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

// Axios Instance Config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Auto-attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- AUTH API CALLS ---
export const signupAPI = async (userData) => {
  const response = await api.post('/api/auth/signup', userData);
  return response.data;
};

export const loginAPI = async (credentials) => {
  const response = await api.post('/api/auth/login', credentials);
  return response.data; // Returns { token, email, role, name }
};

// --- CHAT SYSTEM REST API CALLS ---
export const startChatAPI = async (customerEmail, category) => {
  const response = await api.post(`/api/chat/room?customerEmail=${customerEmail}&category=${category}`);
  return response.data;
};

export const acceptChatAPI = async (roomId, agentEmail) => {
  const response = await api.put(`/api/chat/room/${roomId}/accept?agentEmail=${agentEmail}`);
  return response.data;
};

export const getActiveRoomsAPI = async (category, status = 'OPEN') => {
  const response = await api.get(`/api/chat/rooms?category=${category}&status=${status}`);
  return response.data;
};

export const getChatHistoryAPI = async (roomId) => {
  const response = await api.get(`/api/chat/history/${roomId}`);
  return response.data;
};

export default api;