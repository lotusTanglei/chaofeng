'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextStyle from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ content, onChange, placeholder = '开始输入...', className }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4],
        },
        bulletList: {
          HTMLAttributes: {
            class: 'list-disc pl-4',
          },
        },
        orderedList: {
          HTMLAttributes: {
            class: 'list-decimal pl-4',
          },
        },
      }),
      TextStyle,
      Color,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm max-w-none focus:outline-none min-h-[150px] px-3 py-2',
          'prose-headings:font-semibold prose-headings:text-cyan-400',
          'prose-p:text-gray-300 prose-p:leading-relaxed',
          'prose-ul:text-gray-300 prose-ol:text-gray-300',
          'prose-strong:text-cyan-300 prose-em:text-pink-400',
          'prose-code:text-cyan-400 prose-code:bg-cyan-950/50 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:border prose-code:border-cyan-900/50',
          className
        ),
      },
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div className="rounded-lg border border-cyan-900/50 bg-cyan-950/30 backdrop-blur-sm overflow-hidden">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}

interface MenuBarProps {
  editor: ReturnType<typeof useEditor>;
}

function MenuBar({ editor }: MenuBarProps) {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-cyan-900/50 p-2 bg-cyan-950/20">
      <MenuButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive('bold')}
        tooltip="粗体"
      >
        <strong className="text-sm">B</strong>
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive('italic')}
        tooltip="斜体"
      >
        <em className="text-sm">I</em>
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive('underline')}
        tooltip="下划线"
      >
        <u className="text-sm">U</u>
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive('strike')}
        tooltip="删除线"
      >
        <s className="text-sm">S</s>
      </MenuButton>

      <div className="mx-1 h-6 w-px bg-cyan-900/30" />

      <MenuButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={editor.isActive('heading', { level: 1 })}
        tooltip="标题1"
      >
        H1
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive('heading', { level: 2 })}
        tooltip="标题2"
      >
        H2
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive('heading', { level: 3 })}
        tooltip="标题3"
      >
        H3
      </MenuButton>

      <div className="mx-1 h-6 w-px bg-cyan-900/30" />

      <MenuButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive('bulletList')}
        tooltip="无序列表"
      >
        • 列表
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive('orderedList')}
        tooltip="有序列表"
      >
        1. 列表
      </MenuButton>

      <div className="mx-1 h-6 w-px bg-cyan-900/30" />

      <MenuButton
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        active={editor.isActive({ textAlign: 'left' })}
        tooltip="左对齐"
      >
        左
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        active={editor.isActive({ textAlign: 'center' })}
        tooltip="居中"
      >
        中
      </MenuButton>

      <MenuButton
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        active={editor.isActive({ textAlign: 'right' })}
        tooltip="右对齐"
      >
        右
      </MenuButton>

      <div className="mx-1 h-6 w-px bg-cyan-900/30" />

      <MenuButton
        onClick={() => editor.chain().focus().unsetAllMarks().run()}
        tooltip="清除格式"
      >
        清除
      </MenuButton>
    </div>
  );
}

interface MenuButtonProps {
  onClick: () => void;
  active?: boolean;
  tooltip: string;
  children: React.ReactNode;
}

function MenuButton({ onClick, active = false, tooltip, children }: MenuButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded px-2 py-1 text-xs font-medium transition-all duration-300',
        'hover:bg-cyan-950/50',
        'focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-1 focus:ring-offset-cyan-950',
        active ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/50' : 'text-cyan-400 hover:text-cyan-300'
      )}
      title={tooltip}
    >
      {children}
    </button>
  );
}
