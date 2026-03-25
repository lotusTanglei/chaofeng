import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '@/utils/db';
import { authenticate } from '@/utils/jwt';
import { AppError, ErrorCode } from '@/errors/app-error';
import {
  createSlideBodySchema,
  listSlidesQuerySchema,
  reorderSlidesBodySchema,
  updateSlideBodySchema,
  type CreateSlideBody,
  type ListSlidesQuery,
  type ReorderSlidesBody,
  type UpdateSlideBody,
} from './schemas';

type SlideSummary = {
  id: string;
  projectId: string;
  order: number;
  schemaVersion: number;
  content: Record<string, unknown>;
  background: string | null;
  backgroundType: string | null;
  backgroundPosition: string | null;
  backgroundSize: string | null;
  music: string | null;
  musicLoop: boolean;
  transition: string | null;
  speakerNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

async function ensureProjectOwnership(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, userId: true },
  });

  if (!project) {
    throw new AppError(404, ErrorCode.NOT_FOUND, '项目不存在');
  }

  if (project.userId !== userId) {
    throw new AppError(403, ErrorCode.FORBIDDEN, '无权访问该项目');
  }
}

async function ensureSlideOwnership(userId: string, slideId: string): Promise<{ id: string; projectId: string }> {
  const slide = await prisma.slide.findUnique({
    where: { id: slideId },
    select: {
      id: true,
      projectId: true,
      project: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!slide) {
    throw new AppError(404, ErrorCode.NOT_FOUND, '幻灯片不存在');
  }

  if (slide.project.userId !== userId) {
    throw new AppError(403, ErrorCode.FORBIDDEN, '无权访问该幻灯片');
  }

  return {
    id: slide.id,
    projectId: slide.projectId,
  };
}

function parseOrThrow<T>(schema: z.ZodSchema<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(422, ErrorCode.VALIDATION_ERROR, '请求参数校验失败', parsed.error.flatten());
  }
  return parsed.data;
}

function isUniqueOrderConflict(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && (error as { code?: string }).code === 'P2002';
}

function serializeContent(content: Record<string, unknown>): string {
  return JSON.stringify(content);
}

function deserializeContent(content: unknown): Record<string, unknown> {
  if (content && typeof content === 'object' && !Array.isArray(content)) {
    return content as Record<string, unknown>;
  }
  if (typeof content !== 'string') {
    return {};
  }
  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return {};
  } catch {
    return {};
  }
}

function validateReorderItems(items: ReorderSlidesBody['items']) {
  const orderSet = new Set<number>();
  const idSet = new Set<string>();

  for (const item of items) {
    if (orderSet.has(item.order)) {
      throw new AppError(422, ErrorCode.VALIDATION_ERROR, '排序结果存在重复order');
    }
    if (idSet.has(item.id)) {
      throw new AppError(422, ErrorCode.VALIDATION_ERROR, '排序结果存在重复幻灯片ID');
    }
    orderSet.add(item.order);
    idSet.add(item.id);
  }
}

const slideSelect = {
  id: true,
  projectId: true,
  order: true,
  schemaVersion: true,
  content: true,
  background: true,
  backgroundType: true,
  backgroundPosition: true,
  backgroundSize: true,
  music: true,
  musicLoop: true,
  transition: true,
  speakerNotes: true,
  createdAt: true,
  updatedAt: true,
} as const;

async function listProjectSlides(projectId: string): Promise<SlideSummary[]> {
  const slides = await prisma.slide.findMany({
    where: { projectId },
    orderBy: { order: 'asc' },
    select: slideSelect,
  });
  return slides.map((slide) => ({
    ...slide,
    content: deserializeContent(slide.content),
  }));
}

function toSlideSummary(slide: {
  id: string;
  projectId: string;
  order: number;
  schemaVersion: number;
  content: unknown;
  background: string | null;
  backgroundType: string | null;
  backgroundPosition: string | null;
  backgroundSize: string | null;
  music: string | null;
  musicLoop: boolean;
  transition: string | null;
  speakerNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
}): SlideSummary {
  return {
    ...slide,
    content: deserializeContent(slide.content),
  };
}

