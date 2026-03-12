'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { postService } from '@/lib/postService';
import { Post, PostStatus } from '@/types';
import toast from 'react-hot-toast';
import TiptapEditor from '@/components/forms/TiptapEditor';
import ImageUpload from '@/components/forms/ImageUpload';
import { ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const postSchema = z.object({
  title: z.string().min(3, 'Başlıq minimum 3 simvol olmalıdır'),
  excerpt: z.string().optional(),
  tags: z.string().optional(),
  status: z.nativeEnum(PostStatus),
});

type PostForm = z.infer<typeof postSchema>;

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [content, setContent] = useState('');
  const [newImage, setNewImage] = useState<File | null>(null);
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<PostForm>({
    resolver: zodResolver(postSchema),
  });

  useEffect(() => {
    if (params.id) {
      fetchPost(params.id as string);
    }
  }, [params.id]);

  // ✅ Tək fetchPost metodu
  const fetchPost = async (id: string) => {
    try {
      const data = await postService.getPost(id);
      setPost(data);
      setContent(data.content);
      
      // Form dəyərlərini set et
      setValue('title', data.title);
      setValue('excerpt', data.excerpt || '');
      setValue('tags', data.tags?.join(', ') || '');
      setValue('status', data.status);
    } catch (error) {
      toast.error('Məqalə yüklənərkən xəta baş verdi');
      router.push('/dashboard/posts');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: PostForm) => {
    if (!content || content === '<p></p>' || content === '<p><br></p>') {
      toast.error('Məzmun boş ola bilməz');
      return;
    }

    setIsSaving(true);
    try {
      // Əsas məlumatları yenilə
      const updateData = {
        title: data.title,
        content,
        excerpt: data.excerpt || '',
        tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
        status: data.status,
      };

      await postService.updatePost(params.id as string, updateData);

      // Əgər yeni şəkil yüklənibsə
      if (newImage) {
        await postService.uploadImage(params.id as string, newImage);
      }

      toast.success('Məqalə yeniləndi!');
      router.push('/dashboard/posts');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setIsSaving(false);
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-0">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/dashboard/posts"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Geri
        </Link>
        <button
          onClick={handleDelete}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Məqaləni sil
        </button>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Məqaləni Redaktə Et</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Current or New Image */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Əsas Şəkil
          </label>
          
          {post.featuredImage && !removeCurrentImage && !newImage ? (
            <div className="relative">
              <div className="relative h-64 w-full rounded-lg overflow-hidden border-2 border-gray-300">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                  unoptimized={!post.featuredImage.includes('localhost')}
                />
              </div>
              <div className="mt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setRemoveCurrentImage(true)}
                  className="px-3 py-2 text-sm text-red-600 border border-red-600 rounded hover:bg-red-50"
                >
                  Şəkli sil
                </button>
                <button
                  type="button"
                  onClick={() => setRemoveCurrentImage(true)}
                  className="px-3 py-2 text-sm text-indigo-600 border border-indigo-600 rounded hover:bg-indigo-50"
                >
                  Şəkli dəyiş
                </button>
              </div>
            </div>
          ) : (
            <ImageUpload
              onChange={(file) => {
                setNewImage(file);
                setRemoveCurrentImage(false);
              }}
              onRemove={() => {
                setNewImage(null);
                setRemoveCurrentImage(true);
              }}
            />
          )}
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Başlıq *
          </label>
          <input
            type="text"
            id="title"
            {...register('title')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        {/* Excerpt */}
        <div>
          <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700">
            Qısa Təsvir
          </label>
          <textarea
            id="excerpt"
            {...register('excerpt')}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border"
            placeholder="Məqalənin qısa təsviri..."
          />
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Məzmun *
          </label>
          <TiptapEditor
            value={content}
            onChange={setContent}
            placeholder="Məqalənizi yazın..."
          />
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
            Teqlər (vergüllə ayırın)
          </label>
          <input
            type="text"
            id="tags"
            {...register('tags')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border"
            placeholder="javascript, react, nextjs"
          />
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            id="status"
            {...register('status')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border"
          >
            <option value={PostStatus.DRAFT}>Qaralama</option>
            <option value={PostStatus.PUBLISHED}>Yayımlanmış</option>
            <option value={PostStatus.ARCHIVED}>Arxiv</option>
          </select>
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-3">
          <Link
            href="/dashboard/posts"
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Ləğv et
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSaving ? 'Saxlanılır...' : 'Dəyişiklikləri yadda saxla'}
          </button>
        </div>
      </form>
    </div>
  );
}