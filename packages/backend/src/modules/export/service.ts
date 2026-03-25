import { prisma } from '@/utils/db';
import { AppError, ErrorCode } from '@/errors/app-error';
import { logger } from '@/utils/logger';

interface ExportedSlide {
  title: string;
  html: string;
}

interface PersistedSlideContent {
  title?: string;
  components?: SlideComponentLike[];
}

interface SlideComponentLike {
  type?: string;
  content?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  opacity?: number;
  zIndex?: number;
  visible?: boolean;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  textAlign?: string;
  lineHeight?: number;
  src?: string;
  alt?: string;
  objectFit?: string;
  borderRadius?: number;
  shapeType?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  chartType?: string;
  data?: Array<{ label?: string; value?: unknown }>;
}

interface ExportOptions {
  theme?: 'white' | 'black' | 'league' | 'beige' | 'night' | 'serif' | 'simple' | 'solarized';
  transition?: 'none' | 'fade' | 'slide' | 'convex' | 'concave' | 'zoom';
}

export class ExportService {
  async generateHTML(projectId: string, userId: string, options: ExportOptions = {}): Promise<{
    filename: string;
    content: string;
    mimeType: string;
  }> {
    // 1. 验证项目归属
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        slides: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!project) {
      throw new AppError(404, ErrorCode.NOT_FOUND, '项目不存在');
    }

    if (project.userId !== userId) {
      throw new AppError(403, ErrorCode.FORBIDDEN, '无权限访问该项目');
    }

    if (project.slides.length === 0) {
      throw new AppError(400, ErrorCode.BAD_REQUEST, '项目中没有幻灯片');
    }

    logger.info(`开始导出项目 ${projectId}，包含 ${project.slides.length} 页幻灯片`);

    // 2. 将当前运行态的幻灯片内容模型转换为导出 HTML
    const exportedSlides = project.slides.map((slide, index) =>
      this.renderSlideContent(slide.content, index)
    );

    // 3. 生成 Reveal.js HTML
    const html = this.buildRevealTemplate({
      title: project.title,
      slides: exportedSlides,
      theme: options.theme || 'white',
      transition: options.transition || 'slide',
    });

    const filename = `${project.title}_${Date.now()}.html`;

    logger.info(`项目 ${projectId} 导出成功: ${filename}`);

