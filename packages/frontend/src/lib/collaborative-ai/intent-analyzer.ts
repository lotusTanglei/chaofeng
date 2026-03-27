/**
 * 协作AI - 意图分析系统
 *
 * 理解用户动作的意图，为智能建议提供依据
 */

import type { UserAction, ActionContext } from './observer';

export interface Intent {
  immediate: string;        // 单动作意图
  sequence?: string | null; // 序列意图
  global?: string;          // 全局意图
  confidence: number;       // 置信度 (0-1)
}

/**
 * 意图分析器
 */
export class IntentAnalyzer {
  /**
   * 分析动作意图
   */
  analyzeAction(action: UserAction): Intent {
    const { type, detail, context } = action;

    // 1. 单动作意图
    const immediate = this.getImmediateIntent(action);

    // 2. 序列意图（结合最近动作）
    const sequence = this.analyzeSequence([
      ...context.recentActions.slice(-3),
      action,
    ]);

    // 3. 全局意图
    const global = this.analyzeGlobalIntent(context);

    // 4. 计算置信度
    const confidence = this.calculateConfidence(action, context);

    return {
      immediate,
      sequence,
      global,
      confidence,
    };
  }

  /**
   * 获取单动作的立即意图
   */
  private getImmediateIntent(action: UserAction): string {
    switch (action.type) {
      case 'edit-text':
        return this.analyzeEditTextIntent(action);

      case 'change-color':
        return 'adjusting-style';

      case 'resize-element':
        return this.analyzeResizeIntent(action);

      case 'move-element':
        return 'repositioning-element';

      case 'add-element':
        return 'expanding-content';

      case 'delete-element':
        return 'removing-content';

      case 'switch-slide':
        return 'navigating';

      case 'undo':
        return 'reverting-change';

      default:
        return 'general-editing';
    }
  }

  /**
   * 分析文本编辑意图
   */
  private analyzeEditTextIntent(action: UserAction): string {
    const editText = action.detail.editText;
    if (!editText) return 'editing-text';

    const { oldLength, newLength, changeType } = editText;

    // 大幅增加内容
    if (changeType === 'lengthen' && newLength > oldLength * 1.5) {
      return 'adding-significant-content';
    }

    // 大幅删减
    if (changeType === 'shorten' && newLength < oldLength * 0.7) {
      return 'removing-significant-content';
    }

    // 轻微增减
    if (changeType === 'lengthen') {
      return 'adding-content';
    }

    if (changeType === 'shorten') {
      return 'removing-content';
    }

    // 替换内容
    return 'refining-content';
  }

  /**
   * 分析调整大小意图
   */
  private analyzeResizeIntent(action: UserAction): string {
    const resize = action.detail.resizeElement;
    if (!resize) return 'adjusting-size';

    const { oldSize, newSize } = resize;
    const widthRatio = newSize.width / oldSize.width;
    const heightRatio = newSize.height / oldSize.height;

    // 显著放大
    if (widthRatio > 1.5 || heightRatio > 1.5) {
      return 'emphasizing-element';
    }

    // 显著缩小
    if (widthRatio < 0.7 || heightRatio < 0.7) {
      return 'deemphasizing-element';
    }

    // 轻微调整
    return 'fine-tuning-layout';
  }

  /**
   * 分析动作序列的意图
   */
  private analyzeSequence(actions: UserAction[]): string | null {
    if (actions.length < 2) return null;

    // 模式1：连续添加相似元素
    if (this.isConsecutiveSimilarAdditions(actions)) {
      return 'building-pattern';
    }

    // 模式2：级联调整（调整一个后调整其他）
    if (this.isCascadingAdjustments(actions)) {
      return 'coordinating-style';
    }

    // 模式3：反复精炼同一元素
    if (this.isIterativeRefinement(actions)) {
      return 'perfecting-element';
    }

    // 模式4：跨页面编辑
    if (this.isCrossSlideEditing(actions)) {
      return 'global-coordination';
    }

    // 模式5：内容扩充流程
    if (this.isContentExpansion(actions)) {
      return 'fleshing-out-content';
    }

    // 模式6：内容简化流程
    if (this.isContentSimplification(actions)) {
      return 'streamlining-content';
    }

    return null;
  }

  /**
   * 检测：连续添加相似元素
   */
  private isConsecutiveSimilarAdditions(actions: UserAction[]): boolean {
    const additions = actions.filter(a => a.type === 'add-element');

    if (additions.length < 3) return false;

    // 检查是否是相同类型
    const types = new Set(
      additions.map(a => a.detail.addElement?.elementType)
    );

    return types.size === 1;
  }

