import api from './api';
import { Post, PostStatus } from '@/types';

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const postService = {
  // Postları gətir (pagination ilə)
  async getPosts(params: {
    status?: PostStatus;
    search?: string;
    tag?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Post>> {
    const response = await api.get<PaginatedResponse<Post>>('/posts', { params });
    return response.data;
  },

  // Öz postlarımı gətir
  async getMyPosts(): Promise<Post[]> {
    const response = await api.get<Post[]>('/posts/my/posts');
    return response.data;
  },

  // ✅ Post ID ilə gətir (view count ARTIRMADAN)
  async getPost(id: string): Promise<Post> {
    const response = await api.get<Post>(`/posts/${id}`);
    return response.data;
  },

  // ✅ YENİ: View count artır
  async incrementView(id: string): Promise<{ viewCount: number }> {
    const response = await api.patch<{ viewCount: number }>(`/posts/${id}/view`);
    return response.data;
  },

  // Post yarat
  async createPost(data: FormData): Promise<Post> {
    const response = await api.post<Post>('/posts/with-image', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Post yenilə
  async updatePost(id: string, data: any): Promise<Post> {
    const response = await api.patch<Post>(`/posts/${id}`, data);
    return response.data;
  },

  // Post şəklini yenilə
  async uploadImage(id: string, file: File): Promise<Post> {
    const formData = new FormData();
    formData.append('featuredImage', file);
    const response = await api.patch<Post>(`/posts/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Post publish et
  async publishPost(id: string): Promise<Post> {
    const response = await api.patch<Post>(`/posts/${id}/publish`);
    return response.data;
  },

  // Post sil
  async deletePost(id: string): Promise<void> {
    await api.delete(`/posts/${id}`);
  },
};