'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Post, Role } from '@/types';
import { FileText, MessageSquare, Eye, TrendingUp, BookOpen, Users, LogOut, Menu, X, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

interface Stats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalComments: number;
}

const LeafIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#7aab5a" />
    <path d="M4 28 Q16 22 28 4" stroke="#a8c87a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#7aab5a" strokeWidth="1.5" />
  </svg>
);

// ─────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────
export function DashboardSidebar() {
  const { user, logout } = useAuthStore();   // ✅ logout (not clearAuth)
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role.some(r => [Role.ADMIN, Role.SUPER_ADMIN].includes(r));

  const navItems = [
    { href: '/dashboard', label: 'İcmal', icon: LayoutDashboard },
    { href: '/dashboard/posts', label: 'Məqalələr', icon: BookOpen },
    { href: '/dashboard/comments', label: 'Şərhlər', icon: MessageSquare },
    ...(isAdmin ? [{ href: '/dashboard/users', label: 'İstifadəçilər', icon: Users }] : []),
  ];

  const getRoleLabel = () => {
    if (user?.role.includes(Role.SUPER_ADMIN)) return 'Super Admin';
    if (user?.role.includes(Role.ADMIN)) return 'Admin';
    if (user?.role.includes(Role.AUTHOR)) return 'Müəllif';
    return 'İstifadəçi';
  };

  const handleLogout = () => {
    logout();                 // ✅ correct method name
    router.push('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#2c3e2d] text-[#faf7f2]">
      {/* Logo */}
      <div className="px-6 pt-7 pb-5 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <LeafIcon size={26} />
          <span className="font-playfair text-xl font-semibold text-[#faf7f2]">bitki.az</span>
        </Link>
        <p className="font-playfair italic text-[#faf7f2]/40 text-[11px] mt-1 ml-9">İdarəetmə paneli</p>
      </div>

      {/* User */}
      <div className="px-5 py-4 border-b border-white/8 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3d6b4f] to-[#7aab5a] flex items-center justify-center shrink-0">
          <span className="font-playfair text-[#faf7f2] font-semibold text-sm">
            {user?.username[0].toUpperCase()}
          </span>
        </div>
        <div className="overflow-hidden">
          <p className="text-sm font-medium text-[#faf7f2] truncate">{user?.username}</p>
          <p className="text-[11px] text-[#faf7f2]/40">{getRoleLabel()}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm transition-all no-underline border-l-[3px] ${
                active
                  ? 'bg-[#7aab5a]/15 text-[#a8c87a] border-[#7aab5a] font-semibold'
                  : 'text-[#faf7f2]/65 border-transparent hover:bg-white/5 hover:text-[#faf7f2]/90'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-3 border-t border-white/8 space-y-0.5">
        <Link href="/blog" className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] text-[#faf7f2]/45 hover:text-[#faf7f2]/70 transition-colors no-underline">
          <Eye size={15} /> Bloqa bax
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] text-[#faf7f2]/40 hover:text-[#faf7f2]/65 transition-colors bg-transparent border-none cursor-pointer"
          style={{ fontFamily: 'inherit' }}
        >
          <LogOut size={15} /> Çıxış
        </button>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
      `}</style>

      {/* Desktop */}
      <div className="hidden md:flex w-56 shrink-0 h-screen sticky top-0 overflow-hidden">
        <SidebarContent />
      </div>

      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-[200] bg-[#2c3e2d] text-[#faf7f2] rounded-xl p-2.5 border-none cursor-pointer"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-[300] flex">
          <div className="w-56 h-full shrink-0">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <button
            className="absolute top-4 left-[240px] bg-white/10 text-[#faf7f2] rounded-lg p-2 border-none cursor-pointer"
            onClick={() => setMobileOpen(false)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────
// DASHBOARD HOME
// ─────────────────────────────────────────
export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState<Stats>({ totalPosts: 0, publishedPosts: 0, draftPosts: 0, totalComments: 0 });
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      const [postsRes, commentsRes] = await Promise.all([
        api.get('/posts/my/posts'),
        api.get('/comments/my/comments'),
      ]);
      const posts: Post[] = postsRes.data;
      setStats({
        totalPosts: posts.length,
        publishedPosts: posts.filter(p => p.status === 'published').length,
        draftPosts: posts.filter(p => p.status === 'draft').length,
        totalComments: commentsRes.data.length,
      });
      setRecentPosts(posts.slice(0, 5));
    } catch (error) {
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Ümumi Məqalə', value: stats.totalPosts, icon: FileText, iconColor: '#3d6b4f', bgColor: '#e8f0e0' },
    { label: 'Yayımlanmış', value: stats.publishedPosts, icon: TrendingUp, iconColor: '#5a8a4a', bgColor: '#eef5e6' },
    { label: 'Qaralama', value: stats.draftPosts, icon: Eye, iconColor: '#8a6e3a', bgColor: '#f5ede0' },
    { label: 'Şərhlər', value: stats.totalComments, icon: MessageSquare, iconColor: '#3a5a7a', bgColor: '#e0eaf5' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-9 h-9 rounded-full animate-spin" style={{ border: '3px solid #c8b99a', borderTopColor: '#3d6b4f' }} />
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Lato', sans-serif" }}>
      {/* Greeting */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
            <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
          </svg>
          <span className="font-playfair italic text-[#7a6a55] text-xs tracking-wider">Xoş gəldiniz</span>
        </div>
        <h1 className="font-playfair text-2xl font-semibold text-[#2c3e2d]">
          Salam, {user?.username}!
        </h1>
        <p className="text-[#8a7a65] text-sm mt-1">
          Bugün {new Date().toLocaleDateString('az-AZ', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, iconColor, bgColor }) => (
          <div key={label} className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: bgColor }}>
              <Icon size={18} color={iconColor} />
            </div>
            <p className="font-playfair text-3xl font-semibold text-[#2c3e2d]">{value}</p>
            <p className="text-xs text-[#8a7a65] mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent posts */}
      <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e0d8cc] bg-gradient-to-r from-[#f0f5ea] to-[#faf7f2]">
          <h2 className="font-playfair text-lg font-semibold text-[#2c3e2d]">Son Məqalələr</h2>
          <Link
            href="/dashboard/posts/new"
            className="text-xs text-white bg-[#3d6b4f] hover:bg-[#2d5239] px-4 py-2 rounded-full no-underline font-medium transition-colors"
          >
            + Yeni
          </Link>
        </div>

        {recentPosts.length === 0 ? (
          <div className="text-center py-14">
            <div className="text-4xl mb-3">🌿</div>
            <p className="text-[#8a7a65] text-sm mb-3">Hələ məqaləniz yoxdur</p>
            <Link href="/dashboard/posts/new" className="text-[#3d6b4f] text-sm underline no-underline font-medium">
              İlk məqaləni yarat
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[#ede8df]">
            {recentPosts.map((post) => (
              <li key={post.id}>
                <Link href={`/dashboard/posts/${post.id}`} className="flex items-center justify-between gap-3 px-6 py-4 hover:bg-[#f7f4ef] transition-colors no-underline group">
                  <div className="flex-1 overflow-hidden">
                    <p className="font-playfair text-[15px] text-[#2c3e2d] font-medium truncate group-hover:text-[#3d6b4f] transition-colors">
                      {post.title}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-[#8a7a65] mt-1">
                      <span className="flex items-center gap-1"><Eye size={10} />{post.viewCount}</span>
                      <span>{new Date(post.createdAt).toLocaleDateString('az-AZ')}</span>
                    </div>
                  </div>
                  <span className={`shrink-0 text-[11px] px-2.5 py-1 rounded-full font-semibold ${
                    post.status === 'published'
                      ? 'bg-[#e8f0e0] text-[#3d6b4f]'
                      : 'bg-[#f5ede0] text-[#8a6e3a]'
                  }`}>
                    {post.status === 'published' ? 'Yayımlanmış' : 'Qaralama'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}