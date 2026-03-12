'use client';

import { useEffect, useState } from 'react';
import { commentService } from '@/lib/comment.Service';
import { Comment } from '@/types';
import Link from 'next/link';
import { MessageSquare, Trash2, Edit, ExternalLink, X, Check } from 'lucide-react';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function CommentsPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => { fetchComments(); }, []);

  const fetchComments = async () => {
    try {
      const data = await commentService.getMyComments();
      setComments(data);
    } catch {
      toast.error('Şərhlər yüklənərkən xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu şərhi silmək istədiyinizdən əminsiniz?')) return;
    try {
      await commentService.deleteComment(id);
      await fetchComments();
      toast.success('Şərh silindi');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editContent.trim()) { toast.error('Şərh boş ola bilməz'); return; }
    try {
      await commentService.updateComment(id, { content: editContent });
      setEditingId(null);
      await fetchComments();
      toast.success('Şərh yeniləndi');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Yenilənmə zamanı xəta');
    }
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
        .comment-row:hover { background-color: #f5f0e8; }
        .comment-row { transition: background-color 0.15s; }
        .bitki-textarea:focus { outline: none; border-color: #3d6b4f; box-shadow: 0 0 0 3px rgba(61,107,79,0.12); }
      `}</style>

      <div style={{ fontFamily: "'Lato', sans-serif" }}>
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <h1 className="font-playfair text-2xl font-bold text-[#2c3e2d]">Şərhlərim</h1>
            <p className="text-sm text-[#8a7a65] mt-1">Ümumi {comments.length} şərh</p>
          </div>
        </div>

        {/* Empty state */}
        {comments.length === 0 ? (
          <div className="text-center py-16 bg-[#faf7f2] rounded-2xl border border-[#e0d8cc]">
            <div className="text-5xl mb-3">💬</div>
            <p className="text-[#7a6a55] text-sm mb-5">Hələ şərh yoxdur</p>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3d6b4f] hover:bg-[#2d5239] text-white text-sm font-semibold rounded-xl transition-all no-underline"
            >
              Bloqu gör
            </Link>
          </div>
        ) : (
          <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden">
            <div className="divide-y divide-[#e0d8cc]">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className={`comment-row px-5 py-4 ${editingId === comment.id ? 'bg-[#f5f0e8]' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Content area */}
                    <div className="flex-1 min-w-0">
                      {editingId === comment.id ? (
                        /* Edit mode */
                        <div className="space-y-2.5">
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            rows={3}
                            className="bitki-textarea w-full px-4 py-3 rounded-xl border border-[#c8b99a] bg-[#faf7f2] text-[#2c3e2d] text-sm resize-none transition-all"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdate(comment.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#3d6b4f] hover:bg-[#2d5239] text-white text-xs font-semibold rounded-full transition-colors"
                            >
                              <Check size={12} /> Yadda saxla
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#c8b99a] text-[#5a4e3a] text-xs font-semibold rounded-full hover:bg-[#e8f0e0] transition-colors"
                            >
                              <X size={12} /> Ləğv et
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Normal view */
                        <p className="text-sm text-[#2c3e2d] leading-relaxed whitespace-pre-wrap mb-2.5">
                          {comment.content}
                        </p>
                      )}

                      {/* Meta row */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#a89880] mt-1">
                        <span>
                          {format(new Date(comment.createdAt), 'dd MMM yyyy, HH:mm', { locale: az })}
                        </span>
                        {comment.isEdited && (
                          <span className="bg-[#e8f0e0] text-[#3d6b4f] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                            Redaktə edilib
                          </span>
                        )}
                        {comment.post && (
                          <Link
                            href={`/blog/${comment.postId}`}
                            className="inline-flex items-center gap-1 text-[#3d6b4f] font-semibold hover:underline no-underline transition-colors"
                          >
                            <ExternalLink size={11} /> Məqaləyə get
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    {editingId !== comment.id && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }}
                          className="p-2 text-[#a89880] hover:text-[#3d6b4f] hover:bg-[#e8f0e0] rounded-lg transition-all"
                          title="Redaktə et"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(comment.id)}
                          className="p-2 text-[#a89880] hover:text-[#b85c38] hover:bg-[#fce8e0] rounded-lg transition-all"
                          title="Sil"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}