'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { postService } from '@/lib/postService';
import { PostStatus } from '@/types';
import toast from 'react-hot-toast';
import TiptapEditor from '@/components/forms/TiptapEditor';
import ImageUpload from '@/components/forms/ImageUpload';
import Link from 'next/link';
import { ArrowLeft,Save } from 'lucide-react';

const postSchema = z.object({
  title: z.string().min(3, 'Başlıq minimum 3 simvol olmalıdır'),
  excerpt: z.string().optional(),
  tags: z.string().optional(),
  status: z.nativeEnum(PostStatus),
});

type PostForm = z.infer<typeof postSchema>;

export default function CreatePostPage() {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PostForm>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      status: PostStatus.DRAFT,
    },
  });

  const onSubmit = async (data: PostForm) => {
    // Boş kontenti yoxla (Tiptap boş olanda belə teqlər qaytara bilər)
    const isEmpty = content.replace(/<(.|\n)*?>/g, '').trim().length === 0;
    
    if (isEmpty) {
      toast.error('Məzmun boş ola bilməz');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('content', content);
      
      if (data.excerpt) formData.append('excerpt', data.excerpt);
      
      if (data.tags) {
        const tagsArray = data.tags.split(',').map(t => t.trim()).filter(t => t !== '');
        tagsArray.forEach(tag => formData.append('tags[]', tag));
      }
      
      formData.append('status', data.status);
      
      if (featuredImage) {
        formData.append('featuredImage', featuredImage);
      }

      await postService.createPost(formData);
      toast.success('Məqalə yaradıldı!');
      router.push('/dashboard/posts');
      router.refresh(); // Səhifəni yenilə ki, yeni post görünsün
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link href="/dashboard/posts" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-4 h-4 mr-2" /> Geri
        </Link>
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">Yeni Məqalə</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Əsas Şəkil</label>
          <ImageUpload onChange={setFeaturedImage} onRemove={() => setFeaturedImage(null)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Başlıq *</label>
          <input
            type="text"
            {...register('title')}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-3 border"
            placeholder="Məqalənizin başlığı"
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Qısa Təsvir</label>
          <textarea
            {...register('excerpt')}
            rows={3}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-3 border"
            placeholder="Məqalənin qısa təsviri"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Məzmun *</label>
          <TiptapEditor value={content} onChange={setContent} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Teqlər</label>
          <input
            type="text"
            {...register('tags')}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-3 border"
            placeholder="javascript, react, nextjs"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            {...register('status')}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-3 border"
          >
            <option value={PostStatus.DRAFT}>Qaralama</option>
            <option value={PostStatus.PUBLISHED}>Yayımlanmış</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Link href="/dashboard/posts" className="px-6 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Ləğv et
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Yaradılır...' : 'Məqaləni yarat'}
          </button>
        </div>
      </form>
    </div>
  );
}