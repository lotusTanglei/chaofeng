/**
 * 预览视图
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { aiPresentationAPI, type AIPresentation } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Maximize2,
  Edit3,
  Download,
  Loader2,
} from 'lucide-react';
import { buildSlideHtml } from '@/lib/slide-renderer';

export function PreviewView() {
  const { currentPresentationId, goToPresentations, goToEditor } = useAppStore();
  const { toast } = useToast();

  const [presentation, setPresentation] = useState<AIPresentation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);

  // 加载演示文稿
  useEffect(() => {
    if (!currentPresentationId) {
      goToPresentations();
      return;
    }

    const loadPresentation = async () => {
      try {
        const data = await aiPresentationAPI.getById(currentPresentationId);
        setPresentation(data);
      } catch (error) {
        console.error('加载演示文稿失败:', error);
        toast({
          title: '加载失败',
          description: '无法加载演示文稿',
          variant: 'destructive',
        });
        goToPresentations();
      } finally {
        setIsLoading(false);
      }
    };

    loadPresentation();
  }, [currentPresentationId, goToPresentations, toast]);

  // 自动播放
  useEffect(() => {
    if (!isAutoPlay || !presentation?.slides.length) return;

    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) =>
        prev < presentation.slides.length - 1 ? prev + 1 : 0
      );
    }, 5000);

    return () => clearInterval(timer);
  }, [isAutoPlay, presentation?.slides.length]);

  // 键盘导航
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!presentation?.slides.length) return;

      if (e.key === 'ArrowLeft') {
        setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentSlideIndex((prev) => Math.min(presentation.slides.length - 1, prev + 1));
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [presentation?.slides.length]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  const handleExport = useCallback(() => {
    if (!presentation) return;

    const slidesHtml = presentation.slides
      .map(
        (slide, index) => `
        <section class="slide" id="slide-${index}">
          <style>${slide.css}</style>
          ${slide.html}
        </section>
      `
      )
      .join('\n');

    const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${presentation.title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600;700;900&family=Inter:wght@300;400;500;600;700;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      font-family: 'Inter', 'Noto Sans SC', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    .slide {
      width: 100%;
      height: 100vh;
      display: none;
    }
    .slide:first-child { display: block; }
  </style>
</head>
<body>
  ${slidesHtml}
  <script>
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (currentSlide < slides.length - 1) {
          slides[currentSlide].style.display = 'none';
          currentSlide++;
          slides[currentSlide].style.display = 'block';
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentSlide > 0) {
          slides[currentSlide].style.display = 'none';
          currentSlide--;
          slides[currentSlide].style.display = 'block';
        }
      }
    });
  </script>
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${presentation.title}.html`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: '导出成功', description: '演示文稿已下载' });
  }, [presentation, toast]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!presentation) {
    return null;
  }

  const currentSlide = presentation.slides[currentSlideIndex];

  return (
    <div className="flex-1 flex flex-col bg-slate-900">
      {/* 头部 */}
      <div className="h-14 px-6 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-4">
          <button
            onClick={goToPresentations}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-white">{presentation.title}</h1>
            <p className="text-sm text-gray-400">
              {currentSlideIndex + 1} / {presentation.slides.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsAutoPlay(!isAutoPlay)}
            variant={isAutoPlay ? 'default' : 'outline'}
            size="sm"
            className={isAutoPlay ? 'bg-cyan-500' : 'border-gray-700 text-gray-300'}
          >
            <Play className="w-4 h-4 mr-1" />
            {isAutoPlay ? '停止' : '自动播放'}
          </Button>
          <Button
            onClick={toggleFullscreen}
            variant="outline"
            size="sm"
            className="border-gray-700 text-gray-300"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="border-gray-700 text-gray-300"
          >
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button
            onClick={() => goToEditor(presentation.id)}
            className="bg-cyan-500 hover:bg-cyan-600"
            size="sm"
          >
            <Edit3 className="w-4 h-4 mr-1" />
            编辑
          </Button>
        </div>
      </div>

      {/* 主预览区 */}
      <div className="flex-1 flex flex-col">
        {/* 当前幻灯片预览 */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-5xl aspect-video bg-white rounded-lg overflow-hidden shadow-2xl relative">
            {currentSlide && (
              <iframe
                srcDoc={buildSlideHtml(currentSlide.html, currentSlide.css)}
                className="absolute top-0 left-0 border-0"
                style={{ width: '1920px', height: '1080px', transform: 'scale(var(--preview-scale))', transformOrigin: 'top left' }}
                title={currentSlide.title}
                sandbox="allow-scripts"
                ref={(el) => {
                  if (el) {
                    const parent = el.parentElement;
                    if (parent) {
                      const scale = parent.clientWidth / 1920;
                      el.style.setProperty('--preview-scale', String(scale));
                    }
                  }
                }}
              />
            )}
          </div>
        </div>

        {/* 底部导航 */}
        <div className="h-20 px-6 flex items-center justify-center gap-4 border-t border-white/10 bg-slate-900/50">
          <Button
            onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))}
            disabled={currentSlideIndex === 0}
            variant="outline"
            size="lg"
            className="border-gray-700 text-gray-300"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>

          {/* 缩略图 */}
          <div className="flex-1 flex items-center justify-center gap-2 overflow-x-auto px-4">
            {presentation.slides.map((slide, index) => (
              <button
                key={slide.id}
                onClick={() => setCurrentSlideIndex(index)}
                className={`flex-shrink-0 w-24 aspect-video rounded overflow-hidden border-2 transition-all relative ${
                  index === currentSlideIndex
                    ? 'border-cyan-500 scale-105'
                    : 'border-transparent hover:border-gray-600'
                }`}
              >
                <iframe
                  srcDoc={buildSlideHtml(slide.html, slide.css)}
                  className="absolute top-0 left-0 border-0 pointer-events-none"
                  style={{ width: '400%', height: '400%', transform: 'scale(0.25)', transformOrigin: 'top left' }}
                  title={slide.title}
                  sandbox="allow-scripts"
                />
              </button>
            ))}
          </div>

          <Button
            onClick={() => setCurrentSlideIndex(Math.min(presentation.slides.length - 1, currentSlideIndex + 1))}
            disabled={currentSlideIndex === presentation.slides.length - 1}
            variant="outline"
            size="lg"
            className="border-gray-700 text-gray-300"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
