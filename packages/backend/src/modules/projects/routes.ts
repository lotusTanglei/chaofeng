import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '@/utils/db';
import { authenticate } from '@/utils/jwt';
import { AppError, ErrorCode } from '@/errors/app-error';
import {
  createProjectBodySchema,
  listProjectsQuerySchema,
  projectIdParamsSchema,
  renameProjectBodySchema,
  type CreateProjectBody,
  type ListProjectsQuery,
  type ProjectIdParams,
  type RenameProjectBody,
} from './schemas';

const projectSelect = {
  id: true,
  title: true,
  userId: true,
  templateId: true,
  createdAt: true,
  updatedAt: true,
} as const;

async function getOwnedProject(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: projectSelect,
  });

  if (!project) {
    throw new AppError(404, ErrorCode.NOT_FOUND, '项目不存在');
  }

  if (project.userId !== userId) {
    throw new AppError(403, ErrorCode.FORBIDDEN, '无权访问该项目');
  }

  return project;
}

function parseOrThrow<T>(schema: z.ZodSchema<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(422, ErrorCode.VALIDATION_ERROR, '请求参数校验失败', parsed.error.flatten());
  }
  return parsed.data;
}

export async function projectRoutes(fastify: FastifyInstance) {
  fastify.post('/', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Body: CreateProjectBody }>, reply: FastifyReply) => {
    const { title, templateId } = parseOrThrow(createProjectBodySchema, request.body);
    const userId = request.user.id;

    const project = await prisma.project.create({
      data: {
        title,
        userId,
        templateId: templateId || null,
      },
      select: projectSelect,
    });

    reply.status(201).send(project);
  });

  fastify.get('/', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Querystring: ListProjectsQuery }>) => {
    const parsedQuery = parseOrThrow(listProjectsQuerySchema, request.query);
    const page = parsedQuery.page ?? 1;
    const pageSize = parsedQuery.pageSize ?? 10;
    const userId = request.user.id;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: pageSize,
        select: projectSelect,
      }),
      prisma.project.count({
        where: { userId },
      }),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    };
  });

  fastify.get('/:projectId', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Params: ProjectIdParams }>) => {
    const { projectId } = parseOrThrow(projectIdParamsSchema, request.params);
    const userId = request.user.id;

    return getOwnedProject(userId, projectId);
  });

  fastify.put('/:projectId', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Params: { projectId: string }; Body: RenameProjectBody }>) => {
    const { projectId } = parseOrThrow(projectIdParamsSchema, request.params);
    const { title } = parseOrThrow(renameProjectBodySchema, request.body);
    const userId = request.user.id;

    await getOwnedProject(userId, projectId);

    return prisma.project.update({
      where: { id: projectId },
      data: {
        title,
      },
      select: projectSelect,
    });
  });

  fastify.delete('/:projectId', {
    preHandler: authenticate,
  }, async (request: FastifyRequest<{ Params: { projectId: string } }>, reply: FastifyReply) => {
    const { projectId } = parseOrThrow(projectIdParamsSchema, request.params);
    const userId = request.user.id;

    await getOwnedProject(userId, projectId);

    await prisma.project.delete({
      where: { id: projectId },
    });

    reply.send({
      success: true,
    });
  });
}
