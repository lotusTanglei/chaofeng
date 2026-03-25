import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockUserFindUnique, mockDecrypt } = vi.hoisted(() => ({
  mockUserFindUnique: vi.fn(),
  mockDecrypt: vi.fn(),
}));

vi.mock('@/utils/db', () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique,
    },
  },
}));

vi.mock('@/utils/encryption', () => ({
  decrypt: mockDecrypt,
}));

import { AIService } from './service';

describe('AIService', () => {
  let aiService: AIService;

  beforeEach(() => {
    aiService = new AIService();
    mockUserFindUnique.mockReset();
    mockDecrypt.mockReset();
  });

  describe('generatePresentation', () => {
    it('should throw error if user has no API key', async () => {
      mockUserFindUnique.mockResolvedValue({
        id: 'test-user-id',
        apiKey: null,
        apiProvider: null,
      });

      await expect(
        aiService.generatePresentation('test-user-id', 'Test Topic', 5)
      ).rejects.toThrow('请先配置 API Key');
    });

    it('should validate slide count range before loading provider', async () => {
      await expect(
        aiService.generatePresentation('test-user-id', 'Test Topic', 2)
      ).rejects.toThrow('幻灯片页数应在 3-20 页之间');

      await expect(
        aiService.generatePresentation('test-user-id', 'Test Topic', 21)
      ).rejects.toThrow('幻灯片页数应在 3-20 页之间');

      expect(mockUserFindUnique).not.toHaveBeenCalled();
    });

    it('should validate topic is not empty before loading provider', async () => {
      await expect(
        aiService.generatePresentation('test-user-id', '', 5)
      ).rejects.toThrow('请输入演示文稿主题');

      expect(mockUserFindUnique).not.toHaveBeenCalled();
    });
  });
});
