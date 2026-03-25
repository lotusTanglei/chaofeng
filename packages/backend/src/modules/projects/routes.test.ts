import Fastify from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError, ErrorCode } from '@/errors/app-error';

const { mockCreate, mockFindMany, mockCount, mockFindUnique, mockUpdate, mockDelete } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
  mockFindMany: vi.fn(),
  mockCount: vi.fn(),
  mockFindUnique: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
}));

vi.mock('@/utils/db', () => ({
  prisma: {
    project: {
      create: mockCreate,
      findMany: mockFindMany,
      count: mockCount,
      findUnique: mockFindUnique,
      update: mockUpdate,
      delete: mockDelete,
    },
  },
}));

vi.mock('@/utils/jwt', () => ({
  authenticate: async (request: any) => {
    const authHeader = request.headers.authorization;
    if (authHeader !== 'Bearer valid-token') {
      throw new AppError(401, ErrorCode.UNAUTHORIZED, '认证失败');
    }
    request.user = {
      id: 'user_1',
      email: 'test@chaofeng.com',
      name: 'Test User',
      image: null,
      apiKey: null,
      apiProvider: null,
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    };
  },
}));

import { projectRoutes } from './routes';

async function createApp() {
  const app = Fastify();

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      reply.status(error.statusCode).send({
        error: error.message,
        code: error.code,
        details: error.details,
      });
      return;
    }

    request.log.error(error);
    reply.status(500).send({
      error: '服务器内部错误',
      code: ErrorCode.INTERNAL_SERVER_ERROR,
    });
  });

  await app.register(projectRoutes, { prefix: '/projects' });
  return app;
}

describe('project routes', () => {
  beforeEach(() => {
    mockCreate.mockReset();
    mockFindMany.mockReset();
    mockCount.mockReset();
    mockFindUnique.mockReset();
    mockUpdate.mockReset();
    mockDelete.mockReset();
  });

  it('创建项目成功', async () => {
    const app = await createApp();

    mockCreate.mockResolvedValue({
      id: 'project_1',
      title: '演示项目',
      userId: 'user_1',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    });

    const response = await app.inject({
      method: 'POST',
      url: '/projects',
      headers: { authorization: 'Bearer valid-token' },
      payload: { title: '演示项目' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().title).toBe('演示项目');

    await app.close();
  });

  it('分页列表返回当前用户项目', async () => {
    const app = await createApp();

    mockFindMany.mockResolvedValue([
      {
        id: 'project_1',
        title: '项目1',
        userId: 'user_1',
        createdAt: new Date('2024-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-01-02T00:00:00.000Z'),
      },
    ]);
    mockCount.mockResolvedValue(3);

    const response = await app.inject({
      method: 'GET',
      url: '/projects?page=2&pageSize=1',
      headers: { authorization: 'Bearer valid-token' },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.items).toHaveLength(1);
    expect(body.pagination.page).toBe(2);
    expect(body.pagination.pageSize).toBe(1);
    expect(body.pagination.total).toBe(3);
    expect(body.pagination.totalPages).toBe(3);

    await app.close();
  });

  it('按ID获取当前用户项目成功', async () => {
    const app = await createApp();

    mockFindUnique.mockResolvedValue({
      id: 'project_1',
      title: '项目详情',
      userId: 'user_1',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-02T00:00:00.000Z'),
    });

    const response = await app.inject({
      method: 'GET',
      url: '/projects/project_1',
      headers: { authorization: 'Bearer valid-token' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().id).toBe('project_1');
    expect(response.json().title).toBe('项目详情');

    await app.close();
  });

  it('重命名他人项目返回403', async () => {
    const app = await createApp();

    mockFindUnique.mockResolvedValue({
      id: 'project_2',
      userId: 'user_2',
    });

    const response = await app.inject({
      method: 'PUT',
      url: '/projects/project_2',
      headers: { authorization: 'Bearer valid-token' },
      payload: { title: '新名称' },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json().code).toBe('FORBIDDEN');

    await app.close();
  });

  it('重命名不存在项目返回404', async () => {
    const app = await createApp();

    mockFindUnique.mockResolvedValue(null);

    const response = await app.inject({
      method: 'PUT',
      url: '/projects/not-exists',
      headers: { authorization: 'Bearer valid-token' },
      payload: { title: '新名称' },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json().code).toBe('NOT_FOUND');

    await app.close();
  });

  it('参数无效返回422', async () => {
    const app = await createApp();

    const response = await app.inject({
      method: 'POST',
      url: '/projects',
      headers: { authorization: 'Bearer valid-token' },
      payload: { title: '' },
    });

    expect(response.statusCode).toBe(422);
    expect(response.json().code).toBe('VALIDATION_ERROR');

    await app.close();
  });

  it('未认证请求返回401', async () => {
    const app = await createApp();

    const response = await app.inject({
      method: 'GET',
      url: '/projects',
    });

    expect(response.statusCode).toBe(401);
    expect(response.json().code).toBe('UNAUTHORIZED');

    await app.close();
  });

  it('删除项目成功', async () => {
    const app = await createApp();

    mockFindUnique.mockResolvedValue({
      id: 'project_1',
      userId: 'user_1',
    });
    mockDelete.mockResolvedValue({
      id: 'project_1',
    });

    const response = await app.inject({
      method: 'DELETE',
      url: '/projects/project_1',
      headers: { authorization: 'Bearer valid-token' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().success).toBe(true);

    await app.close();
  });
});
