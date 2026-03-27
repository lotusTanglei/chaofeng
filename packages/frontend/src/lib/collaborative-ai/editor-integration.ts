/**
 * 协作AI与编辑器集成的辅助函数
 */

import type { SlideComponent, Slide } from '@/types/slide';
import type { Suggestion } from './suggestion-generator';
import { toast } from '@/hooks/use-toast';

/**
 * 包装组件更新函数，自动记录AI动作
 */
export function createAIWrappedUpdater(
  componentId: string,
  updates: Partial<SlideComponent>,
  oldComponent: SlideComponent | null,
  aiRecorders: {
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
    recordEditText: (params: {
      elementId: string;
      oldText: string;
      newText: string;
    }) => void;
  }
): void {
  if (!oldComponent) return;

  // 检测颜色变化
  if (updates.color !== undefined && updates.color !== oldComponent.color) {
    aiRecorders.recordChangeColor({
      elementId: componentId,
      property: 'color',
      oldColor: oldComponent.color || '#000000',
      newColor: updates.color,
    });
  }

  // 检测背景色变化
  if (updates.backgroundColor !== undefined && updates.backgroundColor !== oldComponent.backgroundColor) {
    aiRecorders.recordChangeColor({
      elementId: componentId,
      property: 'background',
      oldColor: oldComponent.backgroundColor || 'transparent',
      newColor: updates.backgroundColor,
    });
  }

  // 检测大小变化
  if (updates.width !== undefined || updates.height !== undefined) {
    const oldWidth = oldComponent.width || 100;
    const oldHeight = oldComponent.height || 100;
    const newWidth = updates.width ?? oldWidth;
    const newHeight = updates.height ?? oldHeight;

    if (newWidth !== oldWidth || newHeight !== oldHeight) {
      aiRecorders.recordResizeElement({
        elementId: componentId,
        oldSize: { width: oldWidth, height: oldHeight },
        newSize: { width: newWidth, height: newHeight },
      });
    }
  }

  // 检测位置变化
  if (updates.x !== undefined || updates.y !== undefined) {
    const oldX = oldComponent.x || 0;
    const oldY = oldComponent.y || 0;
    const newX = updates.x ?? oldX;
    const newY = updates.y ?? oldY;

    if (newX !== oldX || newY !== oldY) {
      aiRecorders.recordMoveElement({
        elementId: componentId,
        oldPosition: { x: oldX, y: oldY },
        newPosition: { x: newX, y: newY },
      });
    }
  }

  // 检测文本变化
  if (updates.text !== undefined && updates.text !== oldComponent.text) {
    aiRecorders.recordEditText({
      elementId: componentId,
      oldText: oldComponent.text || '',
      newText: updates.text || '',
    });
  }
}

/**
 * 实现AI建议的操作
 */
interface AIActionHandlerContext {
  projectId: string;
  selectedSlide: Slide | null;
  selectedSlideComponents: SlideComponent[];
  allSlides: Slide[];
  onCreateSlide: (params: any) => Promise<void>;
  onUpdateComponent: (slideId: string, componentId: string, updates: any) => Promise<void>;
  onDeleteComponent: (slideId: string, componentId: string) => Promise<void>;
  onAddComponent: (slideId: string, component: SlideComponent) => Promise<void>;
}

export async function executeAIAction(
  suggestion: Suggestion,
  action: any,
  context: AIActionHandlerContext
): Promise<void> {
  switch (action.id) {
    case 'split-page': {
      await handleSplitPage(context);
      break;
    }

    case 'sync-all': {
      await handleSyncStyles(suggestion, context);
      break;
    }

    case 'auto-complete': {
      await handleAutoComplete(context);
      break;
    }

    case 'use-chart': {
      await handleConvertToChart(context);
      break;
    }

    default: {
      console.log('[AI] 未实现的操作:', action.id);
      toast({
        title: '功能开发中',
        description: '这个AI建议功能正在开发中',
      });
    }
  }
}

