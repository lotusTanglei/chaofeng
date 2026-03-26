'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Project, Template, projectAPI, templateAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/hooks/use-toast';
import { APIKeyDialog } from '@/components/dashboard/APIKeyDialog';

const PAGE_SIZE = 10;

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, checkAuth, logout } = useAuthStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [showAPIKeyDialog, setShowAPIKeyDialog] = useState(false);

  const hasPrev = useMemo(() => page > 1, [page]);
  const hasNext = useMemo(() => page < totalPages, [page, totalPages]);

  const loadProjects = useCallback(async (targetPage: number) => {
    setIsLoading(true);
    try {
      const data = await projectAPI.getProjects(targetPage, PAGE_SIZE);
      setProjects(data.items);
      setPage(data.pagination.page);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      const message = error instanceof Error ? error.message : '项目加载失败';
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
      await loadProjects(1);
      try {
        const tpls = await templateAPI.getTemplates();
        setTemplates(tpls);
        if (tpls.length > 0) {
          setSelectedTemplateId(tpls[0].id);
        }
      } catch (err) {
        console.error('Failed to load templates', err);
      }
    };
    void init();
  }, [checkAuth, loadProjects, router]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) {
      toast({
        title: '创建失败',
        description: '请输入项目名称',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await projectAPI.createProject({ 
        title, 
        templateId: selectedTemplateId || undefined 
      });
      setNewTitle('');
      await loadProjects(1);
      toast({
        title: '创建成功',
        description: '项目已创建',
        variant: 'success',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '项目创建失败';
      toast({
        title: '创建失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRename = async (project: Project) => {
    const nextTitle = window.prompt('输入新的项目名称', project.title);
    if (!nextTitle) {
      return;
    }
    const title = nextTitle.trim();
    if (!title || title === project.title) {
      return;
    }

    try {
      await projectAPI.renameProject(project.id, title);
      await loadProjects(page);
      toast({
        title: '重命名成功',
        description: '项目名称已更新',
        variant: 'success',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '项目重命名失败';
      toast({
        title: '重命名失败',
        description: message,
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm(`确认删除项目“${project.title}”吗？`);
    if (!confirmed) {
      return;
    }

    try {
      await projectAPI.deleteProject(project.id);
      const targetPage = projects.length === 1 && page > 1 ? page - 1 : page;
      await loadProjects(targetPage);
      toast({
        title: '删除成功',
        description: '项目已删除',
        variant: 'success',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '项目删除失败';
      toast({
        title: '删除失败',
        description: message,
        variant: 'destructive',
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 relative z-10">
      {/* 头部区域 */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient glitch-text" data-text="项目列表">
            项目列表
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            {user ? (
              <>
                当前用户: <span className="text-neon-cyan font-mono">{user.email}</span>
              </>
            ) : (
              '请先登录后管理项目'
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/templates"
            className="cyber-btn cyber-btn-secondary"
          >
            模板管理
          </Link>
          <button
            type="button"
            onClick={() => setShowAPIKeyDialog(true)}
            className="cyber-btn cyber-btn-secondary"
          >
            配置 AI 密钥
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="cyber-btn cyber-btn-secondary"
          >
            退出登录
          </button>
        </div>
      </div>

      {/* API Key 配置弹窗 */}
      <APIKeyDialog 
        open={showAPIKeyDialog} 
        onOpenChange={setShowAPIKeyDialog} 
      />

      {/* 创建项目表单与模板选择 */}
      <div className="cyber-panel p-6 mb-6 scan-rectangle">
        <h2 className="text-lg font-bold text-white mb-4">新建演示文稿</h2>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="输入新项目名称..."
              className="flex-1 cyber-input rounded-lg px-4 py-3"
              disabled={isSubmitting}
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="cyber-btn"
            >
              {isSubmitting ? '创建中...' : '创建项目'}
            </button>
          </div>

          {/* 模板选择区 */}
          {templates.length > 0 && (
            <div className="mt-2">
              <p className="text-sm text-gray-400 mb-3">选择基础模板：</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {templates.map(tpl => (
                  <div 
                    key={tpl.id}
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedTemplateId === tpl.id 
                        ? 'border-neon-cyan bg-cyan-950/30 shadow-[0_0_15px_rgba(0,255,204,0.2)]' 
                        : 'border-cyan-900/30 hover:border-cyan-700/50 bg-black/40'
                    }`}
                  >
                    <h3 className="text-white font-medium mb-1">{tpl.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-2">{tpl.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* 项目列表 */}
      <section className="cyber-panel overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="cyber-loader mx-auto mb-4"></div>
            <p className="text-sm text-gray-400">加载中...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-400">还没有项目，先创建一个吧。</p>
          </div>
        ) : (
          <ul className="divide-y divide-cyan-900/30">
            {projects.map((project, index) => (
              <li
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-4 p-6 hover:bg-cyan-950/30 transition-colors group"
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* 项目编号 */}
                  <div className="relative">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-neon-cyan/20 to-neon-pink/20 flex items-center justify-center border border-cyan-900/50 group-hover:border-neon-cyan/50 transition-colors">
                      <span className="text-2xl font-bold text-gradient">
                        {index + 1}
                      </span>
                    </div>
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-neon-cyan animate-pulse"></div>
                  </div>

                  {/* 项目信息 */}
                  <div className="flex-1">
                    <p className="font-semibold text-lg text-white group-hover:text-neon-cyan transition-colors">
                      {project.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      更新于 {new Date(project.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center gap-2">
                  <Link
                    href={`/editor/${project.id}`}
                    className="cyber-btn text-sm"
                  >
                    进入编辑
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRename(project)}
                    className="cyber-btn cyber-btn-secondary text-sm"
                  >
                    重命名
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    className="px-3 py-1.5 text-sm border border-red-900/50 text-red-400 hover:bg-red-950/50 hover:border-red-500/50 rounded transition-all"
                  >
                    删除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 分页 */}
      <div className="mt-6 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => void loadProjects(page - 1)}
          disabled={!hasPrev || isLoading}
          className="cyber-btn cyber-btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          上一页
        </button>
        <span className="text-sm text-gray-400 px-4">
          第 <span className="text-neon-cyan font-mono">{page}</span> /{' '}
          <span className="text-neon-pink font-mono">{totalPages}</span> 页
        </span>
        <button
          type="button"
          onClick={() => void loadProjects(page + 1)}
          disabled={!hasNext || isLoading}
          className="cyber-btn cyber-btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          下一页
        </button>
      </div>
    </main>
  );
}
