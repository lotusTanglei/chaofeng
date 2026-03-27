/**
 * 设计风格选择卡片组件
 */

'use client';

import { DesignStyle } from '@/lib/api';

interface StyleCardProps {
  style: DesignStyle;
  selected: boolean;
  onClick: () => void;
}

export function StyleCard({ style, selected, onClick }: StyleCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        relative p-6 rounded-lg border-2 transition-all duration-200
        ${
          selected
            ? 'border-cyan-500 bg-cyan-950/30 shadow-lg shadow-cyan-500/20'
            : 'border-gray-700 bg-gray-900/50 hover:border-gray-600 hover:bg-gray-800/50'
        }
      `}
    >
      <div className="space-y-4">
        {/* 风格预览 */}
        <div
          className="h-32 rounded-lg"
          style={{
            background: style.colorPalette.background,
            border: `2px solid ${style.colorPalette.primary}`,
          }}
        >
          <div className="h-full flex items-center justify-center">
            <h3
              className="text-2xl font-bold"
              style={{ color: style.colorPalette.text }}
            >
              标题
            </h3>
          </div>
        </div>

        {/* 风格信息 */}
        <div className="text-left">
          <h4 className="text-lg font-semibold text-white mb-2">
            {style.name}
          </h4>
          <p className="text-sm text-gray-400 line-clamp-2">
            {style.description}
          </p>
        </div>

        {/* 标签 */}
        <div className="flex flex-wrap gap-2">
          <span className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300">
            {style.category}
          </span>
        </div>
      </div>

      {/* 选中标记 */}
      {selected && (
        <div className="absolute top-3 right-3">
          <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010-1.414l-8-8a1 1 0 00-1.414 0l-8 8a1 1 0 001.414 0l8-8a1 1 0 00-1.414-1.414l-8 8a1 1 0 00-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
      )}
    </button>
  );
}