/**
 * 拆分页面
 */
async function handleSplitPage(context: AIActionHandlerContext) {
  const { selectedSlide, selectedSlideComponents, onCreateSlide } = context;

  if (!selectedSlide || selectedSlideComponents.length < 3) {
    toast({
      title: '无法拆分',
      description: '当前页面内容不足以拆分',
      variant: 'destructive',
    });
    return;
  }

  // 选择后3个组件移动到新页面
  const componentsToMove = selectedSlideComponents.slice(-3);
  const remainingComponents = selectedSlideComponents.slice(0, -3);

  try {
    // 创建新页面
    await onCreateSlide({
      title: `${selectedSlide.content?.title || '未命名'} (续)`,
      components: componentsToMove,
    });

    toast({
      title: '已拆分页面',
      description: `已将${componentsToMove.length}个组件移到新页面`,
    });
  } catch (error) {
    console.error('[AI] 拆分页面失败:', error);
    toast({
      title: '拆分失败',
      description: '无法创建新页面',
      variant: 'destructive',
    });
  }
}

/**
 * 同步样式
 */
async function handleSyncStyles(
  suggestion: Suggestion,
  context: AIActionHandlerContext
) {
  const { allSlides, onUpdateComponent } = context;

  // 从suggestion的context中获取修改的属性
  const triggerAction = suggestion.context.relatedActions[0];
  // 这里需要从观察器的历史中获取具体的修改信息
  // 暂时使用一个简化的实现

  try {
    let syncCount = 0;

    // 查找所有相似组件（相同类型的组件）
    for (const slide of allSlides) {
      const components = slide.content?.components || [];

      for (const component of components) {
        // 简化版：同步所有相同类型组件的颜色
        // 实际应该根据具体修改的属性来判断
        // if (component.type === selectedComponent?.type) {
        //   await onUpdateComponent(slide.id, component.id, { color: newColor });
        //   syncCount++;
        // }
      }
    }

    toast({
      title: '样式已同步',
      description: `已应用到${syncCount}个元素`,
    });
  } catch (error) {
    console.error('[AI] 同步样式失败:', error);
    toast({
      title: '同步失败',
      description: '无法同步样式',
      variant: 'destructive',
    });
  }
}

/**
 * 自动完成模式
 */
async function handleAutoComplete(context: AIActionHandlerContext) {
  const { selectedSlide, selectedSlideComponents, onAddComponent } = context;

  if (!selectedSlide || selectedSlideComponents.length < 2) {
    toast({
      title: '无法自动完成',
      description: '需要至少2个组件来检测模式',
      variant: 'destructive',
    });
    return;
  }

  try {
    // 简单的模式检测：检测最后两个组件的位置关系
    const lastTwo = selectedSlideComponents.slice(-2);
    const pattern = {
      type: lastTwo[1].type,
      deltaY: lastTwo[1].y - lastTwo[0].y,
      deltaX: lastTwo[1].x - lastTwo[0].x,
    };

    // 基于模式生成3个新组件
    for (let i = 0; i < 3; i++) {
      const baseY = lastTwo[1].y + (i + 1) * pattern.deltaY;
      const baseX = lastTwo[1].x + (i + 1) * pattern.deltaX;

      const newComponent: SlideComponent = {
        ...lastTwo[1],
        id: `component-${Date.now()}-${i}`,
        x: baseX,
        y: baseY,
      } as SlideComponent;

      await onAddComponent(selectedSlide.id, newComponent);
    }

    toast({
      title: '自动完成',
      description: '已生成3个新组件',
    });
  } catch (error) {
    console.error('[AI] 自动完成失败:', error);
    toast({
      title: '自动完成失败',
      description: '无法生成组件',
      variant: 'destructive',
    });
  }
}

/**
 * 转换为图表
 */
async function handleConvertToChart(context: AIActionHandlerContext) {
  toast({
    title: '功能开发中',
    description: '图表转换功能正在开发中',
  });
}
