import axios from 'axios';

const backendUrl = import.meta.env.VITE_API_URL || 'https://order-tracking-system-r2fk.onrender.com';
const API = axios.create({ baseURL: `${backendUrl}/api` });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);

// Orders
export const searchOrder = (query) => API.get(`/orders/search?query=${encodeURIComponent(query)}`);
export const getOrderById = (id) => API.get(`/orders/${id}`);
export const cancelOrder = (orderId) => API.put('/orders/cancel', { orderId });
export const updateOrderStatus = (data) => API.put('/orders/update-status', data);
export const createOrder = (data) => API.post('/orders/create', data);
export const getUserOrders = () => API.get('/orders/user');

// Admin
export const getDashboard = () => API.get('/admin/dashboard');
export const getAllOrders = (params) => API.get('/admin/orders', { params });
export const getAllUsers = () => API.get('/admin/users');

// Feedback
export const submitFeedback = (data) => API.post('/feedback', data);
export const getOrderFeedback = (orderId) => API.get(`/feedback/${orderId}`);
export const getAllFeedback = () => API.get('/feedback/admin');

export default API;
