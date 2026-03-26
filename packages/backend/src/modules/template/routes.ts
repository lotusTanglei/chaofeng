import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { prisma } from '../../index';

export const templateRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // 获取所有公共模板（目前主要为系统预设模板）
  fastify.get('/', async (request, reply) => {
    try {
      const templates = await prisma.template.findMany({
        where: {
          isSystem: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      });

      return reply.send({
        success: true,
        data: templates,
      });
    } catch (error) {
      request.log.error('Failed to fetch templates:', error);
      return reply.status(500).send({
        success: false,
        error: '获取模板列表失败',
      });
    }
  });

  // 获取单个模板详情
  fastify.get('/:id', async (request: any, reply) => {
    try {
      const { id } = request.params;
      const template = await prisma.template.findUnique({
        where: { id },
      });

      if (!template) {
        return reply.status(404).send({
          success: false,
          error: '模板不存在',
        });
      }

      return reply.send({
        success: true,
        data: template,
      });
    } catch (error) {
      request.log.error('Failed to fetch template details:', error);
      return reply.status(500).send({
        success: false,
        error: '获取模板详情失败',
      });
    }
  });
};
