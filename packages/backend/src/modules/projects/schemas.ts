import { z } from 'zod';

export const createProjectBodySchema = z.object({
  title: z.string().trim().min(1, '项目标题不能为空').max(120, '项目标题不能超过120个字符'),
  templateId: z.string().optional(),
});

export const listProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export const projectIdParamsSchema = z.object({
  projectId: z.string().trim().min(1, '项目ID不能为空'),
});

export const renameProjectBodySchema = z.object({
  title: z.string().trim().min(1, '项目标题不能为空').max(120, '项目标题不能超过120个字符'),
});

export type CreateProjectBody = z.infer<typeof createProjectBodySchema>;
export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;
export type ProjectIdParams = z.infer<typeof projectIdParamsSchema>;
export type RenameProjectBody = z.infer<typeof renameProjectBodySchema>;
