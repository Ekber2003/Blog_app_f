'use client';

import { useEffect, useState } from 'react';
import { commentService } from '@/lib/comment.Service';
import { Comment } from '@/types';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';
import { MessageSquare } from 'lucide-react';

interface CommentSectionProps {
  postId: string;
}

export default function CommentSection({ postId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const data = await commentService.getCommentsByPost(postId);
      setComments(data.filter((c) => !c.parentId));
    } catch (error) {
      console.error('Comments fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalCount = comments.reduce(
    (sum, c) => sum + 1 + (c.replies?.length || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <div
          className="w-8 h-8 rounded-full animate-spin"
          style={{ border: '2px solid #c8b99a', borderTopColor: '#3d6b4f' }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2.5 pb-4 border-b border-[#e0d8cc]">
        <MessageSquare size={18} className="text-[#3d6b4f]" />
        <span
          className="text-lg font-semibold text-[#2c3e2d]"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Şərhlər
        </span>
        <span className="text-xs font-semibold text-[#3d6b4f] bg-[#e8f0e0] px-2.5 py-1 rounded-full">
          {totalCount}
        </span>
      </div>

      {/* New comment form */}
      <CommentForm postId={postId} onSuccess={fetchComments} />

      {/* Comments list */}
      {comments.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-3xl mb-3">🌱</div>
          <p className="text-[#8a7a65] text-sm">
            Hələ şərh yoxdur. İlk şərhi siz yazın!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onUpdate={fetchComments}
            />
          ))}
        </div>
      )}
    </div>
  );
}