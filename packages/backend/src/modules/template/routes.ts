import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { prisma } from '@/utils/db';

export const templateRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // 获取所有模板（包括用户自定义和系统预设）
  fastify.get('/', async (request, reply) => {
    try {
      const templates = await prisma.template.findMany({
        include: {
          slides: {
            orderBy: {
              order: 'asc',
            },
            include: {
              components: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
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

  // 获取单个模板详情（包含完整的母版页和组件数据）
  fastify.get('/:id', async (request: any, reply) => {
    try {
      const { id } = request.params;
      const template = await prisma.template.findUnique({
        where: { id },
        include: {
          slides: {
            orderBy: {
              order: 'asc',
            },
            include: {
              components: {
                orderBy: {
                  zIndex: 'asc',
                },
              },
            },
          },
        },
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

  // 创建新模板
  fastify.post('/', async (request: any, reply) => {
    try {
      const { name, description, thumbnail, themeConfig, isSystem = false } = request.body;

      if (!name) {
        return reply.status(400).send({
          success: false,
          error: '模板名称不能为空',
        });
      }

      const template = await prisma.template.create({
        data: {
          name,
          description,
          thumbnail,
          themeConfig: themeConfig || '{}',
          isSystem,
        },
      });

      return reply.status(201).send({
        success: true,
        data: template,
      });
    } catch (error) {
      request.log.error('Failed to create template:', error);
      return reply.status(500).send({
        success: false,
        error: '创建模板失败',
      });
    }
  });

  // 更新模板
  fastify.put('/:id', async (request: any, reply) => {
    try {
      const { id } = request.params;
      const { name, description, thumbnail, themeConfig } = request.body;

      const template = await prisma.template.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
          ...(thumbnail !== undefined && { thumbnail }),
          ...(themeConfig !== undefined && { themeConfig }),
        },
      });

      return reply.send({
        success: true,
        data: template,
      });
    } catch (error) {
      request.log.error('Failed to update template:', error);
      return reply.status(500).send({
        success: false,
        error: '更新模板失败',
      });
    }
  });

  // 删除模板
  fastify.delete('/:id', async (request: any, reply) => {
    try {
      const { id } = request.params;

      // 检查是否有项目正在使用此模板
      const projectsUsingTemplate = await prisma.project.count({
        where: { templateId: id },
      });

      if (projectsUsingTemplate > 0) {
        return reply.status(400).send({
          success: false,
          error: `无法删除模板，有 ${projectsUsingTemplate} 个项目正在使用此模板`,
        });
      }

      await prisma.template.delete({
        where: { id },
      });

      return reply.send({
        success: true,
        message: '模板已删除',
      });
    } catch (error) {
      request.log.error('Failed to delete template:', error);
      return reply.status(500).send({
        success: false,
        error: '删除模板失败',
      });
    }
  });

  // ========== 模板版式相关接口 ==========

  // 为模板添加版式页
  fastify.post('/:templateId/slides', async (request: any, reply) => {
    try {
      const { templateId } = request.params;
      const { name, layoutType, content, background, backgroundType, backgroundPosition, backgroundSize } = request.body;

      if (!name) {
        return reply.status(400).send({
          success: false,
          error: '版式名称不能为空',
        });
      }

      // 获取当前模板的最大 order 值
      const maxOrderSlide = await prisma.templateSlide.findFirst({
        where: { templateId },
        orderBy: { order: 'desc' },
      });

      const nextOrder = (maxOrderSlide?.order ?? -1) + 1;

      const slide = await prisma.templateSlide.create({
        data: {
          templateId,
          name,
          layoutType: layoutType || 'custom',
          content: content || JSON.stringify({ components: [] }),
          background,
          backgroundType: backgroundType || 'color',
          backgroundPosition: backgroundPosition || 'center',
          backgroundSize: backgroundSize || 'cover',
          order: nextOrder,
        },
      });

      return reply.status(201).send({
        success: true,
        data: slide,
      });
    } catch (error) {
      request.log.error('Failed to create template slide:', error);
      return reply.status(500).send({
        success: false,
        error: '创建版式页失败',
      });
    }
  });

  // 更新模板版式页
  fastify.put('/:templateId/slides/:slideId', async (request: any, reply) => {
    try {
      const { slideId } = request.params;
      const { name, layoutType, content, background, backgroundType, backgroundPosition, backgroundSize } = request.body;

      const slide = await prisma.templateSlide.update({
        where: { id: slideId },
        data: {
          ...(name !== undefined && { name }),
          ...(layoutType !== undefined && { layoutType }),
          ...(content !== undefined && { content }),
          ...(background !== undefined && { background }),
          ...(backgroundType !== undefined && { backgroundType }),
          ...(backgroundPosition !== undefined && { backgroundPosition }),
          ...(backgroundSize !== undefined && { backgroundSize }),
        },
      });

      return reply.send({
        success: true,
        data: slide,
      });
    } catch (error) {
      request.log.error('Failed to update template slide:', error);
      return reply.status(500).send({
        success: false,
        error: '更新版式页失败',
      });
    }
  });

  // 删除模板版式页
  fastify.delete('/:templateId/slides/:slideId', async (request: any, reply) => {
    try {
      const { slideId } = request.params;

      await prisma.templateSlide.delete({
        where: { id: slideId },
      });

      return reply.send({
        success: true,
        message: '版式页已删除',
      });
    } catch (error) {
      request.log.error('Failed to delete template slide:', error);
      return reply.status(500).send({
        success: false,
        error: '删除版式页失败',
      });
    }
  });

  // ========== 模板组件相关接口 ==========

  // 为版式页添加组件
  fastify.post('/:templateId/slides/:slideId/components', async (request: any, reply) => {
    try {
      const { slideId } = request.params;
      const { type, content, x, y, width, height, rotation, zIndex, opacity, style, isPlaceholder, placeholderRole } = request.body;

      if (!type || x === undefined || y === undefined) {
        return reply.status(400).send({
          success: false,
          error: '缺少必要参数',
        });
      }

      const component = await prisma.templateComponent.create({
        data: {
          templateSlideId: slideId,
          type,
          content,
          x,
          y,
          width: width || 200,
          height: height || 100,
          rotation: rotation || 0,
          zIndex: zIndex || 0,
          opacity: opacity || 1,
          style: style || null,
          isPlaceholder: isPlaceholder || false,
          placeholderRole: placeholderRole || null,
        },
      });

      return reply.status(201).send({
        success: true,
        data: component,
      });
    } catch (error) {
      request.log.error('Failed to create template component:', error);
      return reply.status(500).send({
        success: false,
        error: '创建组件失败',
      });
    }
  });

  // 更新版式页组件
  fastify.put('/:templateId/slides/:slideId/components/:componentId', async (request: any, reply) => {
    try {
      const { componentId } = request.params;
      const { type, content, x, y, width, height, rotation, zIndex, opacity, style, isPlaceholder, placeholderRole } = request.body;

      const component = await prisma.templateComponent.update({
        where: { id: componentId },
        data: {
          ...(type !== undefined && { type }),
          ...(content !== undefined && { content }),
          ...(x !== undefined && { x }),
          ...(y !== undefined && { y }),
          ...(width !== undefined && { width }),
          ...(height !== undefined && { height }),
          ...(rotation !== undefined && { rotation }),
          ...(zIndex !== undefined && { zIndex }),
          ...(opacity !== undefined && { opacity }),
          ...(style !== undefined && { style }),
          ...(isPlaceholder !== undefined && { isPlaceholder }),
          ...(placeholderRole !== undefined && { placeholderRole }),
        },
      });

      return reply.send({
        success: true,
        data: component,
      });
    } catch (error) {
      request.log.error('Failed to update template component:', error);
      return reply.status(500).send({
        success: false,
        error: '更新组件失败',
      });
    }
  });

  // 删除版式页组件
  fastify.delete('/:templateId/slides/:slideId/components/:componentId', async (request: any, reply) => {
    try {
      const { componentId } = request.params;

      await prisma.templateComponent.delete({
        where: { id: componentId },
      });

      return reply.send({
        success: true,
        message: '组件已删除',
      });
    } catch (error) {
      request.log.error('Failed to delete template component:', error);
      return reply.status(500).send({
        success: false,
        error: '删除组件失败',
      });
    }
  });
};
