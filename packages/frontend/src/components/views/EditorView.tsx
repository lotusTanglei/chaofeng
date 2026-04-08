/**
 * 编辑器视图
 * 代码编辑 + 实时预览 + AI 对话
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppStore } from '@/stores/app-store';
import { aiPresentationAPI, aiAPI, type AIPresentation, type AISlide } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Save,
  Eye,
  Send,
  Loader2,
  Sparkles,
  Plus,
  Trash2,
} from 'lucide-react';
import { buildSlideHtml } from '@/lib/slide-renderer';

type EditorTab = 'html' | 'css' | 'js';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestion?: {
    html: string;
    css: string;
  };
}

export function EditorView() {
  const { currentPresentationId, goToPresentations, goToPreview } = useAppStore();
  const { toast } = useToast();

  const [presentation, setPresentation] = useState<AIPresentation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // 当前幻灯片
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [currentSlide, setCurrentSlide] = useState<AISlide | null>(null);

  // 编辑器状态
  const [activeTab, setActiveTab] = useState<EditorTab>('html');
  const [code, setCode] = useState({ html: '', css: '', js: '' });
  const [isDirty, setIsDirty] = useState(false);

  // AI 对话
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isAIThinking, setIsAIThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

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
        if (data.slides.length > 0) {
          const slide = data.slides[0];
          setCurrentSlide(slide);
          setCode({
            html: slide.html,
            css: slide.css,
            js: slide.js || '',
          });
        }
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
  }, [currentPresentationId]);

  // 切换幻灯片
  const handleSwitchSlide = useCallback((index: number) => {
    if (!presentation || index < 0 || index >= presentation.slides.length) return;

    if (isDirty) {
      if (!confirm('当前有未保存的修改，切换将丢失修改，确定继续吗？')) {
        return;
      }
    }

    const slide = presentation.slides[index];
    setCurrentSlideIndex(index);
    setCurrentSlide(slide);
    setCode({
      html: slide.html,
      css: slide.css,
      js: slide.js || '',
    });
    setIsDirty(false);
  }, [presentation, isDirty]);

  // 代码更新
  const handleCodeChange = useCallback((value: string) => {
    setCode((prev) => ({ ...prev, [activeTab]: value }));
    setIsDirty(true);
  }, [activeTab]);

  // 保存
  const handleSave = useCallback(async () => {
    if (!presentation || !currentSlide) return;

    setIsSaving(true);
    try {
      await aiPresentationAPI.updateSlide(presentation.id, currentSlide.id, {
        html: code.html,
        css: code.css,
        js: code.js || undefined,
      });

      // 更新本地状态
      setPresentation((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          slides: prev.slides.map((s) =>
            s.id === currentSlide.id
              ? { ...s, html: code.html, css: code.css, js: code.js || undefined }
              : s
          ),
        };
      });

      setIsDirty(false);
      toast({ title: '保存成功', description: '幻灯片已更新' });
    } catch (error) {
      console.error('保存失败:', error);
      toast({
        title: '保存失败',
        description: '无法保存幻灯片',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }, [presentation, currentSlide, code, toast]);

  // AI 对话
  const handleSendMessage = useCallback(async () => {
    if (!chatInput.trim() || isAIThinking || !currentSlide) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput.trim(),
      timestamp: new Date(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput('');
    setIsAIThinking(true);

    try {
      const result = await aiAPI.edit({
        slideId: currentSlide.id,
        instruction: userMessage.content,
        currentCode: { html: code.html, css: code.css },
        annotations: currentSlide.annotations ? JSON.parse(currentSlide.annotations as unknown as string) : [],
      });

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '已根据你的要求生成了修改建议，点击"应用"按钮查看效果。',
        timestamp: new Date(),
        suggestion: result.updatedCode,
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI 编辑失败:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，处理你的请求时出现了错误。请重试或换一种描述方式。',
        timestamp: new Date(),
      };
      setChatMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsAIThinking(false);
    }
  }, [chatInput, isAIThinking, currentSlide, code]);

  // 应用 AI 建议
  const handleApplySuggestion = useCallback((suggestion: { html: string; css: string }) => {
    setCode({
      html: suggestion.html,
      css: suggestion.css,
      js: code.js,
    });
    setIsDirty(true);
    toast({ title: '已应用建议', description: '请检查效果后保存' });
  }, [code.js, toast]);

  // 删除幻灯片
  const handleDeleteSlide = useCallback(async () => {
    if (!presentation || !currentSlide || presentation.slides.length <= 1) {
      toast({
        title: '无法删除',
        description: '至少需要保留一页幻灯片',
        variant: 'destructive',
      });
      return;
    }

    if (!confirm('确定要删除当前幻灯片吗？')) return;

    try {
      await aiPresentationAPI.deleteSlide(presentation.id, currentSlide.id);
      const newSlides = presentation.slides.filter((s) => s.id !== currentSlide.id);
      setPresentation({ ...presentation, slides: newSlides });
      handleSwitchSlide(0);
      toast({ title: '删除成功' });
    } catch (error) {
      console.error('删除失败:', error);
      toast({
        title: '删除失败',
        variant: 'destructive',
      });
    }
  }, [presentation, currentSlide, handleSwitchSlide, toast]);

  // 新增幻灯片
  const handleAddSlide = useCallback(async () => {
    if (!presentation) return;

    try {
      const newSlide = await aiPresentationAPI.createSlide(presentation.id, {
        html: '<div style="width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;"><h1 style="font-size:48px;font-weight:700;color:#333;">新页面</h1></div>',
        css: '',
        title: `第 ${presentation.slides.length + 1} 页`,
        order: presentation.slides.length,
      });

      const updatedSlides = [...presentation.slides, newSlide];
      setPresentation({ ...presentation, slides: updatedSlides });

      // 切换到新页面
      const newIndex = updatedSlides.length - 1;
      setCurrentSlideIndex(newIndex);
      setCurrentSlide(newSlide);
      setCode({ html: newSlide.html, css: newSlide.css, js: newSlide.js || '' });
      setIsDirty(false);

      toast({ title: '已添加新页面' });
    } catch (error) {
      console.error('添加失败:', error);
      toast({ title: '添加失败', variant: 'destructive' });
    }
  }, [presentation, toast]);

  // 滚动到聊天底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!presentation || !currentSlide) {
    return null;
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-900">
      {/* 头部 */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-4">
          <button
            onClick={goToPresentations}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-white">{presentation.title}</h1>
            <p className="text-xs text-gray-400">
              第 {currentSlideIndex + 1} 页 / 共 {presentation.slides.length} 页
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => goToPreview(presentation.id)}
            variant="outline"
            size="sm"
            className="border-gray-700 text-gray-300"
          >
            <Eye className="w-4 h-4 mr-1" />
            预览
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isDirty || isSaving}
            className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50"
            size="sm"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4 mr-1" />
                保存
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 幻灯片导航 */}
      <div className="h-12 px-4 flex items-center gap-2 border-b border-white/10 bg-slate-800/50 overflow-x-auto">
        <button
          onClick={() => handleSwitchSlide(currentSlideIndex - 1)}
          disabled={currentSlideIndex === 0}
          className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {presentation.slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => handleSwitchSlide(index)}
            className={cn(
              'flex-shrink-0 px-3 py-1 text-sm rounded transition-colors',
              index === currentSlideIndex
                ? 'bg-cyan-500 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            )}
          >
            {index + 1}
          </button>
        ))}

        <button
          onClick={() => handleSwitchSlide(currentSlideIndex + 1)}
          disabled={currentSlideIndex === presentation.slides.length - 1}
          className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex-1" />

        <Button
          onClick={handleAddSlide}
          variant="outline"
          size="sm"
          className="border-gray-700 text-cyan-400 hover:text-cyan-300"
        >
          <Plus className="w-4 h-4 mr-1" />
          新增页
        </Button>
        <Button
          onClick={handleDeleteSlide}
          variant="outline"
          size="sm"
          className="border-gray-700 text-red-400 hover:text-red-400"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex min-h-0">
        {/* 左侧：预览 */}
        <div className="flex-1 p-4 flex items-center justify-center">
          <div className="w-full max-w-4xl aspect-video bg-white rounded-lg overflow-hidden shadow-2xl relative">
            <iframe
              key={`${code.html}-${code.css}`}
              srcDoc={buildSlideHtml(code.html, code.css)}
              className="absolute top-0 left-0 border-0"
              style={{ width: '1920px', height: '1080px', transform: 'scale(var(--preview-scale))', transformOrigin: 'top left' }}
              title="Preview"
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
          </div>
        </div>

        {/* 右侧：编辑器 + AI */}
        <div className="w-[500px] flex flex-col border-l border-white/10">
          {/* 代码编辑器 */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* 标签 */}
            <div className="h-10 flex items-center border-b border-white/10">
              {(['html', 'css', 'js'] as EditorTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-4 h-full text-sm font-medium transition-colors',
                    activeTab === tab
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-gray-400 hover:text-white'
                  )}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>

            {/* 编辑区 */}
            <div className="flex-1 min-h-0">
              <Textarea
                value={code[activeTab]}
                onChange={(e) => handleCodeChange(e.target.value)}
                placeholder={activeTab === 'html' ? 'HTML 代码...' : activeTab === 'css' ? 'CSS 样式...' : 'JavaScript 代码...'}
                className="w-full h-full bg-slate-800 border-0 text-white font-mono text-sm resize-none focus-visible:ring-0 rounded-none p-4"
              />
            </div>
          </div>

          {/* AI 对话面板 */}
          <div className="h-[300px] flex flex-col border-t border-white/10 bg-slate-800/50">
            {/* 头部 */}
            <div className="h-10 px-4 flex items-center border-b border-white/10">
              <Sparkles className="w-4 h-4 text-cyan-400 mr-2" />
              <span className="text-sm font-medium text-white">AI 助手</span>
            </div>

            {/* 消息列表 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-8">
                  <p>描述你想要的修改，AI 会帮你调整代码</p>
                  <p className="mt-2 text-xs">例如：把标题改成红色</p>
                </div>
              ) : (
                chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'p-3 rounded-lg text-sm',
                      msg.role === 'user'
                        ? 'bg-cyan-500/20 text-cyan-100 ml-8'
                        : 'bg-slate-700 text-gray-200 mr-8'
                    )}
                  >
                    <p>{msg.content}</p>
                    {msg.suggestion && (
                      <Button
                        onClick={() => handleApplySuggestion(msg.suggestion!)}
                        size="sm"
                        className="mt-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400"
                      >
                        应用建议
                      </Button>
                    )}
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {/* 输入框 */}
            <div className="p-3 border-t border-white/10">
              <div className="flex gap-2">
                <Textarea
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="描述你想要的修改..."
                  rows={2}
                  className="flex-1 bg-slate-900 border-white/10 text-white text-sm resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!chatInput.trim() || isAIThinking}
                  className="bg-cyan-500 hover:bg-cyan-600 self-end"
                  size="sm"
                >
                  {isAIThinking ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
