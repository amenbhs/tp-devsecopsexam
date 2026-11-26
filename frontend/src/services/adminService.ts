import api from './api';
import type { ApiResponse, Commission, Dashboard, UserProfile } from '../types';

export const adminService = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<Dashboard>>('/admin/dashboard');
    return res.data.data;
  },
  getCommissions: async () => {
    const res = await api.get<ApiResponse<Commission[]>>('/admin/commissions');
    return res.data.data;
  },
  getStatistics: async () => {
    const res = await api.get<ApiResponse<Record<string, number>>>('/admin/statistics');
    return res.data.data;
  },
  getClients: async () => {
    const res = await api.get<ApiResponse<UserProfile[]>>('/admin/clients');
    return res.data.data;
  },
};

export const userService = {
  getProfile: async () => {
    const res = await api.get<ApiResponse<UserProfile>>('/users/profile');
    return res.data.data;
  },
  updateProfile: async (data: Partial<UserProfile>) => {
    const res = await api.put<ApiResponse<UserProfile>>('/users/profile', data);
    return res.data.data;
  },
};
