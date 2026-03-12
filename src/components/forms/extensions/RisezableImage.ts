import Image from '@tiptap/extension-image';
import { mergeAttributes } from '@tiptap/react';

export const ResizableImage = Image.extend({
  name: 'image',

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '100%',
        parseHTML: (element) => element.getAttribute('width') || '100%',
        renderHTML: (attributes) => ({
          width: attributes.width,
        }),
      },
      height: {
        default: 'auto',
        parseHTML: (element) => element.getAttribute('height') || 'auto',
        renderHTML: (attributes) => ({
          height: attributes.height,
        }),
      },
      alignment: {
        default: 'left',
        parseHTML: (element) => element.getAttribute('data-alignment') || 'left',
        renderHTML: (attributes) => ({
          'data-alignment': attributes.alignment,
        }),
      },
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: (attributes) => {
          const alignStyles: Record<string, string> = {
            left:   'display: block; margin-left: 0; margin-right: auto;',
            center: 'display: block; margin-left: auto; margin-right: auto;',
            right:  'display: block; margin-left: auto; margin-right: 0;',
          };
          const align = (attributes.alignment as string) ?? 'left';
          return {
            style: `width: ${attributes.width ?? '100%'}; height: ${attributes.height ?? 'auto'}; max-width: 100%; ${alignStyles[align] ?? alignStyles['left']}`,
          };
        },
      },
    };
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'img',
      mergeAttributes(this.options.HTMLAttributes ?? {}, HTMLAttributes),
    ];
  },
});