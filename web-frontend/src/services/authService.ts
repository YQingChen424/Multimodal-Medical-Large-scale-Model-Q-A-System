import api from './api';
import { ApiResponse, User, LoginCredentials, RegisterData } from '@/types';

export const authService = {
  // 用户登录
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string; refreshToken: string }>> {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // 用户注册
  async register(data: RegisterData): Promise<ApiResponse<{ user: User; token: string; refreshToken: string }>> {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  // 刷新令牌
  async refreshToken(data: { refreshToken: string }): Promise<ApiResponse<{ token: string; refreshToken: string }>> {
    const response = await api.post('/auth/refresh', data);
    return response.data;
  },

  // 用户登出
  async logout(): Promise<ApiResponse> {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // 获取当前用户信息
  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // 更新用户信息
  async updateProfile(data: Partial<User['profile']>): Promise<ApiResponse<User>> {
    const response = await api.put('/auth/me', { profile: data });
    return response.data;
  },

  // 修改密码
  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<ApiResponse> {
    const response = await api.put('/auth/password', data);
    return response.data;
  },

  // 忘记密码
  async forgotPassword(email: string): Promise<ApiResponse> {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // 重置密码
  async resetPassword(data: { token: string; newPassword: string }): Promise<ApiResponse> {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  }
};
