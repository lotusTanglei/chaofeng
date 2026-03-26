'use client';

import React, { useState } from 'react';
import { getComponentTemplates } from '@/lib/component-templates';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/providers/theme-provider';

interface ComponentToolbarProps {
  onAddComponent: (key: string) => void;
  onUploadImage?: (file: File) => void;
  onUploadVideo?: (file: File) => void;
  onUploadAudio?: (file: File) => void;
}

export function ComponentToolbar({ onAddComponent, onUploadImage, onUploadVideo, onUploadAudio }: ComponentToolbarProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const templates = getComponentTemplates();
  const { theme } = useTheme();

  const categories = [
    { id: 'all', label: '全部', icon: '📦' },
    { id: 'text', label: '文本', icon: '📝' },
    { id: 'media', label: '媒体', icon: '🎬' },
    { id: 'shape', label: '形状', icon: '⬛' },
    { id: 'decoration', label: '装饰', icon: '✨' },
    { id: 'interactive', label: '交互', icon: '🎯' },
    { id: 'data', label: '数据', icon: '📊' },
    { id: 'background', label: '背景', icon: '🎨' },
    { id: 'advanced', label: '高级', icon: '⚡' },
  ];

  const filterTemplates = (category: string) => {
    if (category === 'all') return templates;

    const categoryMap: Record<string, string[]> = {
      text: ['title', 'subtitle', 'bodyText', 'list', 'quote', 'number'],
      media: ['image', 'video', 'audio', 'avatar'],
      shape: ['rectangle', 'circle', 'triangle', 'star', 'arrow'],
      decoration: ['icon', 'divider', 'badge', 'card', 'glass', 'tag'],
      interactive: ['button', 'progress', 'rating', 'link'],
      data: ['stat'],
      background: ['gradient', 'pattern'],
      advanced: ['markdown', 'code', 'chart', 'table', 'timeline', 'qrcode', 'iframe'],
    };

    const types = categoryMap[category] || [];
    return templates.filter((t) => types.includes(t.type));
  };

  const filteredTemplates = filterTemplates(activeCategory);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, uploadHandler?: (file: File) => void) => {
    const file = e.target.files?.[0];
    if (file && uploadHandler) {
      uploadHandler(file);
    }
  };

  return (
    <div className="cyber-panel p-4">
      {/* 分类标签 */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            style={{
              backgroundColor: activeCategory === category.id ? theme.colors.primary : 'transparent',
              color: activeCategory === category.id ? '#ffffff' : theme.colors.primary,
            }}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
              activeCategory === category.id
                ? 'shadow-lg'
                : 'hover:opacity-80'
            )}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* 组件网格 */}
      <div className="grid grid-cols-2 gap-3 max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar pr-2">
        {filteredTemplates.map((template) => (
          <button
            key={(template as any).key}
            onClick={() => onAddComponent((template as any).key)}
            className={cn(
              'cyber-card p-4 text-left transition-all hover:scale-105',
              'flex flex-col items-center justify-center gap-3',
              'min-h-[120px] relative group'
            )}
            style={{
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <div className="text-4xl group-hover:scale-110 transition-transform">
              {template.icon}
            </div>
            <div className="text-sm font-medium" style={{ color: theme.colors.primary }}>
              {template.label}
            </div>
            <div
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ backgroundColor: theme.colors.primary }}
            >
              <div className="w-6 h-6 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">+</span>
              </div>
            </div>
          </button>
        ))}

        {/* 图片上传按钮 */}
        {activeCategory === 'all' || activeCategory === 'media' ? (
          <>
            <label
              className={cn(
                'cyber-card p-4 text-left transition-all hover:scale-105 cursor-pointer',
                'flex flex-col items-center justify-center gap-3',
                'min-h-[120px] relative group'
              )}
              style={{ border: `1px solid ${theme.colors.border}` }}
            >
              <div className="text-4xl group-hover:scale-110 transition-transform">
                📷
              </div>
              <div className="text-sm font-medium" style={{ color: theme.colors.primary }}>
                上传图片
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, onUploadImage)}
                className="hidden"
              />
              <div
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: theme.colors.primary }}
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">+</span>
                </div>
              </div>
            </label>

            <label
              className={cn(
                'cyber-card p-4 text-left transition-all hover:scale-105 cursor-pointer',
                'flex flex-col items-center justify-center gap-3',
                'min-h-[120px] relative group'
              )}
              style={{ border: `1px solid ${theme.colors.border}` }}
            >
              <div className="text-4xl group-hover:scale-110 transition-transform">
                🎬
              </div>
              <div className="text-sm font-medium" style={{ color: theme.colors.primary }}>
                上传视频
              </div>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => handleFileUpload(e, onUploadVideo)}
                className="hidden"
              />
              <div
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: theme.colors.secondary }}
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">+</span>
                </div>
              </div>
            </label>

            <label
              className={cn(
                'cyber-card p-4 text-left transition-all hover:scale-105 cursor-pointer',
                'flex flex-col items-center justify-center gap-3',
                'min-h-[120px] relative group'
              )}
              style={{ border: `1px solid ${theme.colors.border}` }}
            >
              <div className="text-4xl group-hover:scale-110 transition-transform">
                🎵
              </div>
              <div className="text-sm font-medium" style={{ color: theme.colors.primary }}>
                上传音频
              </div>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => handleFileUpload(e, onUploadAudio)}
                className="hidden"
              />
              <div
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: theme.colors.accent }}
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">+</span>
                </div>
              </div>
            </label>
          </>
        ) : null}
      </div>

      {/* 使用提示 */}
      <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${theme.colors.border}` }}>
        <p className="text-xs text-gray-500 text-center">
          💡 点击组件添加到画布，拖拽组件调整位置
        </p>
      </div>
    </div>
  );
}
