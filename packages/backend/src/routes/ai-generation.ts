/**
 * AI生成API路由
 */

import { FastifyInstance } from 'fastify';
import { generationService } from '@/services/ai/generation.service';
import { taskService } from '@/services/ai/task.service';
import { authenticate } from '@/utils/jwt';
import { generateId } from '@/utils/id';
import type { GenerateRequest, EditRequest } from '@/types/ai-presentation';

export async function aiGenerationRoutes(fastify: FastifyInstance) {
  // 生成演示文稿
  fastify.post<{
    Body: GenerateRequest;
  }>('/ai/generate', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const body = request.body;

      // 从JWT中获取userId (authenticate中间件已设置request.user)
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({
          error: '未登录',
        });
      }

      // 验证请求
      if (!body.prompt || !body.styleId || !body.slideCount) {
        return reply.status(400).send({
          error: '缺少必要参数',
          required: ['prompt', 'styleId', 'slideCount'],
        });
      }

      // 生成演示文稿大纲
      const outline = await generationService.generateOutline(
        body,
        userId,
        body.llmConfigId
      );

      // 根据大纲生成演示文稿
      const result = await generationService.generatePresentationFromOutline({
        ...body,
        userId,
      }, outline);

      if (!result.success) {
        return reply.status(500).send({
          error: '生成失败',
          message: result.message,
        });
      }

      return reply.send(result);
    } catch (error) {
      fastify.log.error({ err: error }, '生成演示文稿失败');
      return reply.status(500).send({
        error: '生成失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 编辑幻灯片
  fastify.post<{
    Body: EditRequest & { userId?: string };
  }>('/ai/edit', async (request, reply) => {
    try {
      const body = request.body;

      // 从JWT或请求体中获取userId
      const userId = (request as any).user?.id || body.userId;

      if (!userId) {
        return reply.status(401).send({
          error: '未登录',
        });
      }

      // 验证请求
      if (!body.slideId || !body.instruction || !body.currentCode) {
        return reply.status(400).send({
          error: '缺少必要参数',
          required: ['slideId', 'instruction', 'currentCode'],
        });
      }

      // 编辑幻灯片
      const result = await generationService.editSlide(
        userId,
        body.slideId,
        body.instruction,
        body.currentCode,
        body.annotations
      );

      if (!result) {
        return reply.status(500).send({
          error: '编辑失败',
        });
      }

      return reply.send({
        updatedCode: {
          html: result.html,
          css: result.css,
        },
        updatedAnnotations: result.annotations,
        success: true,
      });
    } catch (error) {
      fastify.log.error({ err: error }, '编辑幻灯片失败');
      return reply.status(500).send({
        error: '编辑失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 美化设计风格规则
  fastify.post<{
    Body: { rules: string };
  }>('/ai/beautify-rules', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const { rules } = request.body;

      const userId = (request as any).user?.id;

      fastify.log.info({
        msg: '收到规则美化请求',
        userId,
        rulesLength: rules?.length
      });

      if (!userId) {
        return reply.status(401).send({
          error: '未登录',
        });
      }

      if (!rules || typeof rules !== 'string') {
        return reply.status(400).send({
          error: '缺少规则内容',
        });
      }

      const beautified = await generationService.beautifyStyleRules(userId, rules);

      fastify.log.info({
        msg: '规则美化成功',
        userId,
        resultLength: beautified?.length
      });

      return reply.send({
        success: true,
        content: beautified,
      });
    } catch (error) {
      fastify.log.error({
        err: error,
        msg: '美化设计规则失败',
        userId: (request as any).user?.id,
        errorDetails: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      return reply.status(500).send({
        error: '美化失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 美化风格描述
  fastify.post<{
    Body: { description: string };
  }>('/ai/beautify-style', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const { description } = request.body;

      // 从JWT中获取userId
      const userId = (request as any).user?.id;

      fastify.log.info({
        msg: '收到美化请求',
        userId,
        descriptionLength: description?.length
      });

      if (!userId) {
        fastify.log.error('美化请求缺少 userId');
        return reply.status(401).send({
          error: '未登录',
        });
      }

      if (!description || typeof description !== 'string') {
        return reply.status(400).send({
          error: '缺少描述内容',
        });
      }

      // 美化风格描述
      const beautified = await generationService.beautifyStyleDescription(userId, description);

      fastify.log.info({
        msg: '美化成功',
        userId,
        resultLength: beautified?.length
      });

      return reply.send({
        success: true,
        content: beautified,
      });
    } catch (error) {
      fastify.log.error({
        err: error,
        msg: '美化风格描述失败',
        userId: (request as any).user?.id,
        errorDetails: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      return reply.status(500).send({
        error: '美化失败',
        message: error instanceof Error ? error.message : '未知错误',
        details: error instanceof Error ? error.stack : undefined,
      });
    }
  });

  // 生成演示文稿大纲 (第一阶段)
  fastify.post<{
    Body: GenerateRequest;
  }>('/ai/generate-outline', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const body = request.body;
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      if (!body.prompt || !body.styleId || !body.slideCount) {
        return reply.status(400).send({
          error: '缺少必要参数',
          required: ['prompt', 'styleId', 'slideCount'],
        });
      }

      const outline = await generationService.generateOutline(body, userId, body.llmConfigId);
      
      return reply.send({ success: true, outline });
    } catch (error) {
      fastify.log.error({ err: error }, '生成演示文稿大纲失败');
      return reply.status(500).send({
        error: '生成大纲失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 批量生成（创建完整演示文稿）- 异步任务轮询模式 (第二阶段)
  fastify.post<{
    Body: GenerateRequest & { title: string; description?: string; outline: Array<{ title: string; description: string }> };
  }>('/ai/generate-presentation', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const body = request.body;
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      if (!body.title || !body.prompt || !body.styleId || !body.slideCount || !body.outline || !Array.isArray(body.outline)) {
        return reply.status(400).send({
          error: '缺少必要参数',
          required: ['title', 'prompt', 'styleId', 'slideCount', 'outline'],
        });
      }

      // 创建一个异步任务
      const taskId = taskService.createTask();

      // 在后台异步执行耗时的生成逻辑
      (async () => {
        try {
          taskService.updateTask(taskId, { status: 'processing' });
          
          const result = await generationService.generatePresentationFromOutline({
            ...body,
            userId,
          }, body.outline, (current, total, currentTitle) => {
            taskService.updateTask(taskId, {
              progress: { current, total, currentTitle },
            });
          });

          if (!result.success) {
            taskService.updateTask(taskId, { 
              status: 'failed', 
              error: result.message 
            });
            return;
          }

          // 创建演示文稿入库
          const { prisma } = await import('@/utils/db');
          const presentation = await prisma.aIPresentation.create({
            data: {
              id: generateId(),
              title: body.title,
              description: body.description,
              styleId: body.styleId,
              userId,
              metadata: JSON.stringify({
                type: body.context?.presentationType,
                duration: body.context?.duration,
                targetAudience: body.context?.targetAudience,
              }),
              updatedAt: new Date(),
              AISlide: {
                create: result.slides.map((slide: any, index: number) => ({
                  id: generateId(),
                  order: index,
                  html: slide.html || '',
                  css: slide.css || '',
                  js: slide.js || '',
                  title: slide.title || '',
                  description: slide.description || '',
                  annotations: JSON.stringify(slide.annotations || []),
                  updatedAt: new Date(),
                })),
              },
            },
            include: {
              AISlide: true,
            },
          });

          // 解析JSON字段作为最终返回结果
          const parsedPresentation = {
            ...presentation,
            metadata: presentation.metadata ? JSON.parse(presentation.metadata) : undefined,
            AISlide: presentation.AISlide.map((slide: any) => ({
              ...slide,
              annotations: JSON.parse(slide.annotations),
            })),
          };

          // 任务完成，保存结果
          taskService.updateTask(taskId, { 
            status: 'completed', 
            result: parsedPresentation 
          });

        } catch (error) {
          fastify.log.error({ err: error }, '异步生成演示文稿失败');
          taskService.updateTask(taskId, { 
            status: 'failed', 
            error: error instanceof Error ? error.message : '未知后台错误' 
          });
        }
      })();

      // 立即返回任务ID
      return reply.status(202).send({ taskId, status: 'pending' });
    } catch (error) {
      fastify.log.error({ err: error }, '创建生成任务失败');
      return reply.status(500).send({
        error: '创建任务失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 查询任务状态
  fastify.get<{
    Params: { taskId: string };
  }>('/ai/tasks/:taskId', {
    preHandler: authenticate,
  }, async (request, reply) => {
    const { taskId } = request.params;
    const task = taskService.getTask(taskId);
    
    if (!task) {
      return reply.status(404).send({ error: '任务不存在' });
    }
    
    return reply.send(task);
  });
}
