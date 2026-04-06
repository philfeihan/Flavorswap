# FlavorSwap 后端集成指南

## 1. 配置服务器地址

编辑 `config/api.ts` 文件，将 `API_BASE_URL` 改为你的学校服务器地址：

```typescript
export const API_BASE_URL = 'http://your-school-server.com/api';
```

## 2. 后端 API 需要提供的接口

### 菜谱接口

#### GET /recipes
获取所有菜谱列表
```json
[
  {
    "id": "1",
    "name": "Miso Ramen",
    "imageUrl": "https://your-server.com/images/miso-ramen.jpg",
    "kcal": 380,
    "category": "asian"
  }
]
```

#### GET /recipes/:id
获取菜谱详情
```json
{
  "id": "1",
  "name": "Miso Ramen",
  "imageUrl": "https://your-server.com/images/miso-ramen.jpg",
  "origin": "🇯🇵 Japanese · Noodle Soup",
  "rating": 4,
  "description": "...",
  "originalIngredients": [
    { "id": "1", "name": "Wheat Noodles", "amount": "200g" }
  ],
  "naIngredients": [
    { "id": "1", "name": "Spaghetti", "amount": "200g" }
  ]
}
```

### 评论接口

#### GET /recipes/:recipeId/comments
获取评论列表
```json
[
  {
    "id": "1",
    "user": "Emma W.",
    "avatar": "👩",
    "text": "Great recipe!",
    "likes": 24,
    "liked": false,
    "time": "2h ago",
    "replies": []
  }
]
```

#### POST /recipes/:recipeId/comments
发表评论
```json
{
  "text": "This is amazing!"
}
```

#### POST /recipes/:recipeId/comments/:commentId/like
点赞评论

### 用户接口

#### GET /user/favorites
获取收藏列表
```json
[
  {
    "id": "1",
    "name": "Miso Ramen",
    "imageUrl": "https://your-server.com/images/miso-ramen.jpg"
  }
]
```

#### POST /user/favorites
添加收藏
```json
{
  "recipeId": "1"
}
```

#### DELETE /user/favorites/:recipeId
删除收藏

#### GET /user/profile
获取用户信息
```json
{
  "name": "Alena Sabyan",
  "avatarUrl": "https://your-server.com/avatars/user123.jpg",
  "role": "Recipe Developer"
}
```

## 3. 图片处理说明

### 图片上传
后端需要提供图片上传接口：
```
POST /upload/image
Content-Type: multipart/form-data

Response:
{
  "url": "https://your-server.com/images/uploaded-image.jpg"
}
```

### 图片存储建议
- 使用 CDN 加速图片加载
- 提供多种尺寸（缩略图、中图、原图）
- 图片格式：JPG/PNG/WebP
- 建议尺寸：
  - 列表缩略图：300x300
  - 详情页大图：800x600

## 4. 在组件中使用 API

### 示例：首页获取菜谱

```typescript
import { recipeAPI } from '@/services/api';
import { useEffect, useState } from 'react';

export default function HomeScreen() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      const data = await recipeAPI.getAll();
      setRecipes(data);
    } catch (error) {
      console.error('Failed to load recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  // ... rest of component
}
```

### 示例：详情页获取数据

```typescript
import { recipeAPI, commentAPI } from '@/services/api';

export default function DetailScreen() {
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [recipeData, commentsData] = await Promise.all([
        recipeAPI.getDetail(id),
        commentAPI.getComments(id),
      ]);
      setRecipe(recipeData);
      setComments(commentsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  // ... rest of component
}
```

## 4. 安装依赖（如果需要）

```bash
npm install axios  # 如果想用 axios 替代 fetch
```

## 5. 测试

1. 确保服务器运行在正确的地址
2. 使用 Postman 或类似工具测试 API 端点
3. 在应用中测试每个功能

## 6. 错误处理

建议添加全局错误处理和加载状态：

```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

try {
  setLoading(true);
  const data = await recipeAPI.getAll();
  setRecipes(data);
} catch (err) {
  setError(err.message);
  Alert.alert('Error', 'Failed to load recipes');
} finally {
  setLoading(false);
}
```
