/**
 * 设计风格API路由
 */

import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import type { DesignStyle } from '../types/ai-presentation';
import { sendAPIError, handleUnknownError } from '@/utils/error-handler';
import { generateId } from '@/utils/id';

const prisma = new PrismaClient();

export async function designStyleRoutes(fastify: FastifyInstance) {
  // 获取所有设计风格
  fastify.get('/design-styles', async (request, reply) => {
    try {
      const styles = await prisma.designStyle.findMany({
        orderBy: { createdAt: 'asc' },
      });

      // 解析JSON字段
      const parsedStyles = styles.map(style => ({
        ...style,
        colorPalette: JSON.parse(style.colorPalette),
        typography: JSON.parse(style.typography),
        spacing: JSON.parse(style.spacing),
        effects: style.effects ? JSON.parse(style.effects) : undefined,
        examples: JSON.parse(style.examples),
      }));

      return reply.send(parsedStyles);
    } catch (error) {
      handleUnknownError(reply, error, '获取设计风格失败');
    }
  });

  // 获取单个设计风格
  fastify.get<{ Params: { id: string } }>(
    '/design-styles/:id',
    async (request, reply) => {
      try {
        const { id } = request.params;

        const style = await prisma.designStyle.findUnique({
          where: { id },
        });

        if (!style) {
          return reply.status(404).send({
            error: '设计风格不存在',
          });
        }

        // 解析JSON字段
        const parsedStyle = {
          ...style,
          colorPalette: JSON.parse(style.colorPalette),
          typography: JSON.parse(style.typography),
          spacing: JSON.parse(style.spacing),
          effects: style.effects ? JSON.parse(style.effects) : undefined,
          examples: JSON.parse(style.examples),
        };

        return reply.send(parsedStyle);
      } catch (error) {
        fastify.log.error({ err: error }, '获取设计风格失败');
        return reply.status(500).send({
          error: '获取设计风格失败',
          message: error instanceof Error ? error.message : '未知错误',
        });
      }
    }
  );

  // 创建设计风格
  fastify.post<{
    Body: Omit<DesignStyle, 'id' | 'createdAt' | 'updatedAt'>;
  }>('/design-styles', async (request, reply) => {
    try {
      const body = request.body;

      // 将对象序列化为JSON字符串
      const style = await prisma.designStyle.create({
        data: {
          id: generateId(),
          name: body.name,
          description: body.description,
          category: body.category,
          rules: body.rules,
          colorPalette: JSON.stringify(body.colorPalette),
          typography: JSON.stringify(body.typography),
          spacing: JSON.stringify(body.spacing),
          effects: body.effects ? JSON.stringify(body.effects) : null,
          examples: JSON.stringify(body.examples),
          updatedAt: new Date(),
        },
      });

      // 解析JSON字段返回
      const parsedStyle = {
        ...style,
        colorPalette: JSON.parse(style.colorPalette),
        typography: JSON.parse(style.typography),
        spacing: JSON.parse(style.spacing),
        effects: style.effects ? JSON.parse(style.effects) : undefined,
        examples: JSON.parse(style.examples),
      };

      return reply.status(201).send(parsedStyle);
    } catch (error) {
      fastify.log.error({ err: error }, '创建设计风格失败');
      return reply.status(500).send({
        error: '创建设计风格失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 更新设计风格
  fastify.put<{
    Params: { id: string };
    Body: Partial<Omit<DesignStyle, 'id' | 'createdAt' | 'updatedAt'>>;
  }>('/design-styles/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const body = request.body;

      // 构建更新数据
      const updateData: any = {};
      if (body.name) updateData.name = body.name;
      if (body.description) updateData.description = body.description;
      if (body.category) updateData.category = body.category;
      if (body.rules) updateData.rules = body.rules;
      if (body.colorPalette) updateData.colorPalette = JSON.stringify(body.colorPalette);
      if (body.typography) updateData.typography = JSON.stringify(body.typography);
      if (body.spacing) updateData.spacing = JSON.stringify(body.spacing);
      if (body.effects) updateData.effects = JSON.stringify(body.effects);
      if (body.examples) updateData.examples = JSON.stringify(body.examples);

      const style = await prisma.designStyle.update({
        where: { id },
        data: updateData,
      });

      // 解析JSON字段返回
      const parsedStyle = {
        ...style,
        colorPalette: JSON.parse(style.colorPalette),
        typography: JSON.parse(style.typography),
        spacing: JSON.parse(style.spacing),
        effects: style.effects ? JSON.parse(style.effects) : undefined,
        examples: JSON.parse(style.examples),
      };

      return reply.send(parsedStyle);
    } catch (error) {
      fastify.log.error({ err: error }, '更新设计风格失败');
      return reply.status(500).send({
        error: '更新设计风格失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
    }
  });

  // 删除设计风格
  fastify.delete<{ Params: { id: string } }>(
    '/design-styles/:id',
    async (request, reply) => {
      try {
        const { id } = request.params;

        await prisma.designStyle.delete({
          where: { id },
        });

        return reply.status(204).send();
      } catch (error) {
        fastify.log.error({ err: error }, '删除设计风格失败');
        return reply.status(500).send({
          error: '删除设计风格失败',
          message: error instanceof Error ? error.message : '未知错误',
        });
      }
    }
  );
}
