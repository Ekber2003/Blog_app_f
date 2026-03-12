import api from './api';
import { ReactionType, ReactionTargetType, ReactionStats } from '@/types';

export const reactionService = {
  // Like/Dislike əlavə et, dəyiş və ya sil
  async addOrUpdateReaction(data: {
    type: ReactionType;
    targetType: ReactionTargetType;
    targetId: string;
  }) {
    const response = await api.post('/reactions', data);
    return response.data;
  },

  // İstifadəçinin reaction-unu yoxla
  async getUserReaction(targetType: ReactionTargetType, targetId: string) {
    try {
      const response = await api.get('/reactions/user', {
        params: { targetType, targetId },
      });
      return response.data;
    } catch (error) {
      return null;
    }
  },

  // Reaction statistikası
  async getReactionStats(targetType: ReactionTargetType, targetId: string): Promise<ReactionStats> {
    const response = await api.get<ReactionStats>(`/reactions/${targetType}/${targetId}`);
    return response.data;
  },
};