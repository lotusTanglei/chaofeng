/**
 * API客户端
 * 新架构：AI生成完整HTML/CSS
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// ============================================================
// 新架构类型定义
// ============================================================

export interface DesignStyle {
  id: string;
  name: string;
  description: string;
  category: string;
  rules: string;
  colorPalette: ColorPalette;
  typography: Typography;
  spacing: Spacing;
  effects?: Effects;
  examples: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent?: string[];
}

export interface Typography {
  headingFont: string;
  bodyFont: string;
  headingSizes: number[];
  bodySize: number;
}

export interface Spacing {
  section: number;
  element: number;
  text: number;
}

export interface Effects {
  gradients?: string[];
  shadows?: string[];
  animations?: string[];
}

export interface AIPresentation {
  id: string;
  title: string;
  description?: string;
  styleId: string;
  metadata?: PresentationMetadata;
  slides: AISlide[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PresentationMetadata {
  type?: string;
  duration?: number;
  targetAudience?: string;
}

export interface AISlide {
  id: string;
  presentationId: string;
  order: number;
  html: string;
  css: string;
  js?: string;
  title: string;
  description?: string;
  thumbnail?: string;
  annotations: ElementAnnotation[];
  version: number;
  updatedAt: Date;
}

export interface ElementAnnotation {
  selector: string;
  description: string;
  editable: boolean;
  type: 'text' | 'image' | 'color' | 'size' | 'position';
  currentValue?: any;
  suggestions?: string[];
}

export interface GenerateRequest {
  prompt: string;
  styleId: string;
  slideCount: number;
  llmConfigId?: string;
  context?: {
    presentationType?: string;
    targetAudience?: string;
    duration?: number;
  };
}

export interface GenerateResponse {
  slides: Array<{
    html: string;
    css: string;
    js?: string;
    annotations: ElementAnnotation[];
    title: string;
    description?: string;
  }>;
  success: boolean;
  message?: string;
}

export interface EditRequest {
  slideId: string;
  instruction: string;
  currentCode: {
    html: string;
    css: string;
  };
  annotations: ElementAnnotation[];
}

export interface EditResponse {
  updatedCode: {
    html: string;
    css: string;
  };
  updatedAnnotations: ElementAnnotation[];
  success: boolean;
  message?: string;
}

// ============================================================
// 通用API工具
// ============================================================

type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'INTERNAL_SERVER_ERROR';

type ApiErrorResponse = {
  error?: string;
  message?: string;
  code?: ApiErrorCode | string;
  details?: unknown;
};

type ApiClientHooks = {
  onSessionExpired?: () => void;
  onSessionExpiredToast?: (message: string) => void;
};

type ApiClientErrorMeta = {
  status: number | null;
  code: string | null;
  details: unknown;
  isNetworkError: boolean;
};

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _sessionExpiredHandled?: boolean;
};

const API_ERROR_CODE_MESSAGES: Record<ApiErrorCode, string> = {
  UNAUTHORIZED: '登录状态已失效，请重新登录',
  FORBIDDEN: '您没有权限执行该操作',
  NOT_FOUND: '请求的资源不存在或已删除',
  VALIDATION_ERROR: '请求参数不合法，请检查后重试',
  INTERNAL_SERVER_ERROR: '服务器开小差了，请稍后再试',
};

const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: '请求格式不正确，请检查后重试',
  401: API_ERROR_CODE_MESSAGES.UNAUTHORIZED,
  403: API_ERROR_CODE_MESSAGES.FORBIDDEN,
  404: API_ERROR_CODE_MESSAGES.NOT_FOUND,
  422: API_ERROR_CODE_MESSAGES.VALIDATION_ERROR,
  500: API_ERROR_CODE_MESSAGES.INTERNAL_SERVER_ERROR,
  502: '服务暂时不可用，请稍后重试',
  503: '服务暂时不可用，请稍后重试',
  504: '请求超时，请稍后重试',
};

const clientHooks: ApiClientHooks = {};

export class ApiClientError extends Error {
  public readonly status: number | null;
  public readonly code: string | null;
  public readonly details: unknown;
  public readonly isNetworkError: boolean;

  constructor(
    message: string,
    meta: ApiClientErrorMeta
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = meta.status;
    this.code = meta.code;
    this.details = meta.details;
    this.isNetworkError = meta.isNetworkError;
  }
}

export function registerApiClientHooks(hooks: ApiClientHooks) {
  Object.assign(clientHooks, hooks);
}

export function resetApiSessionExpiredState() {
  // 重置会话过期状态
}

// 后端直接 URL（用于长时间操作，绕过 Next.js 代理超时）
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2分钟
  headers: {
    'Content-Type': 'application/json',
  },
});

// 直接连接后端的客户端（用于长时间操作）
export const backendClient = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 300000, // 5分钟（放宽超时限制，防止 AI 生成大纲慢导致前端主动断开）
  headers: {
    'Content-Type': 'application/json',
  },
});

// 为直接客户端添加认证拦截器
backendClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig;

    if (error.response?.status === 401 && !originalRequest?._sessionExpiredHandled) {
      originalRequest._sessionExpiredHandled = true;

      clientHooks.onSessionExpired?.();
      if (clientHooks.onSessionExpiredToast) {
        clientHooks.onSessionExpiredToast(API_ERROR_CODE_MESSAGES.UNAUTHORIZED);
      }

      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

function getErrorMessage(error: AxiosError<ApiErrorResponse>): string {
  if (error.response?.data) {
    const data = error.response.data;
    if (typeof data === 'string') {
      return data;
    }
    if (data.error) {
      return data.error;
    }
    if (data.message) {
      return data.message;
    }
  }

  if (error.code === 'ECONNABORTED') {
    return HTTP_STATUS_MESSAGES[404];
  }

  if (!error.response) {
    return '网络连接失败，请检查网络设置';
  }

  const status = error.response.status;
  return HTTP_STATUS_MESSAGES[status] || '请求失败，请稍后重试';
}

export function handleApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const meta: ApiClientErrorMeta = {
      status: error.response?.status || null,
      code: error.response?.data?.code || null,
      details: error.response?.data?.details || error.message,
      isNetworkError: !error.response,
    };

    return new ApiClientError(getErrorMessage(error), meta);
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message, {
      status: null,
      code: null,
      details: error.message,
      isNetworkError: false,
    });
  }

  return new ApiClientError('未知错误', {
    status: null,
    code: null,
    details: error,
    isNetworkError: false,
  });
}

// ============================================================
// 认证API（保留）
// ============================================================

export const authAPI = {
  async login(email: string) {
    const { data } = await apiClient.post<{ token: string; user: any }>('/auth/login', {
      email,
      password: '', // 简化认证，无需密码
    });
    return data;
  },

  async register(email: string, name: string) {
    const { data } = await apiClient.post<{ token: string; user: any }>('/auth/register', {
      email,
      password: '', // 简化认证，无需密码
      name,
    });
    return data;
  },

  async logout() {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },

  async getCurrentUser() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  async setApiKey(apiKey: string, apiProvider: string, apiUrl?: string, apiModel?: string) {
    const { data } = await apiClient.post('/auth/api-key', {
      apiKey,
      apiProvider,
      apiUrl,
      apiModel,
    });
    return data;
  },

  async deleteApiKey() {
    const { data } = await apiClient.delete('/auth/api-key');
    return data;
  },

  async updateProfile(data: { name?: string; image?: string }) {
    const { data: responseData } = await apiClient.put<{ user: any }>('/auth/profile', data);
    return responseData;
  },
};

// ============================================================
// 设计风格API（新增）
// ============================================================

export const designStyleAPI = {
  async getAll(): Promise<DesignStyle[]> {
    const { data } = await apiClient.get<DesignStyle[]>('/design-styles');
    return data;
  },

  async getById(id: string): Promise<DesignStyle> {
    const { data } = await apiClient.get<DesignStyle>(`/design-styles/${id}`);
    return data;
  },

  async create(style: Omit<DesignStyle, 'id' | 'createdAt' | 'updatedAt'>): Promise<DesignStyle> {
    const { data } = await apiClient.post<DesignStyle>('/design-styles', style);
    return data;
  },

  async update(
    id: string,
    updates: Partial<Omit<DesignStyle, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<DesignStyle> {
    const { data } = await apiClient.put<DesignStyle>(`/design-styles/${id}`, updates);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/design-styles/${id}`);
  },
};

// ============================================================
// AI演示文稿API（新增）
// ============================================================

// 规范化演示文稿数据（后端返回 AISlide，前端使用 slides）
function normalizePresentation(presentation: any): AIPresentation {
  return {
    ...presentation,
    slides: presentation.AISlide || presentation.slides || [],
  };
}

export const aiPresentationAPI = {
  async getAll(): Promise<AIPresentation[]> {
    const { data } = await apiClient.get<any[]>('/ai-presentations');
    return data.map(normalizePresentation);
  },

  async getById(id: string): Promise<AIPresentation> {
    const { data } = await apiClient.get<any>(`/ai-presentations/${id}`);
    return normalizePresentation(data);
  },

  async create(params: {
    title: string;
    description?: string;
    styleId: string;
    userId?: string;  // 可选，后端会从 JWT 获取
    slides: Array<{
      html: string;
      css: string;
      js?: string;
      title: string;
      description?: string;
      annotations: ElementAnnotation[];
    }>;
  }): Promise<AIPresentation> {
    const { data } = await apiClient.post<AIPresentation>('/ai-presentations', params);
    return data;
  },

  async update(
    id: string,
    updates: {
      title?: string;
      description?: string;
      metadata?: PresentationMetadata;
    }
  ): Promise<AIPresentation> {
    const { data } = await apiClient.put<AIPresentation>(`/ai-presentations/${id}`, updates);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/ai-presentations/${id}`);
  },

  // 幻灯片操作
  async updateSlide(
    presentationId: string,
    slideId: string,
    updates: {
      html?: string;
      css?: string;
      js?: string;
      title?: string;
      description?: string;
      annotations?: ElementAnnotation[];
    }
  ): Promise<AISlide> {
    const { data } = await apiClient.put<AISlide>(
      `/ai-presentations/${presentationId}/slides/${slideId}`,
      updates
    );
    return data;
  },

  async createSlide(
    presentationId: string,
    slide: {
      html: string;
      css: string;
      js?: string;
      title: string;
      description?: string;
      annotations?: ElementAnnotation[];
    }
  ): Promise<AISlide> {
    const { data } = await apiClient.post<AISlide>(
      `/ai-presentations/${presentationId}/slides`,
      slide
    );
    return data;
  },

  async deleteSlide(presentationId: string, slideId: string): Promise<void> {
    await apiClient.delete(`/ai-presentations/${presentationId}/slides/${slideId}`);
  },
};

// ============================================================
// AI生成API（更新）
// ============================================================

export const aiAPI = {
  // 生成幻灯片
  async generate(request: GenerateRequest): Promise<GenerateResponse> {
    const { data } = await apiClient.post<GenerateResponse>('/ai/generate', request);
    return data;
  },

  // 生成幻灯片大纲 (第一阶段)
  async generateOutline(request: GenerateRequest): Promise<{ success: boolean; outline: Array<{ title: string; description: string }> }> {
    const { data } = await backendClient.post<{ success: boolean; outline: Array<{ title: string; description: string }> }>('/ai/generate-outline', request);
    return data;
  },

  // 编辑幻灯片
  async edit(request: EditRequest): Promise<EditResponse> {
    const { data } = await apiClient.post<EditResponse>('/ai/edit', request);
    return data;
  },

  // 生成完整演示文稿 - 采用异步轮询模式 (第二阶段)
  async generatePresentation(params: GenerateRequest & {
    title: string;
    description?: string;
    userId?: string;
    outline: Array<{ title: string; description: string }>;
  }, onProgress?: (current: number, total: number, currentTitle: string) => void): Promise<AIPresentation> {
    // 1. 发送请求，后端立即返回 taskId
    const { data } = await backendClient.post<{ taskId: string, status: string }>('/ai/generate-presentation', params);
    
    if (!data.taskId) {
      throw new Error('未获取到任务ID');
    }

    // 2. 封装轮询逻辑，让外部 UI 依然像等待一个 Promise 一样简单
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          // 查询任务状态
          const res = await backendClient.get<{
            id: string;
            status: 'pending' | 'processing' | 'completed' | 'failed';
            progress?: { current: number; total: number; currentTitle?: string };
            result?: any;
            error?: string;
          }>(`/ai/tasks/${data.taskId}`);

          const task = res.data;

          // 报告进度
          if (task.progress && onProgress) {
            onProgress(task.progress.current, task.progress.total, task.progress.currentTitle || '');
          }

          if (task.status === 'completed' && task.result) {
            resolve(normalizePresentation(task.result));
          } else if (task.status === 'failed') {
            reject(new Error(task.error || 'AI 生成失败'));
          } else {
            // 继续轮询，每 2 秒查一次
            setTimeout(poll, 2000);
          }
        } catch (error) {
          // 轮询请求失败（可能是网络瞬时抖动），继续重试而不是直接报错
          console.warn('轮询状态失败，将在 3 秒后重试...', error);
          setTimeout(poll, 3000);
        }
      };

      // 开始轮询
      setTimeout(poll, 2000);
    });
  },

  // 美化风格描述（用于优化用户的演示文稿描述）
  async beautifyStyleDescription(description: string): Promise<{ success: boolean; content: string }> {
    const { data } = await backendClient.post<{ success: boolean; content: string }>('/ai/beautify-style', {
      description,
    });
    return data;
  },

  // 美化设计风格规则（用于优化设计模板的 rules 字段）
  async beautifyStyleRules(rules: string): Promise<{ success: boolean; content: string }> {
    const { data } = await backendClient.post<{ success: boolean; content: string }>('/ai/beautify-rules', {
      rules,
    });
    return data;
  },
};
