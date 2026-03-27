/**
 * AI建议气泡组件
 *
 * 非侵入式地显示AI建议
 */

'use client';

import { useState } from 'react';
import { Lightbulb, X, Sparkles, CheckCircle, AlertTriangle } from 'lucide-react';
import type { Suggestion } from '@/lib/collaborative-ai/suggestion-generator';
import { Button } from '@/components/ui/button';

interface SuggestionBubbleProps {
  suggestion: Suggestion;
  onActionClick: (actionId: string) => void;
  onDismiss: () => void;
}

export function SuggestionBubble({
  suggestion,
  onActionClick,
  onDismiss,
}: SuggestionBubbleProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const getIcon = () => {
    switch (suggestion.type) {
      case 'optimization':
        return <Sparkles className="w-4 h-4" />;
      case 'consistency':
        return <CheckCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getPriorityColor = () => {
    switch (suggestion.priority) {
      case 'high':
        return 'from-orange-500 to-red-500';
      case 'medium':
        return 'from-blue-500 to-cyan-500';
      case 'low':
        return 'from-gray-500 to-slate-500';
    }
  };

  const handleActionClick = (actionId: string) => {
    setSelectedAction(actionId);
    onActionClick(actionId);
  };

  if (isExpanded) {
    return (
      <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 duration-300">
        <div className="cyber-panel rounded-lg shadow-2xl border border-cyan-500/30 max-w-md">
          {/* 头部 */}
          <div className="flex items-start gap-3 p-4 border-b border-cyan-500/20">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${getPriorityColor()}`}>
              {getIcon()}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm">{suggestion.message}</h3>
              <p className="text-xs text-gray-400 mt-1">
                {suggestion.explanation}
              </p>
            </div>
            <button
              onClick={() => {
                setIsExpanded(false);
                onDismiss();
              }}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 建议操作 */}
          <div className="p-4 space-y-2">
            {suggestion.actions.map(action => (
              <button
                key={action.id}
                onClick={() => handleActionClick(action.id)}
                className="w-full text-left p-3 rounded-lg border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="font-medium text-sm group-hover:text-cyan-400 transition-colors">
                      {action.label}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {action.description}
                    </div>
                  </div>
                  {action.requiresPreview && (
                    <div className="text-xs text-cyan-400 border border-cyan-500/30 px-2 py-1 rounded">
                      预览
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* 预览区域（如果有） */}
          {suggestion.preview && selectedAction && (
            <div className="p-4 border-t border-cyan-500/20 bg-cyan-950/20">
              <div className="text-xs text-gray-400 mb-2">预览效果：</div>
              <div className="text-sm">{suggestion.preview.description}</div>
            </div>
          )}

          {/* 置信度指示 */}
          <div className="px-4 py-2 bg-black/20 text-xs text-gray-500 flex items-center justify-between">
            <span>AI置信度: {Math.round(suggestion.context.confidence * 100)}%</span>
            <span className="text-gray-600">
              由 {suggestion.context.triggeredBy} 触发
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 折叠状态（气泡）
  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 duration-300">
      <button
        onClick={() => setIsExpanded(true)}
        className={`
          cyber-panel rounded-full shadow-lg border px-4 py-3
          flex items-center gap-3 hover:scale-105 transition-transform
          ${
            suggestion.priority === 'high'
              ? 'border-orange-500/50 animate-pulse'
              : 'border-cyan-500/30'
          }
        `}
      >
        <div className={`p-2 rounded-full bg-gradient-to-br ${getPriorityColor()}`}>
          {getIcon()}
        </div>
        <div className="text-left">
          <div className="text-sm font-medium">{suggestion.message}</div>
          <div className="text-xs text-gray-400">点击查看建议</div>
        </div>
      </button>
    </div>
  );
}

/**
 * AI建议管理器组件
 *
 * 管理多个建议的显示
 */
interface SuggestionManagerProps {
  suggestions: Suggestion[];
  onActionExecute: (suggestionId: string, actionId: string) => Promise<void>;
}

export function SuggestionManager({
  suggestions,
  onActionExecute,
}: SuggestionManagerProps) {
  const [activeSuggestion, setActiveSuggestion] = useState<Suggestion | null>(
    null
  );
  const [executing, setExecuting] = useState<string | null>(null);

  // 只显示最新的建议
  const latestSuggestion = suggestions[suggestions.length - 1];

  if (!latestSuggestion || activeSuggestion?.id !== latestSuggestion.id) {
    // 如果有新建议，自动设为活跃
    if (latestSuggestion && !activeSuggestion) {
      setActiveSuggestion(latestSuggestion);
    }
  }

  const handleActionClick = async (actionId: string) => {
    if (!latestSuggestion) return;

    setExecuting(actionId);

    try {
      await onActionExecute(latestSuggestion.id, actionId);
      setActiveSuggestion(null); // 执行后关闭
    } catch (error) {
      console.error('[Suggestion] 执行失败:', error);
    } finally {
      setExecuting(null);
    }
  };

  if (!activeSuggestion) return null;

  return (
    <SuggestionBubble
      suggestion={activeSuggestion}
      onActionClick={handleActionClick}
      onDismiss={() => setActiveSuggestion(null)}
    />
  );
}
