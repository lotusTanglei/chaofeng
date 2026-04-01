/**
 * 向导步骤2: 描述需求
 */

'use client';

import { useWizardStore } from '@/stores/wizard-store';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function DescriptionStep() {
  const { formData, updateFormData } = useWizardStore();

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">描述你的演示文稿</h2>
        <p className="text-gray-400">详细描述你的需求，AI 会根据描述生成演示文稿</p>
      </div>

      <div className="space-y-6">
        {/* 标题 */}
        <div className="space-y-2">
          <Label htmlFor="title" className="text-white">
            演示文稿标题 <span className="text-red-400">*</span>
          </Label>
          <Input
            id="title"
            placeholder="例如：2024年度工作总结报告"
            value={formData.title}
            onChange={(e) => updateFormData({ title: e.target.value })}
            className="bg-slate-900/50 border-white/10 text-white placeholder:text-gray-500 focus:border-cyan-500"
          />
        </div>

        {/* 详细描述 */}
        <div className="space-y-2">
          <Label htmlFor="description" className="text-white">
            详细描述 <span className="text-red-400">*</span>
          </Label>
          <Textarea
            id="description"
            placeholder="描述你想要的演示文稿内容、风格、重点等...&#10;&#10;例如：这是一个面向投资人的产品发布会演示，需要突出产品的核心优势、市场前景和商业模式。风格要专业、现代，使用科技感的配色。"
            value={formData.description}
            onChange={(e) => updateFormData({ description: e.target.value })}
            rows={8}
            className="bg-slate-900/50 border-white/10 text-white placeholder:text-gray-500 focus:border-cyan-500 resize-none"
          />
          <p className="text-sm text-gray-500">
            提示：描述越详细，AI 生成的效果越好
          </p>
        </div>

        {/* 快捷提示 */}
        <div className="p-4 rounded-lg bg-slate-800/50 border border-white/10">
          <h4 className="text-sm font-medium text-white mb-3">💡 描述建议</h4>
          <ul className="text-sm text-gray-400 space-y-2">
            <li>• 说明演示的目的和场合</li>
            <li>• 列出想要包含的主要内容</li>
            <li>• 描述期望的视觉风格</li>
            <li>• 提及关键信息或数据</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