    return {
      filename,
      content: html,
      mimeType: 'text/html',
    };
  }

  private renderSlideContent(content: unknown, index: number): ExportedSlide {
    const parsed = this.parseSlideContent(content);
    const components = Array.isArray(parsed.components) ? parsed.components : [];
    const html = components
      .map((component, componentIndex) => this.renderComponent(component, componentIndex))
      .filter((componentHtml) => componentHtml.length > 0)
      .join('\n');
    const title = this.resolveSlideTitle(parsed, components, index);

    return {
      title,
      html: html || `<div class="empty-slide">${this.escapeHTML(title)}</div>`,
    };
  }

  private parseSlideContent(content: unknown): PersistedSlideContent {
    if (typeof content === 'string') {
      try {
        const parsed = JSON.parse(content);
        return parsed && typeof parsed === 'object' ? parsed as PersistedSlideContent : {};
      } catch {
        return {};
      }
    }

    if (content && typeof content === 'object') {
      return content as PersistedSlideContent;
    }

    return {};
  }

  private resolveSlideTitle(
    content: PersistedSlideContent,
    components: SlideComponentLike[],
    index: number
  ): string {
    if (typeof content.title === 'string' && content.title.trim().length > 0) {
      return content.title.trim();
    }

    const firstTextComponent = components.find((component) =>
      component.type === 'text' && typeof component.content === 'string' && component.content.trim().length > 0
    );

    if (firstTextComponent?.content) {
      return firstTextComponent.content.trim();
    }

    return `幻灯片 ${index + 1}`;
  }

  private renderComponent(component: SlideComponentLike, index: number): string {
    if (component.visible === false) {
      return '';
    }

    const positionStyle = this.joinStyle({
      left: `${this.safeNumber(component.x)}px`,
      top: `${this.safeNumber(component.y)}px`,
      width: `${this.safeNumber(component.width, 200)}px`,
      height: `${this.safeNumber(component.height, 80)}px`,
      transform: `rotate(${this.safeNumber(component.rotation)}deg)`,
      opacity: `${this.safeOpacity(component.opacity)}`,
      'z-index': `${this.safeNumber(component.zIndex)}`,
    });

    switch (component.type) {
      case 'text':
        return `<div class="slide-component component-text" style="${positionStyle};${this.joinStyle({
          color: this.safeColor(component.color, '#111827'),
          'font-size': `${this.safeNumber(component.fontSize, 18)}px`,
          'font-weight': this.safeFontWeight(component.fontWeight),
          'text-align': this.safeTextAlign(component.textAlign),
          'line-height': `${this.safeNumber(component.lineHeight, 1.4)}`,
        })}">${this.textToHtml(component.content)}</div>`;
      case 'markdown':
        return `<div class="slide-component component-markdown" style="${positionStyle}">${this.textToHtml(component.content)}</div>`;
      case 'code':
        return `<pre class="slide-component component-code" style="${positionStyle}"><code>${this.escapeHTML(component.content || '')}</code></pre>`;
      case 'image': {
        const src = this.safeImageSource(component.src);
        if (!src) {
          return `<div class="slide-component component-image-placeholder" style="${positionStyle}">图片缺失</div>`;
        }
        return `<div class="slide-component component-image" style="${positionStyle}"><img src="${src}" alt="${this.escapeHTML(component.alt || '图片')}" style="${this.joinStyle({
          width: '100%',
          height: '100%',
          'object-fit': this.safeObjectFit(component.objectFit),
          'border-radius': `${this.safeNumber(component.borderRadius)}px`,
        })}" /></div>`;
      }
      case 'shape':
        return `<div class="slide-component component-shape" style="${positionStyle};${this.joinStyle({
          'background-color': this.safeColor(component.backgroundColor, '#1f2937'),
          'border-color': this.safeColor(component.borderColor, '#0ea5e9'),
          'border-width': `${this.safeNumber(component.borderWidth, 0)}px`,
          'border-style': this.safeNumber(component.borderWidth, 0) > 0 ? 'solid' : 'none',
          'border-radius': component.shapeType === 'circle' ? '9999px' : '8px',
        })}"></div>`;
      case 'chart': {
        const chartLines = Array.isArray(component.data)
          ? component.data
            .map((item) => `${this.escapeHTML(item.label || '未命名')}: ${this.escapeHTML(String(item.value ?? ''))}`)
            .join('<br />')
          : '暂无数据';
        return `<div class="slide-component component-chart" style="${positionStyle}">
          <div class="chart-title">${this.escapeHTML(component.chartType || 'chart')}</div>
          <div class="chart-data">${chartLines}</div>
        </div>`;
      }
      default:
        return `<div class="slide-component component-unknown" style="${positionStyle}">组件 ${index + 1}</div>`;
    }
  }

  private buildRevealTemplate(data: {
    title: string;
    slides: ExportedSlide[];
    theme: string;
    transition: string;
  }): string {
    const slidesHTML = data.slides
      .map(
        (slide) => `
      <section>
        <div class="slide-stage-wrapper">
          <div class="slide-stage" aria-label="${this.escapeHTML(slide.title)}">
            ${slide.html}
          </div>
        </div>
      </section>
    `
      )
      .join('\n');

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.escapeHTML(data.title)}</title>

  <!-- Reveal.js CSS -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4.5.0/dist/reset.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4.5.0/dist/reveal.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4.5.0/dist/theme/${data.theme}.css">

  <!-- 自定义样式 -->
  <style>
    .reveal {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }

    .reveal h2 {
      font-size: 2.5em;
      margin-bottom: 0.5em;
      text-align: center;
    }

    .slide-stage-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100%;
    }

    .slide-stage {
      position: relative;
      width: 960px;
      height: 540px;
      max-width: 100%;
      max-height: 100%;
      background:
        linear-gradient(rgba(15, 23, 42, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(15, 23, 42, 0.03) 1px, transparent 1px);
      background-size: 20px 20px;
      overflow: hidden;
    }

    .slide-component {
      position: absolute;
      box-sizing: border-box;
      overflow: hidden;
    }

    .component-text,
    .component-markdown {
      white-space: pre-wrap;
      word-break: break-word;
      padding: 8px;
    }

    .component-code {
      margin: 0;
      padding: 16px;
      background: #0f172a;
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px;
      white-space: pre-wrap;
      font-size: 14px;
      line-height: 1.5;
    }

    .component-image,
    .component-image-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(15, 23, 42, 0.04);
      border: 1px solid rgba(148, 163, 184, 0.25);
    }

    .component-chart {
      padding: 16px;
      background: rgba(15, 23, 42, 0.04);
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px;
      color: #111827;
      line-height: 1.5;
    }

    .chart-title {
      font-weight: 700;
      margin-bottom: 8px;
      text-transform: capitalize;
    }

    .empty-slide {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #475569;
      font-size: 2rem;
      font-weight: 600;
      text-align: center;
    }

    .slide-content h1,
    .slide-content h2,
    .slide-content h3,
    .slide-content h4 {
      text-align: left;
      margin-top: 0.5em;
      margin-bottom: 0.3em;
    }

    .slide-content ul,
    .slide-content ol {
      margin-left: 1.5em;
    }

    .slide-content li {
      margin-bottom: 0.3em;
    }

    .reveal p {
      margin-bottom: 0.5em;
    }

    /* 响应式调整 */
    @media (max-width: 768px) {
      .slide-stage {
        width: 100%;
        height: auto;
        aspect-ratio: 16 / 9;
      }
    }
  </style>
