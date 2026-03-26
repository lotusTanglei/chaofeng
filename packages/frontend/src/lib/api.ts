import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Slide, SlideComponent } from '@/types/slide';

type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'INTERNAL_SERVER_ERROR';

type ApiErrorResponse = {
  error?: string;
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

const apiClientHooks: ApiClientHooks = {};
let sessionExpiredNotified = false;

function resolveApiBaseURL() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3001/api`;
  }
  return 'http://localhost:3001/api';
}

function isApiErrorCode(code: string): code is ApiErrorCode {
  return code in API_ERROR_CODE_MESSAGES;
}

function pickResponseMessage(response?: ApiErrorResponse): string | null {
  return typeof response?.error === 'string' && response.error.trim().length > 0
    ? response.error
    : null;
}

function mapApiErrorMessage(status: number | null, code: string | null, fallback: string): string {
  if (code && isApiErrorCode(code)) {
    return API_ERROR_CODE_MESSAGES[code];
  }
  if (status && HTTP_STATUS_MESSAGES[status]) {
    return HTTP_STATUS_MESSAGES[status];
  }
  if (!fallback || fallback === 'Network Error') {
    return '网络连接异常，请检查网络后重试';
  }
  return fallback;
}

function handleSessionExpired(message: string) {
  if (sessionExpiredNotified) {
    return;
  }
  sessionExpiredNotified = true;
  if (apiClientHooks.onSessionExpired) {
    apiClientHooks.onSessionExpired();
  } else if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    window.location.href = '/';
  }
  apiClientHooks.onSessionExpiredToast?.(message);
}

export class ApiClientError extends Error {
  public readonly status: number | null;
  public readonly code: string | null;
  public readonly details: unknown;
  public readonly isNetworkError: boolean;

  constructor(message: string, meta: ApiClientErrorMeta) {
    super(message);
    this.name = 'ApiClientError';
    this.status = meta.status;
    this.code = meta.code;
    this.details = meta.details;
    this.isNetworkError = meta.isNetworkError;
  }
}

export function registerApiClientHooks(hooks: ApiClientHooks) {
  apiClientHooks.onSessionExpired = hooks.onSessionExpired;
  apiClientHooks.onSessionExpiredToast = hooks.onSessionExpiredToast;
}

export function resetApiSessionExpiredState() {
  sessionExpiredNotified = false;
}

const api = axios.create({
  baseURL: resolveApiBaseURL(),
  timeout: 120000, // 将默认超时时间增加到 2 分钟，防止 AI 生成等长耗时请求断开
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    const originalRequest = axiosError.config as RetryableRequestConfig | undefined;
    const status = axiosError.response?.status ?? null;
    const codeFromResponse = axiosError.response?.data?.code;
    const code = typeof codeFromResponse === 'string' ? codeFromResponse : null;
    const details = axiosError.response?.data?.details;
    const fallback = pickResponseMessage(axiosError.response?.data) ?? axiosError.message ?? '请求失败';
    const message = mapApiErrorMessage(status, code, fallback);

    if (status === 401 && originalRequest && !originalRequest._sessionExpiredHandled) {
      originalRequest._sessionExpiredHandled = true;
      handleSessionExpired(message);
    } else if (status === 401 && !originalRequest) {
      handleSessionExpired(message);
    }

    return Promise.reject(new ApiClientError(message, {
      status,
      code,
      details,
      isNetworkError: !axiosError.response,
    }));
  }
);

export interface Project {
  id: string;
  title: string;
  userId: string;
  templateId?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

// 重新导出 Slide 类型以保持向后兼容
export type { Slide, SlideComponent } from '@/types/slide';

export const authAPI = {
  login: (email: string) =>
    api.post('/auth/login', { email }).then((res) => res.data),

  register: (email: string, name: string) =>
    api.post('/auth/register', { email, name }).then((res) => res.data),

  getMe: () => api.get('/auth/me').then((res) => res.data),

  setApiKey: (apiKey: string, apiProvider: string, apiUrl?: string, apiModel?: string) =>
    api.post('/auth/api-key', { apiKey, apiProvider, apiUrl, apiModel }).then((res) => res.data),

  deleteApiKey: () =>
    api.delete('/auth/api-key').then((res) => res.data),

  updateProfile: (data: { name?: string; image?: string }) =>
    api.put('/auth/profile', data).then((res) => res.data),

  logout: () => api.post('/auth/logout').then((res) => res.data),

  checkAuth: () => api.get('/auth/check').then((res) => res.data),
};

export const projectAPI = {
  getProjects: (page = 1, pageSize = 10) =>
    api.get<{ items: Project[]; pagination: Pagination }>('/projects', {
      params: { page, pageSize },
    }).then((res) => res.data),
  getProject: (projectId: string) =>
    api.get<Project>(`/projects/${projectId}`).then((res) => res.data),
  createProject: (data: { title: string; templateId?: string }) =>
    api.post<Project>('/projects', data).then((res) => res.data),
  renameProject: (projectId: string, title: string) =>
    api.put<Project>(`/projects/${projectId}`, { title }).then((res) => res.data),
  deleteProject: (projectId: string) =>
    api.delete<{ success: boolean }>(`/projects/${projectId}`).then((res) => res.data),
};

export const slideAPI = {
  getSlides: (projectId: string) =>
    api.get<any[]>('/slides', { params: { projectId } })
      .then((res) => res.data.map((backendSlide) => {
        const content = backendSlide.content || {};
        return {
          id: backendSlide.id,
          projectId: backendSlide.projectId,
          order: backendSlide.order,
          schemaVersion: backendSlide.schemaVersion,
          content: {
            title: content.title || '未命名幻灯片',
            components: content.components || [],
            layout: content.layout,
            theme: content.theme,
          },
          background: backendSlide.background,
          backgroundType: backendSlide.backgroundType as any,
          backgroundPosition: backendSlide.backgroundPosition || undefined,
          backgroundSize: backendSlide.backgroundSize || undefined,
          music: backendSlide.music,
          musicLoop: backendSlide.musicLoop,
          transition: backendSlide.transition,
          speakerNotes: backendSlide.speakerNotes,
          createdAt: new Date(backendSlide.createdAt),
          updatedAt: new Date(backendSlide.updatedAt),
        } as Slide;
      })),

  createSlide: (projectId: string, payload: {
    title?: string;
    components?: SlideComponent[];
    background?: string;
    backgroundType?: 'color' | 'gradient' | 'image';
    backgroundPosition?: string;
    backgroundSize?: string;
    music?: string;
    musicLoop?: boolean;
    transition?: string;
    speakerNotes?: string;
    layout?: string;
    theme?: any;
  }) => {
    const content = {
      title: payload.title || '未命名幻灯片',
      components: payload.components || [],
      layout: payload.layout,
      theme: payload.theme,
    };
    return api.post<any>('/slides', {
      projectId,
      content,
      background: payload.background || null,
      backgroundType: payload.backgroundType || 'color',
      backgroundPosition: payload.backgroundPosition || 'center',
      backgroundSize: payload.backgroundSize || 'cover',
      music: payload.music || null,
      musicLoop: payload.musicLoop || false,
      transition: payload.transition || 'none',
      speakerNotes: payload.speakerNotes || null,
      schemaVersion: 2,
    }).then((res) => {
      const resContent = res.data.content || {};
      return {
        id: res.data.id,
        projectId: res.data.projectId,
        order: res.data.order,
        schemaVersion: res.data.schemaVersion,
        content: {
          title: resContent.title || content.title,
          components: resContent.components || content.components,
          layout: resContent.layout || content.layout,
          theme: resContent.theme || content.theme,
        },
        background: res.data.background,
        backgroundType: res.data.backgroundType as any,
        backgroundPosition: res.data.backgroundPosition || undefined,
        backgroundSize: res.data.backgroundSize || undefined,
        music: res.data.music,
        musicLoop: res.data.musicLoop,
        transition: res.data.transition,
        speakerNotes: res.data.speakerNotes,
        createdAt: new Date(res.data.createdAt),
        updatedAt: new Date(res.data.updatedAt),
      } as Slide;
    });
  },

  updateSlide: (slideId: string, payload: {
    title?: string;
    components?: SlideComponent[];
    background?: string | null;
    backgroundType?: 'color' | 'gradient' | 'image';
    backgroundPosition?: string;
    backgroundSize?: string;
    music?: string | null;
    musicLoop?: boolean;
    transition?: string;
    speakerNotes?: string | null;
    layout?: string;
    theme?: any;
  }) => {
    const content: any = {};
    if (payload.title !== undefined) content.title = payload.title;
    if (payload.components !== undefined) content.components = payload.components;
    if (payload.layout !== undefined) content.layout = payload.layout;
    if (payload.theme !== undefined) content.theme = payload.theme;

    const updateData: any = { content };
    if (payload.background !== undefined) updateData.background = payload.background;
    if (payload.backgroundType !== undefined) updateData.backgroundType = payload.backgroundType;
    if (payload.backgroundPosition !== undefined) updateData.backgroundPosition = payload.backgroundPosition;
    if (payload.backgroundSize !== undefined) updateData.backgroundSize = payload.backgroundSize;
    if (payload.music !== undefined) updateData.music = payload.music;
    if (payload.musicLoop !== undefined) updateData.musicLoop = payload.musicLoop;
    if (payload.transition !== undefined) updateData.transition = payload.transition;
    if (payload.speakerNotes !== undefined) updateData.speakerNotes = payload.speakerNotes;

    return api.put<any>(`/slides/${slideId}`, updateData)
      .then((res) => {
        const resContent = res.data.content || {};
        return {
          id: res.data.id,
          projectId: res.data.projectId,
          order: res.data.order,
          schemaVersion: res.data.schemaVersion,
          content: {
            title: resContent.title,
            components: resContent.components || [],
            layout: resContent.layout,
            theme: resContent.theme,
          },
          background: res.data.background,
          backgroundType: res.data.backgroundType as any,
          backgroundPosition: res.data.backgroundPosition || undefined,
          backgroundSize: res.data.backgroundSize || undefined,
          music: res.data.music,
          musicLoop: res.data.musicLoop,
          transition: res.data.transition,
          speakerNotes: res.data.speakerNotes,
          createdAt: new Date(res.data.createdAt),
          updatedAt: new Date(res.data.updatedAt),
        } as Slide;
      });
  },

  deleteSlide: (slideId: string) =>
    api.delete<{ success: boolean }>(`/slides/${slideId}`).then((res) => res.data),
  reorderSlides: (projectId: string, items: Array<{ id: string; order: number }>) =>
    api.put<any[]>('/slides/reorder', { projectId, items })
      .then((res) => res.data.map((backendSlide) => {
        const content = backendSlide.content || {};
        return {
          id: backendSlide.id,
          projectId: backendSlide.projectId,
          order: backendSlide.order,
          schemaVersion: backendSlide.schemaVersion,
          content: {
            title: content.title || '未命名幻灯片',
            components: content.components || [],
            layout: content.layout,
            theme: content.theme,
          },
          background: backendSlide.background,
          backgroundType: backendSlide.backgroundType as any,
          backgroundPosition: backendSlide.backgroundPosition || undefined,
          backgroundSize: backendSlide.backgroundSize || undefined,
          music: backendSlide.music,
          musicLoop: backendSlide.musicLoop,
          transition: backendSlide.transition,
          speakerNotes: backendSlide.speakerNotes,
          createdAt: new Date(backendSlide.createdAt),
          updatedAt: new Date(backendSlide.updatedAt),
        } as Slide;
      })),
};

export type GeneratedPresentation = {
  title: string;
  slides: Array<{
    title: string;
    body: string;
  }>;
};

export const aiAPI = {
  generatePresentation: (topic: string, slideCount: number) =>
    api.post<GeneratedPresentation>('/ai/generate', { topic, slideCount }, {
      timeout: 300000 // 为 AI 生成接口单独设置 5 分钟超时，大模型生成往往需要较长时间
    }).then((res) => res.data),

  generateOutline: (topic: string) =>
    api.post<GeneratedPresentation>('/ai/outline', { topic }, {
      timeout: 300000
    }).then((res) => res.data),

  generateSlide: (data: unknown) =>
    api.post('/ai/slide', data, {
      timeout: 300000
    }).then((res) => res.data),

  generateImages: (topic: string, count: number = 1) =>
    api.post('/ai/images', { topic, count }, {
      timeout: 300000
    }).then((res) => res.data),
};

export type ExportOptions = {
  theme?: 'white' | 'black' | 'league' | 'beige' | 'night' | 'serif' | 'simple' | 'solarized';
  transition?: 'none' | 'fade' | 'slide' | 'convex' | 'concave' | 'zoom';
};

export interface Template {
  id: string;
  name: string;
  description: string | null;
  thumbnail: string | null;
  themeConfig: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  slides?: TemplateSlide[];
}

export interface TemplateSlide {
  id: string;
  templateId: string;
  order: number;
  name: string;
  layoutType: string;
  schemaVersion: number;
  content: string;
  background: string | null;
  backgroundType: string | null;
  backgroundPosition: string | null;
  backgroundSize: string | null;
  createdAt: string;
  updatedAt: string;
  components?: TemplateComponent[];
}

export interface TemplateComponent {
  id: string;
  templateSlideId: string;
  type: string;
  content: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  style: string | null;
  isPlaceholder: boolean;
  placeholderRole: string | null;
  createdAt: string;
  updatedAt: string;
}

export const templateAPI = {
  getTemplates: () => api.get<{ success: boolean; data: Template[] }>('/templates').then((res) => res.data.data),
  getTemplate: (id: string) => api.get<{ success: boolean; data: Template }>(`/templates/${id}`).then((res) => res.data.data),

  createTemplate: (data: {
    name: string;
    description?: string;
    thumbnail?: string;
    themeConfig?: string;
    isSystem?: boolean;
  }) => api.post<{ success: boolean; data: Template }>('/templates', data).then((res) => res.data.data),

  updateTemplate: (id: string, data: {
    name?: string;
    description?: string;
    thumbnail?: string;
    themeConfig?: string;
  }) => api.put<{ success: boolean; data: Template }>(`/templates/${id}`, data).then((res) => res.data.data),

  deleteTemplate: (id: string) => api.delete<{ success: boolean; message: string }>(`/templates/${id}`).then((res) => res.data),

  // 版式页相关
  createTemplateSlide: (templateId: string, data: {
    name: string;
    layoutType?: string;
    content?: string;
    background?: string;
    backgroundType?: string;
    backgroundPosition?: string;
    backgroundSize?: string;
  }) => api.post<{ success: boolean; data: TemplateSlide }>(`/templates/${templateId}/slides`, data).then((res) => res.data.data),

  updateTemplateSlide: (templateId: string, slideId: string, data: {
    name?: string;
    layoutType?: string;
    content?: string;
    background?: string;
    backgroundType?: string;
    backgroundPosition?: string;
    backgroundSize?: string;
  }) => api.put<{ success: boolean; data: TemplateSlide }>(`/templates/${templateId}/slides/${slideId}`, data).then((res) => res.data.data),

  deleteTemplateSlide: (templateId: string, slideId: string) =>
    api.delete<{ success: boolean; message: string }>(`/templates/${templateId}/slides/${slideId}`).then((res) => res.data),

  // 组件相关
  createTemplateComponent: (templateId: string, slideId: string, data: {
    type: string;
    content?: string;
    x: number;
    y: number;
    width?: number;
    height?: number;
    rotation?: number;
    zIndex?: number;
    opacity?: number;
    style?: string;
    isPlaceholder?: boolean;
    placeholderRole?: string;
  }) => api.post<{ success: boolean; data: TemplateComponent }>(`/templates/${templateId}/slides/${slideId}/components`, data).then((res) => res.data.data),

  updateTemplateComponent: (templateId: string, slideId: string, componentId: string, data: {
    type?: string;
    content?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    rotation?: number;
    zIndex?: number;
    opacity?: number;
    style?: string;
    isPlaceholder?: boolean;
    placeholderRole?: string;
  }) => api.put<{ success: boolean; data: TemplateComponent }>(`/templates/${templateId}/slides/${slideId}/components/${componentId}`, data).then((res) => res.data.data),

  deleteTemplateComponent: (templateId: string, slideId: string, componentId: string) =>
    api.delete<{ success: boolean; message: string }>(`/templates/${templateId}/slides/${slideId}/components/${componentId}`).then((res) => res.data),
};

export const exportAPI = {
  exportProject: (projectId: string, options: ExportOptions = {}) =>
    api.post(`/export/project/${projectId}`, options, {
      responseType: 'blob',
    }).then((res) => res.data),

  getPreview: (projectId: string, options: ExportOptions = {}) =>
    api.get(`/export/preview/${projectId}`, { params: options }).then((res) => res.data),
};

export default api;
