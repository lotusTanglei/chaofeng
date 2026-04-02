/**
 * AI演示文稿API路由
 */

import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '@/utils/jwt';
import { generateId } from '@/utils/id';
import type { AIPresentation, AISlide, PresentationMetadata } from '../types/ai-presentation';

const prisma = new PrismaClient();

export async function aiPresentationRoutes(fastify: FastifyInstance) {
  // 获取所有AI演示文稿
  fastify.get('/ai-presentations', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      // 获取当前用户的ID
      const userId = (request as any).user?.id;

      const presentations = await prisma.aIPresentation.findMany({
        where: { userId },
        include: {
          AISlide: {
            orderBy: { order: 'asc' },
          },
        },
        orderBy: { updatedAt: 'desc' },
      });

      // 解析JSON字段
      const parsedPresentations = presentations.map(presentation => ({
        ...presentation,
        metadata: presentation.metadata ? JSON.parse(presentation.metadata) : undefined,
        AISlide: presentation.AISlide.map(slide => ({
          ...slide,
          annotations: JSON.parse(slide.annotations),
        })),
      }));

      return reply.send(parsedPresentations);
    } catch (error) {
      fastify.log.error({ err: error }, '获取AI演示文稿失败');
      return reply.status(500).send({
        error: '获取AI演示文稿失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 获取单个AI演示文稿
  fastify.get<{ Params: { id: string } }>(
    '/ai-presentations/:id',
    { preHandler: authenticate },
    async (request, reply) => {
      try {
        const { id } = request.params;
        const userId = (request as any).user?.id;

        const presentation = await prisma.aIPresentation.findUnique({
          where: { id },
          include: {
            AISlide: {
              orderBy: { order: 'asc' },
            },
          },
        });

        if (!presentation) {
          return reply.status(404).send({
            error: 'AI演示文稿不存在',
          });
        }

        // 检查所有权
        if (presentation.userId !== userId) {
          return reply.status(403).send({
            error: '无权访问该演示文稿',
          });
        }

        // 解析JSON字段
        const parsedPresentation = {
          ...presentation,
          metadata: presentation.metadata ? JSON.parse(presentation.metadata) : undefined,
          AISlide: presentation.AISlide.map(slide => ({
            ...slide,
            annotations: JSON.parse(slide.annotations),
          })),
        };

        return reply.send(parsedPresentation);
      } catch (error) {
        fastify.log.error({ err: error }, '获取AI演示文稿失败');
        return reply.status(500).send({
          error: '获取AI演示文稿失败',
          message: error instanceof Error ? error.message : '未知错误',
        });
      }
    }
  );

  // 创建AI演示文稿
  fastify.post<{
    Body: {
      title: string;
      description?: string;
      styleId: string;
      metadata?: PresentationMetadata;
      slides: Array<{
        html: string;
        css: string;
        js?: string;
        title: string;
        description?: string;
        annotations: any[];
      }>;
    };
  }>('/ai-presentations', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const body = request.body;
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({
          error: '未登录',
        });
      }

      const presentation = await prisma.aIPresentation.create({
        data: {
          id: generateId(),
          title: body.title,
          description: body.description,
          styleId: body.styleId,
          userId,
          metadata: body.metadata ? JSON.stringify(body.metadata) : null,
          updatedAt: new Date(),
          AISlide: {
            create: body.slides.map((slide, index) => ({
              id: generateId(),
              order: index,
              html: slide.html,
              css: slide.css,
              js: slide.js,
              title: slide.title,
              description: slide.description,
              annotations: JSON.stringify(slide.annotations),
              updatedAt: new Date(),
            })),
          },
        },
        include: {
          AISlide: true,
        },
      });

      // 解析JSON字段返回
      const parsedPresentation = {
        ...presentation,
        metadata: presentation.metadata ? JSON.parse(presentation.metadata) : undefined,
        AISlide: presentation.AISlide.map(slide => ({
          ...slide,
          annotations: JSON.parse(slide.annotations),
        })),
      };

      return reply.status(201).send(parsedPresentation);
    } catch (error) {
      fastify.log.error({ err: error }, '创建AI演示文稿失败');
      return reply.status(500).send({
        error: '创建AI演示文稿失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 更新AI演示文稿
  fastify.put<{
    Params: { id: string };
    Body: {
      title?: string;
      description?: string;
      metadata?: PresentationMetadata;
    };
  }>('/ai-presentations/:id', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const body = request.body;
      const userId = (request as any).user?.id;

      // 检查所有权
      const existing = await prisma.aIPresentation.findUnique({
        where: { id },
        select: { userId: true },
      });

      if (!existing) {
        return reply.status(404).send({
          error: 'AI演示文稿不存在',
        });
      }

      if (existing.userId !== userId) {
        return reply.status(403).send({
          error: '无权修改该演示文稿',
        });
      }

      // 构建更新数据
      const updateData: any = {};
      if (body.title) updateData.title = body.title;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.metadata !== undefined) {
        updateData.metadata = body.metadata ? JSON.stringify(body.metadata) : null;
      }

      const presentation = await prisma.aIPresentation.update({
        where: { id },
        data: updateData,
        include: {
          AISlide: {
            orderBy: { order: 'asc' },
          },
        },
      });

      // 解析JSON字段返回
      const parsedPresentation = {
        ...presentation,
        metadata: presentation.metadata ? JSON.parse(presentation.metadata) : undefined,
        AISlide: presentation.AISlide.map(slide => ({
          ...slide,
          annotations: JSON.parse(slide.annotations),
        })),
      };

      return reply.send(parsedPresentation);
    } catch (error) {
      fastify.log.error({ err: error }, '更新AI演示文稿失败');
      return reply.status(500).send({
        error: '更新AI演示文稿失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 删除AI演示文稿
  fastify.delete<{ Params: { id: string } }>(
    '/ai-presentations/:id',
    { preHandler: authenticate },
    async (request, reply) => {
      try {
        const { id } = request.params;
        const userId = (request as any).user?.id;

        // 检查所有权
        const existing = await prisma.aIPresentation.findUnique({
          where: { id },
          select: { userId: true },
        });

        if (!existing) {
          return reply.status(404).send({
            error: 'AI演示文稿不存在',
          });
        }

        if (existing.userId !== userId) {
          return reply.status(403).send({
            error: '无权删除该演示文稿',
          });
        }

        await prisma.aIPresentation.delete({
          where: { id },
        });

        return reply.status(204).send();
      } catch (error) {
        fastify.log.error({ err: error }, '删除AI演示文稿失败');
        return reply.status(500).send({
          error: '删除AI演示文稿失败',
          message: error instanceof Error ? error.message : '未知错误',
        });
      }
    }
  );

  // 更新幻灯片
  fastify.put<{
    Params: { presentationId: string; slideId: string };
    Body: {
      html?: string;
      css?: string;
      js?: string;
      title?: string;
      description?: string;
      annotations?: any[];
    };
  }>('/ai-presentations/:presentationId/slides/:slideId', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const { presentationId, slideId } = request.params;
      const body = request.body;
      const userId = (request as any).user?.id;

      // 检查演示文稿所有权
      const presentation = await prisma.aIPresentation.findUnique({
        where: { id: presentationId },
        select: { userId: true },
      });

      if (!presentation) {
        return reply.status(404).send({
          error: '演示文稿不存在',
        });
      }

      if (presentation.userId !== userId) {
        return reply.status(403).send({
          error: '无权修改该幻灯片',
        });
      }

      // 构建更新数据
      const updateData: any = {};
      if (body.html) updateData.html = body.html;
      if (body.css) updateData.css = body.css;
      if (body.js !== undefined) updateData.js = body.js;
      if (body.title) updateData.title = body.title;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.annotations) {
        updateData.annotations = JSON.stringify(body.annotations);
      }

      // 增加版本号
      updateData.version = {
        increment: 1,
      };

      const slide = await prisma.aISlide.update({
        where: { id: slideId },
        data: updateData,
      });

      // 解析JSON字段返回
      const parsedSlide = {
        ...slide,
        annotations: JSON.parse(slide.annotations),
      };

      return reply.send(parsedSlide);
    } catch (error) {
      fastify.log.error({ err: error }, '更新幻灯片失败');
      return reply.status(500).send({
        error: '更新幻灯片失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 创建新幻灯片
  fastify.post<{
    Params: { presentationId: string };
    Body: {
      html: string;
      css: string;
      js?: string;
      title: string;
      description?: string;
      annotations?: any[];
    };
  }>('/ai-presentations/:presentationId/slides', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const { presentationId } = request.params;
      const body = request.body;
      const userId = (request as any).user?.id;

      // 检查演示文稿所有权
      const presentation = await prisma.aIPresentation.findUnique({
        where: { id: presentationId },
        select: { userId: true },
      });

      if (!presentation) {
        return reply.status(404).send({
          error: '演示文稿不存在',
        });
      }

      if (presentation.userId !== userId) {
        return reply.status(403).send({
          error: '无权在该演示文稿中创建幻灯片',
        });
      }

      // 获取当前最大order值
      const maxOrderSlide = await prisma.aISlide.findFirst({
        where: { presentationId },
        orderBy: { order: 'desc' },
      });

      const newOrder = (maxOrderSlide?.order ?? -1) + 1;

      const slide = await prisma.aISlide.create({
        data: {
          id: generateId(),
          presentationId,
          order: newOrder,
          html: body.html,
          css: body.css,
          js: body.js,
          title: body.title,
          description: body.description,
          annotations: JSON.stringify(body.annotations || []),
          updatedAt: new Date(),
        },
      });

      // 解析JSON字段返回
      const parsedSlide = {
        ...slide,
        annotations: JSON.parse(slide.annotations),
      };

      return reply.status(201).send(parsedSlide);
    } catch (error) {
      fastify.log.error({ err: error }, '创建幻灯片失败');
      return reply.status(500).send({
        error: '创建幻灯片失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 删除幻灯片
  fastify.delete<{
    Params: { presentationId: string; slideId: string };
  }>('/ai-presentations/:presentationId/slides/:slideId', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const { presentationId, slideId } = request.params;
      const userId = (request as any).user?.id;

      // 检查演示文稿所有权
      const presentation = await prisma.aIPresentation.findUnique({
        where: { id: presentationId },
        select: { userId: true },
      });

      if (!presentation) {
        return reply.status(404).send({
          error: '演示文稿不存在',
        });
      }

      if (presentation.userId !== userId) {
        return reply.status(403).send({
          error: '无权删除该幻灯片',
        });
      }

      await prisma.aISlide.delete({
        where: { id: slideId },
      });

      return reply.status(204).send();
    } catch (error) {
      fastify.log.error({ err: error }, '删除幻灯片失败');
      return reply.status(500).send({
        error: '删除幻灯片失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });
}
