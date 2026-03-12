'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { postService } from '@/lib/postService';
import { Post, ReactionTargetType } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Eye, User, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import CommentSection from '@/components/comments/CommentSection';
import ReactionButtons from '@/components/reactions/ReactionButton';

const LeafIcon = () => (
  <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
    <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#3d6b4f" />
    <path d="M4 28 Q16 22 28 4" stroke="#7aab5a" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="2.5" fill="#a8c87a" />
    <line x1="16" y1="25.5" x2="16" y2="12" stroke="#3d6b4f" strokeWidth="1.5" />
  </svg>
);

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (params.id && !hasFetched.current) {
      hasFetched.current = true;
      fetchPost(params.id as string);
    }
  }, [params.id]);

  const fetchPost = async (id: string) => {
    try {
      const data = await postService.getPost(id);
      setPost(data);
      const viewedKey = `viewed_post_${id}`;
      if (!sessionStorage.getItem(viewedKey)) {
        await postService.incrementView(id);
        sessionStorage.setItem(viewedKey, '1');
        setPost(prev => prev ? { ...prev, viewCount: prev.viewCount + 1 } : null);
      }
    } catch (error) {
      console.error('Post fetch error:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8]">
        <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '3px solid #c8b99a', borderTopColor: '#3d6b4f' }} />
      </div>
    );
  }

  if (!post) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }

        .prose-bitki { font-family: 'Lato', sans-serif; font-size: 17px; line-height: 1.85; color: #3a3228; }
        .prose-bitki h1,.prose-bitki h2,.prose-bitki h3 { font-family: 'Playfair Display', serif; color: #2c3e2d; margin-top: 2em; margin-bottom: 0.5em; font-weight: 600; }
        .prose-bitki h2 { font-size: 24px; border-bottom: 2px solid #e0d8cc; padding-bottom: 8px; }
        .prose-bitki h3 { font-size: 20px; }
        .prose-bitki p { margin-bottom: 1.4em; }
        .prose-bitki a { color: #3d6b4f; }
        .prose-bitki blockquote { border-left: 4px solid #7aab5a; padding: 12px 20px; background: #f0f5ea; margin: 1.5em 0; border-radius: 0 8px 8px 0; font-style: italic; color: #4a5e4b; }
        .prose-bitki ul,.prose-bitki ol { padding-left: 24px; margin-bottom: 1.4em; }
        .prose-bitki li { margin-bottom: 0.5em; }
        .prose-bitki img { border-radius: 12px; max-width: 100%; margin: 1.5em 0; }
        .prose-bitki code { background: #e8f0e0; color: #2d5239; padding: 2px 6px; border-radius: 4px; font-size: 14px; }
        .prose-bitki pre { background: #2c3e2d; color: #a8c87a; padding: 20px; border-radius: 10px; overflow-x: auto; margin: 1.5em 0; }

        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.45s ease forwards; }
      `}</style>

      <div className="min-h-screen bg-[#f5f0e8]" style={{ fontFamily: "'Lato', sans-serif" }}>

        {/* ── HEADER SİLİNDİ! ── */}

        {/* ── FEATURED IMAGE ── */}
        {post.featuredImage && (
          <div className="relative w-full overflow-hidden" style={{ height: 'min(460px, 52vw)' }}>
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              className="object-cover"
              unoptimized={!post.featuredImage.includes('localhost')}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#2c3e2d]/80" />

            {/* Title overlay on image */}
            <div className="absolute bottom-0 left-0 right-0 px-6 pb-8 max-w-3xl mx-auto">
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {post.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-2.5 py-1 rounded bg-[#a8c87a]/25 border border-[#a8c87a]/40 text-[#a8c87a] font-bold uppercase tracking-wider backdrop-blur-sm">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="font-playfair text-2xl sm:text-4xl font-bold text-[#faf7f2] leading-snug mb-3 drop-shadow-md">
                {post.title}
              </h1>
              <div className="flex flex-wrap gap-4 text-[#faf7f2]/75 text-xs">
                <span className="flex items-center gap-1.5"><User size={12} />{post.author.username}</span>
                <span className="flex items-center gap-1.5"><Clock size={12} />{format(new Date(post.createdAt), 'dd MMMM yyyy', { locale: az })}</span>
                <span className="flex items-center gap-1.5"><Eye size={12} />{post.viewCount} baxış</span>
              </div>
            </div>
          </div>
        )}

        {/* ── ARTICLE ── */}
        <article className="fade-up max-w-3xl mx-auto px-6 pb-16">

          {/* If no image, show title here */}
          {!post.featuredImage && (
            <div className="pt-12 mb-8">
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-2.5 py-1 bg-[#e8f0e0] text-[#3d6b4f] rounded font-bold uppercase tracking-wider">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="font-playfair text-3xl sm:text-4xl font-bold text-[#2c3e2d] leading-snug mb-4">
                {post.title}
              </h1>
              <div className="flex flex-wrap gap-4 text-[#8a7a65] text-xs">
                <span className="flex items-center gap-1.5"><User size={12} />{post.author.username}</span>
                <span className="flex items-center gap-1.5"><Clock size={12} />{format(new Date(post.createdAt), 'dd MMMM yyyy', { locale: az })}</span>
                <span className="flex items-center gap-1.5"><Eye size={12} />{post.viewCount} baxış</span>
              </div>
            </div>
          )}

          {/* Excerpt */}
          {post.excerpt && (
            <div className="mt-8 mb-8 px-6 py-5 bg-[#f0f5ea] border-l-4 border-[#7aab5a] rounded-r-2xl">
              <p className="font-playfair italic text-[#3d6b4f] text-lg leading-relaxed">{post.excerpt}</p>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-8">
            <div className="flex-1 h-px bg-[#e0d8cc]" />
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
              <path d="M4 28 Q8 4 28 4 Q24 16 16 22 Q10 26 4 28Z" fill="#7aab5a" opacity="0.6" />
            </svg>
            <div className="flex-1 h-px bg-[#e0d8cc]" />
          </div>

          {/* Content */}
          <div className="prose-bitki" dangerouslySetInnerHTML={{ __html: post.content }} />

          {/* Reactions */}
          <div className="mt-12 p-7 bg-[#faf7f2] rounded-2xl border border-[#e0d8cc]">
            <p className="font-playfair italic text-[#5a4e3a] text-sm mb-4">
              Bu məqalə sizə necə göründü?
            </p>
            <ReactionButtons
              targetType={ReactionTargetType.POST}
              targetId={post.id}
              initialLikes={post.likeCount}
              initialDislikes={post.dislikeCount}
              size="lg"
            />
          </div>

          {/* Author card */}
          <div className="mt-6 p-6 rounded-2xl border border-[#c8d8b0] flex items-center gap-4 bg-gradient-to-r from-[#f0f5ea] to-[#e8f0e0]">
            <div className="w-12 h-12 rounded-full bg-[#3d6b4f] flex items-center justify-center shrink-0">
              <span className="font-playfair text-xl text-[#a8c87a] font-semibold">
                {post.author.username[0].toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#7a6a55] uppercase tracking-widest mb-0.5">Müəllif</p>
              <p className="font-playfair text-[#2c3e2d] font-semibold text-base">{post.author.username}</p>
            </div>
          </div>
        </article>

        {/* ── COMMENTS ── */}
        <div className="max-w-3xl mx-auto px-6 pb-20">
          <div className="border-t-2 border-[#e0d8cc] pt-12">
            <div className="flex items-center gap-3 mb-8">
              <LeafIcon />
              <h2 className="font-playfair text-2xl text-[#2c3e2d] font-semibold">Şərhlər</h2>
            </div>
            <CommentSection postId={post.id} />
          </div>
        </div>

        {/* ── FOOTER ── */}
        <footer className="bg-[#2d5239] text-center py-8 text-sm text-[#faf7f2]/60">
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