export async function slideRoutes(fastify: FastifyInstance) {
  fastify.post('/', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Body: CreateSlideBody }>, reply: FastifyReply) => {
    const body = parseOrThrow(createSlideBodySchema, request.body);
    const userId = request.user.id;

    await ensureProjectOwnership(userId, body.projectId);

    const aggregate = await prisma.slide.aggregate({
      where: { projectId: body.projectId },
      _max: { order: true },
    });

    const nextOrder = (aggregate._max.order ?? -1) + 1;

    try {
      const created = await prisma.slide.create({
        data: {
          projectId: body.projectId,
          content: serializeContent(body.content),
          background: body.background ?? null,
          backgroundType: body.backgroundType ?? 'color',
          backgroundPosition: body.backgroundPosition ?? 'center',
          backgroundSize: body.backgroundSize ?? 'cover',
          music: body.music ?? null,
          musicLoop: body.musicLoop ?? false,
          transition: body.transition ?? 'none',
          speakerNotes: body.speakerNotes ?? null,
          schemaVersion: body.schemaVersion,
          order: nextOrder,
        },
        select: slideSelect,
      });
      reply.status(201).send(toSlideSummary(created));
    } catch (error) {
      if (isUniqueOrderConflict(error)) {
        throw new AppError(422, ErrorCode.VALIDATION_ERROR, '幻灯片顺序冲突，请刷新后重试');
      }
      throw error;
    }
  });

  fastify.get('/', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Querystring: ListSlidesQuery }>) => {
    const { projectId } = parseOrThrow(listSlidesQuerySchema, request.query);
    const userId = request.user.id;

    await ensureProjectOwnership(userId, projectId);

    return listProjectSlides(projectId);
  });

  fastify.put('/reorder', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Body: ReorderSlidesBody }>) => {
    const body = parseOrThrow(reorderSlidesBodySchema, request.body);
    const userId = request.user.id;

    await ensureProjectOwnership(userId, body.projectId);
    validateReorderItems(body.items);

    const currentSlides = await prisma.slide.findMany({
      where: { projectId: body.projectId },
      select: { id: true },
    });

    if (currentSlides.length !== body.items.length) {
      throw new AppError(422, ErrorCode.VALIDATION_ERROR, '排序请求必须包含项目下全部幻灯片');
    }

    const currentSlideIdSet = new Set(currentSlides.map((slide: { id: string }) => slide.id));
    for (const item of body.items) {
      if (!currentSlideIdSet.has(item.id)) {
        throw new AppError(422, ErrorCode.VALIDATION_ERROR, '排序请求包含无效幻灯片');
      }
    }

    const temporaryBase = -1000000;

    try {
      await prisma.$transaction(async (tx: Pick<typeof prisma, 'slide'>) => {
        for (let index = 0; index < body.items.length; index += 1) {
          const item = body.items[index];
          await tx.slide.update({
            where: { id: item.id },
            data: { order: temporaryBase - index },
          });
        }

        for (const item of body.items) {
          await tx.slide.update({
            where: { id: item.id },
            data: { order: item.order },
          });
        }
      });
    } catch (error) {
      if (isUniqueOrderConflict(error)) {
        throw new AppError(422, ErrorCode.VALIDATION_ERROR, '排序结果冲突，请刷新后重试');
      }
      throw error;
    }

    return listProjectSlides(body.projectId);
  });

  fastify.put('/:slideId', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Params: { slideId: string }; Body: UpdateSlideBody }>) => {
    const { slideId } = request.params;
    const body = parseOrThrow(updateSlideBodySchema, request.body);
    const userId = request.user.id;

    await ensureSlideOwnership(userId, slideId);

    const updateData: {
      content?: string;
      background?: string | null;
      schemaVersion?: number;
    } = {};

    if (body.content !== undefined) {
      updateData.content = serializeContent(body.content);
    }
    if (body.background !== undefined) {
      updateData.background = body.background;
    }
    if (body.backgroundType !== undefined) {
      updateData.backgroundType = body.backgroundType;
    }
    if (body.backgroundPosition !== undefined) {
      updateData.backgroundPosition = body.backgroundPosition;
    }
    if (body.backgroundSize !== undefined) {
      updateData.backgroundSize = body.backgroundSize;
    }
    if (body.music !== undefined) {
      updateData.music = body.music;
    }
    if (body.musicLoop !== undefined) {
      updateData.musicLoop = body.musicLoop;
    }
    if (body.transition !== undefined) {
      updateData.transition = body.transition;
    }
    if (body.speakerNotes !== undefined) {
      updateData.speakerNotes = body.speakerNotes;
    }
    if (body.schemaVersion !== undefined) {
      updateData.schemaVersion = body.schemaVersion;
    }

    const updated = await prisma.slide.update({
      where: { id: slideId },
      data: updateData,
      select: slideSelect,
    });
    return toSlideSummary(updated);
  });

  fastify.delete('/:slideId', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Params: { slideId: string } }>, reply: FastifyReply) => {
    const { slideId } = request.params;
    const userId = request.user.id;

    await ensureSlideOwnership(userId, slideId);

    await prisma.slide.delete({
      where: { id: slideId },
    });

    reply.send({ success: true });
  });
}
