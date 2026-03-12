'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/lib/auth';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Role } from '@/types';

const registerSchema = z.object({
  username: z.string().min(4, 'İstifadəçi adı minimum 4 simvol olmalıdır'),
  email: z.string().email('Düzgün email daxil edin'),
  password: z.string().min(6, 'Parol minimum 6 simvol olmalıdır'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Parollar uyğun gəlmir',
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

const LeafIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
    <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#3d6b4f" strokeWidth="1.5" />
  </svg>
);

const BgLeaf = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 120 120" fill="none">
    <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="currentColor" opacity="0.12" />
    <path d="M15 105 Q60 82 105 15" stroke="currentColor" strokeWidth="1.5" opacity="0.15" />
  </svg>
);

export default function RegisterPage() {
  const router = useRouter();
  // ❌ useEffect ilə isAuthenticated yoxlaması SİLİNDİ - flicker əmələ gətirirdi
  const { setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

const onSubmit = async (data: RegisterForm) => {
  setIsLoading(true);
  try {
    const response = await authService.register(data);

    console.log('📦 Register response:', response);
    
    setAuth(response.user, response.access_token);
    
    toast.success('Xoş gəldiniz!');
    
    setTimeout(() => {
      const canAccessDashboard = response.user.role.some((r: Role) =>
        [Role.AUTHOR, Role.ADMIN, Role.SUPER_ADMIN].includes(r)
      );
      
      if (canAccessDashboard) {
        router.push('/dashboard');
      } else {
        router.push('/blog');
      }
      router.refresh();
    }, 100);
    
  } catch (error: any) {
    console.error('❌ Register error:', error);
    toast.error(error.response?.data?.message || 'Qeydiyyat uğursuz oldu');
    setIsLoading(false);
  }
};

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lato:wght@300;400;500&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .bitki-input:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
      `}</style>

      <div
        className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden"
        style={{ fontFamily: "'Lato', sans-serif", background: 'linear-gradient(135deg, #f5f0e8 0%, #eae6d8 50%, #dfd8c8 100%)' }}
      >
        <BgLeaf className="absolute -top-6 -left-6 w-52 h-52 text-[#3d6b4f] pointer-events-none" />
        <BgLeaf className="absolute -bottom-8 -right-6 w-64 h-64 text-[#5a8a4a] rotate-180 pointer-events-none" />
        <BgLeaf className="absolute top-1/4 right-8 w-24 h-24 text-[#7aab5a] pointer-events-none" />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #a89880 1px, transparent 1px)', backgroundSize: '28px 28px', opacity: 0.1 }}
        />

        <div className="relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-[#c8b99a]/40 bg-white/90 backdrop-blur-md">
          <div className="h-1 bg-gradient-to-r from-[#3d6b4f] via-[#7aab5a] to-[#a8c87a]" />

          <div className="px-10 pt-10 pb-9">
            <div className="flex flex-col items-center mb-8">
              <div className="flex items-center gap-3 mb-1.5">
                <LeafIcon />
                <span className="font-playfair text-2xl font-semibold text-[#2c3e2d] tracking-wide">bitki.az</span>
              </div>
              <p className="font-playfair italic text-[#7a6a55] text-xs tracking-wide">Bitki dünyasına xoş gəldiniz</p>
            </div>

            <h2 className="font-playfair text-xl font-semibold text-[#2c3e2d] text-center mb-1">
              Yeni hesab yaradın
            </h2>
            <p className="text-center text-[#8a7a65] text-sm mb-7">Məlumatlarınızı daxil edin</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-[11px] font-semibold text-[#4a5e4b] mb-1.5 tracking-widest uppercase">
                  İstifadəçi adı
                </label>
                <input
                  type="text"
                  {...register('username')}
                  placeholder="istifadeci_adi"
                  className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#faf7f2] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all duration-200"
                />
                {errors.username && <p className="text-[#b85c38] text-xs mt-1">{errors.username.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-[11px] font-semibold text-[#4a5e4b] mb-1.5 tracking-widest uppercase">
                  Email ünvanı
                </label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="siz@nümunə.az"
                  className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#faf7f2] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all duration-200"
                />
                {errors.email && <p className="text-[#b85c38] text-xs mt-1">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-semibold text-[#4a5e4b] mb-1.5 tracking-widest uppercase">
                  Parol
                </label>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="••••••••"
                  className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#faf7f2] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all duration-200"
                />
                {errors.password && <p className="text-[#b85c38] text-xs mt-1">{errors.password.message}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-[11px] font-semibold text-[#4a5e4b] mb-1.5 tracking-widest uppercase">
                  Parol (təkrar)
                </label>
                <input
                  type="password"
                  {...register('confirmPassword')}
                  placeholder="••••••••"
                  className="bitki-input w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#faf7f2] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all duration-200"
                />
                {errors.confirmPassword && <p className="text-[#b85c38] text-xs mt-1">{errors.confirmPassword.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 rounded-xl bg-[#3d6b4f] hover:bg-[#2d5239] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Qeydiyyat edilir...
                  </>
                ) : 'Qeydiyyatdan keç'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#e0d8cc] flex items-center justify-between">
              <Link href="/login" className="text-xs text-[#3d6b4f] font-medium hover:underline">
                Hesabınız var? <span className="underline">Daxil olun</span>
              </Link>
              <Link href="/" className="text-xs text-[#8a7a65] hover:text-[#5a4e3a] transition-colors">
                Ana səhifə →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}