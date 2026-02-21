import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const api = {
  getProducts: () => API.get('/products'),
  saveProducts: (products) => API.put('/products', products),
  getOrders: () => API.get('/orders'),
  saveOrders: (orders) => API.put('/orders', orders)
};
