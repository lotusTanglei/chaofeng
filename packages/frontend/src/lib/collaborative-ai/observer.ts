/**
 * 协作AI - 用户行为观察系统
 *
 * 监听并记录用户在编辑器中的所有操作
 */

export interface UserAction {
  id: string;
  timestamp: Date;
  type: ActionType;
  detail: ActionDetail;
  context: ActionContext;
}

export type ActionType =
  | 'edit-text'
  | 'change-color'
  | 'resize-element'
  | 'move-element'
  | 'add-element'
  | 'delete-element'
  | 'change-layout'
  | 'paste-content'
  | 'undo'
  | 'switch-slide'
  | 'select-multiple';

export interface ActionDetail {
  editText?: EditTextDetail;
  changeColor?: ChangeColorDetail;
  resizeElement?: ResizeElementDetail;
  moveElement?: MoveElementDetail;
  addElement?: AddElementDetail;
  deleteElement?: DeleteElementDetail;
}

export interface EditTextDetail {
  elementId: string;
  oldLength: number;
  newLength: number;
  changeType: 'shorten' | 'lengthen' | 'replace';
}

export interface ChangeColorDetail {
  elementId: string;
  property: string; // background, color, border
  oldColor: string;
  newColor: string;
}

export interface ResizeElementDetail {
  elementId: string;
  oldSize: { width: number; height: number };
  newSize: { width: number; height: number };
}

export interface MoveElementDetail {
  elementId: string;
  oldPosition: { x: number; y: number };
  newPosition: { x: number; y: number };
}

export interface AddElementDetail {
  elementType: string;
  position: { x: number; y: number };
}

export interface DeleteElementDetail {
  elementId: string;
  elementType: string;
}

export interface ActionContext {
  currentSlide: string;
  recentActions: UserAction[];
  sessionDuration: number;
  presentationId: string;
}

export interface UserSession {
  id: string;
  startTime: number;
  presentationId: string;
  initialGoal?: string;
}

/**
 * 用户行为观察器
 */
export class UserActionObserver {
  private actionHistory: UserAction[] = [];
  private currentSession: UserSession | null = null;
  private maxHistorySize = 50;
  private listeners: Set<(action: UserAction) => void> = new Set();

  /**
   * 开始观察
   */
  startObserving(presentationId: string): void {
    this.currentSession = {
      id: this.generateId(),
      startTime: Date.now(),
      presentationId,
    };

    console.log('[AI Observer] 开始观察会话:', this.currentSession.id);
  }

  /**
   * 停止观察
   */
  stopObserving(): void {
    if (this.currentSession) {
      const duration = Date.now() - this.currentSession.startTime;
      console.log('[AI Observer] 结束观察会话:', {
        sessionId: this.currentSession.id,
        duration: `${Math.round(duration / 1000)}s`,
        totalActions: this.actionHistory.length,
      });
    }

    this.currentSession = null;
    this.actionHistory = [];
    this.listeners.clear();
  }

  /**
   * 记录动作
   */
  recordAction(action: Omit<UserAction, 'id' | 'timestamp' | 'context'>): void {
    if (!this.currentSession) {
      console.warn('[AI Observer] 没有活动的会话');
      return;
    }

    const userAction: UserAction = {
      id: this.generateId(),
      timestamp: new Date(),
      context: this.buildContext(),
      ...action,
    };

    // 添加到历史
    this.actionHistory.push(userAction);

    // 保持历史大小
    if (this.actionHistory.length > this.maxHistorySize) {
      this.actionHistory.shift();
    }

    // 通知监听器
    this.notifyListeners(userAction);

    // 调试日志
    this.debugLog(userAction);
  }

