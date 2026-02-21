// src/api.js - COMPLETE VERSION
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

export const api = {
  // Products API
  getProducts: () => API.get('/products'),
  getProduct: (id) => API.get(`/products/${id}`),  // 🔥 ADD THIS LINE
  createProduct: (product) => API.post('/products', product),
  updateProduct: (id, product) => API.put(`/products/${id}`, product),
  deleteProduct: (id) => API.delete(`/products/${id}`),
  
  // Orders API
  getOrders: () => API.get('/orders'),
  createOrder: (order) => API.post('/orders', order),
  updateOrder: (id, order) => API.put(`/orders/${id}`, order),

  // ADD to api object:
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials)

};

export default api;
