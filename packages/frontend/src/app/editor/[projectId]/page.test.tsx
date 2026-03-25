import React, { type ReactNode } from 'react';
import { createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EditorPage from './page';
import { projectAPI, slideAPI } from '@/lib/api';
import { ThemeProvider } from '@/components/providers/theme-provider';
import type { Slide, TextComponent } from '@/types/slide';

const {
  pushMock,
  confirmMock,
  toastMock,
  checkAuthMock,
  getProjectMock,
  getSlidesMock,
  updateSlideMock,
} = vi.hoisted(() => ({
  pushMock: vi.fn(),
  confirmMock: vi.fn(),
  toastMock: vi.fn(),
  checkAuthMock: vi.fn(),
  getProjectMock: vi.fn(),
  getSlidesMock: vi.fn(),
  updateSlideMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
  }),
  useParams: () => ({
    projectId: 'project_1',
  }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: toastMock,
  }),
}));

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    checkAuth: checkAuthMock,
  }),
}));

vi.mock('@/components/providers/theme-provider', () => ({
  ThemeProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
  useTheme: () => ({
    theme: {
      id: 'cyberpunk',
      name: '赛博朋克',
      description: 'test theme',
      colors: {
        primary: '#00fff5',
        secondary: '#ff00ff',
        accent: '#bc13fe',
        background: '#0a0e27',
        foreground: '#e0e0e0',
        border: '#00fff5',
        muted: 'rgba(0, 255, 245, 0.1)',
      },
      styles: {
        borderRadius: '4px',
        fontFamily: 'system-ui, sans-serif',
      },
    },
    themeId: 'cyberpunk',
    setTheme: vi.fn(),
    customColors: {},
    setCustomColors: vi.fn(),
    customCanvasBackground: '',
    setCustomCanvasBackground: vi.fn(),
  }),
}));

vi.mock('@/components/ai/GenerateDialog', () => ({
  GenerateDialog: () => null,
}));

vi.mock('@/components/editor/SlideThumbnailList', () => ({
  SlideThumbnailList: ({
    slides,
    onSelectSlide,
  }: {
    slides: Array<{ id: string; content?: { title?: string } }>;
    onSelectSlide: (slideId: string) => void;
  }) => (
    <div data-testid="slide-thumbnail-list">
      {slides.map((slide) => (
        <button key={slide.id} onClick={() => onSelectSlide(slide.id)}>
          {slide.content?.title}
        </button>
      ))}
    </div>
  ),
}));

vi.mock('@/components/editor/SlideCanvas', () => ({
  SlideCanvas: ({
    slide,
    onUpdateComponent,
  }: {
    slide:
      | {
          content?: {
            title?: string;
            components?: Array<{ id: string; x: number }>;
          };
        }
      | null;
    onUpdateComponent: (componentId: string, updates: { x?: number; y?: number }) => void;
  }) => (
    <div>
      <div data-testid="slide-canvas">
        {slide?.content?.title || 'no-slide'}:{slide?.content?.components?.[0]?.x ?? 'none'}
      </div>
      <button
        onClick={() => {
          const component = slide?.content?.components?.[0];
          if (!component) return;

          onUpdateComponent(component.id, { x: component.x + 1 });
        }}
      >
        move-component
      </button>
    </div>
  ),
}));

vi.mock('@/components/editor/ComponentToolbar', () => ({
  ComponentToolbar: () => <div data-testid="component-toolbar" />,
}));

vi.mock('@/components/editor/PropertyPanel', () => ({
  PropertyPanel: () => <div data-testid="property-panel" />,
}));

vi.mock('@/components/editor/PresentationMode', () => ({
  PresentationMode: () => <div data-testid="presentation-mode" />,
}));

vi.mock('@/lib/api', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/api')>();
  return {
    ...original,
    projectAPI: {
      ...original.projectAPI,
      getProject: getProjectMock,
    },
    slideAPI: {
      ...original.slideAPI,
      getSlides: getSlidesMock,
      updateSlide: updateSlideMock,
    },
  };
});

function buildTextComponent(x = 0): TextComponent {
  return {
    id: 'component_1',
    type: 'text',
    x,
    y: 0,
    width: 200,
    height: 80,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: 0,
    content: 'hello',
    fontSize: 24,
    fontWeight: 'normal',
    color: '#ffffff',
    textAlign: 'left',
  };
}

function buildSlide(
  title: string,
  x = 0,
  overrides?: Partial<Pick<Slide, 'id' | 'order'>>
): Slide {
  return {
    id: overrides?.id || 'slide_1',
    projectId: 'project_1',
    order: overrides?.order ?? 0,
    schemaVersion: 1,
    content: {
      title,
      components: [buildTextComponent(x)],
    },
    background: null,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  };
}

function buildSlideUpdateResponse(): Slide {
  return {
    id: 'slide_1',
    projectId: 'project_1',
    order: 0,
    schemaVersion: 1,
    content: {
      title: '第一页',
      components: [],
    },
    background: null,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  };
}

function renderEditorPage() {
  return render(
    <ThemeProvider>
      <EditorPage />
    </ThemeProvider>
  );
}

describe('EditorPage', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', confirmMock);

    pushMock.mockReset();
    confirmMock.mockReset();
    toastMock.mockReset();
    checkAuthMock.mockReset();
    getProjectMock.mockReset();
    getSlidesMock.mockReset();
    updateSlideMock.mockReset();

    checkAuthMock.mockResolvedValue(true);
    vi.mocked(projectAPI.getProject).mockResolvedValue({
      id: 'project_1',
      title: '项目A',
      userId: 'user_1',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    });
    vi.mocked(slideAPI.getSlides).mockResolvedValue([buildSlide('第一页')]);
    vi.mocked(slideAPI.updateSlide).mockResolvedValue(buildSlideUpdateResponse());
  });

  it('loads the project by id after auth succeeds', async () => {
    renderEditorPage();

    await waitFor(() => {
      expect(projectAPI.getProject).toHaveBeenCalledWith('project_1');
    });
    expect(await screen.findByText('项目A')).toBeInTheDocument();
    expect(await screen.findByTestId('slide-canvas')).toHaveTextContent('第一页:0');
  });

  it('redirects to home when auth check fails', async () => {
    checkAuthMock.mockResolvedValue(false);

    renderEditorPage();

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/');
    });
    expect(projectAPI.getProject).not.toHaveBeenCalled();
  });

  it('prevents exit navigation when the user cancels the confirmation', async () => {
    confirmMock.mockReturnValue(false);

    renderEditorPage();

    const exitLink = await screen.findByRole('link', { name: '退出' });
    const clickEvent = createEvent.click(exitLink);
    fireEvent(exitLink, clickEvent);

    expect(confirmMock).toHaveBeenCalledWith('确定要退出编辑吗？未保存的更改将会丢失。');
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(pushMock).not.toHaveBeenCalledWith('/dashboard');
  });
});
