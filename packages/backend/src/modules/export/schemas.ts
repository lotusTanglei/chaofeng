import { z } from 'zod';

const themeEnum = z.enum(['white', 'black', 'league', 'beige', 'night', 'serif', 'simple', 'solarized']);
const transitionEnum = z.enum(['none', 'fade', 'slide', 'convex', 'concave', 'zoom']);

export const exportProjectSchema = z.object({
  theme: themeEnum.optional().default('white'),
  transition: transitionEnum.optional().default('slide'),
});

export type ExportProjectInput = z.infer<typeof exportProjectSchema>;
