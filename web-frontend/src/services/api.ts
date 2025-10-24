import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

// 创建axios实例
const api: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // 处理401未授权错误
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // 尝试刷新令牌
        await useAuthStore.getState().refreshToken();
        
        // 重新发送原始请求
        const token = useAuthStore.getState().token;
        if (token) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // 刷新失败，清除认证状态并重定向到登录页
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // 处理其他错误
    if (error.response?.status >= 500) {
      toast.error('服务器错误，请稍后重试');
    } else if (error.response?.status === 403) {
      toast.error('权限不足');
    } else if (error.response?.status === 404) {
      toast.error('请求的资源不存在');
    } else if (error.code === 'ECONNABORTED') {
      toast.error('请求超时，请检查网络连接');
    } else if (!error.response) {
      toast.error('网络错误，请检查网络连接');
    }

    return Promise.reject(error);
  }
);

export default api;
