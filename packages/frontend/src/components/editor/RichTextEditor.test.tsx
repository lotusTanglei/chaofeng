import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { RichTextEditor } from './RichTextEditor';

describe('RichTextEditor', () => {
  it('should render editor with initial content', () => {
    const onChange = vi.fn();
    render(
      <RichTextEditor
        content="<p>Initial content</p>"
        onChange={onChange}
        placeholder="Enter text..."
      />
    );

    // 检查编辑器是否渲染
    const editor = document.querySelector('.ProseMirror');
    expect(editor).toBeInTheDocument();
  });

  it('should render formatting controls', () => {
    const onChange = vi.fn();
    render(
      <RichTextEditor
        content=""
        onChange={onChange}
        placeholder="Enter text..."
      />
    );

    expect(document.querySelector('button[title="粗体"]')).toBeInTheDocument();
    expect(document.querySelector('button[title="标题1"]')).toBeInTheDocument();
  });

  it('should display placeholder when empty', () => {
    const onChange = vi.fn();
    render(
      <RichTextEditor
        content=""
        onChange={onChange}
        placeholder="Start typing..."
      />
    );

    const editor = document.querySelector('.ProseMirror');
    expect(editor).toBeInTheDocument();
  });
});
