/**
 * 向导步骤4: 确认生成
 */

'use client';

import { useEffect } from 'react';
import { useWizardStore } from '@/stores/wizard-store';
import { cn } from '@/lib/utils';
import { Check, Cpu, Settings, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/stores/app-store';

const presentationTypeLabels: Record<string, string> = {
  product: '产品介绍',
  technical: '技术分享',
  business: '商业计划',
  report: '工作汇报',
  education: '教学培训',
  marketing: '营销推广',
  other: '其他',
};

const audienceLabels: Record<string, string> = {
  general: '通用受众',
  investors: '投资人',
  customers: '客户',
  team: '团队成员',
  technical: '技术人员',
  executives: '管理层',
  students: '学生',
};

const providerLabels: Record<string, string> = {
  anthropic: 'Anthropic (Claude)',
  openai: 'OpenAI',
  deepseek: 'DeepSeek (深度求索)',
  glm: 'GLM (智谱AI)',
  moonshot: 'Moonshot (月之暗面)',
  qwen: '通义千问 (阿里云)',
  ollama: 'Ollama (本地)',
  custom: '自定义',
};

export function ModelStep() {
  const { formData, designStyles, llmConfigs, isLoadingLLMConfigs, loadLLMConfigs, updateFormData } = useWizardStore();
  const { goToSettings } = useAppStore();

  // 加载LLM配置
  useEffect(() => {
    if (llmConfigs.length === 0) {
      loadLLMConfigs();
    }
  }, [loadLLMConfigs, llmConfigs.length]);

  const selectedStyle = designStyles.find((s) => s.id === formData.styleId);

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">确认生成</h2>
        <p className="text-gray-400">检查配置并选择 AI 模型开始生成</p>
      </div>

      {/* 配置摘要 */}
      <div className="p-6 rounded-xl bg-slate-800/50 border border-white/10 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">配置摘要</h3>

        <div className="space-y-4">
          {/* 风格 */}
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <span className="text-gray-400">设计风格</span>
            <div className="flex items-center gap-2">
              {selectedStyle && (
                <div
                  className="w-4 h-4 rounded"
                  style={{ background: selectedStyle.colorPalette?.primary || '#666' }}
                />
              )}
              <span className="text-white font-medium">{selectedStyle?.name || '未选择'}</span>
            </div>
          </div>

          {/* 标题 */}
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <span className="text-gray-400">标题</span>
            <span className="text-white font-medium max-w-[60%] text-right truncate">
              {formData.title}
            </span>
          </div>

          {/* 页数 */}
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <span className="text-gray-400">幻灯片数量</span>
            <span className="text-cyan-400 font-medium">{formData.slideCount} 页</span>
          </div>

          {/* 类型 */}
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <span className="text-gray-400">演示类型</span>
            <span className="text-white">
              {presentationTypeLabels[formData.presentationType] || formData.presentationType}
            </span>
          </div>

          {/* 受众 */}
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <span className="text-gray-400">目标受众</span>
            <span className="text-white">
              {audienceLabels[formData.targetAudience] || formData.targetAudience}
            </span>
          </div>

          {/* 时长 */}
          <div className="flex items-center justify-between py-3">
            <span className="text-gray-400">演讲时长</span>
            <span className="text-white">{formData.duration} 分钟</span>
          </div>
        </div>
      </div>

      {/* AI 模型选择 */}
      <div className="p-6 rounded-xl bg-slate-800/50 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            AI 模型
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={goToSettings}
            className="border-gray-700 text-gray-300"
          >
            <Settings className="w-4 h-4 mr-1" />
            管理配置
          </Button>
        </div>

        {isLoadingLLMConfigs ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
        ) : llmConfigs.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center mx-auto mb-4">
              <Cpu className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-400 mb-2">还没有配置 AI 模型</p>
            <p className="text-gray-500 text-sm mb-4">支持 DeepSeek、GLM、通义千问等国产大模型</p>
            <Button
              onClick={goToSettings}
              className="bg-cyan-500 hover:bg-cyan-600"
            >
              前往设置添加配置
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {llmConfigs.map((config) => (
              <button
                key={config.id}
                onClick={() => updateFormData({ llmConfigId: config.id })}
                className={cn(
                  'w-full p-4 rounded-lg border text-left transition-colors',
                  formData.llmConfigId === config.id
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-white/10 bg-slate-900/50 hover:border-white/30'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{config.name}</span>
                      {config.isDefault && (
                        <span className="px-1.5 py-0.5 text-xs bg-cyan-500/20 text-cyan-400 rounded">默认</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-400">
                      {providerLabels[config.provider] || config.provider} · {config.model}
                    </div>
                  </div>
                  {formData.llmConfigId === config.id && (
                    <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 提示 */}
      <div className="mt-6 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
        <p className="text-sm text-cyan-400">
          💡 生成过程可能需要 30-60 秒，请耐心等待。生成完成后将自动跳转到预览页面。
        </p>
      </div>
    </div>
  );
}
