/**
 * 诊断工具 - 用于调试前端与后端连接问题
 */

function resolveApiBaseURL() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3001/api`;
  }
  return 'http://localhost:3001/api';
}

function resolveBackendBaseURL() {
  const apiBaseURL = resolveApiBaseURL();
  return apiBaseURL.endsWith('/api') ? apiBaseURL.slice(0, -4) : apiBaseURL;
}

export async function checkBackendConnection(): Promise<{
  success: boolean;
  message: string;
  details?: Record<string, unknown>;
}> {
  try {
    const response = await fetch(`${resolveBackendBaseURL()}/health`);
    if (!response.ok) {
      return {
        success: false,
        message: `后端返回错误状态: ${response.status}`,
      };
    }
    const data = await response.json();
    return {
      success: true,
      message: '后端连接正常',
      details: data,
    };
  } catch (error) {
    return {
      success: false,
      message: '无法连接到后端服务器',
      details: {
        error: error instanceof Error ? error.message : String(error),
        hint: '请确保后端服务运行在 http://localhost:3001',
      },
    };
  }
}

export async function checkAuthentication(): Promise<{
  authenticated: boolean;
  hasToken: boolean;
  userId?: string;
  message: string;
}> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  if (!token) {
    return {
      authenticated: false,
      hasToken: false,
      message: '未找到认证token，请先登录',
    };
  }

  try {
    const response = await fetch(`${resolveApiBaseURL()}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return {
        authenticated: false,
        hasToken: true,
        message: `认证失败: ${response.status}`,
      };
    }

    const data = await response.json();
    return {
      authenticated: true,
      hasToken: true,
      userId: data.user?.id,
      message: '认证正常',
    };
  } catch (error) {
    return {
      authenticated: false,
      hasToken: true,
      message: `认证检查失败: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

export async function checkProjectAccess(projectId: string): Promise<{
  hasAccess: boolean;
  message: string;
  project?: {
    id: string;
    title: string;
    userId: string;
  };
}> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  if (!token) {
    return {
      hasAccess: false,
      message: '未认证，无法检查项目访问权限',
    };
  }

  try {
    const response = await fetch(`${resolveApiBaseURL()}/projects/${projectId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return {
        hasAccess: false,
        message: `无法访问项目 (HTTP ${response.status})`,
      };
    }

    const project = await response.json();
    return {
      hasAccess: true,
      message: '项目访问正常',
      project,
    };
  } catch (error) {
    return {
      hasAccess: false,
      message: `项目访问检查失败: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

type BackendDiagnosticResult = Awaited<ReturnType<typeof checkBackendConnection>>;
type AuthenticationDiagnosticResult = Awaited<ReturnType<typeof checkAuthentication>>;
type ProjectAccessDiagnosticResult = Awaited<ReturnType<typeof checkProjectAccess>>;

export async function runFullDiagnostics(projectId: string): Promise<{
  backend: BackendDiagnosticResult;
  auth: AuthenticationDiagnosticResult;
  project: ProjectAccessDiagnosticResult;
}> {
  return {
    backend: await checkBackendConnection(),
    auth: await checkAuthentication(),
    project: await checkProjectAccess(projectId),
  };
}
