'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Auth store-un hazır olmasını gözlə
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      console.log('✅ Auth store hydrated');
      setIsReady(true);
    });

    // Əgər artıq hazırdırsa
    if (useAuthStore.persist.hasHydrated()) {
      console.log('✅ Auth store already hydrated');
      setIsReady(true);
    }

    // Manual olaraq localStorage-dan yoxla
    const token = localStorage.getItem('access_token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr && !useAuthStore.getState().isAuthenticated) {
      try {
        const user = JSON.parse(userStr);
        useAuthStore.getState().setAuth(user, token);
      } catch (error) {
        console.error('Auth error:', error);
      }
    }

    return () => unsub();
  }, []);

  // Hydration tamamlanana qədər loading göstər
  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full animate-spin border-2 border-[#c8b99a] border-t-[#3d6b4f]" />
          <p className="text-[#8a7a65] text-sm">Yüklənir...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}