  /**
   * 记录文本编辑
   */
  recordEditText(params: {
    elementId: string;
    oldText: string;
    newText: string;
  }): void {
    const { elementId, oldText, newText } = params;

    const oldLength = oldText.length;
    const newLength = newText.length;
    let changeType: EditTextDetail['changeType'] = 'replace';

    if (newLength > oldLength) {
      changeType = 'lengthen';
    } else if (newLength < oldLength) {
      changeType = 'shorten';
    }

    this.recordAction({
      type: 'edit-text',
      detail: {
        editText: {
          elementId,
          oldLength,
          newLength,
          changeType,
        },
      },
    });
  }

  /**
   * 记录颜色修改
   */
  recordChangeColor(params: {
    elementId: string;
    property: string;
    oldColor: string;
    newColor: string;
  }): void {
    this.recordAction({
      type: 'change-color',
      detail: {
        changeColor: params,
      },
    });
  }

  /**
   * 记录元素大小调整
   */
  recordResizeElement(params: {
    elementId: string;
    oldSize: { width: number; height: number };
    newSize: { width: number; height: number };
  }): void {
    this.recordAction({
      type: 'resize-element',
      detail: {
        resizeElement: params,
      },
    });
  }

  /**
   * 记录元素移动
   */
  recordMoveElement(params: {
    elementId: string;
    oldPosition: { x: number; y: number };
    newPosition: { x: number; y: number };
  }): void {
    this.recordAction({
      type: 'move-element',
      detail: {
        moveElement: params,
      },
    });
  }

  /**
   * 记录添加元素
   */
  recordAddElement(params: {
    elementType: string;
    position: { x: number; y: number };
  }): void {
    this.recordAction({
      type: 'add-element',
      detail: {
        addElement: params,
      },
    });
  }

  /**
   * 记录删除元素
   */
  recordDeleteElement(params: {
    elementId: string;
    elementType: string;
  }): void {
    this.recordAction({
      type: 'delete-element',
      detail: {
        deleteElement: params,
      },
    });
  }

  /**
   * 记录切换页面
   */
  recordSwitchSlide(slideId: string): void {
    this.recordAction({
      type: 'switch-slide',
      detail: {},
    });
  }

  /**
   * 记录撤销操作
   */
  recordUndo(): void {
    this.recordAction({
      type: 'undo',
      detail: {},
    });
  }

  /**
   * 获取最近的动作
   */
  getRecentActions(count: number = 10): UserAction[] {
    return this.actionHistory.slice(-count);
  }

  /**
   * 获取当前会话
   */
  getCurrentSession(): UserSession | null {
    return this.currentSession;
  }

  /**
   * 获取会话时长（秒）
   */
  getSessionDuration(): number {
    if (!this.currentSession) return 0;
    return Math.round((Date.now() - this.currentSession.startTime) / 1000);
  }

  /**
   * 添加动作监听器
   */
  onActionRecorded(callback: (action: UserAction) => void): () => void {
    this.listeners.add(callback);

    // 返回取消监听函数
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * 构建上下文
   */
  private buildContext(): ActionContext {
    if (!this.currentSession) {
      throw new Error('没有活动的会话');
    }

    return {
      currentSlide: '', // 由外部设置
      recentActions: [...this.actionHistory],
      sessionDuration: this.getSessionDuration(),
      presentationId: this.currentSession.presentationId,
    };
  }

  /**
   * 通知监听器
   */
  private notifyListeners(action: UserAction): void {
    this.listeners.forEach(callback => {
      try {
        callback(action);
      } catch (error) {
        console.error('[AI Observer] 监听器错误:', error);
      }
    });
  }

  /**
   * 调试日志
   */
  private debugLog(action: UserAction): void {
    if (process.env.NODE_ENV === 'development') {
      const recentCount = action.context.recentActions.length;
      console.log(`[AI Observer] ${action.type}`, {
        id: action.id,
        recentCount,
        duration: action.context.sessionDuration,
      });
    }
  }

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  }
}

// 全局单例
let globalObserver: UserActionObserver | null = null;

export function getGlobalObserver(): UserActionObserver {
  if (!globalObserver) {
    globalObserver = new UserActionObserver();
  }
  return globalObserver;
}
