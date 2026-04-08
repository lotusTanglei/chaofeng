import { generateId } from '@/utils/id';

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface AITask {
  id: string;
  status: TaskStatus;
  progress?: { current: number; total: number; currentTitle?: string };
  result?: any;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

class TaskService {
  // 使用内存 Map 存储任务状态。
  // 注意：如果是多实例部署，需要改用 Redis 或数据库。
  private tasks = new Map<string, AITask>();

  createTask(): string {
    const id = generateId();
    this.tasks.set(id, {
      id,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    // 为了防止内存泄漏，设置 1 小时后自动清理任务记录
    setTimeout(() => {
      this.tasks.delete(id);
    }, 60 * 60 * 1000);
    
    return id;
  }

  getTask(id: string): AITask | undefined {
    return this.tasks.get(id);
  }

  updateTask(id: string, updates: Partial<AITask>) {
    const task = this.tasks.get(id);
    if (task) {
      this.tasks.set(id, { ...task, ...updates, updatedAt: new Date() });
    }
  }
}

export const taskService = new TaskService();