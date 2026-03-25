'use client';

import React, { useState, useRef } from 'react';
import { Slide, Transition, TransitionType, EasingFunction } from '@/types/slide';
import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { X, Upload, Music, Image, Trash2 } from 'lucide-react';

interface SlideSettingsProps {
  slide: Slide | null;
  onUpdateSlide: (updates: Partial<Slide>) => void;
}

export function SlideSettings({ slide, onUpdateSlide }: SlideSettingsProps) {
  const { theme } = useTheme();
  const backgroundImageInputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  if (!slide) {
    return (
      <div className="cyber-panel p-6 h-full flex flex-col">
        <h3 className="text-sm font-bold text-gradient mb-4">📄 幻灯片设置</h3>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <div className="text-6xl mb-4 opacity-30">📄</div>
            <p className="text-sm mb-2">选择幻灯片</p>
            <p className="text-xs opacity-70">选中后即可编辑设置</p>
          </div>
        </div>
      </div>
    );
  }

  const handleBackgroundImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        onUpdateSlide({
          background: src,
          backgroundType: 'image' as const,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        onUpdateSlide({ music: src });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBackground = () => {
    onUpdateSlide({
      background: null,
      backgroundType: undefined,
    });
  };

  const handleRemoveMusic = () => {
    onUpdateSlide({
      music: null,
      musicLoop: false,
    });
  };

  return (
    <div className="cyber-panel p-6 h-full flex flex-col overflow-y-auto custom-scrollbar">
      <h3 className="text-sm font-bold mb-6" style={{
        background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        📄 幻灯片设置
      </h3>

      <div className="space-y-6">
        {/* 过渡效果 */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2" style={{ color: theme.colors.foreground }}>
            🎭 过渡效果
          </label>
          <select
            value={slide.transition?.type || 'none'}
            onChange={(e) => onUpdateSlide({
              transition: {
                ...(slide.transition || {}),
                type: e.target.value as TransitionType,
                duration: slide.transition?.duration || 500,
                easing: slide.transition?.easing || 'ease',
              } as Transition
            })}
            className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
            style={{
              border: `1px solid ${theme.colors.border}`,
              backgroundColor: theme.colors.background,
              color: theme.colors.foreground,
            }}
          >
            <option value="none">无过渡</option>
            <optgroup label="基础">
              <option value="fade">淡入淡出</option>
              <option value="slide">滑动</option>
              <option value="zoom">缩放</option>
            </optgroup>
            <optgroup label="滑动方向">
              <option value="slideLeft">向左滑动</option>
              <option value="slideRight">向右滑动</option>
              <option value="slideUp">向上滑动</option>
              <option value="slideDown">向下滑动</option>
            </optgroup>
            <optgroup label="特殊效果">
              <option value="scale">缩放</option>
              <option value="rotate">旋转</option>
            </optgroup>
          </select>

          {slide.transition?.type && slide.transition.type !== 'none' && (
            <>
              <div className="space-y-2">
                <label className="text-xs" style={{ color: theme.colors.foreground }}>
                  持续时间: {slide.transition.duration}ms
                </label>
                <input
                  type="range"
                  min="200"
                  max="2000"
                  step="100"
                  value={slide.transition.duration}
                  onChange={(e) => onUpdateSlide({
                    transition: {
                      ...slide.transition!,
                      duration: parseInt(e.target.value),
                    } as Transition
                  })}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs" style={{ color: theme.colors.foreground }}>缓动函数</label>
                <select
                  value={slide.transition.easing || 'ease'}
                  onChange={(e) => onUpdateSlide({
                    transition: {
                      ...slide.transition!,
                      easing: e.target.value as EasingFunction,
                    } as Transition
                  })}
                  className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
                  style={{
                    border: `1px solid ${theme.colors.border}`,
                    backgroundColor: theme.colors.background,
                    color: theme.colors.foreground,
                  }}
                >
                  <option value="linear">线性</option>
                  <option value="ease">默认</option>
                  <option value="ease-in">缓入</option>
                  <option value="ease-out">缓出</option>
                  <option value="ease-in-out">缓入缓出</option>
                </select>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => onUpdateSlide({ transition: undefined })}
                className="w-full text-xs"
                style={{ color: '#ef4444' }}
              >
                移除过渡效果
              </Button>
            </>
          )}
        </div>

        {/* 演讲者备注 */}
        <div className="space-y-3" style={{ borderTop: `1px solid ${theme.colors.border}`, paddingTop: '24px' }}>
          <label className="text-sm font-medium flex items-center gap-2" style={{ color: theme.colors.foreground }}>
            📝 演讲者备注
          </label>
          <textarea
            value={slide.speakerNotes || ''}
            onChange={(e) => onUpdateSlide({ speakerNotes: e.target.value })}
            className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[120px] resize-none"
            style={{
              border: `1px solid ${theme.colors.border}`,
              backgroundColor: theme.colors.background,
              color: theme.colors.foreground,
            }}
            placeholder="在这里输入演讲者备注，这些备注只在演示模式中可见，观众不会看到..."
          />
          <p className="text-xs" style={{ color: theme.colors.foreground, opacity: 0.6 }}>
            💡 这些备注仅在演示时对演讲者可见
          </p>
        </div>

        {/* 背景图设置 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium flex items-center gap-2" style={{ color: theme.colors.foreground }}>
              <Image size={16} style={{ color: theme.colors.primary }} />
              背景图
            </label>
            {slide.background && slide.backgroundType === 'image' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveBackground}
                className="h-6 px-2 text-xs"
                style={{ color: '#ef4444' }}
              >
                <Trash2 size={12} className="mr-1" />
                删除
              </Button>
            )}
          </div>

          {slide.background && slide.backgroundType === 'image' ? (
            <div className="relative group">
              <div
                className="w-full h-32 rounded-lg bg-cover bg-center border-2"
                style={{
                  backgroundImage: `url(${slide.background})`,
                  borderColor: theme.colors.border,
                }}
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => backgroundImageInputRef.current?.click()}
                  className="gap-2"
                >
                  <Upload size={14} />
                  更换图片
                </Button>
              </div>
            </div>
          ) : (
            <div
              className="w-full h-32 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
              style={{
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.muted,
              }}
              onClick={() => backgroundImageInputRef.current?.click()}
            >
              <Image size={32} style={{ color: theme.colors.primary, marginBottom: '8px' }} />
              <span className="text-xs" style={{ color: theme.colors.foreground }}>
                点击上传背景图
              </span>
            </div>
          )}

          <input
            ref={backgroundImageInputRef}
            type="file"
            accept="image/*"
            onChange={handleBackgroundImageUpload}
            className="hidden"
          />

          {/* 背景位置设置 */}
          {slide.background && slide.backgroundType === 'image' && (
            <div className="space-y-2">
              <label className="text-xs" style={{ color: theme.colors.foreground }}>背景位置</label>
              <select
                value={slide.backgroundPosition || 'center'}
                onChange={(e) => onUpdateSlide({ backgroundPosition: e.target.value })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
                style={{
                  border: `1px solid ${theme.colors.border}`,
                  backgroundColor: theme.colors.background,
                  color: theme.colors.foreground,
                }}
              >
                <option value="center">居中</option>
                <option value="top">顶部</option>
                <option value="bottom">底部</option>
                <option value="left">左侧</option>
                <option value="right">右侧</option>
              </select>
            </div>
          )}

          {/* 背景尺寸设置 */}
          {slide.background && slide.backgroundType === 'image' && (
            <div className="space-y-2">
              <label className="text-xs" style={{ color: theme.colors.foreground }}>背景尺寸</label>
              <select
                value={slide.backgroundSize || 'cover'}
                onChange={(e) => onUpdateSlide({ backgroundSize: e.target.value })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
                style={{
                  border: `1px solid ${theme.colors.border}`,
                  backgroundColor: theme.colors.background,
                  color: theme.colors.foreground,
                }}
              >
                <option value="cover">覆盖 (Cover)</option>
                <option value="contain">包含 (Contain)</option>
                <option value="stretch">拉伸</option>
                <option value="tile">平铺</option>
              </select>
            </div>
          )}
        </div>

        {/* 音乐设置 */}
        <div className="space-y-3 pt-6" style={{ borderTop: `1px solid ${theme.colors.border}` }}>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium flex items-center gap-2" style={{ color: theme.colors.foreground }}>
              <Music size={16} style={{ color: theme.colors.primary }} />
              背景音乐
            </label>
            {slide.music && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveMusic}
                className="h-6 px-2 text-xs"
                style={{ color: '#ef4444' }}
              >
                <Trash2 size={12} className="mr-1" />
                删除
              </Button>
            )}
          </div>

          {slide.music ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{
                border: `1px solid ${theme.colors.border}`,
                backgroundColor: theme.colors.muted,
              }}>
                <Music size={20} style={{ color: theme.colors.primary }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: theme.colors.foreground }}>
                    背景音乐已添加
                  </p>
                  <audio
                    src={slide.music}
                    controls
                    className="w-full mt-2"
                    style={{ height: '32px' }}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: theme.colors.foreground }}>
                <input
                  type="checkbox"
                  checked={slide.musicLoop || false}
                  onChange={(e) => onUpdateSlide({ musicLoop: e.target.checked })}
                  className="rounded"
                  style={{ accentColor: theme.colors.primary }}
                />
                循环播放
              </label>
            </div>
          ) : (
            <div
              className="w-full h-24 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
              style={{
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.muted,
              }}
              onClick={() => musicInputRef.current?.click()}
            >
              <Music size={24} style={{ color: theme.colors.primary, marginBottom: '6px' }} />
              <span className="text-xs" style={{ color: theme.colors.foreground }}>
                点击上传背景音乐
              </span>
            </div>
          )}

          <input
            ref={musicInputRef}
            type="file"
            accept="audio/*"
            onChange={handleMusicUpload}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
