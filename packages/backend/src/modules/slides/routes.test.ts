import Fastify from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError, ErrorCode } from '@/errors/app-error';

const {
  mockProjectFindUnique,
  mockSlideAggregate,
  mockSlideCreate,
  mockSlideFindMany,
  mockSlideFindUnique,
  mockSlideUpdate,
  mockSlideDelete,
  mockTransaction,
  mockTxSlideUpdate,
} = vi.hoisted(() => ({
  mockProjectFindUnique: vi.fn(),
  mockSlideAggregate: vi.fn(),
  mockSlideCreate: vi.fn(),
  mockSlideFindMany: vi.fn(),
  mockSlideFindUnique: vi.fn(),
  mockSlideUpdate: vi.fn(),
  mockSlideDelete: vi.fn(),
  mockTransaction: vi.fn(),
  mockTxSlideUpdate: vi.fn(),
}));

vi.mock('@/utils/db', () => ({
  prisma: {
    project: {
      findUnique: mockProjectFindUnique,
    },
    slide: {
      aggregate: mockSlideAggregate,
      create: mockSlideCreate,
      findMany: mockSlideFindMany,
      findUnique: mockSlideFindUnique,
      update: mockSlideUpdate,
      delete: mockSlideDelete,
    },
    $transaction: mockTransaction,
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

import { slideRoutes } from './routes';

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

  await app.register(slideRoutes, { prefix: '/slides' });
  return app;
}

describe('slide routes', () => {
  beforeEach(() => {
    mockProjectFindUnique.mockReset();
    mockSlideAggregate.mockReset();
    mockSlideCreate.mockReset();
    mockSlideFindMany.mockReset();
    mockSlideFindUnique.mockReset();
    mockSlideUpdate.mockReset();
    mockSlideDelete.mockReset();
    mockTransaction.mockReset();
    mockTxSlideUpdate.mockReset();

    mockTransaction.mockImplementation(async (callback: (tx: any) => Promise<unknown>) => callback({
      slide: {
        update: mockTxSlideUpdate,
      },
    }));
  });

  it('新增幻灯片成功', async () => {
    const app = await createApp();
    mockProjectFindUnique.mockResolvedValue({ id: 'project_1', userId: 'user_1' });
    mockSlideAggregate.mockResolvedValue({ _max: { order: 1 } });
    mockSlideCreate.mockResolvedValue({
      id: 'slide_3',
      projectId: 'project_1',
      order: 2,
      schemaVersion: 1,
      content: { type: 'title', text: '新页' },
      background: null,
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    });

    const response = await app.inject({
      method: 'POST',
      url: '/slides',
      headers: { authorization: 'Bearer valid-token' },
      payload: {
        projectId: 'project_1',
        content: { type: 'title', text: '新页' },
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().order).toBe(2);
    expect(mockSlideCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        order: 2,
      }),
    }));

    await app.close();
  });

  it('新增触发唯一约束冲突返回422', async () => {
    const app = await createApp();
    mockProjectFindUnique.mockResolvedValue({ id: 'project_1', userId: 'user_1' });
    mockSlideAggregate.mockResolvedValue({ _max: { order: 1 } });
    mockSlideCreate.mockRejectedValue({
      code: 'P2002',
    });

    const response = await app.inject({
      method: 'POST',
      url: '/slides',
      headers: { authorization: 'Bearer valid-token' },
      payload: {
        projectId: 'project_1',
        content: { type: 'title', text: '新页' },
      },
    });

    expect(response.statusCode).toBe(422);
    expect(response.json().code).toBe('VALIDATION_ERROR');

    await app.close();
  });

  it('列表接口未认证返回401', async () => {
    const app = await createApp();

    const response = await app.inject({
      method: 'GET',
      url: '/slides?projectId=project_1',
    });

    expect(response.statusCode).toBe(401);
    expect(response.json().code).toBe('UNAUTHORIZED');

    await app.close();
  });

  it('更新他人幻灯片返回403', async () => {
    const app = await createApp();
    mockSlideFindUnique.mockResolvedValue({
      id: 'slide_1',
      projectId: 'project_1',
      project: { userId: 'user_2' },
    });

    const response = await app.inject({
      method: 'PUT',
      url: '/slides/slide_1',
      headers: { authorization: 'Bearer valid-token' },
      payload: {
        content: { type: 'title', text: '修改' },
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json().code).toBe('FORBIDDEN');

    await app.close();
  });

  it('删除幻灯片成功', async () => {
    const app = await createApp();
    mockSlideFindUnique.mockResolvedValue({
      id: 'slide_1',
      projectId: 'project_1',
      project: { userId: 'user_1' },
    });
    mockSlideDelete.mockResolvedValue({ id: 'slide_1' });

    const response = await app.inject({
      method: 'DELETE',
      url: '/slides/slide_1',
      headers: { authorization: 'Bearer valid-token' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().success).toBe(true);

    await app.close();
  });

  it('排序成功并返回最新顺序', async () => {
    const app = await createApp();
    mockProjectFindUnique.mockResolvedValue({ id: 'project_1', userId: 'user_1' });
    mockSlideFindMany
      .mockResolvedValueOnce([{ id: 'slide_1' }, { id: 'slide_2' }])
      .mockResolvedValueOnce([
        {
          id: 'slide_2',
          projectId: 'project_1',
          order: 0,
          schemaVersion: 1,
          content: { title: 'B' },
          background: null,
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
        },
        {
          id: 'slide_1',
          projectId: 'project_1',
          order: 1,
          schemaVersion: 1,
          content: { title: 'A' },
          background: null,
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
        },
      ]);

    const response = await app.inject({
      method: 'PUT',
      url: '/slides/reorder',
      headers: { authorization: 'Bearer valid-token' },
      payload: {
        projectId: 'project_1',
        items: [
          { id: 'slide_2', order: 0 },
          { id: 'slide_1', order: 1 },
        ],
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()[0].id).toBe('slide_2');
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockTxSlideUpdate).toHaveBeenCalledTimes(4);

    await app.close();
  });

  it('排序重复order返回422', async () => {
    const app = await createApp();
    mockProjectFindUnique.mockResolvedValue({ id: 'project_1', userId: 'user_1' });

    const response = await app.inject({
      method: 'PUT',
      url: '/slides/reorder',
      headers: { authorization: 'Bearer valid-token' },
      payload: {
        projectId: 'project_1',
        items: [
          { id: 'slide_1', order: 0 },
          { id: 'slide_2', order: 0 },
        ],
      },
    });

    expect(response.statusCode).toBe(422);
    expect(response.json().code).toBe('VALIDATION_ERROR');
    expect(mockTransaction).not.toHaveBeenCalled();

    await app.close();
  });
});
