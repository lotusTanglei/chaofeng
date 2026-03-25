import { z } from 'zod';

export const listSlidesQuerySchema = z.object({
  projectId: z.string().trim().min(1, '项目ID不能为空'),
});

export const createSlideBodySchema = z.object({
  projectId: z.string().trim().min(1, '项目ID不能为空'),
  content: z.record(z.any()),
  background: z.string().trim().max(500, '背景字段不能超过500个字符').nullable().optional(),
  backgroundType: z.enum(['color', 'gradient', 'image']).default('color').optional(),
  backgroundPosition: z.string().trim().max(50, '背景位置不能超过50个字符').default('center').optional(),
  backgroundSize: z.string().trim().max(50, '背景尺寸不能超过50个字符').default('cover').optional(),
  music: z.string().trim().max(500, '音乐字段不能超过500个字符').nullable().optional(),
  musicLoop: z.boolean().default(false).optional(),
  transition: z.string().trim().max(50, '过渡效果不能超过50个字符').default('none').optional(),
  speakerNotes: z.string().trim().max(2000, '演讲者备注不能超过2000个字符').nullable().optional(),
  schemaVersion: z.coerce.number().int().min(1).default(1),
});

export const updateSlideBodySchema = z.object({
  content: z.record(z.any()).optional(),
  background: z.string().trim().max(500, '背景字段不能超过500个字符').nullable().optional(),
  backgroundType: z.enum(['color', 'gradient', 'image']).optional(),
  backgroundPosition: z.string().trim().max(50, '背景位置不能超过50个字符').optional(),
  backgroundSize: z.string().trim().max(50, '背景尺寸不能超过50个字符').optional(),
  music: z.string().trim().max(500, '音乐字段不能超过500个字符').nullable().optional(),
  musicLoop: z.boolean().optional(),
  transition: z.string().trim().max(50, '过渡效果不能超过50个字符').optional(),
  speakerNotes: z.string().trim().max(2000, '演讲者备注不能超过2000个字符').nullable().optional(),
  schemaVersion: z.coerce.number().int().min(1).optional(),
}).refine((data) => data.content !== undefined
  || data.background !== undefined
  || data.backgroundType !== undefined
  || data.backgroundPosition !== undefined
  || data.backgroundSize !== undefined
  || data.music !== undefined
  || data.musicLoop !== undefined
  || data.transition !== undefined
  || data.speakerNotes !== undefined
  || data.schemaVersion !== undefined, {
  message: '至少需要提供一个可更新字段',
});

export const reorderSlidesBodySchema = z.object({
  projectId: z.string().trim().min(1, '项目ID不能为空'),
  items: z.array(z.object({
    id: z.string().trim().min(1, '幻灯片ID不能为空'),
    order: z.number().int().min(0, 'order必须大于等于0'),
  })).min(1, '排序列表不能为空'),
});

export type ListSlidesQuery = z.infer<typeof listSlidesQuerySchema>;
export type CreateSlideBody = z.infer<typeof createSlideBodySchema>;
export type UpdateSlideBody = z.infer<typeof updateSlideBodySchema>;
export type ReorderSlidesBody = z.infer<typeof reorderSlidesBodySchema>;
