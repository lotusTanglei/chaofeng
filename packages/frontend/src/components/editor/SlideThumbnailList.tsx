'use client';

import React from 'react';
import { Slide } from '@/types/slide';
import { cn } from '@/lib/utils';

interface SlideThumbnailListProps {
  slides: Slide[];
  selectedSlideId: string | null;
  onSelectSlide: (slideId: string) => void;
  onCreateSlide: () => void;
  onDeleteSlide: (slideId: string) => void;
  onDuplicateSlide: (slideId: string) => void;
}

export function SlideThumbnailList({
  slides,
  selectedSlideId,
  onSelectSlide,
  onCreateSlide,
  onDeleteSlide,
  onDuplicateSlide,
}: SlideThumbnailListProps) {
  const handleSlideClick = (slideId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectSlide(slideId);
  };

  const handleDeleteClick = (slideId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这张幻灯片吗？')) {
      onDeleteSlide(slideId);
    }
  };

  const handleDuplicateClick = (slideId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onDuplicateSlide(slideId);
  };

  return (
    <div className="cyber-panel p-4 h-full flex flex-col">
      {/* 标题和新建按钮 */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-bold text-gradient">📑 幻灯片</h2>
        <button
          onClick={onCreateSlide}
          className="cyber-btn text-xs px-3 py-1.5"
        >
          + 新建
        </button>
      </div>

      {/* 幻灯片列表 */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            onClick={(e) => handleSlideClick(slide.id, e)}
            className={cn(
              'group relative cursor-pointer transition-all rounded-lg overflow-hidden',
              selectedSlideId === slide.id
                ? 'ring-2 ring-cyan-500 bg-cyan-950/50'
                : 'hover:bg-cyan-950/30 border border-transparent hover:border-cyan-900/30'
            )}
          >
            {/* 幻灯片编号 */}
            <div
              className={cn(
                'absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold z-10',
                selectedSlideId === slide.id
                  ? 'bg-cyan-500 text-black'
                  : 'bg-gray-800 text-gray-400 group-hover:bg-cyan-900/50 group-hover:text-cyan-400'
              )}
            >
              {index + 1}
            </div>

            {/* 幻灯片缩略图 */}
            <div
              className={cn(
                'aspect-video bg-cyber-dark border border-cyan-900/30 rounded-lg p-2 relative overflow-hidden',
                selectedSlideId === slide.id && 'border-cyan-500/50'
              )}
              style={{
                backgroundImage: `
                  linear-gradient(rgba(0, 255, 245, 0.02) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(0, 255, 245, 0.02) 1px, transparent 1px)
                `,
                backgroundSize: '10px 10px',
              }}
            >
              {/* 组件预览 */}
              <div className="relative w-full h-full">
                {(slide.content?.components || []).length > 0 ? (
                  (slide.content?.components || []).map((component) => (
                    <div
                      key={component.id}
                      className="absolute text-xs"
                      style={{
                        left: `${(component.x / 960) * 100}%`,
                        top: `${(component.y / 540) * 100}%`,
                        width: `${(component.width / 960) * 100}%`,
                        height: `${(component.height / 540) * 100}%`,
                        backgroundColor: component.type === 'shape' ? component.backgroundColor : 'rgba(0, 255, 245, 0.1)',
                        border: '1px solid rgba(0, 255, 245, 0.3)',
                        borderRadius: '2px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#00fff5',
                        fontSize: '10px',
                        overflow: 'hidden',
                      }}
                    >
                      {component.type === 'text' && '📝'}
                      {component.type === 'image' && '🖼️'}
                      {component.type === 'shape' && '⬛'}
                      {component.type === 'markdown' && '📝'}
                      {component.type === 'code' && '💻'}
                      {component.type === 'chart' && '📊'}
                    </div>
                  ))
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-gray-600 text-xs">空白幻灯片</div>
                  </div>
                )}
              </div>
            </div>

            {/* 幻灯片标题 */}
            <div className="px-2 py-1.5">
              <p className="text-xs font-medium text-gray-300 truncate">
                {slide.content?.title || `幻灯片 ${index + 1}`}
              </p>
            </div>

            {/* 悬停操作按钮 */}
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => handleDuplicateClick(slide.id, e)}
                className="w-6 h-6 rounded bg-cyan-950/80 border border-cyan-900/50 text-cyan-400 hover:bg-cyan-900/50 flex items-center justify-center text-xs"
                title="复制"
              >
                📋
              </button>
              <button
                onClick={(e) => handleDeleteClick(slide.id, e)}
                className="w-6 h-6 rounded bg-red-950/80 border border-red-900/50 text-red-400 hover:bg-red-900/50 flex items-center justify-center text-xs"
                title="删除"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 底部统计 */}
      <div className="mt-4 pt-4 border-t border-cyan-900/30">
        <div className="text-xs text-gray-500 text-center">
          共 <span className="text-cyan-400 font-mono">{slides.length}</span> 张幻灯片
        </div>
      </div>
    </div>
  );
}
