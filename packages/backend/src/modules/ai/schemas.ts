import { z } from 'zod';

export const generatePresentationSchema = z.object({
  topic: z.string().min(1, '请输入演示文稿主题').max(200, '主题过长'),
  slideCount: z.number().int().min(3, '至少需要 3 页').max(20, '最多支持 20 页').optional().default(5),
});

export type GeneratePresentationInput = z.infer<typeof generatePresentationSchema>;