</head>
<body>
  <div class="reveal">
    <div class="slides">
      ${slidesHTML}
    </div>
  </div>

  <!-- Reveal.js JS -->
  <script src="https://cdn.jsdelivr.net/npm/reveal.js@4.5.0/dist/reveal.js"></script>
  <script>
    Reveal.initialize({
      hash: true,
      transition: '${data.transition}',
      transitionSpeed: 'default',
      slideNumber: true,
      controls: true,
      progress: true,
      center: true,
      keyboard: true,
      overview: true,
      touch: true,
      loop: false,
      rtl: false,
      navigationMode: 'default',
      shuffle: false,
      fragments: true,
      fragmentInURL: false,
      embedded: false,
      help: true,
      showNotes: false,
      autoPlayMedia: null,
      autoSlide: 0,
      autoSlideStoppable: true,
      autoSlideMethod: null,
      defaultTiming: null,
      mouseWheel: false,
      previewLinks: false,
      postMessage: true,
      postMessageEvents: false,
      focusBodyOnPageVisibilityChange: true,
      backgroundTransition: 'fade',
      parallaxBackgroundImage: '',
      parallaxBackgroundSize: '',
      parallaxBackgroundHorizontal: null,
      parallaxBackgroundVertical: null,
      width: 960,
      height: 700,
      margin: 0.04,
      minScale: 0.2,
      maxScale: 2.0,
      display: 'block'
    });
  </script>
</body>
</html>`;
  }

  private textToHtml(text: string | undefined): string {
    return this.escapeHTML(text || '').replace(/\n/g, '<br />');
  }

  private safeNumber(value: unknown, fallback: number = 0): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  }

  private safeOpacity(value: unknown): number {
    const parsed = this.safeNumber(value, 1);
    return Math.min(1, Math.max(0, parsed));
  }

  private safeColor(value: unknown, fallback: string): string {
    return typeof value === 'string' && /^[#(),.%\sa-zA-Z0-9-]+$/.test(value)
      ? value
      : fallback;
  }

  private safeTextAlign(value: unknown): 'left' | 'center' | 'right' {
    return value === 'center' || value === 'right' ? value : 'left';
  }

  private safeFontWeight(value: unknown): string {
    return typeof value === 'string' && /^(normal|bold|[1-9]00)$/.test(value)
      ? value
      : 'normal';
  }

  private safeObjectFit(value: unknown): 'cover' | 'contain' | 'fill' | 'none' | 'scale-down' {
    return value === 'contain'
      || value === 'fill'
      || value === 'none'
      || value === 'scale-down'
      ? value
      : 'cover';
  }

  private safeImageSource(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const source = value.trim();
    if (
      source.startsWith('data:image/')
      || source.startsWith('http://')
      || source.startsWith('https://')
      || source.startsWith('blob:')
    ) {
      return this.escapeHTML(source);
    }

    return null;
  }

  private joinStyle(styles: Record<string, string>): string {
    return Object.entries(styles)
      .map(([property, value]) => `${property}:${value}`)
      .join(';');
  }

  private escapeHTML(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

export const exportService = new ExportService();
