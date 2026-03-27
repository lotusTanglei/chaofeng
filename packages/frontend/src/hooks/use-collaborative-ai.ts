/**
 * useCollaborativeAI Hook
 *
 * 在React组件中使用协作AI系统
 */

'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { getGlobalAISystem } from '@/lib/collaborative-ai/coordinator';
import type { Suggestion } from '@/lib/collaborative-ai/suggestion-generator';
import type {
  UserAction,
  ActionDetail,
} from '@/lib/collaborative-ai/observer';

interface UseCollaborativeAIOptions {
  presentationId: string;
  enabled?: boolean;
  onActionExecute?: (suggestion: Suggestion, action: any) => void;
}

interface UseCollaborativeAIReturn {
  // 系统状态
  isActive: boolean;
  sessionDuration: number;

  // 建议
  suggestions: Suggestion[];

  // 动作记录方法
  recordEditText: (params: {
    elementId: string;
    oldText: string;
    newText: string;
  }) => void;
  recordChangeColor: (params: {
    elementId: string;
    property: string;
    oldColor: string;
    newColor: string;
  }) => void;
  recordResizeElement: (params: {
    elementId: string;
    oldSize: { width: number; height: number };
    newSize: { width: number; height: number };
  }) => void;
  recordMoveElement: (params: {
    elementId: string;
    oldPosition: { x: number; y: number };
    newPosition: { x: number; y: number };
  }) => void;
  recordAddElement: (params: {
    elementType: string;
    position: { x: number; y: number };
  }) => void;
  recordDeleteElement: (params: {
    elementId: string;
    elementType: string;
  }) => void;

  // 建议操作
  executeSuggestionAction: (suggestionId: string, actionId: string) => Promise<void>;
  dismissSuggestion: (suggestionId: string) => void;

  // 系统控制
  start: () => void;
  stop: () => void;
}

export function useCollaborativeAI({
  presentationId,
  enabled = true,
  onActionExecute,
}: UseCollaborativeAIOptions): UseCollaborativeAIReturn {
  const [isActive, setIsActive] = useState(false);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  const systemRef = useRef(getGlobalAISystem());
  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 启动系统
  const start = useCallback(() => {
    if (!enabled) return;

    const system = systemRef.current;

    // 启动系统
    system.start(presentationId);
    setIsActive(true);

    // 设置定时器更新会话时长
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
    }

    durationTimerRef.current = setInterval(() => {
      setSessionDuration(system.getObserver().getSessionDuration());
    }, 1000);

    // 监听建议
    const unsubscribe = system.onSuggestion((suggestion) => {
      setSuggestions(prev => [...prev, suggestion]);
    });

    // 监听操作执行
    if (onActionExecute) {
      system.onActionExecute(onActionExecute);
    }

    return () => {
      unsubscribe();
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
      }
    };
  }, [presentationId, enabled, onActionExecute]);

  // 停止系统
  const stop = useCallback(() => {
    const system = systemRef.current;

    system.stop();
    setIsActive(false);
    setSessionDuration(0);
    setSuggestions([]);

    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
    }
  }, []);

  // 组件挂载时启动
  useEffect(() => {
    if (enabled) {
      const cleanup = start();

      return () => {
        cleanup?.();
        stop();
      };
    }
  }, [enabled, start, stop]);

  // 动作记录方法
  const observer = systemRef.current.getObserver();

  const recordEditText = useCallback(
    (params: Parameters<typeof observer.recordEditText>[0]) => {
      observer.recordEditText(params);
    },
    [observer]
  );

  const recordChangeColor = useCallback(
    (params: Parameters<typeof observer.recordChangeColor>[0]) => {
      observer.recordChangeColor(params);
    },
    [observer]
  );

  const recordResizeElement = useCallback(
    (params: Parameters<typeof observer.recordResizeElement>[0]) => {
      observer.recordResizeElement(params);
    },
    [observer]
  );

  const recordMoveElement = useCallback(
    (params: Parameters<typeof observer.recordMoveElement>[0]) => {
      observer.recordMoveElement(params);
    },
    [observer]
  );

  const recordAddElement = useCallback(
    (params: Parameters<typeof observer.recordAddElement>[0]) => {
      observer.recordAddElement(params);
    },
    [observer]
  );

  const recordDeleteElement = useCallback(
    (params: Parameters<typeof observer.recordDeleteElement>[0]) => {
      observer.recordDeleteElement(params);
    },
    [observer]
  );

  // 建议操作
  const executeSuggestionAction = useCallback(async (suggestionId: string, actionId: string) => {
    await systemRef.current.executeSuggestionAction(suggestionId, actionId);
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  }, []);

  const dismissSuggestion = useCallback((suggestionId: string) => {
    systemRef.current.dismissSuggestion(suggestionId);
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  }, []);

  return {
    isActive,
    sessionDuration,
    suggestions,
    recordEditText,
    recordChangeColor,
    recordResizeElement,
    recordMoveElement,
    recordAddElement,
    recordDeleteElement,
    executeSuggestionAction,
    dismissSuggestion,
    start,
    stop,
  };
}

/**
 * 便捷Hook：用于编辑器组件
 *
 * 自动集成到常见的编辑器操作中
 */
export function useCollaborativeAIForEditor(options: {
  presentationId: string;
  enabled?: boolean;
  onUpdateComponent?: (componentId: string, updates: any) => Promise<void>;
}) {
  const ai = useCollaborativeAI(options);

  // 包装组件更新操作，自动记录AI动作
  const wrappedUpdateComponent = useCallback(
    async (componentId: string, updates: any) => {
      const oldData = {}; // 需要从上下文获取旧数据
      const newData = updates;

      // 记录颜色变化
      if (updates.color && oldData.color !== updates.color) {
        ai.recordChangeColor({
          elementId: componentId,
          property: 'color',
          oldColor: oldData.color || '#000000',
          newColor: updates.color,
        });
      }

      // 记录大小变化
      if (
        updates.width !== undefined ||
        updates.height !== undefined
      ) {
        ai.recordResizeElement({
          elementId: componentId,
          oldSize: {
            width: oldData.width || 100,
            height: oldData.height || 100,
          },
          newSize: {
            width: updates.width ?? oldData.width ?? 100,
            height: updates.height ?? oldData.height ?? 100,
          },
        });
      }

      // 记录位置变化
      if (updates.x !== undefined || updates.y !== undefined) {
        ai.recordMoveElement({
          elementId: componentId,
          oldPosition: {
            x: oldData.x || 0,
            y: oldData.y || 0,
          },
          newPosition: {
            x: updates.x ?? oldData.x ?? 0,
            y: updates.y ?? oldData.y ?? 0,
          },
        });
      }

      // 执行实际更新
      if (options.onUpdateComponent) {
        await options.onUpdateComponent(componentId, updates);
      }
    },
    [ai, options.onUpdateComponent]
  );

  return {
    ...ai,
    onUpdateComponent: wrappedUpdateComponent,
  };
}
