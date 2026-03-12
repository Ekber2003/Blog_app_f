'use client';

import { useEffect, useState,useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { postService } from '@/lib/postService';
import { Post } from '@/types';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Edit, Eye, Clock, Tag, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false); // ← əlavə et

  useEffect(() => {
    if (params.id && !hasFetched.current) { // ← yoxlama
      hasFetched.current = true; // ← dərhal true et
      fetchPost(params.id as string);
    }
  }, [params.id]);

  const fetchPost = async (id: string) => {
    try {
      const data = await postService.getPost(id);
      setPost(data);
    } catch (error) {
      toast.error('Məqalə yüklənərkən xəta baş verdi');
      router.push('/dashboard/posts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Bu məqaləni silmək istədiyinizdən əminsiniz?')) return;

    try {
      await postService.deletePost(params.id as string);
      toast.success('Məqalə silindi');
      router.push('/dashboard/posts');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-0">
      <div className="mb-6">
        <Link
          href="/dashboard/posts"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Məqalələrə qayıt
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Featured Image */}
        {post.featuredImage && (
          <div className="relative h-96 w-full">
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}

        {/* Content */}
        <div className="p-8">
          {/* Header with Actions */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-4">
                <span
                  className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    post.status === 'published'
                      ? 'bg-green-100 text-green-800'
                      : post.status === 'draft'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {post.status === 'published' ? 'Yayımlanmış' : post.status === 'draft' ? 'Qaralama' : 'Arxiv'}
                </span>
                <span className="flex items-center text-sm text-gray-500">
                  <Eye className="w-4 h-4 mr-1" />
                  {post.viewCount} baxış
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {post.title}
              </h1>
            </div>
            
            <div className="flex space-x-2 ml-4">
              <Link
                href={`/dashboard/posts/${post.id}/edit`}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
              >
                <Edit className="w-4 h-4 mr-2" />
                Redaktə et
              </Link>
              <button
                onClick={handleDelete}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Yaradılıb: {format(new Date(post.createdAt), 'dd MMMM yyyy, HH:mm', { locale: az })}
            </div>
            {post.publishedAt && (
              <div className="flex items-center">
                Yayımlanıb: {format(new Date(post.publishedAt), 'dd MMMM yyyy', { locale: az })}
              </div>
            )}
            <div className="flex items-center">
              Müəllif: {post.author.username}
            </div>
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-full"
                >
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Excerpt */}
          {post.excerpt && (
            <div className="text-lg text-gray-600 italic mb-6 pb-6 border-b border-gray-200">
              {post.excerpt}
            </div>
          )}

          {/* Content */}
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Actions at Bottom */}
          <div className="mt-8 pt-8 border-t border-gray-200 flex justify-between">
            <Link
              href={`/blog/${post.id}`}
              target="_blank"
              className="inline-flex items-center text-indigo-600 hover:text-indigo-800"
            >
              <Eye className="w-4 h-4 mr-2" />
              Bloqda görüntülə
            </Link>
            <Link
              href={`/dashboard/posts/${post.id}/edit`}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              <Edit className="w-4 h-4 mr-2" />
              Redaktə et
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}