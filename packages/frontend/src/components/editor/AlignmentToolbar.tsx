'use client';

import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, AlignVerticalSpaceAround, AlignHorizontalDistributeCenter, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AlignmentType, DistributionType } from '@/lib/alignment-utils';

interface AlignmentToolbarProps {
  onAlign: (type: AlignmentType) => void;
  onDistribute: (type: DistributionType) => void;
  canAlign: boolean;
  canDistribute: boolean;
  className?: string;
}

export function AlignmentToolbar({
  onAlign,
  onDistribute,
  canAlign,
  canDistribute,
  className,
}: AlignmentToolbarProps) {
  return (
    <div className={cn('cyber-panel p-2 rounded-lg', className)}>
      <div className="flex items-center gap-1">
        {/* 对齐工具 */}
        <div className="flex items-center gap-1 pr-2 border-r" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <span className="text-xs text-gray-400 px-1">对齐</span>

          <button
            onClick={() => onAlign('align-left')}
            disabled={!canAlign}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="左对齐"
          >
            <AlignLeft size={16} />
          </button>

          <button
            onClick={() => onAlign('align-center')}
            disabled={!canAlign}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="水平居中"
          >
            <AlignCenter size={16} />
          </button>

          <button
            onClick={() => onAlign('align-right')}
            disabled={!canAlign}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="右对齐"
          >
            <AlignRight size={16} />
          </button>

          <button
            onClick={() => onAlign('align-top')}
            disabled={!canAlign}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="顶对齐"
          >
            <Layout size={16} className="rotate-90" />
          </button>

          <button
            onClick={() => onAlign('align-middle')}
            disabled={!canAlign}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="垂直居中"
          >
            <AlignVerticalSpaceAround size={16} className="rotate-90" />
          </button>

          <button
            onClick={() => onAlign('align-bottom')}
            disabled={!canAlign}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="底对齐"
          >
            <Layout size={16} className="-rotate-90" />
          </button>
        </div>

        {/* 分布工具 */}
        <div className="flex items-center gap-1 pl-2">
          <span className="text-xs text-gray-400 px-1">分布</span>

          <button
            onClick={() => onDistribute('distribute-horizontal')}
            disabled={!canDistribute}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="水平分布"
          >
            <AlignHorizontalDistributeCenter size={16} />
          </button>

          <button
            onClick={() => onDistribute('distribute-vertical')}
            disabled={!canDistribute}
            className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="垂直分布"
          >
            <AlignHorizontalDistributeCenter size={16} className="rotate-90" />
          </button>
        </div>
      </div>
    </div>
  );
}
