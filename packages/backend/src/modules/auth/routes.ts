import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@/utils/db';
import { encrypt } from '@/utils/encryption';
import { generateToken, authenticate } from '@/utils/jwt';
import { generateId } from '@/utils/id';
import {
  type RegisterInput,
  type LoginInput,
  type ApiKeyInput,
  type UpdateProfileInput,
} from './schemas';

export async function authRoutes(fastify: FastifyInstance) {
  // 用户注册
  fastify.post('/register', async (request: FastifyRequest<{ Body: RegisterInput }>, reply: FastifyReply) => {
    const { email, name } = request.body;

    // 查找或创建用户
    let user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const isNewUser = !user;

    if (isNewUser) {
      // 创建新用户
      user = await prisma.user.create({
        data: {
          id: generateId(),
          email,
          name,
          updatedAt: new Date(),
        },
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    }

    if (!user) {
      throw new Error('用户创建失败');
    }

    // 生成JWT token
    const token = generateToken(user.id);

    // 设置HttpOnly cookie
    reply.setCookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7天
    });

    reply.status(isNewUser ? 201 : 200).send({
      user,
      token,
      isNewUser,
    });
  });

  // 用户登录
  fastify.post('/login', async (request: FastifyRequest<{ Body: LoginInput }>, reply: FastifyReply) => {
    const { email } = request.body;

    // 查找用户
    let user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        apiKey: true,
        apiProvider: true,
        apiUrl: true,
        apiModel: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const isNewUser = !user;

    if (isNewUser) {
      // 自动创建用户（使用邮箱作为默认名称）
      user = await prisma.user.create({
        data: {
          id: generateId(),
          email,
          name: email.split('@')[0], // 使用邮箱前缀作为默认名称
          updatedAt: new Date(),
        },
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          apiKey: true,
          apiProvider: true,
          apiUrl: true,
          apiModel: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    }

    if (!user) {
      throw new Error('用户创建失败');
    }

    // 生成JWT token
    const token = generateToken(user.id);

    // 设置HttpOnly cookie
    reply.setCookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7天
    });

    const { apiKey, ...safeUser } = user;

    reply.send({
      user: {
        ...safeUser,
        hasApiKey: !!apiKey,
      },
      token,
      isNewUser,
    });
  });

  // 获取当前用户信息
  fastify.get('/me', {
    preHandler: authenticate,
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user;
    const { apiKey, ...safeUser } = user;

    reply.send({
      user: {
        ...safeUser,
        hasApiKey: !!apiKey,
      },
    });
  });

  // 配置API Key (BYOK模式)
  fastify.post('/api-key', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Body: ApiKeyInput }>, reply: FastifyReply) => {
    const { apiKey, apiProvider, apiUrl, apiModel } = request.body;
    const userId = request.user.id;

    // 验证API Key格式（简单检查，不再强制 sk- 开头，因为有各种不同服务商）
    if (!apiKey || apiKey.trim().length === 0) {
      return reply.status(400).send({
        error: '无效的API Key',
      });
    }

    // 加密存储API Key
    const encryptedKey = encrypt(apiKey);

    // 更新用户
    await prisma.user.update({
      where: { id: userId },
      data: {
        apiKey: encryptedKey,
        apiProvider,
        apiUrl: apiUrl || null,
        apiModel: apiModel || null,
        updatedAt: new Date(),
      },
    });

    reply.send({
      success: true,
      message: 'API Key配置成功',
    });
  });

  // 删除API Key
  fastify.delete('/api-key', {
    preHandler: authenticate,
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = request.user.id;

    await prisma.user.update({
      where: { id: userId },
      data: {
        apiKey: null,
        apiProvider: null,
        apiUrl: null,
        apiModel: null,
        updatedAt: new Date(),
      },
    });

    reply.send({
      success: true,
      message: 'API Key已删除',
    });
  });

  // 更新用户资料
  fastify.put('/profile', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Body: UpdateProfileInput }>, reply: FastifyReply) => {
    const { name, image } = request.body;
    const userId = request.user.id;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(image && { image }),
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    reply.send({
      user: updatedUser,
    });
  });

  // 用户登出
  fastify.post('/logout', {
    preHandler: authenticate,
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    // 清除cookie
    reply.clearCookie('token', {
      path: '/',
    });

    reply.send({
      success: true,
      message: '已成功登出',
    });
  });

  // 检查认证状态
  fastify.get('/check', {
    preHandler: authenticate,
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user;
    const { apiKey, ...safeUser } = user;

    reply.send({
      authenticated: true,
      user: {
        ...safeUser,
        hasApiKey: !!apiKey,
      },
    });
  });
}
