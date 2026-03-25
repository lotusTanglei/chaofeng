import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PresentationMode } from './PresentationMode';
import type { Slide, TextComponent } from '@/types/slide';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { themes } from '@/types/theme';

describe('PresentationMode', () => {
  it('scales the slide at the stage level without overriding component rotation', async () => {
    const onClose = vi.fn();
    const titleComponent: TextComponent = {
      id: 'component_1',
      type: 'text',
      x: 120,
      y: 80,
      width: 300,
      height: 100,
      rotation: 30,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: 1,
      content: '旋转标题',
      fontSize: 32,
      fontWeight: 'bold',
      color: '#ffffff',
      textAlign: 'center',
    };

    const slides: Slide[] = [
      {
        id: 'slide_1',
        projectId: 'project_1',
        order: 0,
        schemaVersion: 1,
        content: {
          title: '封面',
          components: [titleComponent],
        },
        background: null,
        createdAt: new Date('2024-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-01-01T00:00:00.000Z'),
      },
    ];

    const { container } = render(
      <ThemeProvider>
        <PresentationMode slides={slides} startIndex={0} onClose={onClose} />
      </ThemeProvider>
    );

    expect(await screen.findByText('旋转标题')).toBeInTheDocument();

    const scaledStage = container.querySelector('div[style*="translate(-50%, -50%) scale("]');
    expect(scaledStage).not.toBeNull();

    const rotatedComponent = container.querySelector('div[style*="rotate(30deg)"]');
    expect(rotatedComponent).not.toBeNull();
  });
});
