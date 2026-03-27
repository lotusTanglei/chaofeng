'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface EditableTextProps {
  content: string;
  onChange: (content: string) => void;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
  className?: string;
  disabled?: boolean;
}

export function EditableText({
  content,
  onChange,
  fontSize = 16,
  fontWeight = 'normal',
  color = '#ffffff',
  textAlign = 'left',
  lineHeight = 1.4,
  className,
  disabled = false,
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 当外部内容变化时，同步到编辑状态
  useEffect(() => {
    if (!isEditing) {
      setEditValue(content);
    }
  }, [content, isEditing]);

  // 自动调整文本框高度
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      const textarea = textareaRef.current;
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
      textarea.focus();
      textarea.select();
    }
  }, [isEditing]);

  const handleDoubleClick = useCallback(() => {
    if (!disabled) {
      setIsEditing(true);
      setEditValue(content);
    }
  }, [disabled, content]);

  const handleSave = useCallback(() => {
    setIsEditing(false);
    if (editValue.trim() !== content) {
      onChange(editValue.trim());
    }
  }, [editValue, content, onChange]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    setEditValue(content);
  }, [content]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSave();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleCancel();
      }
    },
    [handleSave, handleCancel]
  );

  const baseStyle: React.CSSProperties = {
    fontSize: `${fontSize}px`,
    fontWeight,
    color,
    textAlign,
    lineHeight,
    width: '100%',
    height: '100%',
    minHeight: '40px',
  };

  if (isEditing) {
    return (
      <textarea
        ref={textareaRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        style={{
          ...baseStyle,
          resize: 'none',
          overflow: 'hidden',
          padding: '8px',
          background: 'rgba(0, 255, 245, 0.1)',
          border: '2px solid #00fff5',
          borderRadius: '4px',
          outline: 'none',
          fontFamily: 'inherit',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
        className={cn('cyber-input', className)}
        // 阻止事件冒泡，避免触发拖拽
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }

  return (
    <div
      onDoubleClick={handleDoubleClick}
      style={{
        ...baseStyle,
        padding: '8px',
        cursor: disabled ? 'not-allowed' : 'text',
        overflow: 'hidden',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        display: 'flex',
        alignItems: textAlign === 'center' ? 'center' : 'flex-start',
        justifyContent: textAlign === 'center' ? 'center' : 'flex-start',
      }}
      className={cn(
        'editable-text',
        !disabled && 'hover:bg-cyan-950/10 transition-colors',
        className
      )}
      title={disabled ? '此组件已锁定' : '双击编辑文本'}
    >
      {content || (disabled ? '' : <span style={{ opacity: 0.5 }}>双击编辑文本</span>)}
    </div>
  );
}
