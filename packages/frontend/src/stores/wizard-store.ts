/**
 * 创建向导状态管理
 */

import { create } from 'zustand';
import { apiClient } from '@/lib/api';
import { aiAPI, designStyleAPI, type DesignStyle } from '@/lib/api';
import { useAppStore } from './app-store';

export type WizardStep = 'style' | 'description' | 'params' | 'model';

// LLM配置接口
export interface LLMConfig {
  id: string;
  name: string;
  provider: string;
  baseURL: string;
  model: string;
  isDefault: boolean;
  hasApiKey: boolean;
}

interface WizardFormData {
  // Step 1: 风格
  styleId: string | null;

  // Step 2: 描述
  title: string;
  description: string;

  // Step 3: 参数
  slideCount: number;
  presentationType: string;
  targetAudience: string;
  duration: number;

  // Step 4: 模型
  llmConfigId: string | null;
}

interface WizardState {
  // 当前步骤
  currentStep: WizardStep;

  // 表单数据
  formData: WizardFormData;

  // 可用的设计风格
  designStyles: DesignStyle[];
  isLoadingStyles: boolean;

  // 可用的LLM配置
  llmConfigs: LLMConfig[];
  isLoadingLLMConfigs: boolean;

  // 生成状态
  isGenerating: boolean;
  generationError: string | null;
  generatedPresentationId: string | null;

  // 进度信息
  generationProgress: string;

  // 操作
  loadDesignStyles: () => Promise<void>;
  loadLLMConfigs: () => Promise<void>;
  setStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (data: Partial<WizardFormData>) => void;
  generate: () => Promise<void>;
  reset: () => void;
}

const initialFormData: WizardFormData = {
  styleId: null,
  title: '',
  description: '',
  slideCount: 5,
  presentationType: '产品介绍',
  targetAudience: '通用',
  duration: 15,
  llmConfigId: null,
};

const stepOrder: WizardStep[] = ['style', 'description', 'params', 'model'];

export const useWizardStore = create<WizardState>((set, get) => ({
  currentStep: 'style',
  formData: { ...initialFormData },
  designStyles: [],
  isLoadingStyles: false,
  llmConfigs: [],
  isLoadingLLMConfigs: false,
  isGenerating: false,
  generationError: null,
  generatedPresentationId: null,
  generationProgress: '',

  loadDesignStyles: async () => {
    set({ isLoadingStyles: true });
    try {
      const styles = await designStyleAPI.getAll();
      set({ designStyles: styles, isLoadingStyles: false });

      // 如果有风格且还没选择，默认选第一个
      if (styles.length > 0 && !get().formData.styleId) {
        set({ formData: { ...get().formData, styleId: styles[0].id } });
      }
    } catch (error) {
      console.error('加载设计风格失败:', error);
      set({ isLoadingStyles: false });
    }
  },

  loadLLMConfigs: async () => {
    set({ isLoadingLLMConfigs: true });
    try {
      const response = await apiClient.get<LLMConfig[]>('/llm-configs');
      const configs = response.data;
      set({ llmConfigs: configs, isLoadingLLMConfigs: false });

      // 如果有配置且还没选择，默认选第一个或者是默认配置
      if (configs.length > 0 && !get().formData.llmConfigId) {
        const defaultConfig = configs.find(c => c.isDefault) || configs[0];
        set({ formData: { ...get().formData, llmConfigId: defaultConfig.id } });
      }
    } catch (error) {
      console.error('加载LLM配置失败:', error);
      set({ isLoadingLLMConfigs: false });
    }
  },

  setStep: (step) => set({ currentStep: step }),

  nextStep: () => {
    const current = get().currentStep;
    const currentIndex = stepOrder.indexOf(current);
    if (currentIndex < stepOrder.length - 1) {
      set({ currentStep: stepOrder[currentIndex + 1] });
    }
  },

  prevStep: () => {
    const current = get().currentStep;
    const currentIndex = stepOrder.indexOf(current);
    if (currentIndex > 0) {
      set({ currentStep: stepOrder[currentIndex - 1] });
    }
  },

  updateFormData: (data) => {
    set({ formData: { ...get().formData, ...data } });
  },

  generate: async () => {
    const { formData, llmConfigs } = get();

    if (!formData.styleId) {
      set({ generationError: '请选择设计风格' });
      return;
    }

    if (!formData.title.trim()) {
      set({ generationError: '请输入演示文稿标题' });
      return;
    }

    if (!formData.description.trim()) {
      set({ generationError: '请输入演示文稿描述' });
      return;
    }

    if (!formData.llmConfigId) {
      set({ generationError: '请选择 AI 模型配置' });
      return;
    }

    // 获取选中的LLM配置
    const selectedConfig = llmConfigs.find(c => c.id === formData.llmConfigId);
    if (!selectedConfig) {
      set({ generationError: '选择的 AI 模型配置不存在' });
      return;
    }

    set({
      isGenerating: true,
      generationError: null,
      generationProgress: '正在准备生成...'
    });

    try {
      set({ generationProgress: '正在调用 AI 生成演示文稿...' });

      const result = await aiAPI.generatePresentation({
        title: formData.title,
        description: formData.description,
        prompt: formData.description,
        styleId: formData.styleId!,
        slideCount: formData.slideCount,
        llmConfigId: formData.llmConfigId,
        context: {
          presentationType: formData.presentationType,
          targetAudience: formData.targetAudience,
          duration: formData.duration,
        },
      });

      set({
        isGenerating: false,
        generatedPresentationId: result.id,
        generationProgress: '生成完成！',
      });

      // 跳转到预览
      useAppStore.getState().goToPreview(result.id);

    } catch (error: any) {
      console.error('生成演示文稿失败:', error);
      set({
        isGenerating: false,
        generationError: error.message || '生成失败，请重试',
        generationProgress: '',
      });
    }
  },

  reset: () => {
    set({
      currentStep: 'style',
      formData: { ...initialFormData },
      isGenerating: false,
      generationError: null,
      generatedPresentationId: null,
      generationProgress: '',
    });
  },
}));