  /**
   * 检测：级联调整
   */
  private isCascadingAdjustments(actions: UserAction[]): boolean {
    // 检查是否有：修改一个元素的样式，然后修改另一个元素的样式
    const styleChanges = actions.filter(
      a => a.type === 'change-color' || a.type === 'resize-element'
    );

    if (styleChanges.length < 2) return false;

    // 检查是否是不同元素
    const elementIds = new Set(
      styleChanges.map(a =>
        a.detail.changeColor?.elementId ||
        a.detail.resizeElement?.elementId
      )
    );

    return elementIds.size >= 2;
  }

  /**
   * 检测：反复精炼
   */
  private isIterativeRefinement(actions: UserAction[]): boolean {
    // 统计每个元素被编辑的次数
    const elementEditCounts = new Map<string, number>();

    actions.forEach(action => {
      const elementId =
        action.detail.editText?.elementId ||
        action.detail.changeColor?.elementId ||
        action.detail.resizeElement?.elementId ||
        action.detail.moveElement?.elementId;

      if (elementId) {
        const current = elementEditCounts.get(elementId) || 0;
        elementEditCounts.set(elementId, current + 1);
      }
    });

    // 如果有元素被编辑超过2次
    for (const count of elementEditCounts.values()) {
      if (count >= 2) return true;
    }

    return false;
  }

  /**
   * 检测：跨页面编辑
   */
  private isCrossSlideEditing(actions: UserAction[]): boolean {
    // 检查是否有切换页面动作
    const hasSwitch = actions.some(a => a.type === 'switch-slide');

    if (!hasSwitch) return false;

    // 在切换前后都有编辑动作
    const editsBeforeSwitch = 0;
    const editsAfterSwitch = 0;

    let foundSwitch = false;
    for (const action of actions) {
      if (action.type === 'switch-slide') {
        foundSwitch = true;
        continue;
      }

      if (this.isEditAction(action)) {
        if (foundSwitch) {
          return true; // editsAfterSwitch++;
        } // editsBeforeSwitch++;
      }
    }

    return false;
  }

  /**
   * 检测：内容扩充
   */
  private isContentExpansion(actions: UserAction[]): boolean {
    // 检查是否有多个添加/扩充内容的动作
    const expansionActions = actions.filter(
      a =>
        a.type === 'add-element' ||
        (a.type === 'edit-text' &&
         a.detail.editText?.changeType === 'lengthen')
    );

    return expansionActions.length >= 2;
  }

  /**
   * 检测：内容简化
   */
  private isContentSimplification(actions: UserAction[]): boolean {
    // 检查是否有多个删除/简化内容的动作
    const simplificationActions = actions.filter(
      a =>
        a.type === 'delete-element' ||
        (a.type === 'edit-text' &&
         a.detail.editText?.changeType === 'shorten')
    );

    return simplificationActions.length >= 2;
  }

  /**
   * 分析全局意图
   */
  private analyzeGlobalIntent(context: ActionContext): string {
    const { recentActions, sessionDuration } = context;

    if (recentActions.length < 5) {
      return 'exploring';
    }

    // 计算动作类型分布
    const typeCounts = new Map<ActionType, number>();
    recentActions.forEach(action => {
      const count = typeCounts.get(action.type) || 0;
      typeCounts.set(action.type, count + 1);
    });

    // 根据主导动作类型推断
    const dominantType = [...typeCounts.entries()]
      .sort((a, b) => b[1] - a[1])[0];

    if (!dominantType) return 'general-editing';

    const [type, count] = dominantType;
    const ratio = count / recentActions.length;

    // 超过60%的动作是同一种类型
    if (ratio > 0.6) {
      switch (type) {
        case 'edit-text':
          return 'content-focused';
        case 'change-color':
        case 'resize-element':
        case 'move-element':
          return 'style-focused';
        case 'add-element':
          return 'building-composition';
        case 'delete-element':
          return 'simplifying';
        default:
          return 'focused-editing';
      }
    }

    return 'balanced-editing';
  }

  /**
   * 计算置信度
   */
  private calculateConfidence(action: UserAction, context: ActionContext): number {
    let confidence = 0.5; // 基础置信度

    // 如果有足够的历史动作，提高置信度
    if (context.recentActions.length >= 5) {
      confidence += 0.2;
    }

    // 如果检测到明确的序列模式，提高置信度
    const sequence = this.analyzeSequence([
      ...context.recentActions.slice(-3),
      action,
    ]);

    if (sequence) {
      confidence += 0.3;
    }

    return Math.min(confidence, 1.0);
  }

  /**
   * 判断是否是编辑动作
   */
  private isEditAction(action: UserAction): boolean {
    const editTypes: ActionType[] = [
      'edit-text',
      'change-color',
      'resize-element',
      'move-element',
    ];

    return editTypes.includes(action.type);
  }
}

// 全局单例
let globalAnalyzer: IntentAnalyzer | null = null;

export function getGlobalAnalyzer(): IntentAnalyzer {
  if (!globalAnalyzer) {
    globalAnalyzer = new IntentAnalyzer();
  }
  return globalAnalyzer;
}
