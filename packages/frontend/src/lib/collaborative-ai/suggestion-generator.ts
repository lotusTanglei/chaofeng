/**
 * 协作AI - 智能建议生成器
 *
 * 根据用户意图和上下文，生成智能建议
 */

import type { UserAction } from './observer';
import type { Intent } from './intent-analyzer';

export interface Suggestion {
  id: string;
  type: SuggestionType;
  priority: 'high' | 'medium' | 'low';
  message: string;
  explanation: string;
  actions: SuggestedAction[];
  preview?: SuggestionPreview;
  context: SuggestionContext;
}

export type SuggestionType =
  | 'optimization'
  | 'consistency'
  | 'automation'
  | 'best-practice'
  | 'warning'
  | 'alternative';

export interface SuggestedAction {
  id: string;
  label: string;
  description: string;
  requiresPreview: boolean;
  // 执行函数 - 由外部提供
  execute?: () => Promise<void>;
  preview?: () => void;
}

export interface SuggestionPreview {
  description: string;
  // 可以包含预览图、缩略图等
}

export interface SuggestionContext {
  triggeredBy: string;
  confidence: number;
  relatedActions: string[];
}

/**
 * 建议生成器配置
 */
interface SuggestionGeneratorConfig {
  // 是否启用非侵入模式（不频繁打扰）
  nonIntrusive?: boolean;

  // 最小建议间隔（毫秒）
  minSuggestionInterval?: number;

  // 心流检测阈值（每分钟动作数）
  flowStateThreshold?: number;
}

/**
 * 建议生成器
 */
export class SuggestionGenerator {
  private config: SuggestionGeneratorConfig;
  private lastSuggestionTime = 0;
  private suggestionHistory: Map<string, number> = new Map();

  constructor(config: SuggestionGeneratorConfig = {}) {
    this.config = {
      nonIntrusive: true,
      minSuggestionInterval: 30000, // 30秒
      flowStateThreshold: 10,
      ...config,
    };
  }

  /**
   * 判断是否应该生成建议
   */
  shouldSuggest(
    intent: Intent,
    action: UserAction,
    context: { actionsInLastMinute: number }
  ): boolean {
    // 规则1：不要在心流状态中打扰
    if (this.isInFlowState(context)) {
      return false;
    }

    // 规则2：高优先级问题总是建议
    if (this.hasHighPriorityIssue(intent, action)) {
      return true;
    }

    // 规则3：遵守最小建议间隔
    if (!this.canSuggestNow()) {
      return false;
    }

    // 规则4：只在完成小任务后建议
    if (this.justCompletedTask(intent, action)) {
      return true;
    }

    // 规则5：检测到重复劳动
    if (intent.sequence === 'building-pattern') {
      return true;
    }

    return false;
  }

  /**
   * 生成建议
   */
  async generateSuggestion(
    intent: Intent,
    action: UserAction
  ): Promise<Suggestion | null> {
    // 场景1：内容过载
    if (this.detectContentOverload(intent, action)) {
      return this.generateContentOverloadSuggestion(action);
    }

    // 场景2：风格一致性
    if (this.detectConsistencyOpportunity(intent, action)) {
      return this.generateConsistencySuggestion(action);
    }

    // 场景3：重复劳动（模式检测）
    if (intent.sequence === 'building-pattern') {
      return this.generatePatternSuggestion(action);
    }

    // 场景4：内容简化建议
    if (intent.sequence === 'streamlining-content') {
      return this.generateSimplificationSuggestion(action);
    }

    // 场景5：视觉平衡建议
    if (this.detectVisualImbalance(intent, action)) {
      return this.generateVisualBalanceSuggestion(action);
    }

    return null;
  }

  /**
   * 检测内容过载
   */
  private detectContentOverload(intent: Intent, action: UserAction): boolean {
    // 文本内容显著增加
    if (intent.immediate === 'adding-significant-content') {
      return true;
    }

    // 连续添加多个元素
    if (intent.sequence === 'building-pattern') {
      const recentAdds = action.context.recentActions.filter(
        a => a.type === 'add-element'
      );

      return recentAdds.length >= 5;
    }

    return false;
  }

