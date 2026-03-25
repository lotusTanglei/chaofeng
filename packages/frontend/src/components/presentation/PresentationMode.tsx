'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Slide, SlideComponent } from '@/types/slide';
import { SlideComponentRenderer } from '@/components/editor/components/SlideComponentRenderer';
import { useTheme } from '@/components/providers/theme-provider';
import { ChevronLeft, ChevronRight, Expand, Minimize, Clock, FileText, Timer, Tv } from 'lucide-react';

interface PresentationModeProps {
  slides: Slide[];
  initialSlideIndex?: number;
  onExit: () => void;
}

export function PresentationMode({ slides, initialSlideIndex = 0, onExit }: PresentationModeProps) {
  const { theme } = useTheme();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(initialSlideIndex);
  const [isSpeakerView, setIsSpeakerView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [slideStartTime, setSlideStartTime] = useState(Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  // 计时器
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - slideStartTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [slideStartTime]);

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 键盘导航
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case ' ':
        case 'Enter':
          e.preventDefault();
          nextSlide();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          prevSlide();
          break;
        case 'Escape':
          if (isFullscreen) {
            exitFullscreen();
          } else {
            onExit();
          }
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 's':
        case 'S':
          setIsSpeakerView(!isSpeakerView);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, isFullscreen, isSpeakerView]);

  const nextSlide = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      try {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
          setIsFullscreen(true);
        }
      } catch (err) {
        console.error('Fullscreen failed:', err);
      }
    } else {
      exitFullscreen();
    }
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const currentSlide = slides[currentSlideIndex];
  const nextSlideData = slides[currentSlideIndex + 1];
  const prevSlideData = slides[currentSlideIndex - 1];

  // 获取过渡动画类名
  const getTransitionClass = () => {
    if (!currentSlide.transition || currentSlide.transition.type === 'none') return '';
    return `slide-${currentSlide.transition.type}`;
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black"
      style={{ fontFamily: theme.fontFamily || 'system-ui, sans-serif' }}
    >
      {isSpeakerView ? (
        // 演讲者视图
        <div className="w-full h-full grid grid-cols-3 gap-4 p-4">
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
                  transformOrigin: 'center center',
                }}
              >
                {/* 幻灯片内容 */}
                {(currentSlide.content?.components || []).map((component) => (
                  <SlideComponentRenderer
                    key={component.id}
                    component={component}
                  />
                ))}

                {/* 幻灯片编号 */}
                <div className="absolute bottom-4 left-4 px-3 py-1 rounded text-xs font-mono" style={{
                  backgroundColor: `${theme.colors.primary}20`,
                  color: theme.colors.primary,
                  border: `1px solid ${theme.colors.primary}50`,
                }}>
                  {currentSlideIndex + 1} / {slides.length}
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
                  onClick={prevSlide}
                  disabled={currentSlideIndex === 0}
                  className="p-2 rounded disabled:opacity-30 transition-opacity"
                  style={{ backgroundColor: theme.colors.muted }}
                >
                  <ChevronLeft size={24} style={{ color: theme.colors.primary }} />
                </button>
                <button
                  onClick={nextSlide}
                  disabled={currentSlideIndex === slides.length - 1}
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
                  onClick={onExit}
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
            {nextSlideData && (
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
                    backgroundColor: nextSlideData.background || theme.colors.background,
                    backgroundImage: nextSlideData.backgroundType === 'image' ? `url(${nextSlideData.background})` : 'none',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                    border: `1px solid ${theme.colors.border}`,
                    position: 'relative',
                    transform: 'scale(0.8)',
                    transformOrigin: 'top left',
                  }}
                >
                  {(nextSlideData.content?.components || []).map((component: any) => (
                    <SlideComponentRenderer
                      key={component.id}
                      component={component}
                    />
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
        <div className="w-full h-full flex items-center justify-center">
          <div
            className={getTransitionClass()}
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: currentSlide.background || theme.colors.background,
              backgroundImage: currentSlide.backgroundType === 'image' ? `url(${currentSlide.background})` : 'none',
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
          >
            <div
              style={{
                width: '960px',
                height: '540px',
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: '16/9',
                position: 'relative',
              }}
            >
              {(currentSlide.content?.components || []).map((component) => (
                <SlideComponentRenderer
                  key={component.id}
                  component={component}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 浮动控制栏（观众视图） */}
      {!isSpeakerView && (
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="mx-auto max-w-4xl rounded-lg p-4 flex items-center justify-between" style={{
            backgroundColor: `${theme.colors.background}90`,
            backdropFilter: 'blur(10px)',
            border: `1px solid ${theme.colors.border}`,
          }}>
            <div className="flex items-center gap-4">
              <button
                onClick={prevSlide}
                disabled={currentSlideIndex === 0}
                className="p-2 rounded disabled:opacity-30 transition-opacity"
                style={{ backgroundColor: theme.colors.muted }}
              >
                <ChevronLeft size={20} style={{ color: theme.colors.primary }} />
              </button>
              <span className="text-sm font-mono" style={{ color: theme.colors.foreground }}>
                {currentSlideIndex + 1} / {slides.length}
              </span>
              <button
                onClick={nextSlide}
                disabled={currentSlideIndex === slides.length - 1}
                className="p-2 rounded disabled:opacity-30 transition-opacity"
                style={{ backgroundColor: theme.colors.muted }}
              >
                <ChevronRight size={20} style={{ color: theme.colors.primary }} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSpeakerView(true)}
                className="p-2 rounded transition-opacity"
                style={{ backgroundColor: theme.colors.muted }}
                title="演讲者视图 (S)"
              >
                <FileText size={20} style={{ color: theme.colors.primary }} />
              </button>
              <button
                onClick={toggleFullscreen}
                className="p-2 rounded transition-opacity"
                style={{ backgroundColor: theme.colors.muted }}
                title={isFullscreen ? '退出全屏 (F)' : '全屏 (F)'}
              >
                {isFullscreen ? <Minimize size={20} style={{ color: theme.colors.primary }} /> : <Expand size={20} style={{ color: theme.colors.primary }} />}
              </button>
              <button
                onClick={onExit}
                className="px-4 py-2 rounded text-red-400 transition-opacity"
                style={{ backgroundColor: `${theme.colors.primary}20` }}
                title="退出演示 (ESC)"
              >
                退出
              </button>
            </div>
          </div>
        </div>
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
