'use client';

import { useEffect, useState, useCallback } from 'react';
import { postService } from '@/lib/postService';
import { Post, PostStatus } from '@/types';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, User, Tag as TagIcon, ThumbsUp, ThumbsDown, Search } from 'lucide-react';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';

const LeafIcon = () => (
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
    <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#3d6b4f" strokeWidth="1.5" />
  </svg>
);

const BgLeaf = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 120 120" fill="none">
    <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="currentColor" opacity="0.07" />
    <path d="M15 105 Q60 82 105 15" stroke="currentColor" strokeWidth="1.5" opacity="0.09" />
    <path d="M15 105 Q37 75 75 45" stroke="currentColor" strokeWidth="1" opacity="0.06" />
  </svg>
);

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [allTags, setAllTags] = useState<string[]>([]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await postService.getPosts({
        status: PostStatus.PUBLISHED,
        search: search || undefined,
        tag: selectedTag || undefined,
        page,
        limit: 12,
      });
      setPosts(response.data);
      setTotalPages(response.meta.totalPages);
      const tagsSet = new Set<string>();
      response.data.forEach((post) => post.tags?.forEach((tag) => tagsSet.add(tag)));
      if (tagsSet.size > 0) setAllTags(Array.from(tagsSet));
    } catch (error) {
      console.error('Posts fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [page, selectedTag, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPosts();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .post-card { transition: transform 0.25s ease, box-shadow 0.25s ease; }
        .post-card:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(61,107,79,0.15); }
        .post-card:hover .card-img { transform: scale(1.06); }
        .card-img { transition: transform 0.5s ease; }
        .search-input:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
      `}</style>

      <div className="min-h-screen bg-[#f5f0e8]" style={{ fontFamily: "'Lato', sans-serif" }}>

        {/* Fixed bg leaves */}
        <BgLeaf className="fixed top-0 right-0 w-72 h-72 text-[#3d6b4f] pointer-events-none z-0" />
        <BgLeaf className="fixed bottom-0 left-0 w-56 h-56 text-[#5a8a4a] rotate-180 pointer-events-none z-0" />

        {/* ── HEADER SİLİNDİ! ── */}

        {/* ── HERO ── */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#3d6b4f] via-[#2d5239] to-[#1e3a28] py-16 text-center">
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="relative z-10">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-12 bg-[#a8c87a]/60" />
              <span className="font-playfair italic text-[#a8c87a] text-sm tracking-widest">Bitki Dünyası</span>
              <div className="h-px w-12 bg-[#a8c87a]/60" />
            </div>
            <h1 className="font-playfair text-4xl sm:text-5xl font-semibold text-[#faf7f2] mb-3 leading-tight">
              Bütün Məqalələr
            </h1>
            <p className="text-[#faf7f2]/60 text-base font-light max-w-sm mx-auto">
              Bitkilər, bağçılıq və yaşıl həyat haqqında biliklər
            </p>
          </div>
        </div>

        {/* ── TAG FILTER ── */}
        {allTags.length > 0 && (
          <div className="bg-[#faf7f2] border-b border-[#e0d8cc] overflow-x-auto">
            <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-2">
              <TagIcon size={14} className="text-[#8a7a65] shrink-0" />
              <button
                onClick={() => { setSelectedTag(null); setPage(1); }}
                className={`shrink-0 px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${!selectedTag ? 'bg-[#3d6b4f] text-white' : 'bg-[#ede8df] text-[#5a4e3a] hover:bg-[#d9d2c4]'}`}
              >
                Hamısı
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => { setSelectedTag(prev => prev === tag ? null : tag); setPage(1); }}
                  className={`shrink-0 px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${selectedTag === tag ? 'bg-[#3d6b4f] text-white' : 'bg-[#ede8df] text-[#5a4e3a] hover:bg-[#d9d2c4]'}`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── POSTS GRID ── */}
        <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
          {loading ? (
            <div className="flex justify-center items-center h-60">
              <div className="w-10 h-10 border-3 border-[#c8b99a] border-t-[#3d6b4f] rounded-full animate-spin" style={{ borderWidth: '3px' }} />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🌿</div>
              <p className="text-[#8a7a65] text-base mb-4">Məqalə tapılmadı</p>
              {(search || selectedTag) && (
                <button
                  onClick={() => { setSearch(''); setSelectedTag(null); setPage(1); }}
                  className="text-[#3d6b4f] text-sm underline bg-transparent border-none cursor-pointer"
                >
                  Filtri təmizlə
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.id}`}
                    className="post-card flex flex-col rounded-2xl border border-[#e0d8cc] bg-[#faf7f2] overflow-hidden no-underline text-inherit"
                  >
                    {post.featuredImage && (
                      <div className="relative h-48 overflow-hidden">
                        <Image
                          src={post.featuredImage}
                          alt={post.title}
                          fill
                          className="card-img object-cover"
                          unoptimized={post.featuredImage.includes('localhost')}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#2c3e2d]/30 to-transparent" />
                      </div>
                    )}

                    <div className="flex flex-col flex-1 p-5">
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {post.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[10px] px-2 py-0.5 bg-[#e8f0e0] text-[#3d6b4f] rounded font-bold uppercase tracking-wide">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <h3 className="font-playfair text-[17px] font-semibold text-[#2c3e2d] leading-snug mb-2 line-clamp-2">
                        {post.title}
                      </h3>

                      <p className="text-[#7a6a55] text-[13px] leading-relaxed flex-1 mb-4 line-clamp-3">
                        {post.excerpt || 'Məzmun yoxdur...'}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-[#ede8df] text-xs text-[#8a7a65]">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><User size={11} />{post.author.username}</span>
                          <span className="flex items-center gap-1"><Clock size={11} />{format(new Date(post.createdAt), 'dd MMM', { locale: az })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-[#3d6b4f] font-semibold"><ThumbsUp size={11} />{post.likeCount}</span>
                          <span className="flex items-center gap-1 text-[#b85c38] font-semibold"><ThumbsDown size={11} />{post.dislikeCount}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-14">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-5 py-2 rounded-lg border border-[#c8b99a] bg-[#faf7f2] text-[#3d6b4f] text-sm font-medium hover:bg-[#3d6b4f] hover:text-white hover:border-[#3d6b4f] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    ← Əvvəlki
                  </button>
                  <span className="font-playfair text-[#5a4e3a] text-sm">{page} / {totalPages}</span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-5 py-2 rounded-lg border border-[#c8b99a] bg-[#faf7f2] text-[#3d6b4f] text-sm font-medium hover:bg-[#3d6b4f] hover:text-white hover:border-[#3d6b4f] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Növbəti →
                  </button>
                </div>
              )}
            </>
          )}
        </main>

        {/* ── FOOTER ── */}
        <footer className="bg-[#2d5239] text-[#faf7f2]/60 text-center py-8 text-sm">
          <div className="flex items-center justify-center gap-2 mb-2">
            <LeafIcon />
            <span className="font-playfair text-[#faf7f2] text-lg">bitki.az</span>
          </div>
          <p>© {new Date().getFullYear()} bitki.az — Bütün hüquqlar qorunur</p>
        </footer>
      </div>
    </>
  );
}