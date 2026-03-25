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
}));

vi.mock('@/components/editor/RichTextEditor', () => ({
  RichTextEditor: ({ content, onChange, placeholder }: any) => (
    <textarea
      data-testid="mock-rich-text-editor"
      placeholder={placeholder}
      value={content}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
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
      title: 'Test Presentation',
      slides: [
        { title: 'Slide 1', body: 'Content 1' },
        { title: 'Slide 2', body: 'Content 2' },
      ],
    });

    render(
      <GenerateDialog
        open={true}
        onOpenChange={onOpenChange}
        onGenerated={onGenerated}
      />
    );

    fireEvent.change(screen.getByTestId('mock-rich-text-editor'), {
      target: { value: 'Test Topic' },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始生成' }));

    await waitFor(() => {
      expect(onGenerated).toHaveBeenCalledWith({
        title: 'Test Presentation',
        slides: [
          { title: 'Slide 1', body: 'Content 1' },
          { title: 'Slide 2', body: 'Content 2' },
        ],
      });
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

    fireEvent.change(screen.getByTestId('mock-rich-text-editor'), {
      target: { value: 'Test Topic' },
    });

    expect(generateBtn).not.toBeDisabled();
  });
});
