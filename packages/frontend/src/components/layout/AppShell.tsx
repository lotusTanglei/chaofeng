/**
 * 应用外壳 - 单页应用主入口
 */

'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import { Sidebar } from './Sidebar';
import { PresentationsView } from '@/components/views/PresentationsView';
import { WizardView } from '@/components/views/WizardView';
import { PreviewView } from '@/components/views/PreviewView';
import { EditorView } from '@/components/views/EditorView';
import { StylesView } from '@/components/views/StylesView';
import { SettingsView } from '@/components/views/SettingsView';
import LoginForm from '@/components/auth/LoginForm';
import { Loader2 } from 'lucide-react';

export function AppShell() {
  const { currentView, sidebarCollapsed } = useAppStore();
  const { user, checkAuth, isLoading } = useAuthStore();

  // 检查认证状态
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 加载中
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录 - 显示登录页
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-2">
                CHAOFENG
              </h1>
              <p className="text-gray-400">AI 驱动的 HTML 幻灯片生成器</p>
            </div>
            <LoginForm />
          </div>
        </div>
      </div>
    );
  }

  // 已登录 - 显示主应用
  const renderView = () => {
    switch (currentView) {
      case 'presentations':
        return <PresentationsView />;
      case 'wizard':
        return <WizardView />;
      case 'preview':
        return <PreviewView />;
      case 'editor':
        return <EditorView />;
      case 'styles':
        return <StylesView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <PresentationsView />;
    }
  };

  // 向导和预览模式不显示侧边栏
  const showSidebar = !['wizard', 'preview'].includes(currentView);

  return (
    <div className="min-h-screen bg-slate-900 flex">
      {showSidebar && <Sidebar />}
      <main
        className={cn(
          'flex-1 flex flex-col min-h-screen transition-all duration-300',
          showSidebar && !sidebarCollapsed && 'ml-0'
        )}
      >
        {renderView()}
      </main>
    </div>
  );
}

// 辅助函数
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
