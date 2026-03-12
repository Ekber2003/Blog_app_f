'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Image from 'next/image';
import { LogOut, User as UserIcon, Search } from 'lucide-react';
import { Role } from '@/types';

const LeafIcon = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
    <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#3d6b4f" strokeWidth="1.5" />
  </svg>
);

export default function PublicHeader() {
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    router.push('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/blog?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const canAccessDashboard = user?.role?.some((r) =>
    [Role.AUTHOR, Role.ADMIN, Role.SUPER_ADMIN].includes(r as Role)
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lato:wght@300;400;500&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .search-input:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
      `}</style>

      <header
        className="sticky top-0 z-50 border-b border-[#e0d8cc]"
        style={{
          background: 'rgba(250,247,242,0.96)',
          backdropFilter: 'blur(12px)',
          fontFamily: "'Lato', sans-serif",
        }}
      >
        <nav className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-center h-16 gap-4">
            {/* Logo - SADƏCƏ BİR DƏFƏ */}
            <Link href="/" className="flex items-center gap-2.5 no-underline shrink-0">
              <LeafIcon />
              <span className="font-playfair text-xl font-semibold text-[#2c3e2d]">
                bitki.az
              </span>
            </Link>

            {/* Axtarış - MƏRKƏZDƏ */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md mx-4">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a89880]" size={15} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Məqalə axtar..."
                  className="search-input w-full pl-9 pr-4 py-2 rounded-full border border-[#c8b99a] bg-[#faf7f2] text-sm text-[#2c3e2d] placeholder-[#b0a08a] transition-all"
                />
              </div>
            </form>

            {/* Sağ tərəf - Blog linki və giriş/profil */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/blog"
                className="text-sm text-[#5a4e3a] hover:text-[#2c3e2d] px-3 py-2 rounded-lg transition-colors no-underline"
              >
                Blog
              </Link>

              {isAuthenticated && user ? (
                <>
                  {canAccessDashboard && (
                    <Link
                      href="/dashboard"
                      className="text-sm text-[#5a4e3a] hover:text-[#2c3e2d] px-3 py-2 rounded-lg transition-colors no-underline"
                    >
                      Dashboard
                    </Link>
                  )}

                  {/* İstifadəçi dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowDropdown(!showDropdown)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#c8b99a] bg-[#f5f0e8] hover:bg-[#ede8df] transition-all focus:outline-none"
                    >
                      {user.avatar ? (
                        <div className="w-6 h-6 rounded-full overflow-hidden ring-1 ring-[#3d6b4f]">
                          <Image
                            src={user.avatar}
                            alt={user.username}
                            width={24}
                            height={24}
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#3d6b4f] flex items-center justify-center text-white text-xs font-bold">
                          {user.username[0].toUpperCase()}
                        </div>
                      )}
                      <span className="text-sm font-medium text-[#2c3e2d] hidden sm:block max-w-[120px] truncate">
                        {user.username}
                      </span>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-[#8a7a65]">
                        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>

                    {showDropdown && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                        <div
                          className="absolute right-0 mt-2 w-48 rounded-xl shadow-xl z-20 border border-[#e0d8cc] overflow-hidden"
                          style={{ background: '#faf7f2' }}
                        >
                          <div className="px-4 py-3 border-b border-[#e0d8cc]">
                            <p className="text-xs font-bold text-[#3d6b4f] uppercase tracking-wider truncate">
                              {user.username}
                            </p>
                            <p className="text-xs text-[#8a7a65] truncate">{user.email}</p>
                          </div>
                          <Link
                            href={`/profile/${user.username}`}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#2c3e2d] hover:bg-[#e8f0e0] transition-colors no-underline"
                            onClick={() => setShowDropdown(false)}
                          >
                            <UserIcon size={14} className="text-[#3d6b4f]" />
                            Profil
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[#b85c38] hover:bg-[#fdf0ea] transition-colors text-left"
                          >
                            <LogOut size={14} />
                            Çıxış
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                /* İstifadəçi daxil olmayıbsa */
                <>
                  <Link
                    href="/login"
                    className="text-sm text-[#5a4e3a] hover:text-[#2c3e2d] px-3 py-2 rounded-lg transition-colors no-underline"
                  >
                    Giriş
                  </Link>
                  <Link
                    href="/register"
                    className="text-sm text-white bg-[#3d6b4f] hover:bg-[#2d5239] px-4 py-1.5 rounded-full transition-colors no-underline font-medium"
                  >
                    Qeydiyyat
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}