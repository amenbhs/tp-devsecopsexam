import api from './api';
import type { ApiResponse, Category, Product } from '../types';

export const productService = {
  getAll: async (params?: Record<string, string | number | undefined>) => {
    const res = await api.get<ApiResponse<Product[]>>('/products', { params });
    return res.data.data;
  },
  getPopular: async () => {
    const res = await api.get<ApiResponse<Product[]>>('/products/popular');
    return res.data.data;
  },
  getNew: async () => {
    const res = await api.get<ApiResponse<Product[]>>('/products/new');
    return res.data.data;
  },
  getById: async (id: number) => {
    const res = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return res.data.data;
  },
  create: async (data: Partial<Product> & { categoryId: number }) => {
    const res = await api.post<ApiResponse<Product>>('/products', data);
    return res.data.data;
  },
  update: async (id: number, data: Partial<Product> & { categoryId: number }) => {
    const res = await api.put<ApiResponse<Product>>(`/products/${id}`, data);
    return res.data.data;
  },
  delete: async (id: number) => {
    await api.delete(`/products/${id}`);
  },
};

export const categoryService = {
  getAll: async (activeOnly = true) => {
    const res = await api.get<ApiResponse<Category[]>>('/categories', {
      params: { activeOnly },
    });
    return res.data.data;
  },
  create: async (data: { name: string; description?: string; active?: boolean }) => {
    const res = await api.post<ApiResponse<Category>>('/categories', data);
    return res.data.data;
  },
  update: async (id: number, data: { name: string; description?: string; active?: boolean }) => {
    const res = await api.put<ApiResponse<Category>>(`/categories/${id}`, data);
    return res.data.data;
  },
  delete: async (id: number) => {
    await api.delete(`/categories/${id}`);
  },
};
