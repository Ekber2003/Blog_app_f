import api from './api';
import { Comment } from '@/types';

interface CreateCommentDto {
  postId: string;
  content: string;
  parentId?: string;
}

interface UpdateCommentDto {
  content: string;
}

export const commentService = {
  // Şərhləri gətir
  async getCommentsByPost(postId: string): Promise<Comment[]> {
    const response = await api.get<Comment[]>(`/comments/post/${postId}`);
    return response.data;
  },

  // Öz şərhlərimi gətir
  async getMyComments(): Promise<Comment[]> {
    const response = await api.get<Comment[]>('/comments/my/comments');
    return response.data;
  },

  // Şərh yarat
  async createComment(data: CreateCommentDto): Promise<Comment> {
    const response = await api.post<Comment>('/comments', data);
    return response.data;
  },

  // Şərhi yenilə
  async updateComment(id: string, data: UpdateCommentDto): Promise<Comment> {
    const response = await api.patch<Comment>(`/comments/${id}`, data);
    return response.data;
  },

  // Şərhi sil
  async deleteComment(id: string): Promise<void> {
    await api.delete(`/comments/${id}`);
  },
};