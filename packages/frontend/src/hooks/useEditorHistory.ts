import { useCallback, useRef, useState } from 'react';
import { Slide } from '@/types/slide';

export interface EditorHistoryItem {
  slides: Slide[];
  timestamp: number;
  description: string;
}

interface UseEditorHistoryOptions {
  maxSize?: number;
  debounceTime?: number;
}

export function useEditorHistory(options: UseEditorHistoryOptions = {}) {
  const { maxSize = 50, debounceTime = 500 } = options;

  const [history, setHistory] = useState<EditorHistoryItem[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingStateRef = useRef<Slide[] | null>(null);

  // 添加新的历史记录
  const addToHistory = useCallback((slides: Slide[], description: string = '操作') => {
    // 如果有待处理的更改，先保存
    if (pendingStateRef.current) {
      const newState = pendingStateRef.current;
      pendingStateRef.current = null;

      const newItem: EditorHistoryItem = {
        slides: JSON.parse(JSON.stringify(newState)),
        timestamp: Date.now(),
        description,
      };

      setHistory((prev) => {
        // 移除当前索引之后的所有历史记录（创建新的分支）
        const newHistory = prev.slice(0, historyIndex + 1);
        // 添加新记录
        newHistory.push(newItem);
        // 限制历史记录大小
        if (newHistory.length > maxSize) {
          newHistory.shift();
        }
        return newHistory;
      });

      setHistoryIndex((prev) => Math.min(prev + 1, maxSize - 1));
    } else {
      // 直接保存当前状态
      const newItem: EditorHistoryItem = {
        slides: JSON.parse(JSON.stringify(slides)),
        timestamp: Date.now(),
        description,
      };

      setHistory((prev) => {
        // 移除当前索引之后的所有历史记录（创建新的分支）
        const newHistory = prev.slice(0, historyIndex + 1);
        // 添加新记录
        newHistory.push(newItem);
        // 限制历史记录大小
        if (newHistory.length > maxSize) {
          newHistory.shift();
        }
        return newHistory;
      });

      setHistoryIndex((prev) => Math.min(prev + 1, maxSize - 1));
    }
  }, [historyIndex, maxSize]);

  // 防抖添加历史记录
  const debouncedAddToHistory = useCallback((slides: Slide[], description: string = '操作') => {
    pendingStateRef.current = slides;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      addToHistory(slides, description);
    }, debounceTime);
  }, [addToHistory, debounceTime]);

  // 立即保存当前状态到历史记录
  const saveImmediate = useCallback((slides: Slide[], description: string = '操作') => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pendingStateRef.current = null;

    const newItem: EditorHistoryItem = {
      slides: JSON.parse(JSON.stringify(slides)),
      timestamp: Date.now(),
      description,
    };

    setHistory((prev) => {
      // 移除当前索引之后的所有历史记录（创建新的分支）
      const newHistory = prev.slice(0, historyIndex + 1);
      // 添加新记录
      newHistory.push(newItem);
      // 限制历史记录大小
      if (newHistory.length > maxSize) {
        newHistory.shift();
      }
      return newHistory;
    });

    setHistoryIndex((prev) => Math.min(prev + 1, maxSize - 1));
  }, [historyIndex, maxSize]);

  // 撤销
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      return history[newIndex].slides;
    }
    return null;
  }, [history, historyIndex]);

  // 重做
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      return history[newIndex].slides;
    }
    return null;
  }, [history, historyIndex]);

  // 检查是否可以撤销/重做
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // 清空历史记录
  const clearHistory = useCallback(() => {
    setHistory([]);
    setHistoryIndex(-1);
    pendingStateRef.current = null;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // 初始化历史记录（用于加载项目时）
  const initializeHistory = useCallback((slides: Slide[]) => {
    const newItem: EditorHistoryItem = {
      slides: JSON.parse(JSON.stringify(slides)),
      timestamp: Date.now(),
      description: '初始状态',
    };

    setHistory([newItem]);
    setHistoryIndex(0);
  }, []);

  return {
    history,
    historyIndex,
    canUndo,
    canRedo,
    addToHistory,
    debouncedAddToHistory,
    saveImmediate,
    undo,
    redo,
    clearHistory,
    initializeHistory,
  };
}
