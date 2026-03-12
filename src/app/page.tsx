  'use client';

  import { useEffect, useState } from 'react';
  import { postService } from '@/lib/postService';
  import { Post, PostStatus } from '@/types';
  import Link from 'next/link';
  import Image from 'next/image';
  import { Clock, Eye, User, ThumbsUp, ThumbsDown, Search } from 'lucide-react';
  import { format } from 'date-fns';
  import { az } from 'date-fns/locale';

  const LeafIcon = ({ size = 24, color = '#3d6b4f' }: { size?: number; color?: string }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill={color} />
      <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
      <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
      <line x1="16" y1="25.5" x2="16" y2="12" stroke={color} strokeWidth="1.5" />
    </svg>
  );

  const BgLeaf = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 120 120" fill="none">
      <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="currentColor" opacity="0.07" />
      <path d="M15 105 Q60 82 105 15" stroke="currentColor" strokeWidth="1.5" opacity="0.09" />
    </svg>
  );

  export default function HomePage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');

    useEffect(() => { fetchPosts(); }, [page, search]);

    const fetchPosts = async () => {
      setLoading(true);
      try {
        const response = await postService.getPosts({
          status: PostStatus.PUBLISHED,
          search: search || undefined,
          page,
          limit: 9,
        });
        setPosts(response.data);
        setTotalPages(response.meta.totalPages);
      } catch (error) {
        console.error('Posts fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      setPage(1);
      fetchPosts();
    };

    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@300;400;500;700&display=swap');
          .font-playfair { font-family: 'Playfair Display', serif !important; }
          .post-card { transition: transform 0.25s ease, box-shadow 0.25s ease; }
          .post-card:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(61,107,79,0.14); }
          .post-card:hover .card-img { transform: scale(1.06); }
          .card-img { transition: transform 0.5s ease; }
          .search-input:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
        `}</style>

        <div className="min-h-screen bg-[#f5f0e8]" style={{ fontFamily: "'Lato', sans-serif" }}>
          <BgLeaf className="fixed top-0 right-0 w-72 h-72 text-[#3d6b4f] pointer-events-none z-0" />
          <BgLeaf className="fixed bottom-0 left-0 w-56 h-56 text-[#5a8a4a] rotate-180 pointer-events-none z-0" />

          {/* HERO */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#3d6b4f] via-[#2d5239] to-[#1e3a28] py-20 text-center">
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
            {/* Decorative leaves */}
            <svg className="absolute left-10 top-8 w-32 h-32 opacity-10" viewBox="0 0 120 120" fill="none">
              <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="white" />
            </svg>
            <svg className="absolute right-10 bottom-8 w-24 h-24 opacity-10 rotate-180" viewBox="0 0 120 120" fill="none">
              <path d="M15 105 Q30 15 105 15 Q90 60 60 82 Q37 97 15 105Z" fill="white" />
            </svg>

            <div className="relative z-10 max-w-2xl mx-auto px-6">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px w-12 bg-[#a8c87a]/60" />
                <LeafIcon size={20} color="#a8c87a" />
                <div className="h-px w-12 bg-[#a8c87a]/60" />
              </div>
              <h1 className="font-playfair text-4xl sm:text-5xl font-bold text-[#faf7f2] mb-4 leading-tight">
                Bitki Dünyasına<br />
                <span className="font-playfair italic text-[#a8c87a]">Xoş Gəldiniz</span>
              </h1>
              <p className="text-[#faf7f2]/65 text-base font-light max-w-md mx-auto mb-8">
                Bitkilər, bağçılıq və yaşıl həyat haqqında biliklər, tövsiyələr və ilham
              </p>
              <Link href="/blog" className="inline-flex items-center gap-2 px-7 py-3 bg-[#a8c87a] hover:bg-[#8aaa5a] text-[#1e3a28] font-semibold rounded-full transition-all text-sm no-underline shadow-lg hover:-translate-y-0.5">
                Bütün Məqalələr →
              </Link>
            </div>
          </div>

          {/* MAIN */}
          <main className="relative z-10 max-w-6xl mx-auto px-6 py-14">
            {loading ? (
              <div className="flex justify-center items-center h-60">
                <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '3px solid #c8b99a', borderTopColor: '#3d6b4f' }} />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🌿</div>
                <p className="text-[#8a7a65] text-base">Məqalə tapılmadı</p>
              </div>
            ) : (
              <>
                {/* FEATURED POST */}
                {page === 1 && posts.length > 0 && (
                  <div className="mb-12">
                    <div className="flex items-center gap-3 mb-5">
                      <LeafIcon size={18} />
                      <span className="font-playfair italic text-[#5a4e3a] text-sm">Seçilmiş Məqalə</span>
                      <div className="flex-1 h-px bg-[#e0d8cc]" />
                    </div>
                    <Link href={`/blog/${posts[0].id}`} className="no-underline">
                      <div className="post-card bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden flex flex-col md:flex-row">
                        {posts[0].featuredImage && (
                          <div className="md:w-2/5 relative h-64 md:h-auto overflow-hidden">
                            <Image
                              src={posts[0].featuredImage}
                              alt={posts[0].title}
                              fill
                              className="card-img object-cover"
                              unoptimized={!posts[0].featuredImage.includes('localhost')}
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#2c3e2d]/10" />
                          </div>
                        )}
                        <div className={`${posts[0].featuredImage ? 'md:w-3/5' : 'w-full'} p-8 flex flex-col justify-center`}>
                          <div className="inline-flex items-center gap-1.5 mb-3">
                            <span className="w-2 h-2 rounded-full bg-[#7aab5a]" />
                            <span className="text-[11px] font-bold text-[#3d6b4f] uppercase tracking-widest">Seçilmiş</span>
                          </div>
                          <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-[#2c3e2d] mb-3 leading-snug">{posts[0].title}</h2>
                          {posts[0].excerpt && (
                            <p className="text-[#7a6a55] text-sm leading-relaxed mb-5 line-clamp-3">{posts[0].excerpt}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-4 text-xs text-[#8a7a65] mb-5">
                            <span className="flex items-center gap-1"><User size={11} />{posts[0].author.username}</span>
                            <span className="flex items-center gap-1"><Clock size={11} />{format(new Date(posts[0].createdAt), 'dd MMM yyyy', { locale: az })}</span>
                            <span className="flex items-center gap-1"><Eye size={11} />{posts[0].viewCount}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1 text-[#3d6b4f] font-semibold text-xs"><ThumbsUp size={12} />{posts[0].likeCount}</span>
                            <span className="flex items-center gap-1 text-[#b85c38] font-semibold text-xs"><ThumbsDown size={12} />{posts[0].dislikeCount}</span>
                            <span className="ml-auto text-xs text-[#3d6b4f] font-semibold">Oxu →</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                )}

                {/* GRID */}
                {posts.slice(page === 1 ? 1 : 0).length > 0 && (
                  <>
                    <div className="flex items-center gap-3 mb-6">
                      <LeafIcon size={18} />
                      <span className="font-playfair italic text-[#5a4e3a] text-sm">Son Məqalələr</span>
                      <div className="flex-1 h-px bg-[#e0d8cc]" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {posts.slice(page === 1 ? 1 : 0).map((post) => (
                        <Link key={post.id} href={`/blog/${post.id}`} className="post-card flex flex-col rounded-2xl border border-[#e0d8cc] bg-[#faf7f2] overflow-hidden no-underline text-inherit">
                          {post.featuredImage && (
                            <div className="relative h-44 overflow-hidden">
                              <Image
                                src={post.featuredImage}
                                alt={post.title}
                                fill
                                className="card-img object-cover"
                                unoptimized={!post.featuredImage.includes('localhost')}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#2c3e2d]/30 to-transparent" />
                            </div>
                          )}
                          <div className="flex flex-col flex-1 p-5">
                            {post.tags && post.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-2.5">
                                {post.tags.slice(0, 3).map(tag => (
                                  <span key={tag} className="text-[10px] px-2 py-0.5 bg-[#e8f0e0] text-[#3d6b4f] rounded font-bold uppercase tracking-wide">#{tag}</span>
                                ))}
                              </div>
                            )}
                            <h3 className="font-playfair text-[17px] font-semibold text-[#2c3e2d] leading-snug mb-2 line-clamp-2">{post.title}</h3>
                            {post.excerpt && (
                              <p className="text-[#7a6a55] text-[13px] leading-relaxed flex-1 mb-3 line-clamp-3">{post.excerpt}</p>
                            )}
                            <div className="flex items-center justify-between pt-3 border-t border-[#ede8df] text-xs text-[#8a7a65]">
                              <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1"><User size={11} />{post.author.username}</span>
                                <span className="flex items-center gap-1"><Eye size={11} />{post.viewCount}</span>
                              </div>
                              <span className="flex items-center gap-1 text-[#3d6b4f] font-semibold"><ThumbsUp size={11} />{post.likeCount}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </>
                )}

                {/* PAGINATION */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-14">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                      className="px-4 py-2 rounded-lg border border-[#c8b99a] bg-[#faf7f2] text-[#3d6b4f] text-sm font-medium hover:bg-[#3d6b4f] hover:text-white hover:border-[#3d6b4f] disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                      ← Əvvəlki
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                      <button key={i + 1} onClick={() => setPage(i + 1)}
                        className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all ${page === i + 1 ? 'bg-[#3d6b4f] text-white' : 'border border-[#c8b99a] bg-[#faf7f2] text-[#5a4e3a] hover:bg-[#e8f0e0]'}`}>
                        {i + 1}
                      </button>
                    ))}
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                      className="px-4 py-2 rounded-lg border border-[#c8b99a] bg-[#faf7f2] text-[#3d6b4f] text-sm font-medium hover:bg-[#3d6b4f] hover:text-white hover:border-[#3d6b4f] disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                      Növbəti →
                    </button>
                  </div>
                )}
              </>
            )}
          </main>

          {/* FOOTER */}
          <footer className="bg-[#2d5239] text-center py-10 text-sm text-[#faf7f2]/60 mt-8">
            <div className="flex items-center justify-center gap-2.5 mb-3">
              <LeafIcon color="#7aab5a" />
              <span className="font-playfair text-[#faf7f2] text-xl">bitki.az</span>
            </div>
            <p className="text-xs mb-4 max-w-xs mx-auto leading-relaxed">Bitkilər, bağçılıq və yaşıl həyat haqqında biliklər</p>
            <div className="flex justify-center gap-6 text-xs mb-4">
              <Link href="/" className="text-[#faf7f2]/50 hover:text-[#a8c87a] no-underline transition-colors">Ana səhifə</Link>
              <Link href="/blog" className="text-[#faf7f2]/50 hover:text-[#a8c87a] no-underline transition-colors">Blog</Link>
            </div>
            <p className="text-xs text-[#faf7f2]/30">© {new Date().getFullYear()} bitki.az — Bütün hüquqlar qorunur</p>
          </footer>
        </div>
      </>
    );
  }