  /**
   * 生成内容过载建议
   */
  private generateContentOverloadSuggestion(action: UserAction): Suggestion {
    return {
      id: this.generateId(),
      type: 'optimization',
      priority: 'high',
      message: '这页内容有点多了',
      explanation: '观众认知负荷有限，建议简化或拆分到新页面',
      actions: [
        {
          id: 'split-page',
          label: '拆分到新页面',
          description: '将部分内容移到新页面',
          requiresPreview: false,
        },
        {
          id: 'use-chart',
          label: '用图表替代',
          description: '将文字转换为可视化图表',
          requiresPreview: true,
        },
        {
          id: 'keep-current',
          label: '保持现状',
          description: '我知道我在做什么',
          requiresPreview: false,
        },
      ],
      context: {
        triggeredBy: 'content-overload',
        confidence: 0.85,
        relatedActions: [action.id],
      },
    };
  }

  /**
   * 检测风格一致性机会
   */
  private detectConsistencyOpportunity(intent: Intent, action: UserAction): boolean {
    // 修改了样式属性
    if (intent.immediate === 'adjusting-style') {
      return true;
    }

    // 级联样式调整
    if (intent.sequence === 'coordinating-style') {
      return true;
    }

    return false;
  }

  /**
   * 生成风格一致性建议
   */
  private generateConsistencySuggestion(action: UserAction): Suggestion {
    const colorChange = action.detail.changeColor;

    return {
      id: this.generateId(),
      type: 'consistency',
      priority: 'medium',
      message: '保持风格一致',
      explanation: '其他页面也有相似元素，统一风格会让演示更专业',
      actions: [
        {
          id: 'sync-all',
          label: '同步到所有相似元素',
          description: '在其他页面应用相同样式',
          requiresPreview: true,
        },
        {
          id: 'sync-some',
          label: '让我选择要同步的',
          description: '手动选择要同步的元素',
          requiresPreview: true,
        },
        {
          id: 'keep-only-this',
          label: '只修改这一个',
          description: '我不希望它们保持一致',
          requiresPreview: false,
        },
      ],
      preview: {
        description: colorChange
          ? `将 ${colorChange.property} 从 ${colorChange.oldColor} 改为 ${colorChange.newColor}`
          : '预览样式效果',
      },
      context: {
        triggeredBy: 'style-consistency',
        confidence: 0.9,
        relatedActions: [action.id],
      },
    };
  }

  /**
   * 生成模式建议
   */
  private generatePatternSuggestion(action: UserAction): Suggestion {
    const recentAdds = action.context.recentActions.filter(
      a => a.type === 'add-element'
    );

    const patternType = recentAdds[0]?.detail.addElement?.elementType || '元素';

    return {
      id: this.generateId(),
      type: 'automation',
      priority: 'low',
      message: `我检测到你在重复添加${patternType}`,
      explanation: '我可以帮你自动完成剩余部分',
      actions: [
        {
          id: 'auto-complete',
          label: '自动完成',
          description: `基于这个模式自动生成剩余的${patternType}`,
          requiresPreview: true,
        },
        {
          id: 'continue-manual',
          label: '继续手动',
          description: '我更享受手动操作',
          requiresPreview: false,
        },
      ],
      context: {
        triggeredBy: 'pattern-detection',
        confidence: 0.8,
        relatedActions: recentAdds.map(a => a.id),
      },
    };
  }

  /**
   * 生成简化建议
   */
  private generateSimplificationSuggestion(action: UserAction): Suggestion {
    return {
      id: this.generateId(),
      type: 'best-practice',
      priority: 'medium',
      message: '精简内容很好',
      explanation: '简洁的演示更容易被理解和记忆',
      actions: [
        {
          id: 'suggest-more',
          label: '看看还能精简什么',
          description: '分析其他可以简化的部分',
          requiresPreview: true,
        },
        {
          id: 'keep-current',
          label: '就这样',
          description: '当前修改已足够',
          requiresPreview: false,
        },
      ],
      context: {
        triggeredBy: 'content-simplification',
        confidence: 0.75,
        relatedActions: [action.id],
      },
    };
  }

