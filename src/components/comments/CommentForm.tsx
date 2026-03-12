'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { commentService } from '@/lib/comment.Service';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import Link from 'next/link';

const commentSchema = z.object({
  content: z.string().min(1, 'Şərh boş ola bilməz').max(1000, 'Şərh maksimum 1000 simvol ola bilər'),
});
type CommentFormData = z.infer<typeof commentSchema>;

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onSuccess?: () => void;
  placeholder?: string;
}

export default function CommentForm({
  postId,
  parentId,
  onSuccess,
  placeholder = 'Şərhinizi yazın...',
}: CommentFormProps) {
  const { isAuthenticated } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
  });

  const onSubmit = async (data: CommentFormData) => {
    setIsSubmitting(true);
    try {
      await commentService.createComment({ postId, content: data.content, parentId });
      toast.success(parentId ? 'Cavab əlavə edildi' : 'Şərh əlavə edildi');
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-[#e0d8cc] bg-[#f5f0e8] p-5 text-center">
        <div className="text-2xl mb-2">🌿</div>
        <p className="text-[#7a6a55] text-sm mb-3">Şərh yazmaq üçün daxil olmalısınız</p>
        <Link
          href="/login"
          className="inline-block px-5 py-2 bg-[#3d6b4f] hover:bg-[#2d5239] text-white text-sm font-medium rounded-full transition-colors no-underline"
        >
          Daxil ol
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2.5">
      <div>
        <textarea
          {...register('content')}
          rows={parentId ? 2 : 3}
          placeholder={placeholder}
          className="w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#faf7f2] text-[#2c3e2d] text-sm placeholder-[#b0a08a] resize-none transition-all focus:outline-none focus:border-[#3d6b4f] focus:ring-2 focus:ring-[#3d6b4f]/10"
        />
        {errors.content && (
          <p className="text-[#b85c38] text-xs mt-1">{errors.content.message}</p>
        )}
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3d6b4f] hover:bg-[#2d5239] disabled:opacity-50 text-white text-sm font-medium rounded-full transition-all"
        >
          {isSubmitting ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Göndərilir...
            </>
          ) : (
            <>
              <Send size={14} />
              {parentId ? 'Cavab göndər' : 'Şərh əlavə et'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}