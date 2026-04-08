/**
 * 创建向导视图
 */

'use client';

import { useEffect } from 'react';
import { useWizardStore, type WizardStep } from '@/stores/wizard-store';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Palette,
  FileText,
  Settings2,
  Cpu,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Loader2,
  X,
} from 'lucide-react';
import { StyleStep } from '../wizard/StyleStep';
import { DescriptionStep } from '../wizard/DescriptionStep';
import { ParamsStep } from '../wizard/ParamsStep';
import { ModelStep } from '../wizard/ModelStep';

import { OutlineStep } from '../wizard/OutlineStep';

const steps: { id: WizardStep; label: string; icon: typeof Palette }[] = [
  { id: 'style', label: '选择风格', icon: Palette },
  { id: 'description', label: '描述需求', icon: FileText },
  { id: 'params', label: '设置参数', icon: Settings2 },
  { id: 'model', label: '模型配置', icon: Cpu },
  { id: 'outline', label: '确认生成', icon: Sparkles },
];

export function WizardView() {
  const {
    currentStep,
    formData,
    isGenerating,
    generationError,
    generationProgress,
    loadDesignStyles,
    setStep,
    nextStep,
    prevStep,
    generate,
    reset,
  } = useWizardStore();

  const { goToPresentations } = useAppStore();

  // 进入向导时重置状态，确保每次新建都是干净的
  useEffect(() => {
    reset();
    loadDesignStyles();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 步骤验证
  const canProceed = () => {
    switch (currentStep) {
      case 'style':
        return formData.styleId !== null;
      case 'description':
        return formData.title.trim() !== '' && formData.description.trim() !== '';
      case 'params':
        return formData.slideCount > 0;
      case 'model':
        return formData.llmConfigId !== null;
      case 'outline':
        return true;
      default:
        return false;
    }
  };

  // 获取当前步骤索引
  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  // 渲染当前步骤内容
  const renderStepContent = () => {
    switch (currentStep) {
      case 'style':
        return <StyleStep />;
      case 'description':
        return <DescriptionStep />;
      case 'params':
        return <ParamsStep />;
      case 'model':
        return <ModelStep />;
      case 'outline':
        return <OutlineStep />;
      default:
        return null;
    }
  };

  const handleCancel = () => {
    reset();
    goToPresentations();
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* 头部 */}
      <div className="h-14 px-6 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-white">创建演示文稿</h1>
        </div>
      </div>

      {/* 步骤指示器 */}
      <div className="px-6 py-4 border-b border-white/10 bg-slate-900/30">
        <div className="flex items-center justify-center gap-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStepIndex > index;

            return (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => {
                    // 只能点击已完成的步骤
                    if (isCompleted || isActive) {
                      setStep(step.id);
                    }
                  }}
                  disabled={!isCompleted && !isActive}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                    isActive && 'bg-cyan-500/20 text-cyan-400',
                    isCompleted && 'text-cyan-400 hover:bg-white/5 cursor-pointer',
                    !isActive && !isCompleted && 'text-gray-500 cursor-not-allowed'
                  )}
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center',
                      isActive && 'bg-cyan-500 text-white',
                      isCompleted && 'bg-cyan-500/20',
                      !isActive && !isCompleted && 'bg-slate-800'
                    )}
                  >
                    {isCompleted ? (
                      <span className="text-sm">✓</span>
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className="text-sm hidden sm:inline">{step.label}</span>
                </button>

                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'w-8 h-0.5 mx-1',
                      isCompleted ? 'bg-cyan-500' : 'bg-slate-700'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 内容区 */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-3xl mx-auto">
          {renderStepContent()}
        </div>
      </div>

      {/* 错误提示 */}
      {generationError && (
        <div className="px-6 py-3 bg-red-500/10 border-t border-red-500/20">
          <p className="text-sm text-red-400 text-center">{generationError}</p>
        </div>
      )}

      {/* 生成进度 */}
      {isGenerating && (
        <div className="px-6 py-3 bg-cyan-500/10 border-t border-cyan-500/20">
          <div className="flex items-center justify-center gap-3">
            <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
            <p className="text-sm text-cyan-400">{generationProgress}</p>
          </div>
        </div>
      )}

      {/* 底部操作栏 */}
      <div className="h-16 px-6 flex items-center justify-between border-t border-white/10 bg-slate-900/50">
        <Button
          variant="outline"
          onClick={currentStepIndex === 0 ? handleCancel : prevStep}
          disabled={isGenerating}
          className="border-gray-700 text-gray-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {currentStepIndex === 0 ? '取消' : '上一步'}
        </Button>

        <div className="flex items-center gap-3">
          {currentStep === 'outline' ? (
            <Button
              onClick={generate}
              disabled={!canProceed() || isGenerating}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 min-w-[120px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  开始生成幻灯片
                </>
              )}
            </Button>
          ) : currentStep === 'model' ? (
            <Button
              onClick={useWizardStore.getState().generateOutlineAndNext}
              disabled={!canProceed() || isGenerating}
              className="bg-cyan-500 hover:bg-cyan-600 min-w-[120px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  生成大纲中...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  生成大纲
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={nextStep}
              disabled={!canProceed()}
              className="bg-cyan-500 hover:bg-cyan-600 min-w-[100px]"
            >
              下一步
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
