import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockProjectFindUnique } = vi.hoisted(() => ({
  mockProjectFindUnique: vi.fn(),
}));

vi.mock('@/utils/db', () => ({
  prisma: {
    project: {
      findUnique: mockProjectFindUnique,
    },
  },
}));

import { ExportService } from './service';

describe('ExportService', () => {
  let exportService: ExportService;

  beforeEach(() => {
    exportService = new ExportService();
    mockProjectFindUnique.mockReset();
  });

  describe('generateHTML', () => {
    it('should throw error if project not found', async () => {
      mockProjectFindUnique.mockResolvedValue(null);

      await expect(
        exportService.generateHTML('non-existent-id', 'user-id')
      ).rejects.toThrow('项目不存在');
    });

    it('should throw error if user has no permission', async () => {
      mockProjectFindUnique.mockResolvedValue({
        id: 'project-id',
        userId: 'different-user-id',
        slides: [],
      });

      await expect(
        exportService.generateHTML('project-id', 'user-id')
      ).rejects.toThrow('无权限访问该项目');
    });

    it('should throw error if project has no slides', async () => {
      mockProjectFindUnique.mockResolvedValue({
        id: 'project-id',
        userId: 'user-id',
        title: 'Test Project',
        slides: [],
      });

      await expect(
        exportService.generateHTML('project-id', 'user-id')
      ).rejects.toThrow('项目中没有幻灯片');
    });

    it('should generate HTML from the current slide content model', async () => {
      mockProjectFindUnique.mockResolvedValue({
        id: 'project-id',
        userId: 'user-id',
        title: 'Test Project',
        slides: [
          {
            order: 0,
            content: JSON.stringify({
              title: 'Slide 1',
              components: [
                {
                  id: 'text_1',
                  type: 'text',
                  content: 'Content 1',
                  x: 40,
                  y: 60,
                  width: 300,
                  height: 80,
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#111827',
                  textAlign: 'left',
                },
              ],
            }),
          },
          {
            order: 1,
            content: {
              title: 'Slide 2',
              components: [
                {
                  id: 'code_1',
                  type: 'code',
                  content: 'console.log("hello");',
                  x: 80,
                  y: 120,
                  width: 400,
                  height: 180,
                },
              ],
            },
          },
        ],
      });

      const result = await exportService.generateHTML('project-id', 'user-id');

      expect(result.content).toContain('<!DOCTYPE html>');
      expect(result.content).toContain('Test Project');
      expect(result.content).toContain('Slide 1');
      expect(result.content).toContain('Content 1');
      expect(result.content).toContain('console.log(&quot;hello&quot;);');
      expect(result.filename).toMatch(/Test Project_\d+\.html/);
      expect(result.mimeType).toBe('text/html');
    });
  });
});
