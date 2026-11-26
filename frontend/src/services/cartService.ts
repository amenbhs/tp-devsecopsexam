import api from './api';
import type { ApiResponse, Cart } from '../types';

export const cartService = {
  get: async () => {
    const res = await api.get<ApiResponse<Cart>>('/cart');
    return res.data.data;
  },
  addItem: async (productId: number, quantity = 1) => {
    const res = await api.post<ApiResponse<Cart>>('/cart/items', { productId, quantity });
    return res.data.data;
  },
  updateItem: async (itemId: number, quantity: number) => {
    const res = await api.put<ApiResponse<Cart>>(`/cart/items/${itemId}`, { quantity });
    return res.data.data;
  },
  removeItem: async (itemId: number) => {
    const res = await api.delete<ApiResponse<Cart>>(`/cart/items/${itemId}`);
    return res.data.data;
  },
  clear: async () => {
    const res = await api.delete<ApiResponse<Cart>>('/cart');
    return res.data.data;
  },
};
