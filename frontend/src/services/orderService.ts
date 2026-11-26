import api from './api';
import type { ApiResponse, Order, OrderStatus } from '../types';

export const orderService = {
  create: async (data: Record<string, string>) => {
    const res = await api.post<ApiResponse<Order>>('/orders', data);
    return res.data.data;
  },
  getAll: async () => {
    const res = await api.get<ApiResponse<Order[]>>('/orders');
    return res.data.data;
  },
  getById: async (id: number) => {
    const res = await api.get<ApiResponse<Order>>(`/orders/${id}`);
    return res.data.data;
  },
  getAllAdmin: async () => {
    const res = await api.get<ApiResponse<Order[]>>('/orders/admin/all');
    return res.data.data;
  },
  updateStatus: async (id: number, status: OrderStatus) => {
    const res = await api.put<ApiResponse<Order>>(`/orders/${id}/status`, { status });
    return res.data.data;
  },
};
