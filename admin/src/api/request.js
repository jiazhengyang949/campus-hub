import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '../router';

const request = axios.create({ baseURL: '/api', timeout: 10000 });

request.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

request.interceptors.response.use(
  response => {
    const res = response.data;
    if (res.code === 0) return res.data;
    ElMessage.error(res.message || '请求失败');
    return Promise.reject(res);
  },
  error => {
    const isLogin = (error.config?.url || '').includes('/auth/login');
    if (error.response?.status === 401 && !isLogin) {
      // 登录过期：清除凭据并跳转（登录接口自身的 401 是“账号或密码错误”，不在此处理）
      localStorage.removeItem('token');
      router.push('/login');
      ElMessage.error('登录已过期，请重新登录');
    } else if (error.response) {
      ElMessage.error(error.response.data?.message || '请求失败');
    } else {
      ElMessage.error('网络连接失败，请稍后重试');
    }
    return Promise.reject(error);
  }
);

export default request;
