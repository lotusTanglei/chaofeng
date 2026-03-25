'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Slide } from '@/types/slide';
import { cn } from '@/lib/utils';
import { SlideComponentRenderer } from './components/SlideComponentRenderer';
import { useTheme } from '@/components/providers/theme-provider';
import { ChevronLeft, ChevronRight, Expand, Minimize, Clock, FileText, Timer, Tv } from 'lucide-react';

interface PresentationModeProps {
  slides: Slide[];
  startIndex?: number;
  onClose: () => void;
}

export function PresentationMode({ slides, startIndex = 0, onClose }: PresentationModeProps) {
  const { theme } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeakerView, setIsSpeakerView] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const slideFrameRef = useRef<HTMLDivElement>(null);
  const [slideScale, setSlideScale] = useState(1);
  const [presentationStartTime] = useState(Date.now());

  // 全屏切换
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // 计时器
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - presentationStartTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [presentationStartTime]);

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 键盘控制
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'Enter':
        e.preventDefault();
        setCurrentIndex((i) => Math.min(i + 1, slides.length - 1));
        break;
      case 'ArrowLeft':
      case 'Backspace':
        e.preventDefault();
        setCurrentIndex((i) => Math.max(i - 1, 0));
        break;
      case 'Home':
        e.preventDefault();
        setCurrentIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setCurrentIndex(slides.length - 1);
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;
      case 's':
      case 'S':
        e.preventDefault();
        setIsSpeakerView((v) => !v);
        break;
      case 'Escape':
        e.preventDefault();
        if (isFullscreen) {
          document.exitFullscreen();
          setIsFullscreen(false);
        } else {
          onClose();
        }
        break;
    }
  }, [slides.length, toggleFullscreen, onClose, isFullscreen]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // 自动播放
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((i) => {
        if (i >= slides.length - 1) {
          setIsPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isPlaying, slides.length]);

  useEffect(() => {
    const frame = slideFrameRef.current;
    if (!frame) return;

    const updateScale = () => {
      const nextScale = Math.min(frame.clientWidth / 960, frame.clientHeight / 540);
      setSlideScale(nextScale > 0 ? nextScale : 1);
    };

    updateScale();

    const observer = new ResizeObserver(updateScale);
    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  const currentSlide = slides[currentIndex];
  const nextSlide = slides[currentIndex + 1];
  const prevSlide = slides[currentIndex - 1];
  const progress = ((currentIndex + 1) / slides.length) * 100;

  // 获取过渡动画类名
  const getTransitionClass = () => {
    if (!currentSlide.transition || currentSlide.transition.type === 'none') return '';
    return `slide-${currentSlide.transition.type}`;
  };

  if (!currentSlide) {
    return (
      <div className="fixed inset-0 bg-cyber-darker flex items-center justify-center z-50">
        <div className="text-center">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-gray-400">没有可演示的幻灯片</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black z-50"
      onMouseMove={() => {
        if (!isSpeakerView) {
          setShowControls(true);
          setTimeout(() => setShowControls(false), 3000);
        }
      }}
    >
      {isSpeakerView ? (
        // 演讲者视图
        <div className="w-full h-full grid grid-cols-3 gap-4 p-4" style={{ fontFamily: theme.fontFamily || 'system-ui, sans-serif' }}>
          {/* 当前幻灯片 */}
          <div className="col-span-2 flex flex-col gap-4">
            <div className="flex-1 relative flex items-center justify-center">
              <div
                className={getTransitionClass()}
                style={{
                  width: '960px',
                  height: '540px',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  aspectRatio: '16/9',
                  backgroundColor: currentSlide.background || theme.colors.background,
                  backgroundImage: currentSlide.backgroundType === 'image' ? `url(${currentSlide.background})` : 'none',
                  backgroundPosition: currentSlide.backgroundPosition || 'center',
                  backgroundSize: currentSlide.backgroundSize || 'cover',
                  border: `2px solid ${theme.colors.primary}`,
                  boxShadow: `0 0 40px ${theme.colors.primary}40`,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {(currentSlide.content?.components || []).map((component) => (
                  <SlideComponentRenderer key={component.id} component={component} />
                ))}

                <div className="absolute bottom-4 left-4 px-3 py-1 rounded text-xs font-mono" style={{
                  backgroundColor: `${theme.colors.primary}20`,
                  color: theme.colors.primary,
                  border: `1px solid ${theme.colors.primary}50`,
                }}>
                  {currentIndex + 1} / {slides.length}
                </div>
              </div>
            </div>

            {/* 控制栏 */}
            <div className="h-20 rounded-lg p-4 flex items-center justify-between" style={{
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
            }}>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
                  disabled={currentIndex === 0}
                  className="p-2 rounded disabled:opacity-30 transition-opacity"
                  style={{ backgroundColor: theme.colors.muted }}
                >
                  <ChevronLeft size={24} style={{ color: theme.colors.primary }} />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded transition-opacity"
                  style={{ backgroundColor: theme.colors.muted }}
                >
                  <span style={{ color: theme.colors.primary }}>
                    {isPlaying ? '⏸️' : '▶️'}
                  </span>
                </button>
                <button
                  onClick={() => setCurrentIndex((i) => Math.min(i + 1, slides.length - 1))}
                  disabled={currentIndex === slides.length - 1}
                  className="p-2 rounded disabled:opacity-30 transition-opacity"
                  style={{ backgroundColor: theme.colors.muted }}
                >
                  <ChevronRight size={24} style={{ color: theme.colors.primary }} />
                </button>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2" style={{ color: theme.colors.foreground }}>
                  <Clock size={20} style={{ color: theme.colors.primary }} />
                  <span className="text-2xl font-mono font-bold">{formatTime(elapsedTime)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleFullscreen}
                  className="p-2 rounded transition-opacity"
                  style={{ backgroundColor: theme.colors.muted }}
                  title={isFullscreen ? '退出全屏 (F)' : '全屏 (F)'}
                >
                  {isFullscreen ? <Minimize size={20} style={{ color: theme.colors.primary }} /> : <Expand size={20} style={{ color: theme.colors.primary }} />}
                </button>
                <button
                  onClick={() => setIsSpeakerView(false)}
                  className="p-2 rounded transition-opacity"
                  style={{ backgroundColor: theme.colors.muted }}
                  title="观众视图 (S)"
                >
                  <Tv size={20} style={{ color: theme.colors.primary }} />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded text-red-400 transition-opacity"
                  style={{ backgroundColor: `${theme.colors.primary}20` }}
                  title="退出演示 (ESC)"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          {/* 右侧面板 */}
          <div className="flex flex-col gap-4">
            {/* 下一张幻灯片预览 */}
            {nextSlide && (
              <div className="flex-1 rounded-lg p-4 overflow-hidden" style={{
                backgroundColor: theme.colors.background,
                border: `1px solid ${theme.colors.border}`,
              }}>
                <div className="flex items-center gap-2 mb-3" style={{ color: theme.colors.primary }}>
                  <ChevronRight size={16} />
                  <span className="text-sm font-medium">下一张</span>
                </div>
                <div
                  className="w-full"
                  style={{
                    aspectRatio: '16/9',
                    backgroundColor: nextSlide.background || theme.colors.background,
                    backgroundImage: nextSlide.backgroundType === 'image' ? `url(${nextSlide.background})` : 'none',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                    border: `1px solid ${theme.colors.border}`,
                    position: 'relative',
                    transform: 'scale(0.8)',
                    transformOrigin: 'top left',
                  }}
                >
                  {(nextSlide.content?.components || []).map((component) => (
                    <SlideComponentRenderer key={component.id} component={component} />
                  ))}
                </div>
              </div>
            )}

            {/* 演讲者备注 */}
            <div className="flex-1 rounded-lg p-4 overflow-auto" style={{
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
            }}>
              <div className="flex items-center gap-2 mb-3" style={{ color: theme.colors.primary }}>
                <FileText size={16} />
                <span className="text-sm font-medium">演讲者备注</span>
              </div>
              <div className="text-sm leading-relaxed" style={{ color: theme.colors.foreground }}>
                {currentSlide.speakerNotes ? (
                  <div className="whitespace-pre-wrap">{currentSlide.speakerNotes}</div>
                ) : (
                  <div className="opacity-50 italic">此幻灯片没有备注</div>
                )}
              </div>
            </div>

            {/* 计时器 */}
            <div className="rounded-lg p-4" style={{
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
            }}>
              <div className="flex items-center gap-2 mb-2" style={{ color: theme.colors.primary }}>
                <Timer size={16} />
                <span className="text-sm font-medium">演讲时间</span>
              </div>
              <div className="text-3xl font-mono font-bold text-center" style={{ color: theme.colors.foreground }}>
                {formatTime(elapsedTime)}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // 观众视图
        <>
          <div className="flex-1 flex items-center justify-center p-8">
            <div
              ref={slideFrameRef}
              className="relative shadow-2xl"
              style={{
                width: '100%',
                maxWidth: '1280px',
                aspectRatio: '16/9',
              }}
            >
              <div
                className={getTransitionClass()}
                style={{
                  width: '960px',
                  height: '540px',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  aspectRatio: '16/9',
                  backgroundColor: currentSlide.background || theme.colors.background,
                  backgroundImage: currentSlide.backgroundType === 'image' ? `url(${currentSlide.background})` : 'none',
                  backgroundPosition: currentSlide.backgroundPosition || 'center',
                  backgroundSize: currentSlide.backgroundSize || 'cover',
                  position: 'absolute',
                  transform: `translate(-50%, -50%) scale(${slideScale})`,
                  left: '50%',
                  top: '50%',
                }}
              >
                {(currentSlide.content?.components || []).map((component) => (
                  <SlideComponentRenderer key={component.id} component={component} />
                ))}

                {(currentSlide.content?.components || []).length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center" style={{ color: theme.colors.foreground, opacity: 0.5 }}>
                      <div className="text-6xl mb-4">🎨</div>
                      <p>空白幻灯片</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 控制栏 */}
          <div
            className={cn(
              'bg-gradient-to-t from-black/80 to-transparent p-6 transition-opacity',
              !showControls && 'opacity-0'
            )}
          >
            <div className="max-w-6xl mx-auto">
              {/* 进度条 */}
              <div className="mb-4 h-1 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* 控制按钮 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
                    disabled={currentIndex === 0}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ⬅️
                  </button>

                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    {isPlaying ? '⏸️' : '▶️'}
                  </button>

                  <button
                    onClick={() => setCurrentIndex((i) => Math.min(i + 1, slides.length - 1))}
                    disabled={currentIndex === slides.length - 1}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ➡️
                  </button>
                </div>

                <div className="text-white text-sm font-medium">
                  {currentIndex + 1} / {slides.length}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsSpeakerView(true)}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
                    title="演讲者视图 (S)"
                  >
                    <FileText size={16} className="inline mr-1" />
                    备注
                  </button>
                  <button
                    onClick={toggleFullscreen}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
                  >
                    {isFullscreen ? '退出全屏' : '全屏 (F)'}
                  </button>

                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-sm transition-colors"
                  >
                    退出演示 (ESC)
                  </button>
                </div>
              </div>

              {/* 幻灯片标题 */}
              <div className="mt-4 text-center">
                <h2 className="text-white text-lg font-semibold truncate">
                  {currentSlide.content?.title || `幻灯片 ${currentIndex + 1}`}
                </h2>
              </div>
            </div>
          </div>

          {/* 快捷键提示 */}
          <div className="fixed bottom-32 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-4 py-2 rounded-lg opacity-0 hover:opacity-100 transition-opacity">
            <div className="flex gap-4">
              <span>← → 切换幻灯片</span>
              <span>空格 播放/暂停</span>
              <span>S 演讲者视图</span>
              <span>F 全屏</span>
              <span>ESC 退出</span>
            </div>
          </div>
        </>
      )}

      {/* 背景音乐 */}
      {currentSlide.music && (
        <audio
          src={currentSlide.music}
          autoPlay
          loop={currentSlide.musicLoop}
          style={{ display: 'none' }}
        />
      )}
    </div>
  );
}
