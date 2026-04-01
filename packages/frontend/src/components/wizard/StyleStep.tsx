/**
 * 向导步骤1: 选择风格
 */

'use client';

import { useWizardStore } from '@/stores/wizard-store';
import { cn } from '@/lib/utils';
import { Loader2, Palette } from 'lucide-react';

export function StyleStep() {
  const { formData, designStyles, isLoadingStyles, updateFormData } = useWizardStore();

  if (isLoadingStyles) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
        <p className="text-gray-400">加载设计风格中...</p>
      </div>
    );
  }

  if (designStyles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-4">
          <Palette className="w-10 h-10 text-gray-600" />
        </div>
        <p className="text-gray-400 mb-4">暂无设计风格</p>
        <p className="text-sm text-gray-500">请先在风格管理中创建设计风格</p>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">选择设计风格</h2>
        <p className="text-gray-400">选择一个风格作为演示文稿的基础</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {designStyles.map((style) => {
          const isSelected = formData.styleId === style.id;

          return (
            <button
              key={style.id}
              onClick={() => updateFormData({ styleId: style.id })}
              className={cn(
                'group relative p-4 rounded-xl border transition-all text-left',
                isSelected
                  ? 'border-cyan-500 bg-cyan-500/10'
                  : 'border-white/10 bg-slate-900/50 hover:border-white/30'
              )}
            >
              {/* 预览区 */}
              <div
                className="aspect-video rounded-lg mb-3 overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${style.colorPalette?.primary || '#1a1a1a'}20, ${style.colorPalette?.secondary || '#333'}20)`,
                }}
              >
                <div
                  className="w-full h-full flex items-center justify-center p-4"
                  style={{
                    fontFamily: style.typography?.headingFont || 'inherit',
                    color: style.colorPalette?.primary || '#fff',
                  }}
                >
                  <div className="text-center">
                    <div
                      className="text-2xl font-bold mb-1"
                      style={{ color: style.colorPalette?.primary }}
                    >
                      Aa
                    </div>
                    <div
                      className="text-sm"
                      style={{ color: style.colorPalette?.secondary }}
                    >
                      示例文本
                    </div>
                  </div>
                </div>
              </div>

              {/* 信息 */}
              <h3 className="font-semibold text-white mb-1">{style.name}</h3>
              <p className="text-sm text-gray-400 line-clamp-2">{style.description}</p>

              {/* 选中标记 */}
              {isSelected && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              )}

              {/* 分类标签 */}
              {style.category && (
                <span className="absolute top-2 left-2 px-2 py-0.5 text-xs bg-slate-800 text-gray-400 rounded">
                  {style.category}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
