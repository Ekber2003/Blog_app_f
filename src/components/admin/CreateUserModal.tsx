'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { userService } from '@/lib/userService';
import { User, Role } from '@/types';
import toast from 'react-hot-toast';
import { X, AlertCircle } from 'lucide-react';

const createUserSchema = z.object({
  username: z.string().min(4, 'İstifadəçi adı minimum 4 simvol olmalıdır'),
  email: z.string().email('Düzgün email daxil edin'),
  password: z.string().min(6, 'Parol minimum 6 simvol olmalıdır'),
  role: z.nativeEnum(Role),
});
type CreateUserForm = z.infer<typeof createUserSchema>;

interface CreateUserModalProps {
  onClose: () => void;
  onSuccess: (user: User) => void;
}

const ROLES = [
  {
    role: Role.USER,
    label: 'İstifadəçi',
    desc: 'Şərh yaza və məqalələri oxuya bilər',
  },
  {
    role: Role.AUTHOR,
    label: 'Müəllif',
    desc: 'Məqalə yaza və öz məqalələrini idarə edə bilər',
  },
  {
    role: Role.ADMIN,
    label: 'Admin',
    desc: 'İstifadəçiləri idarə edə bilər, bütün məqalələrə çıxış',
  },
];

export default function CreateUserModal({ onClose, onSuccess }: CreateUserModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>(Role.USER);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: Role.USER },
  });

  const onSubmit = async (data: CreateUserForm) => {
    setIsSubmitting(true);
    try {
      const newUser = await userService.createUser({
        username: data.username,
        email: data.email,
        password: data.password,
        role: [selectedRole],
      });
      toast.success('İstifadəçi yaradıldı');
      onSuccess(newUser);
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
                Yeni İstifadəçi Yarat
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
                  placeholder="istifadeci_adi"
                  className="bitki-input w-full px-4 py-2.5 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all"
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
                  placeholder="email@example.com"
                  className="bitki-input w-full px-4 py-2.5 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all"
                />
                {errors.email && (
                  <p className="text-[#b85c38] text-xs mt-1">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-bold text-[#4a5e4b] mb-1.5 uppercase tracking-widest">
                  Parol *
                </label>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="Minimum 6 simvol"
                  className="bitki-input w-full px-4 py-2.5 rounded-xl border border-[#c8b99a] bg-[#f5f0e8] text-[#2c3e2d] text-sm placeholder-[#b0a08a] transition-all"
                />
                {errors.password && (
                  <p className="text-[#b85c38] text-xs mt-1">{errors.password.message}</p>
                )}
              </div>

              {/* Role selector */}
              <div>
                <label className="block text-[11px] font-bold text-[#4a5e4b] mb-2.5 uppercase tracking-widest">
                  Rol seçin *
                </label>
                <div className="space-y-2">
                  {ROLES.map(({ role, label, desc }) => (
                    <label
                      key={role}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedRole === role
                          ? 'border-[#3d6b4f] bg-[#e8f0e0]'
                          : 'border-[#e0d8cc] bg-[#faf7f2] hover:border-[#c8b99a]'
                      }`}
                    >
                      <input
                        type="radio"
                        value={role}
                        checked={selectedRole === role}
                        onChange={(e) => setSelectedRole(e.target.value as Role)}
                        className="mt-0.5 accent-[#3d6b4f]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#2c3e2d]">{label}</p>
                        <p className="text-xs text-[#8a7a65] mt-0.5">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-2.5 p-3.5 bg-[#fdf8e8] border border-[#e8d878] rounded-xl">
                <AlertCircle size={16} className="text-[#8a7a1e] mt-0.5 shrink-0" />
                <p className="text-xs text-[#6a6a1e]">
                  <strong>Qeyd:</strong> Super Admin rolu yalnız sistem tərəfindən verilir və dəyişdirilə bilməz.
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
                      Yaradılır...
                    </>
                  ) : (
                    'Yarat'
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