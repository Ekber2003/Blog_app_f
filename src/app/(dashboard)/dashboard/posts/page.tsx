'use client';

import { useEffect, useState } from 'react';
import { postService } from '@/lib/postService';
import { Post } from '@/types';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Edit, Eye, Trash2, Calendar, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function DashboardPostsPage() {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'my' | 'all'>('my');

  const isAdmin = user?.role.some((r) => ['admin', 'super_admin'].includes(r));

  useEffect(() => { fetchPosts(); }, [filter]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      if (isAdmin && filter === 'all') {
        const response = await postService.getPosts({ page: 1, limit: 100 });
        setPosts(response.data);
      } else {
        const data = await postService.getMyPosts();
        setPosts(data);
      }
    } catch {
      toast.error('Məqalələr yüklənərkən xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`"${title}" məqaləsini silmək istədiyinizdən əminsiniz?`)) return;
    try {
      await postService.deletePost(id);
      setPosts(posts.filter((p) => p.id !== id));
      toast.success('Məqalə silindi');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    }
  };

  const statusConfig: Record<string, { cls: string; label: string }> = {
    published: { cls: 'bg-[#e8f0e0] text-[#3d6b4f]', label: 'Yayımlanmış' },
    draft:     { cls: 'bg-[#fdf8e8] text-[#8a7a1e]', label: 'Qaralama' },
    archived:  { cls: 'bg-[#f0ece4] text-[#7a6a55]', label: 'Arxiv' },
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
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
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .post-row:hover { background-color: #f5f0e8; }
        .post-row { transition: background-color 0.15s; }
      `}</style>

      <div style={{ fontFamily: "'Lato', sans-serif" }}>
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <h1 className="font-playfair text-2xl font-bold text-[#2c3e2d]">Məqalələrim</h1>
            <p className="text-sm text-[#8a7a65] mt-1">Ümumi {posts.length} məqalə</p>
          </div>
          <Link
            href="/dashboard/posts/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3d6b4f] hover:bg-[#2d5239] text-white text-sm font-semibold rounded-xl transition-all shadow-sm no-underline"
          >
            <Plus size={16} /> Yeni Məqalə
          </Link>
        </div>

        {/* Admin filter tabs */}
        {isAdmin && (
          <div className="flex gap-1 mb-6 bg-[#f0ece4] p-1 rounded-xl w-fit">
            {[
              { key: 'my', label: 'Mənim məqalələrim' },
              { key: 'all', label: 'Bütün məqalələr' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key as 'my' | 'all')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                  filter === key
                    ? 'bg-[#faf7f2] text-[#3d6b4f] shadow-sm'
                    : 'text-[#7a6a55] hover:text-[#2c3e2d]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {posts.length === 0 ? (
          <div className="text-center py-16 bg-[#faf7f2] rounded-2xl border border-[#e0d8cc]">
            <div className="text-5xl mb-3">📝</div>
            <p className="text-[#7a6a55] text-sm mb-5">Hələ məqalə yoxdur</p>
            <Link
              href="/dashboard/posts/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3d6b4f] hover:bg-[#2d5239] text-white text-sm font-semibold rounded-xl transition-all no-underline"
            >
              <Plus size={15} /> İlk məqaləni yarat
            </Link>
          </div>
        ) : (
          <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-[#f0ece4] border-b border-[#e0d8cc] text-[10px] font-bold text-[#7a6a55] uppercase tracking-widest">
              <span>Məqalə</span>
              <span>Status</span>
              <span>Statistika</span>
              <span>Tarix</span>
              <span className="text-right">Əməliyyat</span>
            </div>

            {/* Table rows */}
            <div className="divide-y divide-[#e0d8cc]">
              {posts.map((post) => {
                const isOwner = post.authorId === user?.id;
                const { cls, label } = statusConfig[post.status] ?? statusConfig.archived;

                return (
                  <div
                    key={post.id}
                    className="post-row grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-5 py-4 items-center cursor-pointer"
                    onClick={() => router.push(`/dashboard/posts/${post.id}`)}
                  >
                    {/* Title + image */}
                    <div className="flex items-center gap-3 min-w-0">
                      {post.featuredImage ? (
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                          <Image
                            src={post.featuredImage}
                            alt={post.title}
                            fill
                            className="object-cover"
                            unoptimized={!post.featuredImage.includes('localhost')}
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-[#e8f0e0] flex items-center justify-center shrink-0">
                          <FileText size={20} className="text-[#7aab5a]" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#2c3e2d] truncate">{post.title}</p>
                        {post.excerpt && (
                          <p className="text-xs text-[#8a7a65] truncate mt-0.5">{post.excerpt}</p>
                        )}
                        {isAdmin && !isOwner && (
                          <p className="text-[10px] text-[#3d6b4f] font-semibold mt-0.5">
                            {post.author.username}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cls}`}>
                        {label}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="space-y-1 text-xs text-[#7a6a55]">
                      <div className="flex items-center gap-1">
                        <Eye size={12} className="text-[#a89880]" />
                        {post.viewCount} baxış
                      </div>
                      <div className="flex items-center gap-1 text-[#3d6b4f] font-semibold">
                        <span>👍</span> {post.likeCount}
                      </div>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-1.5 text-xs text-[#8a7a65]">
                      <Calendar size={12} className="text-[#a89880]" />
                      {format(new Date(post.createdAt), 'dd MMM yyyy', { locale: az })}
                    </div>

                    {/* Actions */}
                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isOwner && (
                        <Link
                          href={`/dashboard/posts/${post.id}/edit`}
                          title="Redaktə et"
                          className="p-2 text-[#a89880] hover:text-[#3d6b4f] hover:bg-[#e8f0e0] rounded-lg transition-all no-underline"
                        >
                          <Edit size={15} />
                        </Link>
                      )}
                      {(isOwner || isAdmin) && (
                        <button
                          title="Sil"
                          onClick={() => handleDelete(post.id, post.title)}
                          className="p-2 text-[#a89880] hover:text-[#b85c38] hover:bg-[#fce8e0] rounded-lg transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}