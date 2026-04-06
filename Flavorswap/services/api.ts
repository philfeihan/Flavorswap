import { Platform } from 'react-native';
import { API_BASE_URL } from '../config/api';

const storage = {
  getItem: async (key: string) => {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return AsyncStorage.removeItem(key);
  },
};

async function request(endpoint: string, options: RequestInit = {}) {
  const token = await storage.getItem('token');
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) throw new Error(`API Error: ${response.status}`);
  return response.json();
}

export const authAPI = {
  register: (username: string, email: string, password: string) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),

  login: (email: string, password: string) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  me: () => request('/auth/me'),
};

export const recipeAPI = {
  getAll: (category?: string) =>
    request(`/recipes${category && category !== 'all' ? `?category=${category}` : ''}`),

  getDetail: (id: string) => request(`/recipes/${id}`),

  create: (data: any) =>
    request('/recipes', { method: 'POST', body: JSON.stringify(data) }),

  delete: (id: string) =>
    request(`/recipes/${id}`, { method: 'DELETE' }),
};

export const commentAPI = {
  getComments: (recipeId: string) => request(`/comments/${recipeId}`),

  postComment: (recipeId: string, text: string) =>
    request(`/comments/${recipeId}`, { method: 'POST', body: JSON.stringify({ text }) }),

  likeComment: (commentId: string) =>
    request(`/comments/${commentId}/like`, { method: 'POST' }),

  deleteComment: (commentId: string) =>
    request(`/comments/${commentId}`, { method: 'DELETE' }),
};

export const favoritesAPI = {
  getAll: () => request('/favorites'),

  add: (recipeId: string) =>
    request(`/favorites/${recipeId}`, { method: 'POST' }),

  remove: (recipeId: string) =>
    request(`/favorites/${recipeId}`, { method: 'DELETE' }),
};
