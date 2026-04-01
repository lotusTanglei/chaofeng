/**
 * 用户设置API路由
 */

import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { encrypt } from '../utils/encryption';
import { authenticate } from '@/utils/jwt';
import { handleUnknownError } from '@/utils/error-handler';

const prisma = new PrismaClient();

export async function userSettingsRoutes(fastify: FastifyInstance) {
  // 获取当前用户设置
  fastify.get('/user/settings', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      // 从JWT中获取用户ID (authenticate中间件已设置request.user)
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({
          error: '未登录',
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          apiProvider: true,
          apiModel: true,
          apiUrl: true,
          apiKey: true,  // 需要检查是否存在
        },
      });

      if (!user) {
        return reply.status(404).send({
          error: '用户不存在',
        });
      }

      return reply.send({
        provider: user.apiProvider,
        model: user.apiModel,
        baseURL: user.apiUrl,
        hasApiKey: !!user.apiKey,
      });
    } catch (error) {
      handleUnknownError(reply, error, '获取用户设置失败');
    }
  });

  // 更新用户设置
  fastify.post<{
    Body: {
      apiProvider?: string;
      apiKey?: string;
      apiModel?: string;
      apiBaseURL?: string;
    };
  }>('/user/settings', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      // 从JWT中获取用户ID (authenticate中间件已设置request.user)
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({
          error: '未登录',
        });
      }

      const body = request.body;

      // 构建更新数据
      const updateData: any = {};

      if (body.apiProvider) {
        updateData.apiProvider = body.apiProvider;
      }

      if (body.apiModel) {
        updateData.apiModel = body.apiModel;
      }

      if (body.apiBaseURL) {
        updateData.apiUrl = body.apiBaseURL;
      }

      // 加密API密钥
      if (body.apiKey) {
        updateData.apiKey = encrypt(body.apiKey);
      }

      // 更新用户设置
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          apiProvider: true,
          apiModel: true,
          apiUrl: true,
          updatedAt: true,
        },
      });

      return reply.send({
        message: '设置已保存',
        user: updatedUser,
      });
    } catch (error) {
      handleUnknownError(reply, error, '保存用户设置失败');
    }
  });
}
