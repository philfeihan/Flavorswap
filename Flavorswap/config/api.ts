// API 配置
export const API_BASE_URL = 'http://172.20.125.238:5051/api';

// API 端点
export const API_ENDPOINTS = {
  // 菜谱相关
  recipes: '/recipes',
  recipeDetail: (id: string) => `/recipes/${id}`,
  
  // 评论相关
  comments: (recipeId: string) => `/recipes/${recipeId}/comments`,
  
  // 用户相关
  favorites: '/user/favorites',
  profile: '/user/profile',
};
