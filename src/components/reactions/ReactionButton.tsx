'use client';

import { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { reactionService } from '@/lib/reactionService';
import { ReactionType, ReactionTargetType } from '@/types';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface ReactionButtonsProps {
  targetType: ReactionTargetType;
  targetId: string;
  initialLikes?: number;
  initialDislikes?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function ReactionButtons({
  targetType,
  targetId,
  initialLikes = 0,
  initialDislikes = 0,
  size = 'md',
}: ReactionButtonsProps) {
  const { isAuthenticated } = useAuthStore();
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [userReaction, setUserReaction] = useState<ReactionType | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserReaction();
    }
  }, [isAuthenticated, targetId]);

  const fetchUserReaction = async () => {
    try {
      const reaction = await reactionService.getUserReaction(targetType, targetId);
      setUserReaction(reaction?.type || null);
    } catch (error) {
      // İstifadəçi login olmayıb
    }
  };

  const handleReaction = async (type: ReactionType) => {
    if (!isAuthenticated) {
      toast.error('Like etmək üçün daxil olmalısınız');
      return;
    }

    if (loading) return;

    setLoading(true);
    try {
      const result = await reactionService.addOrUpdateReaction({
        type,
        targetType,
        targetId,
      });

      // Optimistic update
      if (result.removed) {
        // Reaction silindi
        if (type === ReactionType.LIKE) {
          setLikes(likes - 1);
        } else {
          setDislikes(dislikes - 1);
        }
        setUserReaction(null);
      } else if (result.changed) {
        // Reaction dəyişdi
        if (type === ReactionType.LIKE) {
          setLikes(likes + 1);
          setDislikes(dislikes - 1);
        } else {
          setLikes(likes - 1);
          setDislikes(dislikes + 1);
        }
        setUserReaction(type);
      } else if (result.added) {
        // Yeni reaction
        if (type === ReactionType.LIKE) {
          setLikes(likes + 1);
        } else {
          setDislikes(dislikes + 1);
        }
        setUserReaction(type);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div className="flex items-center space-x-2">
      {/* Like Button */}
      <button
        onClick={() => handleReaction(ReactionType.LIKE)}
        disabled={loading}
        className={`inline-flex items-center space-x-1 rounded-full border transition-all ${sizeClasses[size]} ${
          userReaction === ReactionType.LIKE
            ? 'bg-green-50 border-green-500 text-green-700'
            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
        } disabled:opacity-50`}
      >
        <ThumbsUp className={iconSizes[size]} />
        <span className="font-medium">{likes}</span>
      </button>

      {/* Dislike Button */}
      <button
        onClick={() => handleReaction(ReactionType.DISLIKE)}
        disabled={loading}
        className={`inline-flex items-center space-x-1 rounded-full border transition-all ${sizeClasses[size]} ${
          userReaction === ReactionType.DISLIKE
            ? 'bg-red-50 border-red-500 text-red-700'
            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
        } disabled:opacity-50`}
      >
        <ThumbsDown className={iconSizes[size]} />
        <span className="font-medium">{dislikes}</span>
      </button>

      {!isAuthenticated && (
        <Link
          href="/login"
          className="text-xs text-gray-500 hover:text-indigo-600 ml-2"
        >
          (Daxil ol)
        </Link>
      )}
    </div>
  );
}