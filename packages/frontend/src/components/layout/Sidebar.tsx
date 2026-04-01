/**
 * 侧边栏导航组件
 */

'use client';

import { useAppStore } from '@/stores/app-store';
import { cn } from '@/lib/utils';
import {
  Presentation,
  Palette,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = [
  {
    id: 'presentations' as const,
    label: '演示文稿',
    icon: Presentation,
  },
  {
    id: 'styles' as const,
    label: '风格管理',
    icon: Palette,
  },
  {
    id: 'settings' as const,
    label: '设置',
    icon: Settings,
  },
];

export function Sidebar() {
  const { currentView, sidebarCollapsed, setView, toggleSidebar } = useAppStore();

  return (
    <aside
      className={cn(
        'flex flex-col bg-slate-900 border-r border-white/10 transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            <span className="font-bold text-white">CHAOFENG</span>
          </div>
        )}
        {sidebarCollapsed && <Sparkles className="w-6 h-6 text-cyan-400 mx-auto" />}
      </div>

      {/* 新建按钮 */}
      <div className="p-3">
        <Button
          onClick={() => {
            const { goToWizard } = useAppStore.getState();
            goToWizard();
          }}
          className={cn(
            'w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600',
            sidebarCollapsed && 'px-2'
          )}
        >
          {sidebarCollapsed ? (
            <Sparkles className="w-4 h-4" />
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              新建演示文稿
            </>
          )}
        </Button>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                isActive
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white',
                sidebarCollapsed && 'justify-center px-2'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && <span className="text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* 折叠按钮 */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center py-2 text-gray-500 hover:text-white transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>
    </aside>
  );
}