  /**
   * 检测视觉不平衡
   */
  private detectVisualImbalance(intent: Intent, action: UserAction): boolean {
    // 移动或调整大小时检测
    if (
      intent.immediate === 'repositioning-element' ||
      intent.immediate === 'fine-tuning-layout'
    ) {
      // 这里可以接入更复杂的视觉平衡检测算法
      // 暂时返回false，待实现
      return false;
    }

    return false;
  }

  /**
   * 生成视觉平衡建议
   */
  private generateVisualBalanceSuggestion(action: UserAction): Suggestion {
    return {
      id: this.generateId(),
      type: 'best-practice',
      priority: 'low',
      message: '页面可能不够平衡',
      explanation: '调整元素位置可以让页面更美观',
      actions: [
        {
          id: 'auto-balance',
          label: '自动平衡',
          description: 'AI自动调整元素位置',
          requiresPreview: true,
        },
        {
          id: 'keep-current',
          label: '保持现状',
          description: '当前布局已满足需求',
          requiresPreview: false,
        },
      ],
      context: {
        triggeredBy: 'visual-balance',
        confidence: 0.6,
        relatedActions: [action.id],
      },
    };
  }

  /**
   * 检测是否处于心流状态
   */
  private isInFlowState(context: { actionsInLastMinute: number }): boolean {
    return context.actionsInLastMinute > (this.config.flowStateThreshold || 10);
  }

  /**
   * 检测是否有高优先级问题
   */
  private hasHighPriorityIssue(intent: Intent, action: UserAction): boolean {
    // 内容过载是高优先级
    if (intent.immediate === 'adding-significant-content') {
      return true;
    }

    return false;
  }

  /**
   * 检查是否可以现在建议
   */
  private canSuggestNow(): boolean {
    const now = Date.now();
    const elapsed = now - this.lastSuggestionTime;

    return elapsed >= (this.config.minSuggestionInterval || 30000);
  }

  /**
   * 检测是否刚完成一个任务
   */
  private justCompletedTask(intent: Intent, action: UserAction): boolean {
    // 如果用户刚刚做了一系列动作，然后停顿了
    const recentCount = action.context.recentActions.length;
    const recentActions = action.context.recentActions.slice(-5);

    // 简单的停顿检测：最近3个动作之间间隔大于5秒
    if (recentActions.length < 3) return false;

    let hasPause = false;
    for (let i = 1; i < recentActions.length; i++) {
      const gap =
        recentActions[i].timestamp.getTime() -
        recentActions[i - 1].timestamp.getTime();

      if (gap > 5000) {
        hasPause = true;
        break;
      }
    }

    return hasPause;
  }

  /**
   * 记录建议已显示
   */
  recordSuggestionShown(suggestionId: string): void {
    this.lastSuggestionTime = Date.now();
    this.suggestionHistory.set(suggestionId, Date.now());
  }

  /**
   * 记录用户反馈
   */
  recordFeedback(
    suggestionId: string,
    feedback: 'accept' | 'reject' | 'ignore'
  ): void {
    const key = `${suggestionId}-${feedback}`;
    const count = this.suggestionHistory.get(key) || 0;
    this.suggestionHistory.set(key, count + 1);

    // 这里可以接入学习系统
    console.log(`[Suggestion] ${feedback}:`, { suggestionId, feedback });
  }

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return `suggestion-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  }

  /**
   * 获取建议历史统计
   */
  getStats(): {
    totalSuggestions: number;
    acceptRate: number;
    rejectRate: number;
    ignoreRate: number;
  } {
    let accept = 0;
    let reject = 0;
    let ignore = 0;

    for (const [, value] of this.suggestionHistory) {
      if (typeof value === 'number') {
        // 这是时间戳，不是反馈
        continue;
      }
    }

    const total = accept + reject + ignore;

    return {
      totalSuggestions: total,
      acceptRate: total > 0 ? accept / total : 0,
      rejectRate: total > 0 ? reject / total : 0,
      ignoreRate: total > 0 ? ignore / total : 0,
    };
  }
}

// 全局单例
let globalGenerator: SuggestionGenerator | null = null;

export function getGlobalSuggestionGenerator(
  config?: SuggestionGeneratorConfig
): SuggestionGenerator {
  if (!globalGenerator) {
    globalGenerator = new SuggestionGenerator(config);
  }
  return globalGenerator;
}
