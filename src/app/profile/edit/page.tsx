'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { userService } from '@/lib/userService';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import AvatarUpload from '@/components/profile/AvatarUpload';

const profileSchema = z.object({
  username: z.string().min(4, 'İstifadəçi adı minimum 4 simvol olmalıdır'),
  email: z.string().email('Düzgün email daxil edin'),
  bio: z.string().max(500, 'Bio maksimum 500 simvol ola bilər').optional(),
});
type ProfileForm = z.infer<typeof profileSchema>;

const LeafIcon = () => (
  <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
    <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#3d6b4f" strokeWidth="1.5" />
  </svg>
);

export default function EditProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localUser, setLocalUser] = useState(user);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setLocalUser(user);
      setValue('username', user.username);
      setValue('email', user.email);
      setValue('bio', user.bio || '');
    }
  }, [user, setValue]);

  const bioValue = watch('bio') || '';

  const onSubmit = async (data: ProfileForm) => {
    if (!localUser) return;
    setIsSubmitting(true);
    try {
      const updatedUser = await userService.updateProfile({
        username: data.username,
        email: data.email,
        bio: data.bio || '',
      });
      updateUser(updatedUser);
      setLocalUser(updatedUser);
      toast.success('Profil yeniləndi!');
      router.push(`/profile/${updatedUser.username}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarUpdate = (updatedUserData: any) => {
    const newAvatar = updatedUserData.avatar || undefined;
    updateUser({ avatar: newAvatar });
    setLocalUser((prev) => (prev ? { ...prev, avatar: newAvatar } : null));
  };

  if (!localUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8]">
        <div
          className="w-10 h-10 rounded-full animate-spin"
          style={{ border: '3px solid #c8b99a', borderTopColor: '#3d6b4f' }}
        />
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .bitki-input:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
      `}</style>

      <div className="min-h-screen bg-[#f5f0e8]" style={{ fontFamily: "'Lato', sans-serif" }}>
        {/* Header */}
        <header className="sticky top-0 z-50 bg-[#faf7f2]/95 backdrop-blur-md border-b border-[#e0d8cc]">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link
              href={`/profile/${localUser.username}`}
              className="flex items-center gap-1.5 text-sm text-[#5a4e3a] hover:text-[#2c3e2d] no-underline transition-colors"
            >
              <ArrowLeft size={15} /> Profilə qayıt
            </Link>
            <Link href="/" className="flex items-center gap-2 no-underline">
              <LeafIcon />
              <span className="font-playfair text-lg font-semibold text-[#2c3e2d]">bitki.az</span>
            </Link>
            <div className="w-24" />
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
          <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden shadow-sm">
            {/* Banner */}
            <div className="h-24 bg-gradient-to-r from-[#2d5239] via-[#3d6b4f] to-[#5a8a4a] relative overflow-hidden">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              />
              <svg className="absolute right-6 top-3 w-20 h-20 opacity-10" viewBox="0 0 120 120" fill="none">
                <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="white" />
              </svg>
            </div>

            <div className="px-6 pb-8">
              {/* Avatar */}
              <div className="-mt-12 mb-6">
                <AvatarUpload
                  currentAvatar={localUser.avatar}
                  username={localUser.username}
                  editable
                  onUpdate={handleAvatarUpdate}
                />
              </div>

              <h1 className="font-playfair text-2xl font-semibold text-[#2c3e2d] mb-1">
                Profili Redaktə Et
              </h1>
              <p className="text-[#8a7a65] text-sm mb-7">Profil məlumatlarınızı yeniləyin</p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Username */}
                <div>
                  <label className="block text-[11px] font-bold text-[#4a5e4b] mb-1.5 uppercase tracking-widest">
                    İstifadəçi adı *
                  </label>
                  <input
                    type="text"
                    {...register('username')}
                    className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm transition-all"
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
                    className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm transition-all"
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
                    rows={4}
                    maxLength={500}
                    placeholder="Özünüz haqqında qısa məlumat..."
                    className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm resize-none transition-all"
                  />
                  <div className="flex justify-between mt-1.5 text-xs text-[#a89880]">
                    <span>Profilinizde görünəcək</span>
                    <span className={bioValue.length > 450 ? 'text-[#b85c38]' : ''}>
                      {bioValue.length}/500
                    </span>
                  </div>
                  {errors.bio && (
                    <p className="text-[#b85c38] text-xs mt-1">{errors.bio.message}</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-5 border-t border-[#e0d8cc]">
                  <Link
                    href={`/profile/${localUser.username}`}
                    className="px-6 py-3 border border-[#c8b99a] rounded-xl text-sm font-medium text-[#5a4e3a] bg-[#faf7f2] hover:bg-[#e8f0e0] transition-colors text-center no-underline"
                  >
                    Ləğv et
                  </Link>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-[#3d6b4f] hover:bg-[#2d5239] disabled:opacity-50 transition-all shadow-md"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Saxlanılır...
                      </>
                    ) : (
                      <>
                        <Save size={15} />
                        Dəyişiklikləri yadda saxla
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}