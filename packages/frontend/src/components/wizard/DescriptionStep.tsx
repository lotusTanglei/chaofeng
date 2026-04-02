/**
 * 向导步骤2: 描述需求
 */

'use client';

import { useState } from 'react';
import { useWizardStore } from '@/stores/wizard-store';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { aiAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Loader2, Eye, Edit2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export function DescriptionStep() {
  const { formData, updateFormData } = useWizardStore();
  const { toast } = useToast();
  const [isBeautifying, setIsBeautifying] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const handleBeautify = async () => {
    if (!formData.description.trim()) {
      toast({
        title: '请先输入描述',
        variant: 'destructive',
      });
      return;
    }

    setIsBeautifying(true);
    try {
      const result = await aiAPI.beautifyStyleDescription(formData.description);
      if (result.success) {
        updateFormData({ description: result.content });
        setPreviewMode(true);
        toast({ title: '优化成功', description: '描述已格式化为 Markdown，便于 AI 理解' });
      }
    } catch (error) {
      console.error('优化失败:', error);
      toast({
        title: '优化失败',
        description: '无法优化描述，请检查 LLM 配置',
        variant: 'destructive',
      });
    } finally {
      setIsBeautifying(false);
    }
  };

  // 检测是否是 Markdown 格式（AI 优化后的内容）
  const isMarkdown = formData.description.includes('##') ||
                   formData.description.includes('**') ||
                   formData.description.includes('- ') ||
                   formData.description.includes('* ');

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white mb-1">描述你的演示文稿</h2>
        <p className="text-sm text-gray-400">详细描述你的需求，AI 会根据描述生成演示文稿</p>
      </div>

      <div className="space-y-4">
        {/* 标题 */}
        <div className="space-y-1.5">
          <Label htmlFor="title" className="text-sm text-white">
            演示文稿标题 <span className="text-red-400">*</span>
          </Label>
          <Input
            id="title"
            placeholder="例如：2024年度工作总结报告"
            value={formData.title}
            onChange={(e) => updateFormData({ title: e.target.value })}
            className="h-9 bg-slate-900/50 border-white/10 text-white placeholder:text-gray-500 focus:border-cyan-500"
          />
        </div>

        {/* 详细描述 */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="description" className="text-sm text-white">
              详细描述 <span className="text-red-400">*</span>
            </Label>
            <div className="flex gap-2">
              {isMarkdown && (
                <Button
                  onClick={() => setPreviewMode(!previewMode)}
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-gray-400 hover:text-gray-300 hover:bg-white/5"
                >
                  {previewMode ? (
                    <>
                      <Edit2 className="w-3 h-3 mr-1" />
                      编辑模式
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3 mr-1" />
                      预览模式
                    </>
                  )}
                </Button>
              )}
              <Button
                onClick={handleBeautify}
                disabled={isBeautifying || !formData.description.trim()}
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
              >
                {isBeautifying ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3 mr-1" />
                )}
                AI 优化
              </Button>
            </div>
          </div>

          {/* 显示 Markdown 预览或编辑器 */}
          {previewMode && isMarkdown ? (
            <div className="w-full min-h-[150px] max-h-[300px] overflow-y-auto rounded-lg border border-white/10 bg-slate-900/50 p-4">
              <div className="prose prose-invert prose-sm max-w-none text-gray-200">
                <ReactMarkdown>
                  {formData.description}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <Textarea
              id="description"
              placeholder="描述你想要的演示文稿内容、风格、重点等...&#10;&#10;例如：这是一个面向投资人的产品发布会演示，需要突出产品的核心优势、市场前景和商业模式。风格要专业、现代，使用科技感的配色。"
              value={formData.description}
              onChange={(e) => {
                updateFormData({ description: e.target.value });
                // 切换到编辑模式
                if (previewMode) setPreviewMode(false);
              }}
              rows={6}
              className="bg-slate-900/50 border-white/10 text-white placeholder:text-gray-500 focus:border-cyan-500 resize-none text-sm"
            />
          )}

          <p className="text-xs text-gray-500">
            提示：描述越详细，AI 生成的效果越好。点击"AI 优化"可格式化描述为 Markdown，便于 AI 理解。
          </p>
        </div>

        {/* 快捷提示 */}
        <div className="p-3 rounded-lg bg-slate-800/50 border border-white/5">
          <h4 className="text-xs font-medium text-white mb-2">💡 描述建议</h4>
          <ul className="text-xs text-gray-400 space-y-1">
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
