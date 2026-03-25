'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CodeEditorDialogProps {
  trigger?: React.ReactNode;
  title: string;
  description?: string;
  content: string;
  language?: string;
  onChange: (content: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
}

export function CodeEditorDialog({
  trigger,
  title,
  description,
  content,
  language = 'text',
  onChange,
  readOnly = false,
  placeholder,
  className,
}: CodeEditorDialogProps) {
  const [open, setOpen] = useState(false);
  const [editValue, setEditValue] = useState(content);

  useEffect(() => {
    if (open) {
      setEditValue(content);
    }
  }, [open, content]);

  const handleSave = useCallback(() => {
    onChange(editValue);
    setOpen(false);
  }, [editValue, onChange]);

  const handleCancel = useCallback(() => {
    setEditValue(content);
    setOpen(false);
  }, [content]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleCancel();
      }
    },
    [handleSave, handleCancel]
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-4xl max-h-[80vh] cyber-panel">
        <DialogHeader>
          <DialogTitle className="text-gradient text-lg">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-gray-400">{description}</DialogDescription>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col gap-4">
          {/* 编辑器区域 */}
          <div className="flex-1 overflow-hidden">
            <textarea
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleKeyDown}
              readOnly={readOnly}
              placeholder={placeholder}
              className={cn(
                'w-full h-full min-h-[400px] p-4 rounded-lg',
                'bg-cyber-darker border border-cyan-900/30',
                'text-cyan-400 font-mono text-sm',
                'focus:outline-none focus:border-cyan-500/50',
                'resize-none custom-scrollbar',
                className
              )}
              style={{
                fontFamily: language === 'markdown' ? 'inherit' : "'JetBrains Mono', monospace",
              }}
            />
          </div>

          {/* 快捷键提示 */}
          <div className="text-xs text-gray-500 flex items-center gap-4">
            <span>⌘ + Enter 保存</span>
            <span>Esc 取消</span>
            {language && <span className="ml-auto">语言: {language}</span>}
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="border-cyan-900/30 text-cyan-400 hover:bg-cyan-950/50"
            >
              取消
            </Button>
            <Button
              onClick={handleSave}
              disabled={readOnly}
              className="bg-cyan-600 text-white hover:bg-cyan-700"
            >
              保存
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
