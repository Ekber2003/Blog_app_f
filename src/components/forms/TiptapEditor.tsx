'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { ResizableImage } from './extensions/RisezableImage';
import { uploadService } from '@/lib/uploadService';
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link2,
  Heading1,
  Heading2,
  Heading3,
  FileCode,
  Image as ImageIcon,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface TiptapEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function TiptapEditor({ value, onChange, placeholder = 'Məzmunu yazın...' }: TiptapEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImageSize, setSelectedImageSize] = useState<'small' | 'medium' | 'large'>('large');
  const [selectedImageAlign, setSelectedImageAlign] = useState<'left' | 'center' | 'right'>('left');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-indigo-600 underline hover:text-indigo-800',
        },
      }),
      ResizableImage.configure({
        inline: false,
        HTMLAttributes: { class: 'rounded-lg' },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg max-w-none focus:outline-none min-h-[300px] px-4 py-3',
      },
    },
  });

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL daxil edin:', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const addImageFromUrl = useCallback(() => {
    if (!editor) return;
    const url = window.prompt('Şəkil URL-i daxil edin:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Şəkil maksimum 5MB ola bilər');
      return;
    }

    if (!file.type.match(/image\/(jpeg|jpg|png|gif|webp)/)) {
      toast.error('Yalnız şəkil faylları (JPG, PNG, GIF, WEBP)');
      return;
    }

    try {
      toast.loading('Şəkil yüklənir...', { id: 'image-upload' });
      const { url } = await uploadService.uploadImage(file);
      editor?.chain().focus().setImage({ src: url }).run();
      toast.success('Şəkil əlavə edildi!', { id: 'image-upload' });
    } catch {
      toast.error('Şəkil yüklənərkən xəta baş verdi', { id: 'image-upload' });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [editor]);

  const resizeImage = useCallback((size: 'small' | 'medium' | 'large') => {
    if (!editor) return;
    const widthMap: Record<'small' | 'medium' | 'large', string> = {
      small: '300px',
      medium: '600px',
      large: '100%',
    };
    editor.chain().focus().updateAttributes('image', {
      width: widthMap[size],
      height: 'auto',
    }).run();
    setSelectedImageSize(size);
  }, [editor]);

  // Şəkil alignment - sol, orta, sağ
  const alignImage = useCallback((alignment: 'left' | 'center' | 'right') => {
    if (!editor) return;
    editor.chain().focus().updateAttributes('image', { alignment }).run();
    setSelectedImageAlign(alignment);
  }, [editor]);

  if (!editor) {
    return (
      <div className="border border-gray-300 rounded-lg min-h-[350px] bg-gray-50 animate-pulse flex items-center justify-center text-gray-400 text-sm">
        Editor yüklənir...
      </div>
    );
  }

  const MenuButton = ({ 
    onClick, 
    isActive = false, 
    children, 
    title 
  }: { 
    onClick: () => void; 
    isActive?: boolean; 
    children: React.ReactNode;
    title: string;
  }) => (
    <button
      onClick={onClick}
      type="button"
      title={title}
      className={`p-2 rounded hover:bg-gray-100 transition-colors ${
        isActive ? 'bg-indigo-100 text-indigo-600' : 'text-gray-700'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Toolbar */}
      <div className="border-b border-gray-300 bg-gray-50 p-2 flex flex-wrap gap-1">

        {/* Text Formatting */}
        <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
          <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Bold (Ctrl+B)">
            <Bold className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Italic (Ctrl+I)">
            <Italic className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Underline (Ctrl+U)">
            <UnderlineIcon className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} title="Strikethrough">
            <Strikethrough className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleCode().run()} isActive={editor.isActive('code')} title="Inline Code">
            <Code className="w-4 h-4" />
          </MenuButton>
        </div>

        {/* Headings */}
        <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
          <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive('heading', { level: 1 })} title="Heading 1">
            <Heading1 className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive('heading', { level: 2 })} title="Heading 2">
            <Heading2 className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive('heading', { level: 3 })} title="Heading 3">
            <Heading3 className="w-4 h-4" />
          </MenuButton>
        </div>

        {/* Lists */}
        <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
          <MenuButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Bullet List">
            <List className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Numbered List">
            <ListOrdered className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} isActive={editor.isActive('codeBlock')} title="Code Block">
            <FileCode className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} title="Blockquote">
            <Quote className="w-4 h-4" />
          </MenuButton>
        </div>

        {/* Text Align */}
        <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Align Left">
            <AlignLeft className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Align Center">
            <AlignCenter className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Align Right">
            <AlignRight className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} isActive={editor.isActive({ textAlign: 'justify' })} title="Justify">
            <AlignJustify className="w-4 h-4" />
          </MenuButton>
        </div>

        {/* Image & Link */}
        <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
          <MenuButton onClick={() => fileInputRef.current?.click()} title="Şəkil yüklə">
            <ImageIcon className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={addImageFromUrl} title="URL-dən şəkil">
            <ImageIcon className="w-4 h-4 text-purple-600" />
          </MenuButton>
          <MenuButton onClick={setLink} isActive={editor.isActive('link')} title="Link əlavə et">
            <Link2 className="w-4 h-4" />
          </MenuButton>
        </div>

        {/* Image Controls - yalnız şəkil seçiləndə görünür */}
        {editor.isActive('image') && (
          <>
            {/* Ölçü */}
            <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
              <MenuButton 
                onClick={() => resizeImage('small')} 
                isActive={selectedImageSize === 'small'}
                title="Kiçik (300px)"
              >
                <Minimize2 className="w-4 h-4" />
              </MenuButton>
              <MenuButton 
                onClick={() => resizeImage('medium')} 
                isActive={selectedImageSize === 'medium'}
                title="Orta (600px)"
              >
                <span className="text-xs font-bold px-0.5">M</span>
              </MenuButton>
              <MenuButton 
                onClick={() => resizeImage('large')} 
                isActive={selectedImageSize === 'large'}
                title="Böyük (100%)"
              >
                <Maximize2 className="w-4 h-4" />
              </MenuButton>
            </div>

            {/* Şəkil alignment - sol / orta / sağ */}
            <div className="flex gap-1 border-r border-gray-300 pr-2 mr-2">
              <MenuButton
                onClick={() => alignImage('left')}
                isActive={selectedImageAlign === 'left'}
                title="Şəkli sola"
              >
                <AlignLeft className="w-4 h-4" />
              </MenuButton>
              <MenuButton
                onClick={() => alignImage('center')}
                isActive={selectedImageAlign === 'center'}
                title="Şəkli ortaya"
              >
                <AlignCenter className="w-4 h-4" />
              </MenuButton>
              <MenuButton
                onClick={() => alignImage('right')}
                isActive={selectedImageAlign === 'right'}
                title="Şəkli sağa"
              >
                <AlignRight className="w-4 h-4" />
              </MenuButton>
            </div>
          </>
        )}

        {/* Undo/Redo */}
        <div className="flex gap-1">
          <MenuButton onClick={() => editor.chain().focus().undo().run()} title="Undo (Ctrl+Z)">
            <Undo className="w-4 h-4" />
          </MenuButton>
          <MenuButton onClick={() => editor.chain().focus().redo().run()} title="Redo (Ctrl+Shift+Z)">
            <Redo className="w-4 h-4" />
          </MenuButton>
        </div>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} className="min-h-[300px]" />

      {/* Footer */}
      <div className="border-t border-gray-300 bg-gray-50 px-4 py-2 text-xs text-gray-500 flex justify-between items-center">
        <span>
          {editor.storage.characterCount?.characters?.() ?? 0} simvol
        </span>
        <div className="flex items-center gap-2">
          <ImageIcon className="w-3 h-3" />
          <span>Şəkli seçib ölçü və mövqeyini dəyişə bilərsiniz</span>
        </div>
      </div>
    </div>
  );
}