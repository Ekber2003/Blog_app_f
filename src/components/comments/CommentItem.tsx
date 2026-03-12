'use client';

import { useState } from 'react';
import { Comment, ReactionTargetType } from '@/types';
import { commentService } from '@/lib/comment.Service';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import { Edit2, Trash2, MessageCircle, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import CommentForm from './CommentForm';
import ReactionButtons from '../reactions/ReactionButton';

interface CommentItemProps {
  comment: Comment;
  onUpdate: () => void;
  isReply?: boolean;
}

export default function CommentItem({ comment, onUpdate, isReply = false }: CommentItemProps) {
  const user = useAuthStore((state) => state.user);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOwner = user?.id === comment.userId;
  const isAdmin = user?.role.some((r) => ['admin', 'super_admin'].includes(r));
  const canDelete = isOwner || isAdmin;
  const canEdit = isOwner;

  const handleEdit = async () => {
    if (!editContent.trim()) {
      toast.error('Şərh boş ola bilməz');
      return;
    }
    setIsSubmitting(true);
    try {
      await commentService.updateComment(comment.id, { content: editContent });
      toast.success('Şərh yeniləndi');
      setIsEditing(false);
      onUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const hasReplies = comment.replies && comment.replies.length > 0;
    const msg = hasReplies
      ? `Bu şərhi və ${comment.replies!.length} cavabını silmək istədiyinizdən əminsiniz?`
      : 'Bu şərhi silmək istədiyinizdən əminsiniz?';
    if (!confirm(msg)) return;
    try {
      await commentService.deleteComment(comment.id);
      toast.success('Şərh silindi');
      onUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    }
  };

  return (
    <div className={isReply ? 'ml-10 mt-3' : ''}>
      <div
        className={`rounded-xl border bg-[#faf7f2] p-4 ${
          isReply ? 'border-[#d0e8c0]' : 'border-[#e0d8cc]'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#3d6b4f] to-[#7aab5a] flex items-center justify-center text-white text-xs font-bold shrink-0">
              {comment.user.username[0].toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#2c3e2d]">{comment.user.username}</p>
              <p className="text-[11px] text-[#a89880]">
                {format(new Date(comment.createdAt), 'dd MMM yyyy, HH:mm', { locale: az })}
                {comment.isEdited && (
                  <span className="ml-1.5 italic text-[#8a7a65]">(redaktə edilib)</span>
                )}
              </p>
            </div>
          </div>

          {user && (canEdit || canDelete) && (
            <div className="flex items-center gap-1">
              {canEdit && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 text-[#a89880] hover:text-[#3d6b4f] hover:bg-[#e8f0e0] rounded-lg transition-all"
                  title="Redaktə et"
                >
                  <Edit2 size={14} />
                </button>
              )}
              {canDelete && (
                <button
                  onClick={handleDelete}
                  className="p-1.5 text-[#a89880] hover:text-[#b85c38] hover:bg-[#fce8e0] rounded-lg transition-all"
                  title="Sil"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Content / Edit mode */}
        {isEditing ? (
          <div className="mb-3">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-[#c8b99a] bg-[#f5f0e8] text-sm text-[#2c3e2d] resize-none focus:outline-none focus:border-[#3d6b4f] focus:ring-2 focus:ring-[#3d6b4f]/10"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => { setIsEditing(false); setEditContent(comment.content); }}
                disabled={isSubmitting}
                className="flex items-center gap-1 px-3 py-1.5 text-xs text-[#5a4e3a] border border-[#c8b99a] rounded-full hover:bg-[#e8f0e0] transition-colors"
              >
                <X size={12} /> Ləğv et
              </button>
              <button
                onClick={handleEdit}
                disabled={isSubmitting}
                className="flex items-center gap-1 px-3 py-1.5 text-xs text-white bg-[#3d6b4f] hover:bg-[#2d5239] disabled:opacity-50 rounded-full transition-colors"
              >
                <Check size={12} />
                {isSubmitting ? 'Saxlanılır...' : 'Yadda saxla'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[#3a3228] text-sm leading-relaxed mb-3">{comment.content}</p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          {!isReply && user && (
            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className={`flex items-center gap-1.5 text-xs transition-colors ${
                showReplyForm
                  ? 'text-[#3d6b4f] font-medium'
                  : 'text-[#a89880] hover:text-[#3d6b4f]'
              }`}
            >
              <MessageCircle size={13} />
              {showReplyForm ? 'Bağla' : 'Cavab yaz'}
            </button>
          )}
          <div className={!isReply && user ? '' : 'ml-auto'}>
            <ReactionButtons
              targetType={ReactionTargetType.COMMENT}
              targetId={comment.id}
              initialLikes={comment.likeCount}
              initialDislikes={comment.dislikeCount}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* Reply form */}
      {showReplyForm && !isReply && (
        <div className="ml-10 mt-2.5">
          <CommentForm
            postId={comment.postId}
            parentId={comment.id}
            onSuccess={() => { setShowReplyForm(false); onUpdate(); }}
            placeholder="Cavab yazın..."
          />
        </div>
      )}

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-2.5 mt-2.5">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} onUpdate={onUpdate} isReply={true} />
          ))}
        </div>
      )}
    </div>
  );
}