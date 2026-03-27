/**
 * 演示文稿编辑器页面
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { aiPresentationAPI, aiAPI, type AIPresentation, type AISlide } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Loader2, Play, Save, ChevronLeft, Plus, Trash2, MessageSquare, Code, Eye, Settings } from 'lucide-react';

export default function EditPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();

  const presentationId = params.id as string;

  const [presentation, setPresentation] = useState<AIPresentation | null>(null);
  const [currentSlide, setCurrentSlide] = useState<AISlide | null>(null);
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAiEditing, setIsAiEditing] = useState(false);

  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [activeCodeTab, setActiveCodeTab] = useState<'html' | 'css' | 'js'>('html');

  const [aiInstruction, setAiInstruction] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // 加载演示文稿
  useEffect(() => {
    loadPresentation();
  }, [presentationId]);

  // 更新代码编辑器内容
  useEffect(() => {
    if (currentSlide) {
      setHtmlCode(currentSlide.html);
      setCssCode(currentSlide.css);
      setJsCode(currentSlide.js || '');
    }
  }, [currentSlide]);

  const loadPresentation = async () => {
    try {
      const data = await aiPresentationAPI.getById(presentationId);
      setPresentation(data);
      if (data.slides.length > 0) {
        setCurrentSlide(data.slides[0]);
      }
    } catch (error) {
      console.error('加载演示文稿失败:', error);
      toast({
        title: '加载失败',
        description: '无法加载演示文稿',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSlide = async () => {
    if (!currentSlide || isSaving) return;

    setIsSaving(true);

    try {
      const updated = await aiPresentationAPI.updateSlide(
        presentationId,
        currentSlide.id,
        {
          html: htmlCode,
          css: cssCode,
          js: jsCode || undefined,
        }
      );

      setCurrentSlide(updated);
      setPresentation(prev =>
        prev
          ? {
              ...prev,
              slides: prev.slides.map(s => (s.id === updated.id ? updated : s)),
            }
          : null
      );

      toast({
        title: '保存成功',
        description: '幻灯片已保存',
      });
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
  };

  const handleAiEdit = async () => {
    if (!currentSlide || !aiInstruction.trim() || isAiGenerating) return;

    setIsAiGenerating(true);

    try {
      const result = await aiAPI.edit({
        slideId: currentSlide.id,
        instruction: aiInstruction,
        currentCode: {
          html: htmlCode,
          css: cssCode,
        },
        annotations: currentSlide.annotations,
      });

      if (result.success) {
        setHtmlCode(result.updatedCode.html);
        setCssCode(result.updatedCode.css);

        toast({
          title: 'AI编辑完成',
          description: '代码已更新，请查看预览',
        });
      } else {
        throw new Error(result.message || 'AI编辑失败');
      }
    } catch (error) {
      console.error('AI编辑失败:', error);
      toast({
        title: 'AI编辑失败',
        description: error instanceof Error ? error.message : '请重试',
        variant: 'destructive',
      });
    } finally {
      setIsAiGenerating(false);
      setAiInstruction('');
    }
  };

  const handleCreateSlide = async () => {
    try {
      const newSlide = await aiPresentationAPI.createSlide(presentationId, {
        html: '<div class="slide"><h1>新幻灯片</h1></div>',
        css: '.slide { padding: 40px; }',
        title: '新幻灯片',
        annotations: [],
      });

      setPresentation(prev =>
        prev ? { ...prev, slides: [...prev.slides, newSlide] } : null
      );
      setCurrentSlide(newSlide);

      toast({
        title: '创建成功',
        description: '新幻灯片已创建',
      });
    } catch (error) {
      console.error('创建幻灯片失败:', error);
      toast({
        title: '创建失败',
        description: '无法创建新幻灯片',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteSlide = async (slideId: string) => {
    if (!confirm('确定要删除这张幻灯片吗？')) return;

    try {
      await aiPresentationAPI.deleteSlide(presentationId, slideId);

      setPresentation(prev =>
        prev
          ? { ...prev, slides: prev.slides.filter(s => s.id !== slideId) }
          : null
      );

      if (currentSlide?.id === slideId) {
        const remaining = presentation?.slides.filter(s => s.id !== slideId);
        setCurrentSlide(remaining && remaining.length > 0 ? remaining[0] : null);
      }

      toast({
        title: '删除成功',
        description: '幻灯片已删除',
      });
    } catch (error) {
      console.error('删除失败:', error);
      toast({
        title: '删除失败',
        description: '无法删除幻灯片',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!presentation) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">演示文稿不存在</h2>
          <Button onClick={() => router.push('/presentations')} variant="outline">
            返回列表
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-900 flex flex-col">
      {/* 顶部工具栏 */}
      <div className="h-16 border-b border-white/10 bg-slate-900/50 backdrop-blur-sm flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button
            onClick={() => router.push('/presentations')}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-white">{presentation.title}</h1>
            <p className="text-xs text-gray-500">
              {presentation.slides.length} 张幻灯片
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => router.push('/settings')}
            variant="outline"
            size="sm"
            className="border-white/20 text-white hover:bg-white/10"
            title="API设置"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            onClick={handleSaveSlide}
            disabled={isSaving || !currentSlide}
            size="sm"
            className="bg-cyan-500 hover:bg-cyan-600 text-white"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
          </Button>
          <Button
            onClick={() => {
              /* TODO: 实现播放功能 */
            }}
            disabled={!currentSlide}
            size="sm"
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
          >
            <Play className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 左侧：幻灯片列表 */}
        <div className="w-64 border-r border-white/10 bg-slate-900/30 flex flex-col">
          <div className="p-3 border-b border-white/10">
            <Button
              onClick={handleCreateSlide}
              size="sm"
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white"
            >
              <Plus className="w-4 h-4 mr-1" />
              新建幻灯片
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {presentation.slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`
                  group relative p-3 rounded-lg border-2 cursor-pointer transition-all
                  ${
                    currentSlide?.id === slide.id
                      ? 'border-cyan-500 bg-cyan-950/30'
                      : 'border-gray-700 bg-slate-900/50 hover:border-gray-600'
                  }
                `}
                onClick={() => setCurrentSlide(slide)}
              >
                <div className="aspect-video bg-slate-800 rounded mb-2 overflow-hidden">
                  <iframe
                    srcDoc={`
                      <!DOCTYPE html>
                      <html>
                        <head><style>${slide.css}</style></head>
                        <body>${slide.html}</body>
                      </html>
                    `}
                    className="w-full h-full scale-[0.3] origin-top-left"
                    sandbox=""
                  />
                </div>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {index + 1}. {slide.title}
                    </p>
                  </div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSlide(slide.id);
                    }}
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-1 h-auto"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 中间：编辑/预览区 */}
        <div className="flex-1 flex flex-col">
          {/* 标签切换 */}
          <div className="h-12 border-b border-white/10 bg-slate-900/30 flex items-center px-4 gap-2">
            <Button
              onClick={() => setActiveTab('preview')}
              variant={activeTab === 'preview' ? 'default' : 'ghost'}
              size="sm"
              className={
                activeTab === 'preview'
                  ? 'bg-cyan-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }
            >
              <Eye className="w-4 h-4 mr-1" />
              预览
            </Button>
            <Button
              onClick={() => setActiveTab('code')}
              variant={activeTab === 'code' ? 'default' : 'ghost'}
              size="sm"
              className={
                activeTab === 'code'
                  ? 'bg-cyan-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }
            >
              <Code className="w-4 h-4 mr-1" />
              代码
            </Button>
          </div>

          {activeTab === 'preview' && currentSlide ? (
            <div className="flex-1 bg-slate-800 overflow-auto p-8">
              <div className="max-w-4xl mx-auto bg-white aspect-video rounded-lg shadow-2xl overflow-hidden">
                <iframe
                  srcDoc={`
                    <!DOCTYPE html>
                    <html>
                      <head>
                        <style>${currentSlide.css}</style>
                      </head>
                      <body>
                        ${currentSlide.html}
                        ${currentSlide.js ? `<script>${currentSlide.js}</script>` : ''}
                      </body>
                    </html>
                  `}
                  className="w-full h-full"
                  sandbox=""
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* 代码标签 */}
              <div className="h-10 border-b border-white/10 bg-slate-900/30 flex items-center px-4 gap-2">
                <Button
                  onClick={() => setActiveCodeTab('html')}
                  variant={activeCodeTab === 'html' ? 'default' : 'ghost'}
                  size="sm"
                  className={
                    activeCodeTab === 'html'
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-400 hover:text-white'
                  }
                >
                  HTML
                </Button>
                <Button
                  onClick={() => setActiveCodeTab('css')}
                  variant={activeCodeTab === 'css' ? 'default' : 'ghost'}
                  size="sm"
                  className={
                    activeCodeTab === 'css'
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-400 hover:text-white'
                  }
                >
                  CSS
                </Button>
                <Button
                  onClick={() => setActiveCodeTab('js')}
                  variant={activeCodeTab === 'js' ? 'default' : 'ghost'}
                  size="sm"
                  className={
                    activeCodeTab === 'js'
                      ? 'bg-yellow-500 text-white'
                      : 'text-gray-400 hover:text-white'
                  }
                >
                  JavaScript
                </Button>
              </div>

              {/* 代码编辑器 */}
              <div className="flex-1 bg-slate-900 p-4 overflow-auto">
                {activeCodeTab === 'html' && (
                  <Textarea
                    value={htmlCode}
                    onChange={(e) => setHtmlCode(e.target.value)}
                    className="w-full h-full min-h-[400px] font-mono text-sm bg-slate-800 border-white/10 text-white"
                    placeholder="HTML代码..."
                  />
                )}
                {activeCodeTab === 'css' && (
                  <Textarea
                    value={cssCode}
                    onChange={(e) => setCssCode(e.target.value)}
                    className="w-full h-full min-h-[400px] font-mono text-sm bg-slate-800 border-white/10 text-white"
                    placeholder="CSS代码..."
                  />
                )}
                {activeCodeTab === 'js' && (
                  <Textarea
                    value={jsCode}
                    onChange={(e) => setJsCode(e.target.value)}
                    className="w-full h-full min-h-[400px] font-mono text-sm bg-slate-800 border-white/10 text-white"
                    placeholder="JavaScript代码（可选）..."
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* 右侧：AI编辑面板 */}
        <div className="w-80 border-l border-white/10 bg-slate-900/30 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h2 className="font-semibold text-white">AI编辑</h2>
            </div>
            <p className="text-xs text-gray-500">
              用自然语言描述你想要的修改
            </p>
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">
              {/* 示例指令 */}
              <div>
                <h3 className="text-sm font-medium text-white mb-2">快速操作</h3>
                <div className="space-y-2">
                  {[
                    '把标题改成红色',
                    '增加字间距',
                    '背景改为渐变色',
                    '标题居中对齐',
                    '添加阴影效果',
                  ].map((example) => (
                    <Button
                      key={example}
                      onClick={() => setAiInstruction(example)}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start text-left border-white/20 text-gray-300 hover:bg-white/10"
                    >
                      {example}
                    </Button>
                  ))}
                </div>
              </div>

              {/* 输入框 */}
              <div>
                <label className="text-sm font-medium text-white mb-2 block">
                  自定义指令
                </label>
                <Textarea
                  value={aiInstruction}
                  onChange={(e) => setAiInstruction(e.target.value)}
                  placeholder="例如：把标题放大并改为蓝色，添加阴影效果..."
                  className="min-h-[120px] bg-slate-800 border-white/10 text-white placeholder:text-gray-500 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      handleAiEdit();
                    }
                  }}
                />
                <p className="text-xs text-gray-500 mt-1">
                  ⌘ + Enter 快速执行
                </p>
              </div>

              {/* 执行按钮 */}
              <Button
                onClick={handleAiEdit}
                disabled={!aiInstruction.trim() || isAiGenerating || !currentSlide}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
              >
                {isAiGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    AI修改中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    执行修改
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* 协作AI提示（预留） */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-medium text-white">AI建议</h3>
            </div>
            <p className="text-xs text-gray-500">
              协作AI功能即将推出，将为你提供智能建议
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
