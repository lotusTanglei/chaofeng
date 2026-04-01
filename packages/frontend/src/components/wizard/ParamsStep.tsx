/**
 * 向导步骤3: 设置参数
 */

'use client';

import { useWizardStore } from '@/stores/wizard-store';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const presentationTypes = [
  { value: 'product', label: '产品介绍' },
  { value: 'technical', label: '技术分享' },
  { value: 'business', label: '商业计划' },
  { value: 'report', label: '工作汇报' },
  { value: 'education', label: '教学培训' },
  { value: 'marketing', label: '营销推广' },
  { value: 'other', label: '其他' },
];

const audienceTypes = [
  { value: 'general', label: '通用受众' },
  { value: 'investors', label: '投资人' },
  { value: 'customers', label: '客户' },
  { value: 'team', label: '团队成员' },
  { value: 'technical', label: '技术人员' },
  { value: 'executives', label: '管理层' },
  { value: 'students', label: '学生' },
];

const durationOptions = [
  { value: 5, label: '5 分钟（闪电演讲）' },
  { value: 10, label: '10 分钟（简短介绍）' },
  { value: 15, label: '15 分钟（标准演讲）' },
  { value: 20, label: '20 分钟（深度分享）' },
  { value: 30, label: '30 分钟（详细报告）' },
  { value: 45, label: '45 分钟（完整演示）' },
];

export function ParamsStep() {
  const { formData, updateFormData } = useWizardStore();

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">设置参数</h2>
        <p className="text-gray-400">配置演示文稿的基本参数</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 幻灯片数量 */}
        <div className="space-y-3">
          <Label className="text-white">幻灯片数量</Label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="3"
              max="20"
              value={formData.slideCount}
              onChange={(e) => updateFormData({ slideCount: parseInt(e.target.value) })}
              className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <span className="text-2xl font-bold text-cyan-400 w-12 text-center">
              {formData.slideCount}
            </span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>3 页</span>
            <span>20 页</span>
          </div>
        </div>

        {/* 演示类型 */}
        <div className="space-y-3">
          <Label className="text-white">演示类型</Label>
          <select
            value={formData.presentationType}
            onChange={(e) => updateFormData({ presentationType: e.target.value })}
            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-white/10 text-white focus:border-cyan-500 focus:outline-none"
          >
            {presentationTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* 目标受众 */}
        <div className="space-y-3">
          <Label className="text-white">目标受众</Label>
          <select
            value={formData.targetAudience}
            onChange={(e) => updateFormData({ targetAudience: e.target.value })}
            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-white/10 text-white focus:border-cyan-500 focus:outline-none"
          >
            {audienceTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* 演讲时长 */}
        <div className="space-y-3">
          <Label className="text-white">演讲时长</Label>
          <div className="space-y-2">
            {durationOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => updateFormData({ duration: option.value })}
                className={cn(
                  'w-full px-4 py-2 rounded-lg text-left text-sm transition-colors',
                  formData.duration === option.value
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500'
                    : 'bg-slate-800/50 text-gray-300 border border-transparent hover:bg-slate-800'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 参数摘要 */}
      <div className="mt-8 p-4 rounded-lg bg-slate-800/50 border border-white/10">
        <h4 className="text-sm font-medium text-white mb-3">参数摘要</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">幻灯片</span>
            <p className="text-cyan-400 font-medium">{formData.slideCount} 页</p>
          </div>
          <div>
            <span className="text-gray-500">类型</span>
            <p className="text-white">
              {presentationTypes.find((t) => t.value === formData.presentationType)?.label || '未设置'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">受众</span>
            <p className="text-white">
              {audienceTypes.find((t) => t.value === formData.targetAudience)?.label || '未设置'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">时长</span>
            <p className="text-white">{formData.duration} 分钟</p>
          </div>
        </div>
      </div>
    </div>
  );
}
