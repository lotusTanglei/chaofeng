import { render, screen, waitFor } from '@testing-library/react';
import React, { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './page';
import { projectAPI } from '@/lib/api';

const replaceMock = vi.fn();
const toastMock = vi.fn();
const checkAuthMock = vi.fn();
const logoutMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: replaceMock,
  }),
}));

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: toastMock,
  }),
}));

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    user: { id: 'user_1', email: 'test@chaofeng.com' },
    checkAuth: checkAuthMock,
    logout: logoutMock,
  }),
}));

vi.mock('@/lib/api', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/api')>();
  return {
    ...original,
    projectAPI: {
      ...original.projectAPI,
      getProjects: vi.fn(),
    },
  };
});

describe('DashboardPage', () => {
  beforeEach(() => {
    replaceMock.mockReset();
    toastMock.mockReset();
    checkAuthMock.mockReset();
    logoutMock.mockReset();
    vi.mocked(projectAPI.getProjects).mockReset();
  });

  it('加载项目列表并展示进入编辑入口', async () => {
    checkAuthMock.mockResolvedValue(true);
    vi.mocked(projectAPI.getProjects).mockResolvedValue({
      items: [
        {
          id: 'project_1',
          title: '演示项目',
          userId: 'user_1',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 1,
        totalPages: 1,
      },
    });

    render(<DashboardPage />);

    expect(await screen.findByText('演示项目')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '进入编辑' })).toHaveAttribute('href', '/editor/project_1');
    await waitFor(() => {
      expect(projectAPI.getProjects).toHaveBeenCalledWith(1, 10);
    });
  });
});
