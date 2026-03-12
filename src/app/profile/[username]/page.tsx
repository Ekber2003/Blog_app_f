// ─────────────────────────────────────────────────────────────
// UserProfilePage — app/profile/[username]/page.tsx
// ─────────────────────────────────────────────────────────────
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Post, User, Comment, Role } from '@/types';
import { postService } from '@/lib/postService';
import { commentService } from '@/lib/comment.Service';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, FileText, MessageSquare, ThumbsUp, Eye, Edit, Mail, Shield, Award, Star, Heart, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import AvatarUpload from '@/components/profile/AvatarUpload';

const LeafIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
    <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#3d6b4f" strokeWidth="1.5" />
  </svg>
);

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments'>('posts');

  const fetchProfileData = useCallback(async () => {
    setLoading(true);
    try {
      const username = params.username as string;
      if (currentUser && currentUser.username === username) {
        setProfileUser(currentUser);
        const canPost = currentUser.role.some(r => [Role.AUTHOR, Role.ADMIN, Role.SUPER_ADMIN].includes(r as Role));
        const [userComments, userPosts] = await Promise.all([
          commentService.getMyComments(),
          canPost ? postService.getMyPosts() : Promise.resolve([]),
        ]);
        setComments(userComments);
        setPosts(userPosts);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [params.username, currentUser, router]);

  useEffect(() => { fetchProfileData(); }, [fetchProfileData]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Tarix məlum deyil';
    try {
      const d = new Date(dateString);
      return isNaN(d.getTime()) ? 'Tarix məlum deyil' : format(d, 'dd MMM yyyy', { locale: az });
    } catch { return 'Tarix məlum deyil'; }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '3px solid #c8b99a', borderTopColor: '#3d6b4f' }} />
          <p className="text-[#8a7a65] text-sm animate-pulse">Yüklənir...</p>
        </div>
      </div>
    );
  }

  if (!profileUser) return null;

  const isOwnProfile = currentUser?.id === profileUser.id;
  const isSuperAdmin = profileUser.role.includes(Role.SUPER_ADMIN);
  const isAdmin = profileUser.role.includes(Role.ADMIN);
  const isAuthor = profileUser.role.includes(Role.AUTHOR);
  const canCreatePosts = isSuperAdmin || isAdmin || isAuthor;

  const getBannerGradient = () => {
    if (isSuperAdmin) return 'from-[#3d2c5e] via-[#5e3a7a] to-[#7a3a5e]';
    if (isAdmin) return 'from-[#5e2a1e] via-[#7a3a1e] to-[#8a5a1e]';
    if (isAuthor) return 'from-[#1e3a6b] via-[#2a5a8a] to-[#3a5e7a]';
    return 'from-[#2d5239] via-[#3d6b4f] to-[#5a8a4a]';
  };

  const getRoleBadge = (role: Role) => {
    const map = {
      [Role.SUPER_ADMIN]: { cls: 'bg-purple-100 text-purple-800 border-purple-200', Icon: Star, label: 'Super Admin' },
      [Role.ADMIN]: { cls: 'bg-red-100 text-red-800 border-red-200', Icon: Shield, label: 'Admin' },
      [Role.AUTHOR]: { cls: 'bg-blue-100 text-blue-800 border-blue-200', Icon: Award, label: 'Müəllif' },
      [Role.USER]: { cls: 'bg-[#e8f0e0] text-[#3d6b4f] border-[#c8d8b0]', Icon: Heart, label: 'İstifadəçi' },
    };
    const { cls, Icon, label } = map[role] || map[Role.USER];
    return (
      <span key={role} className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border ${cls}`}>
        <Icon size={11} /> {label}
      </span>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .post-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(61,107,79,0.13); }
        .post-card { transition: transform 0.2s, box-shadow 0.2s; }
        .post-card:hover .card-img { transform: scale(1.05); }
        .card-img { transition: transform 0.45s; }
      `}</style>

      <div className="min-h-screen bg-[#f5f0e8] pb-16" style={{ fontFamily: "'Lato', sans-serif" }}>
        {/* Minimal header */}
        <header className="sticky top-0 z-50 bg-[#faf7f2]/95 backdrop-blur-md border-b border-[#e0d8cc]">
          <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 no-underline">
              <LeafIcon size={20} />
              <span className="font-playfair text-lg font-semibold text-[#2c3e2d]">bitki.az</span>
            </Link>
            <Link href="/blog" className="text-sm text-[#5a4e3a] hover:text-[#2c3e2d] no-underline transition-colors">← Bloqa qayıt</Link>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* PROFILE CARD */}
          <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden mb-8 shadow-sm">
            {/* Banner */}
            <div className={`h-32 sm:h-44 bg-gradient-to-r ${getBannerGradient()} relative overflow-hidden`}>
              <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
              <svg className="absolute right-8 top-4 w-28 h-28 opacity-10" viewBox="0 0 120 120" fill="none">
                <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="white" />
              </svg>
            </div>

            <div className="px-6 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-end -mt-12 sm:-mt-14 mb-5 gap-4">
                {/* Avatar */}
                <div className="p-1 bg-[#faf7f2] rounded-2xl shadow-xl inline-block">
                  <AvatarUpload currentAvatar={profileUser.avatar} username={profileUser.username} editable={isOwnProfile} />
                </div>

                <div className="flex-1 sm:mb-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-[#2c3e2d] flex items-center gap-2">
                        {profileUser.username}
                        {isSuperAdmin && <Star size={20} className="text-yellow-500 fill-yellow-500" />}
                      </h1>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {profileUser.role.map(r => getRoleBadge(r as Role))}
                      </div>
                    </div>
                    {isOwnProfile && (
                      <Link href="/profile/edit" className="inline-flex items-center gap-2 px-4 py-2 bg-[#faf7f2] border border-[#c8b99a] hover:border-[#3d6b4f] hover:bg-[#e8f0e0] rounded-xl text-sm font-medium text-[#3d6b4f] transition-all no-underline shadow-sm">
                        <Edit size={14} /> Redaktə et
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-[#ede8df]">
                <div className="md:col-span-2 space-y-3">
                  {profileUser.bio && (
                    <p className="font-playfair italic text-[#5a4e3a] text-sm leading-relaxed border-l-3 border-[#7aab5a] pl-3" style={{ borderLeftWidth: '3px', borderLeftColor: '#7aab5a' }}>
                      "{profileUser.bio}"
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 text-xs text-[#8a7a65]">
                    <span className="flex items-center gap-1.5"><Mail size={12} />{profileUser.email}</span>
                    <span className="flex items-center gap-1.5"><Calendar size={12} />Üzv: {formatDate(profileUser.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:justify-end">
                  <div className="text-center">
                    <p className="font-playfair text-2xl font-bold text-[#2c3e2d]">{canCreatePosts ? posts.length : comments.length}</p>
                    <p className="text-[10px] text-[#8a7a65] uppercase tracking-widest">{canCreatePosts ? 'Məqalə' : 'Şərh'}</p>
                  </div>
                  <div className="h-8 w-px bg-[#e0d8cc]" />
                  <div className="text-center">
                    <p className="font-playfair text-2xl font-bold text-[#3d6b4f]">
                      {canCreatePosts ? posts.reduce((s, p) => s + p.likeCount, 0) : comments.reduce((s, c) => s + c.likeCount, 0)}
                    </p>
                    <p className="text-[10px] text-[#8a7a65] uppercase tracking-widest">Bəyənmə</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TABS */}
          <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden shadow-sm">
            <div className="flex bg-[#f0ece4]">
              {canCreatePosts && (
                <button onClick={() => setActiveTab('posts')}
                  className={`flex-1 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${activeTab === 'posts' ? 'bg-[#faf7f2] text-[#3d6b4f] border-b-2 border-[#3d6b4f]' : 'text-[#8a7a65] hover:text-[#5a4e3a]'}`}>
                  <FileText size={15} /> Məqalələr ({posts.length})
                </button>
              )}
              <button onClick={() => setActiveTab('comments')}
                className={`flex-1 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${activeTab === 'comments' || !canCreatePosts ? 'bg-[#faf7f2] text-[#3d6b4f] border-b-2 border-[#3d6b4f]' : 'text-[#8a7a65] hover:text-[#5a4e3a]'}`}>
                <MessageSquare size={15} /> Şərhlər ({comments.length})
              </button>
            </div>

            <div className="p-6">
              {activeTab === 'posts' && canCreatePosts ? (
                posts.length === 0 ? <ProfileEmptyState message="Hələ heç bir məqalə paylaşılmayıb." icon="📝" /> : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {posts.map(post => <ProfilePostCard key={post.id} post={post} />)}
                  </div>
                )
              ) : (
                comments.length === 0 ? <ProfileEmptyState message="Hələ heç bir şərh yazılmayıb." icon="💬" /> : (
                  <div className="max-w-2xl mx-auto space-y-3">
                    {comments.map(comment => <ProfileCommentItem key={comment.id} comment={comment} formatDate={formatDate} />)}
                  </div>
                )
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

function ProfilePostCard({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.id}`} className="post-card block rounded-xl border border-[#e0d8cc] bg-[#f5f0e8] overflow-hidden no-underline text-inherit">
      <div className="relative h-40 bg-[#e8f0e0] overflow-hidden">
        {post.featuredImage
          ? <Image src={post.featuredImage} alt={post.title} fill className="card-img object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
          : <div className="flex items-center justify-center h-full text-[#a8c87a]"><FileText size={40} /></div>
        }
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c3e2d]/20 to-transparent" />
      </div>
      <div className="p-4">
        <h3 className="font-playfair text-base font-semibold text-[#2c3e2d] line-clamp-2 mb-2 leading-snug">{post.title}</h3>
        {post.excerpt && <p className="text-xs text-[#7a6a55] line-clamp-2 mb-3 leading-relaxed">{post.excerpt}</p>}
        <div className="flex items-center justify-between pt-3 border-t border-[#ede8df] text-xs text-[#8a7a65]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Eye size={11} />{post.viewCount}</span>
            <span className="flex items-center gap-1 text-[#3d6b4f] font-semibold"><ThumbsUp size={11} />{post.likeCount}</span>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${post.status === 'published' ? 'bg-[#e8f0e0] text-[#3d6b4f]' : 'bg-[#f5ede0] text-[#8a6e3a]'}`}>
            {post.status === 'published' ? 'Yayımlandı' : 'Qaralama'}
          </span>
        </div>
      </div>
    </Link>
  );
}

function ProfileCommentItem({ comment, formatDate }: { comment: Comment; formatDate: (d?: string) => string }) {
  return (
    <div className="p-4 rounded-xl bg-[#f5f0e8] border border-[#e0d8cc] hover:border-[#c8d8b0] transition-colors">
      <p className="text-[#3a3228] text-sm leading-relaxed mb-3">{comment.content}</p>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-3 text-[#8a7a65]">
          <span>{formatDate(comment.createdAt)}</span>
          <Link href={`/blog/${comment.postId}`} className="text-[#3d6b4f] font-medium hover:underline flex items-center no-underline">
            Məqaləyə bax <ChevronRight size={12} />
          </Link>
        </div>
        <span className="flex items-center gap-1 text-[#3d6b4f] font-bold bg-[#faf7f2] px-2 py-1 rounded-lg border border-[#e0d8cc]">
          <ThumbsUp size={11} /> {comment.likeCount}
        </span>
      </div>
    </div>
  );
}

function ProfileEmptyState({ message, icon }: { message: string; icon: string }) {
  return (
    <div className="text-center py-16">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="text-[#8a7a65] text-sm">{message}</p>
    </div>
  );
}