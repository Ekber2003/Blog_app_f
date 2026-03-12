'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Camera, X, Upload } from 'lucide-react';
import { userService } from '@/lib/userService';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

interface AvatarUploadProps {
  currentAvatar?: string;
  username: string;
  editable?: boolean;
  onUpdate?: (updatedUser: any) => void;
}

export default function AvatarUpload({ 
  currentAvatar, 
  username, 
  editable = false,
  onUpdate 
}: AvatarUploadProps) {
  const [avatar, setAvatar] = useState<string | null>(currentAvatar || null);
  const [uploading, setUploading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { updateUser } = useAuthStore();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Şəkil maksimum 5MB ola bilər');
      return;
    }

    if (!file.type.match(/image\/(jpeg|jpg|png|gif|webp)/)) {
      toast.error('Yalnız şəkil faylları (JPG, PNG, GIF, WEBP)');
      return;
    }

    setUploading(true);
    try {
      const updatedUser = await userService.uploadAvatar(file);
      const newAvatar = updatedUser.avatar || undefined;

      setAvatar(newAvatar || null);
      updateUser({ avatar: newAvatar });
      
      if (onUpdate) {
        onUpdate(updatedUser);
      }
      
      toast.success('Avatar yeniləndi!');
      setShowMenu(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!confirm('Avatarı silmək istədiyinizdən əminsiniz?')) return;

    setUploading(true);
    try {
      const updatedUser = await userService.removeAvatar();
      setAvatar(null);
      
      // ✅ 'null' əvəzinə 'undefined' göndərilir
      updateUser({ avatar: undefined });
      
      if (onUpdate) {
        onUpdate(updatedUser);
      }
      
      toast.success('Avatar silindi');
      setShowMenu(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative inline-block">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />

      <div className="relative">
        {avatar ? (
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
            <Image
              src={avatar}
              alt={username}
              width={128}
              height={128}
              className="object-cover w-full h-full"
              unoptimized={!avatar.includes('localhost')}
            />
          </div>
        ) : (
          <div className="w-32 h-32 rounded-full bg-indigo-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-lg">
            {username[0]?.toUpperCase()}
          </div>
        )}

        {editable && (
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            disabled={uploading}
            className="absolute bottom-0 right-0 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <Camera className="w-5 h-5 text-gray-600" />
          </button>
        )}
      </div>

      {showMenu && editable && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}></div>
          <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200 py-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Upload className="w-4 h-4 mr-3" />
              {avatar ? 'Dəyiş' : 'Yüklə'}
            </button>
            {avatar && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-3" />
                Sil
              </button>
            )}
          </div>
        </>
      )}

      {uploading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      )}
    </div>
  );
}