import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://10.106.25.80:5000/api';

export { API_BASE };

export const PUBLIC_FILE_BASE = API_BASE.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  try {
    const sessionStr = await AsyncStorage.getItem('session');
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      if (session?.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    }
  } catch {
  }
  return config;
});

export default api;

export async function apiFetch(path: string, options: {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: Record<string, any>;
  params?: Record<string, any>;
  token?: string; 
} = {}) {
  const { method = 'GET', body, params, token } = options;
  const response = await api.request({
    url: path,
    method,
    data: body,
    params,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return response.data;
}

export function resolveAssetUrl(filePath?: string | null): string {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  return `${PUBLIC_FILE_BASE}${filePath}`;
}