'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { userService } from '@/lib/userService';
import { User } from '@/types';
import toast from 'react-hot-toast';
import { X, Save } from 'lucide-react';

const editUserSchema = z.object({
  username: z.string().min(4, 'İstifadəçi adı minimum 4 simvol olmalıdır'),
  email: z.string().email('Düzgün email daxil edin'),
  bio: z.string().max(500, 'Bio maksimum 500 simvol ola bilər').optional(),
});
type EditUserForm = z.infer<typeof editUserSchema>;

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export default function EditUserModal({ user, onClose, onSuccess }: EditUserModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<EditUserForm>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
      bio: user.bio || '',
    },
  });

  const bioValue = watch('bio') || '';

  const onSubmit = async (data: EditUserForm) => {
    setIsSubmitting(true);
    try {
      const updatedUser = await userService.updateProfile({
        username: data.username,
        email: data.email,
        bio: data.bio || '',
      });
      toast.success('Profil yeniləndi');
      onSuccess(updatedUser);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600&family=Lato:wght@400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .bitki-input:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
      `}</style>

      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center px-4 py-6"
        style={{ fontFamily: "'Lato', sans-serif" }}
      >
        {/* Backdrop */}
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        {/* Modal */}
        <div className="relative bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] shadow-2xl w-full max-w-lg z-10 overflow-hidden">
          {/* Top accent */}
          <div className="h-1 bg-gradient-to-r from-[#3d6b4f] via-[#7aab5a] to-[#a8c87a]" />

          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-playfair text-xl font-semibold text-[#2c3e2d]">
                Profili Redaktə Et
              </h3>
              <button
                onClick={onClose}
                className="p-2 text-[#a89880] hover:text-[#5a4e3a] hover:bg-[#e8f0e0] rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-[11px] font-bold text-[#4a5e4b] mb-1.5 uppercase tracking-widest">
                  İstifadəçi adı *
                </label>
                <input
                  type="text"
                  {...register('username')}
                  className="bitki-input w-full px-4 py-2.5 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm transition-all"
                />
                {errors.username && (
                  <p className="text-[#b85c38] text-xs mt-1">{errors.username.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-[11px] font-bold text-[#4a5e4b] mb-1.5 uppercase tracking-widest">
                  Email *
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="bitki-input w-full px-4 py-2.5 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm transition-all"
                />
                {errors.email && (
                  <p className="text-[#b85c38] text-xs mt-1">{errors.email.message}</p>
                )}
              </div>

              {/* Bio */}
              <div>
                <label className="block text-[11px] font-bold text-[#4a5e4b] mb-1.5 uppercase tracking-widest">
                  Haqqımda
                </label>
                <textarea
                  {...register('bio')}
                  rows={3}
                  maxLength={500}
                  placeholder="Özünüz haqqında..."
                  className="bitki-input w-full px-4 py-2.5 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm resize-none transition-all"
                />
                <p className="text-xs text-[#a89880] text-right mt-1">
                  {bioValue.length}/500
                </p>
                {errors.bio && (
                  <p className="text-[#b85c38] text-xs mt-1">{errors.bio.message}</p>
                )}
              </div>

              {/* Info note */}
              <div className="flex items-start gap-2.5 p-3.5 bg-[#e8f4fd] border border-[#b8d8f0] rounded-xl">
                <p className="text-xs text-[#2a5a7a]">
                  <strong>Qeyd:</strong> Rolunuzu dəyişə bilməzsiniz. Admin ilə əlaqə saxlayın.
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-sm font-medium text-[#5a4e3a] border border-[#c8b99a] rounded-xl hover:bg-[#e8f0e0] transition-colors"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#3d6b4f] hover:bg-[#2d5239] disabled:opacity-50 rounded-xl transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Saxlanılır...
                    </>
                  ) : (
                    <>
                      <Save size={14} />
                      Yadda saxla
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}