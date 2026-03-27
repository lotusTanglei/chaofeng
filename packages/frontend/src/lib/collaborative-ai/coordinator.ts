/**
 * 协作AI系统协调器
 *
 * 连接观察器、意图分析器、建议生成器
 */

import { UserActionObserver, getGlobalObserver } from './observer';
import { IntentAnalyzer, getGlobalAnalyzer } from './intent-analyzer';
import {
  SuggestionGenerator,
  getGlobalSuggestionGenerator,
  type Suggestion,
} from './suggestion-generator';

/**
 * 协作AI系统
 */
export class CollaborativeAISystem {
  private observer: UserActionObserver;
  private analyzer: IntentAnalyzer;
  private generator: SuggestionGenerator;

  private suggestions: Suggestion[] = [];
  private suggestionCallbacks: Set<(suggestion: Suggestion) => void> = new Set();

  constructor() {
    this.observer = getGlobalObserver();
    this.analyzer = getGlobalAnalyzer();
    this.generator = getGlobalSuggestionGenerator();
  }

  /**
   * 启动系统
   */
  start(presentationId: string): void {
    // 启动观察器
    this.observer.startObserving(presentationId);

    // 监听用户动作
    this.observer.onActionRecorded(action => {
      this.onActionRecorded(action);
    });

    console.log('[Collaborative AI] 系统已启动');
  }

  /**
   * 停止系统
   */
  stop(): void {
    this.observer.stopObserving();
    this.suggestions = [];
    this.suggestionCallbacks.clear();

    console.log('[Collaborative AI] 系统已停止');
  }

  /**
   * 当用户动作被记录时
   */
  private async onActionRecorded(action: any): Promise<void> {
    // 1. 分析意图
    const intent = this.analyzer.analyzeAction(action);

    // 2. 计算最近1分钟的动作数
    const actionsInLastMinute = this.countActionsInLastMinute(action);

    // 3. 判断是否应该建议
    const shouldSuggest = this.generator.shouldSuggest(intent, action, {
      actionsInLastMinute,
    });

    if (!shouldSuggest) {
      return;
    }

    // 4. 生成建议
    const suggestion = await this.generator.generateSuggestion(intent, action);

    if (!suggestion) {
      return;
    }

    // 5. 记录并通知
    this.addSuggestion(suggestion);
  }

  /**
   * 添加建议
   */
  private addSuggestion(suggestion: Suggestion): void {
    this.suggestions.push(suggestion);
    this.generator.recordSuggestionShown(suggestion.id);

    // 通知监听器
    this.notifySuggestion(suggestion);
  }

  /**
   * 执行建议操作
   */
  async executeSuggestionAction(
    suggestionId: string,
    actionId: string
  ): Promise<void> {
    const suggestion = this.suggestions.find(s => s.id === suggestionId);

    if (!suggestion) {
      throw new Error(`建议未找到: ${suggestionId}`);
    }

    const action = suggestion.actions.find(a => a.id === actionId);

    if (!action) {
      throw new Error(`操作未找到: ${actionId}`);
    }

    // 执行操作
    if (action.execute) {
      await action.execute();
      this.generator.recordFeedback(suggestionId, 'accept');
    } else {
      // 操作没有执行函数，说明这是一个需要外部处理的操作
      // 触发回调让外部处理
      this.triggerActionExecute(suggestion, action);
    }
  }

  /**
   * 获取所有建议
   */
  getSuggestions(): Suggestion[] {
    return [...this.suggestions];
  }

  /**
   * 清除建议
   */
  clearSuggestions(): void {
    this.suggestions = [];
  }

  /**
   * 忽略建议
   */
  dismissSuggestion(suggestionId: string): void {
    this.generator.recordFeedback(suggestionId, 'ignore');
    this.suggestions = this.suggestions.filter(s => s.id !== suggestionId);
  }

  /**
   * 监听建议
   */
  onSuggestion(callback: (suggestion: Suggestion) => void): () => void {
    this.suggestionCallbacks.add(callback);

    return () => {
      this.suggestionCallbacks.delete(callback);
    };
  }

  /**
   * 监听操作执行
   */
  private actionExecuteCallbacks: Set<
    (suggestion: Suggestion, action: any) => void
  > = new Set();

  onActionExecute(
    callback: (suggestion: Suggestion, action: any) => void
  ): () => void {
    this.actionExecuteCallbacks.add(callback);

    return () => {
      this.actionExecuteCallbacks.delete(callback);
    };
  }

  /**
   * 触发操作执行回调
   */
  private triggerActionExecute(suggestion: Suggestion, action: any): void {
    this.actionExecuteCallbacks.forEach(callback => {
      try {
        callback(suggestion, action);
      } catch (error) {
        console.error('[Collaborative AI] 操作执行回调错误:', error);
      }
    });
  }

  /**
   * 通知建议
   */
  private notifySuggestion(suggestion: Suggestion): void {
    this.suggestionCallbacks.forEach(callback => {
      try {
        callback(suggestion);
      } catch (error) {
        console.error('[Collaborative AI] 建议回调错误:', error);
      }
    });
  }

  /**
   * 计算最近1分钟的动作数
   */
  private countActionsInLastMinute(action: any): number {
    const oneMinuteAgo = new Date(action.timestamp.getTime() - 60000);

    return action.context.recentActions.filter(
      (a: any) => a.timestamp >= oneMinuteAgo
    ).length;
  }

  /**
   * 获取观察器（供外部直接调用记录方法）
   */
  getObserver(): UserActionObserver {
    return this.observer;
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const session = this.observer.getCurrentSession();
    const suggestionStats = this.generator.getStats();

    return {
      session: {
        isActive: !!session,
        duration: session ? this.observer.getSessionDuration() : 0,
      },
      suggestions: suggestionStats,
    };
  }
}

// 全局单例
let globalSystem: CollaborativeAISystem | null = null;

export function getGlobalAISystem(): CollaborativeAISystem {
  if (!globalSystem) {
    globalSystem = new CollaborativeAISystem();
  }
  return globalSystem;
}
