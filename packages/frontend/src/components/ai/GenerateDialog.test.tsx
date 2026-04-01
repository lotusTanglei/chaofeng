import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GenerateDialog } from './GenerateDialog';

const { toastMock, generatePresentationMock } = vi.hoisted(() => ({
  toastMock: vi.fn(),
  generatePresentationMock: vi.fn(),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: toastMock,
  }),
}));

vi.mock('@/lib/api', () => ({
  aiAPI: {
    generatePresentation: generatePresentationMock,
  },
  designStyleAPI: {
    getAll: vi.fn().mockResolvedValue([
      { id: 'style-1', name: 'Default Style', description: 'Default style for testing' },
    ]),
  },
}));

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    user: { id: 'test-user-id' },
  }),
}));

describe('GenerateDialog', () => {
  beforeEach(() => {
    toastMock.mockReset();
    generatePresentationMock.mockReset();
  });

  it('should render dialog when open', () => {
    render(
      <GenerateDialog
        open={true}
        onOpenChange={vi.fn()}
        onGenerated={vi.fn()}
      />
    );

    expect(screen.getByText('AI 生成演示文稿')).toBeInTheDocument();
    expect(screen.getByText('输入主题或详细内容，AI 将自动为您生成演示文稿大纲和内容')).toBeInTheDocument();
  });

  it('should not render dialog when closed', () => {
    render(
      <GenerateDialog
        open={false}
        onOpenChange={vi.fn()}
        onGenerated={vi.fn()}
      />
    );

    expect(screen.queryByText('AI 生成演示文稿')).not.toBeInTheDocument();
  });

  it('should call onGenerated with the generated presentation object', async () => {
    const onGenerated = vi.fn();
    const onOpenChange = vi.fn();
    generatePresentationMock.mockResolvedValue({
      id: 'test-presentation-id',
      title: 'Test Presentation',
      slides: [
        { id: 'slide-1', title: 'Slide 1', html: '<p>Content 1</p>', css: '' },
        { id: 'slide-2', title: 'Slide 2', html: '<p>Content 2</p>', css: '' },
      ],
    });

    render(
      <GenerateDialog
        open={true}
        onOpenChange={onOpenChange}
        onGenerated={onGenerated}
      />
    );

    // Use the textarea element directly (the component uses Textarea now)
    const textarea = screen.getByPlaceholderText(/例如：人工智能的未来发展趋势/);
    fireEvent.change(textarea, {
      target: { value: 'Test Topic' },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始生成' }));

    await waitFor(() => {
      expect(onGenerated).toHaveBeenCalled();
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('should disable generate button when topic is empty', () => {
    render(
      <GenerateDialog
        open={true}
        onOpenChange={vi.fn()}
        onGenerated={vi.fn()}
      />
    );

    const generateBtn = screen.getByRole('button', { name: '开始生成' });
    expect(generateBtn).toBeDisabled();

    // Use the textarea element directly
    const textarea = screen.getByPlaceholderText(/例如：人工智能的未来发展趋势/);
    fireEvent.change(textarea, {
      target: { value: 'Test Topic' },
    });

    expect(generateBtn).not.toBeDisabled();
  });
});
