/**
 * 演示文稿列表页面
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { aiPresentationAPI, type AIPresentation } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, FolderOpen, Trash2, Plus, Loader2, Settings } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function PresentationsPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [presentations, setPresentations] = useState<AIPresentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 加载演示文稿列表
  useEffect(() => {
    loadPresentations();
  }, []);

  const loadPresentations = async () => {
    try {
      const data = await aiPresentationAPI.getAll();
      setPresentations(data);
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
      setPresentations(presentations.filter(p => p.id !== id));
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

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* 头部 */}
      <div className="border-b border-white/10 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← 返回
            </button>
            <h1 className="text-2xl font-bold text-white">
              我的演示文稿
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => router.push('/settings')}
              variant="outline"
              size="sm"
              className="border-white/20 text-white hover:bg-white/10"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => router.push('/generate')}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              新建演示文稿
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="text-center py-20">
            <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
            <p className="text-gray-400">加载演示文稿中...</p>
          </div>
        ) : presentations.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-6">
              <FolderOpen className="w-12 h-12 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              还没有演示文稿
            </h2>
            <p className="text-gray-400 mb-8">
              开始创建你的第一个AI生成的演示文稿吧
            </p>
            <Button
              onClick={() => router.push('/generate')}
              size="lg"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              创建演示文稿
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presentations.map((presentation) => (
              <div
                key={presentation.id}
                className="group bg-slate-900/50 backdrop-blur-sm rounded-lg border border-white/10 hover:border-cyan-500/50 transition-all duration-200 overflow-hidden"
              >
                {/* 缩略图 */}
                <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 relative overflow-hidden">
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
                      <Sparkles className="w-12 h-12 text-gray-700" />
                    </div>
                  )}

                  {/* 幻灯片数量标记 */}
                  {presentation.slides.length > 0 && (
                    <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs text-white">
                      {presentation.slides.length} 页
                    </div>
                  )}
                </div>

                {/* 信息 */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-white mb-1 line-clamp-1">
                    {presentation.title}
                  </h3>
                  {presentation.description && (
                    <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                      {presentation.description}
                    </p>
                  )}

                  {/* 元数据 */}
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <span>
                      更新于 {formatDistanceToNow(new Date(presentation.updatedAt), { locale: zhCN, addSuffix: true })}
                    </span>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => router.push(`/presentations/${presentation.id}/edit`)}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white"
                      size="sm"
                    >
                      <FolderOpen className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button
                      onClick={() => handleDelete(presentation.id, presentation.title)}
                      disabled={deletingId === presentation.id}
                      variant="outline"
                      size="sm"
                      className="border-gray-700 text-gray-400 hover:text-red-400 hover:border-red-400"
                    >
                      {deletingId === presentation.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
