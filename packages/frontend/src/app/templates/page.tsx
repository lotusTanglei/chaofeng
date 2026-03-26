'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Template, templateAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, FileText } from 'lucide-react';

export default function TemplatesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { checkAuth } = useAuthStore();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const loadTemplates = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await templateAPI.getTemplates();
      setTemplates(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : '模板加载失败';
      toast({
        title: '加载失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const init = async () => {
      const ok = await checkAuth();
      if (!ok) {
        router.replace('/');
        return;
      }
      await loadTemplates();
    };
    void init();
  }, [checkAuth, router, loadTemplates]);

  const handleDelete = async (template: Template) => {
    if (template.isSystem) {
      toast({
        title: '无法删除',
        description: '系统预设模板不能删除',
        variant: 'destructive',
      });
      return;
    }

    const confirmed = window.confirm(`确认删除模板"${template.name}"吗？`);
    if (!confirmed) {
      return;
    }

    setIsDeleting(template.id);
    try {
      await templateAPI.deleteTemplate(template.id);
      await loadTemplates();
      toast({
        title: '删除成功',
        description: '模板已删除',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '模板删除失败';
      toast({
        title: '删除失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCreate = async () => {
    const name = window.prompt('输入新模板名称：');
    if (!name) {
      return;
    }

    try {
      const newTemplate = await templateAPI.createTemplate({
        name,
        description: '',
        themeConfig: '{}',
        isSystem: false,
      });

      // 跳转到模板编辑器
      router.push(`/templates/${newTemplate.id}/edit`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '模板创建失败';
      toast({
        title: '创建失败',
        description: message,
        variant: 'destructive',
      });
    }
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 relative z-10">
      {/* 头部区域 */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient glitch-text" data-text="模板管理">
            模板管理
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            创建和管理演示文稿模板
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="cyber-btn cyber-btn-secondary"
          >
            返回工作台
          </Link>
          <button
            type="button"
            onClick={handleCreate}
            className="cyber-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            新建模板
          </button>
        </div>
      </div>

      {/* 模板列表 */}
      <section className="cyber-panel overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="cyber-loader mx-auto mb-4"></div>
            <p className="text-sm text-gray-400">加载中...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-gray-400">还没有模板，先创建一个吧。</p>
          </div>
        ) : (
          <ul className="divide-y divide-cyan-900/30">
            {templates.map((template) => (
              <li
                key={template.id}
                className="flex flex-wrap items-center justify-between gap-4 p-6 hover:bg-cyan-950/30 transition-colors group"
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* 模板图标 */}
                  <div className="relative">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-neon-cyan/20 to-neon-pink/20 flex items-center justify-center border border-cyan-900/50 group-hover:border-neon-cyan/50 transition-colors">
                      <FileText className="w-6 h-6 text-neon-cyan" />
                    </div>
                    {template.isSystem && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-neon-pink"></div>
                    )}
                  </div>

                  {/* 模板信息 */}
                  <div className="flex-1">
                    <p className="font-semibold text-lg text-white group-hover:text-neon-cyan transition-colors">
                      {template.name}
                      {template.isSystem && (
                        <span className="ml-2 px-2 py-0.5 text-xs bg-neon-pink/20 text-neon-pink rounded">
                          系统模板
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {template.description || '暂无描述'}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      版式页数量: {template.slides?.length || 0}
                    </p>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center gap-2">
                  <Link
                    href={`/templates/${template.id}/edit`}
                    className="cyber-btn text-sm"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    编辑
                  </Link>
                  {!template.isSystem && (
                    <button
                      type="button"
                      onClick={() => handleDelete(template)}
                      disabled={isDeleting === template.id}
                      className="px-3 py-1.5 text-sm border border-red-900/50 text-red-400 hover:bg-red-950/50 hover:border-red-500/50 rounded transition-all disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 提示信息 */}
      <div className="mt-6 p-4 rounded-lg bg-cyan-950/30 border border-cyan-900/50">
        <p className="text-sm text-gray-400">
          💡 <span className="text-neon-cyan">提示</span>:
          在模板编辑器中,您可以为组件设置占位符属性,AI 生成时会自动填充内容到占位符中。
        </p>
      </div>
    </main>
  );
}
