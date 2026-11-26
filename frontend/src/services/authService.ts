import api from './api';
import type { ApiResponse, AuthResponse } from '../types';

export const authService = {
  register: async (data: Record<string, string>) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return res.data.data;
  },
  login: async (email: string, password: string) => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password });
    return res.data.data;
  },
};
