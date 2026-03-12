import api from './api';
import { User, Role } from '@/types';

export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  role: Role[];
}

export interface UpdateUserDto {
  username?: string;
  email?: string;
  password?: string;
  role?: Role[];
  bio?: string;
}

export const userService = {
  // Bütün istifadəçiləri gətir
  async getAllUsers(): Promise<User[]> {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  // İstifadəçi yarat (Admin)
  async createUser(data: CreateUserDto): Promise<User> {
    const response = await api.post<User>('/users', data);
    return response.data;
  },

  // ✅ Öz profilini yenilə (hər kəs)
  async updateProfile(data: UpdateUserDto): Promise<User> {
    const response = await api.patch<User>('/users/me', data);
    return response.data;
  },

  // Başqa istifadəçini yenilə (Admin)
  async updateUser(id: string, data: UpdateUserDto): Promise<User> {
    const response = await api.patch<User>(`/users/${id}`, data);
    return response.data;
  },

  // İstifadəçini sil
  async deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },

  // İstifadəçini ID ilə gətir
  async getUser(id: string): Promise<User> {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  // Profil
  async getProfile(): Promise<User> {
    const response = await api.get<User>('/users/me');
    return response.data;
  },

  // Avatar yüklə
  async uploadAvatar(file: File): Promise<User> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const response = await api.patch<User>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Avatar sil
  async removeAvatar(): Promise<User> {
    const response = await api.delete<User>('/users/me/avatar');
    return response.data;
  },
};