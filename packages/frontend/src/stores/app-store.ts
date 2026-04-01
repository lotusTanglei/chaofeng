/**
 * 全局应用状态管理
 * 控制单页应用的视图切换
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 视图类型
export type AppView =
  | 'presentations'    // 演示文稿列表
  | 'wizard'           // 创建向导
  | 'preview'          // 预览模式
  | 'editor'           // 编辑器
  | 'styles'           // 风格管理
  | 'settings';        // 设置

// 向导步骤
export type WizardStep = 'style' | 'description' | 'params' | 'model';

interface AppState {
  // 当前视图
  currentView: AppView;

  // 侧边栏状态
  sidebarCollapsed: boolean;

  // 向导状态
  wizardStep: WizardStep;

  // 当前操作的演示文稿 ID
  currentPresentationId: string | null;

  // 视图切换
  setView: (view: AppView) => void;

  // 侧边栏切换
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // 向导步骤
  setWizardStep: (step: WizardStep) => void;

  // 设置当前演示文稿
  setCurrentPresentation: (id: string | null) => void;

  // 快捷操作
  goToWizard: () => void;
  goToEditor: (presentationId: string) => void;
  goToPreview: (presentationId: string) => void;
  goToPresentations: () => void;
  goToStyles: () => void;
  goToSettings: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // 初始状态
      currentView: 'presentations',
      sidebarCollapsed: false,
      wizardStep: 'style',
      currentPresentationId: null,

      // 操作
      setView: (view) => set({ currentView: view }),

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      setWizardStep: (step) => set({ wizardStep: step }),

      setCurrentPresentation: (id) => set({ currentPresentationId: id }),

      // 快捷操作
      goToWizard: () => set({ currentView: 'wizard', wizardStep: 'style' }),
      goToEditor: (presentationId) => set({
        currentView: 'editor',
        currentPresentationId: presentationId
      }),
      goToPreview: (presentationId) => set({
        currentView: 'preview',
        currentPresentationId: presentationId
      }),
      goToPresentations: () => set({ currentView: 'presentations', currentPresentationId: null }),
      goToStyles: () => set({ currentView: 'styles' }),
      goToSettings: () => set({ currentView: 'settings' }),
    }),
    {
      name: 'chaofeng-app-store',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
