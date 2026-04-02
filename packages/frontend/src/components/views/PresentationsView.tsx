/**
 * 演示文稿列表视图
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { aiPresentationAPI, type AIPresentation } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/stores/app-store';
import {
  Sparkles,
  FolderOpen,
  Trash2,
  Loader2,
  Eye,
  Edit3,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function PresentationsView() {
  const router = useRouter();
  const { toast } = useToast();
  const { goToWizard, goToPreview, goToEditor } = useAppStore();

  const [presentations, setPresentations] = useState<AIPresentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadPresentations();
  }, []);

  const loadPresentations = async () => {
    try {
      const data = await aiPresentationAPI.getAll();
      // 规范化数据：后端返回 AISlide，前端使用 slides
      const normalizedData = data.map((p: any) => ({
        ...p,
        slides: p.AISlide || p.slides || [],
      }));
      setPresentations(normalizedData);
    } catch (error) {
      console.error('加载演示文稿失败:', error);
      toast({
        title: '加载失败',
        description: '无法加载演示文稿列表',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`确定要删除"${title}"吗？此操作无法撤销。`)) {
      return;
    }

    setDeletingId(id);

    try {
      await aiPresentationAPI.delete(id);
      setPresentations(presentations.filter((p) => p.id !== id));
      toast({
        title: '删除成功',
        description: '演示文稿已删除',
      });
    } catch (error) {
      console.error('删除失败:', error);
      toast({
        title: '删除失败',
        description: '无法删除演示文稿',
        variant: 'destructive',
      });
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-cyan-400 animate-spin mx-auto mb-6" />
          <p className="text-xl text-gray-400">加载演示文稿中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* 头部 */}
      <div className="h-20 px-8 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <h1 className="text-2xl font-bold text-white">我的演示文稿</h1>
        <Button
          onClick={goToWizard}
          size="lg"
          className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 h-12 px-6 text-lg"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          新建演示文稿
        </Button>
      </div>

      {/* 内容区 */}
      <div className="flex-1 p-5 overflow-auto">
        {presentations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <FolderOpen className="w-10 h-10 text-gray-500" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-2">还没有演示文稿</h2>
            <p className="text-sm text-gray-400 mb-5">开始创建你的第一个 AI 生成的演示文稿</p>
            <Button
              onClick={goToWizard}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 h-10 px-6"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              创建演示文稿
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {presentations.map((presentation) => (
              <div
                key={presentation.id}
                className="group bg-slate-900/50 rounded-lg border border-white/10 hover:border-cyan-500/30 transition-all overflow-hidden hover:shadow-lg hover:shadow-cyan-500/10"
              >
                {/* 缩略图 */}
                <div
                  className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 relative overflow-hidden cursor-pointer"
                  onClick={() => goToPreview(presentation.id)}
                >
                  {presentation.slides[0] ? (
                    <iframe
                      srcDoc={`
                        <!DOCTYPE html>
                        <html>
                          <head>
                            <style>${presentation.slides[0].css}</style>
                          </head>
                          <body>
                            ${presentation.slides[0].html}
                          </body>
                        </html>
                      `}
                      className="w-full h-full scale-50 origin-top-left"
                      title={presentation.slides[0].title}
                      sandbox=""
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-gray-700" />
                    </div>
                  )}

                  {/* 幻灯片数量标记 */}
                  {presentation.slides.length > 0 && (
                    <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-xs text-white">
                      {presentation.slides.length} 页
                    </div>
                  )}
                </div>

                {/* 信息 */}
                <div className="p-3">
                  <h3 className="text-sm font-medium text-white mb-1 line-clamp-1">
                    {presentation.title}
                  </h3>
                  {presentation.description && (
                    <p className="text-xs text-gray-400 mb-2 line-clamp-2">
                      {presentation.description}
                    </p>
                  )}

                  {/* 元数据 */}
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <span>
                      {formatDistanceToNow(new Date(presentation.updatedAt), {
                        locale: zhCN,
                        addSuffix: true,
                      })}
                    </span>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => goToPreview(presentation.id)}
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-8 text-xs text-gray-400 hover:text-white hover:bg-white/5"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      预览
                    </Button>
                    <Button
                      onClick={() => goToEditor(presentation.id)}
                      size="sm"
                      className="flex-1 h-8 text-xs bg-cyan-500/90 hover:bg-cyan-500 text-white"
                    >
                      <Edit3 className="w-3 h-3 mr-1" />
                      编辑
                    </Button>
                    <Button
                      onClick={() => handleDelete(presentation.id, presentation.title)}
                      disabled={deletingId === presentation.id}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 text-xs text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                      {deletingId === presentation.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
