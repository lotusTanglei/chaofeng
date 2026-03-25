import Fastify from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockFindUnique, mockCreate, mockGenerateToken } = vi.hoisted(() => ({
  mockFindUnique: vi.fn(),
  mockCreate: vi.fn(),
  mockGenerateToken: vi.fn(),
}));

vi.mock('@/utils/db', () => ({
  prisma: {
    user: {
      findUnique: mockFindUnique,
      create: mockCreate,
      update: vi.fn(),
    },
  },
}));

vi.mock('@/utils/jwt', () => ({
  generateToken: mockGenerateToken,
  authenticate: async (request: any, reply: any) => {
    const authHeader = request.headers.authorization;

    if (authHeader !== 'Bearer valid-token') {
      reply.code(401).send({
        error: '认证失败',
        message: '未提供认证token',
      });
      throw new Error('未提供认证token');
    }

    request.user = {
      id: 'user_1',
      email: 'test@chaofeng.com',
      name: 'test',
      image: null,
      apiKey: 'encrypted-key',
      apiProvider: 'openai',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    };
  },
}));

vi.mock('@/utils/encryption', () => ({
  encrypt: (value: string) => `encrypted:${value}`,
}));

vi.mock('@/middleware/auth', () => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
}));

vi.mock('./schemas', () => ({
  registerSchema: {
    type: 'object',
    properties: {
      email: { type: 'string' },
      name: { type: 'string' },
    },
    required: ['email', 'name'],
  },
  loginSchema: {
    type: 'object',
    properties: {
      email: { type: 'string' },
    },
    required: ['email'],
  },
  apiKeySchema: {
    type: 'object',
    properties: {
      apiKey: { type: 'string' },
      apiProvider: { type: 'string' },
    },
    required: ['apiKey', 'apiProvider'],
  },
  updateProfileSchema: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      image: { type: 'string' },
    },
  },
  resetPasswordSchema: {
    type: 'object',
    properties: {
      currentPassword: { type: 'string' },
      newPassword: { type: 'string' },
    },
    required: ['currentPassword', 'newPassword'],
  },
}));

import { authRoutes } from './routes';

async function createApp() {
  const app = Fastify();
  app.decorateReply('setCookie', function () {
    return this;
  });
  app.decorateReply('clearCookie', function () {
    return this;
  });
  await app.register(authRoutes, { prefix: '/auth' });
  return app;
}

describe('auth routes', () => {
  beforeEach(() => {
    mockFindUnique.mockReset();
    mockCreate.mockReset();
    mockGenerateToken.mockReset();
    mockGenerateToken.mockReturnValue('generated-token');
  });

  it('登录响应返回hasApiKey且不返回apiKey字段', async () => {
    const app = await createApp();

    mockFindUnique.mockResolvedValue({
      id: 'user_1',
      email: 'test@chaofeng.com',
      name: 'test',
      image: null,
      apiKey: 'encrypted-key',
      apiProvider: 'openai',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    });

    const response = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'test@chaofeng.com' },
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.user.hasApiKey).toBe(true);
    expect(body.user.apiProvider).toBe('openai');
    expect(body.user).not.toHaveProperty('apiKey');

    await app.close();
  });

  it('/me 响应返回hasApiKey且不返回apiKey字段', async () => {
    const app = await createApp();

    const response = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: {
        authorization: 'Bearer valid-token',
      },
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.user.hasApiKey).toBe(true);
    expect(body.user.apiProvider).toBe('openai');
    expect(body.user).not.toHaveProperty('apiKey');

    await app.close();
  });

  it('鉴权失败时/me返回401', async () => {
    const app = await createApp();

    const response = await app.inject({
      method: 'GET',
      url: '/auth/me',
    });

    expect(response.statusCode).toBe(401);
    expect(response.json().error).toBe('认证失败');

    await app.close();
  });
});
