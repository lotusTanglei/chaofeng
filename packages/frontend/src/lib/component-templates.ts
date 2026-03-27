import { ComponentTemplate, SlideComponent } from '@/types/slide';
import { Theme } from '@/types/theme';

// 生成唯一 ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 获取基于主题的组件默认颜色
export function getThemeBasedColors(theme: Theme) {
  return {
    primaryColor: theme.colors.primary,
    secondaryColor: theme.colors.secondary,
    foregroundColor: theme.colors.foreground,
    backgroundColor: theme.colors.background,
    mutedColor: theme.colors.muted,
    borderColor: theme.colors.border,
  };
}

// 组件模板定义
export const COMPONENT_TEMPLATES: Record<string, ComponentTemplate> = {
  title: {
    type: 'text',
    defaultSize: { width: 600, height: 80 },
    icon: '📝',
    label: '标题',
    category: 'text',
    defaultProps: {
      fontSize: 48,
      fontWeight: 'bold',
      color: '', // 将由主题颜色填充
      textAlign: 'center',
      content: '点击编辑标题',
    } as Partial<SlideComponent>,
  },
  subtitle: {
    type: 'text',
    defaultSize: { width: 500, height: 60 },
    icon: '✏️',
    label: '副标题',
    category: 'text',
    defaultProps: {
      fontSize: 32,
      fontWeight: 'normal',
      color: '', // 将由主题颜色填充
      textAlign: 'center',
      content: '点击编辑副标题',
    } as Partial<SlideComponent>,
  },
  bodyText: {
    type: 'text',
    defaultSize: { width: 400, height: 200 },
    icon: '📄',
    label: '正文',
    category: 'text',
    defaultProps: {
      fontSize: 18,
      fontWeight: 'normal',
      color: '', // 将由主题颜色填充
      textAlign: 'left',
      lineHeight: 1.6,
      content: '点击编辑正文内容',
    } as Partial<SlideComponent>,
  },
  image: {
    type: 'image',
    defaultSize: { width: 300, height: 200 },
    icon: '🖼️',
    label: '图片',
    category: 'media',
    defaultProps: {
      src: '',
      alt: '图片占位符',
      objectFit: 'cover',
    } as Partial<SlideComponent>,
  },
  video: {
    type: 'video',
    defaultSize: { width: 400, height: 300 },
    icon: '🎬',
    label: '视频',
    category: 'media',
    defaultProps: {
      src: '',
      autoplay: false,
      controls: true,
      loop: false,
    } as Partial<SlideComponent>,
  },
  audio: {
    type: 'audio',
    defaultSize: { width: 300, height: 60 },
    icon: '🎵',
    label: '音频',
    category: 'media',
    defaultProps: {
      src: '',
      autoplay: false,
      controls: true,
      loop: false,
    } as Partial<SlideComponent>,
  },
  rectangle: {
    type: 'shape',
    defaultSize: { width: 200, height: 150 },
    icon: '▭',
    label: '矩形',
    category: 'shape',
    defaultProps: {
      shapeType: 'rectangle',
      backgroundColor: '', // 将由主题颜色填充
      borderColor: '', // 将由主题颜色填充
      borderWidth: 2,
    } as Partial<SlideComponent>,
  },
  circle: {
    type: 'shape',
    defaultSize: { width: 150, height: 150 },
    icon: '⚪',
    label: '圆形',
    category: 'shape',
    defaultProps: {
      shapeType: 'circle',
      backgroundColor: '', // 将由主题颜色填充
      borderColor: '', // 将由主题颜色填充
      borderWidth: 2,
    } as Partial<SlideComponent>,
  },
  triangle: {
    type: 'shape',
    defaultSize: { width: 200, height: 180 },
    icon: '🔺',
    label: '三角形',
    category: 'shape',
    defaultProps: {
      shapeType: 'triangle',
      backgroundColor: '', // 将由主题颜色填充
      borderColor: '', // 将由主题颜色填充
      borderWidth: 0,
    } as Partial<SlideComponent>,
  },
  star: {
    type: 'shape',
    defaultSize: { width: 150, height: 150 },
    icon: '⭐',
    label: '星形',
    category: 'shape',
    defaultProps: {
      shapeType: 'star',
      backgroundColor: '', // 将由主题颜色填充
      borderColor: '', // 将由主题颜色填充
      borderWidth: 0,
    } as Partial<SlideComponent>,
  },
  arrow: {
    type: 'shape',
    defaultSize: { width: 200, height: 100 },
    icon: '➡️',
    label: '箭头',
    category: 'shape',
    defaultProps: {
      shapeType: 'arrow',
      backgroundColor: '', // 将由主题颜色填充
      borderColor: '', // 将由主题颜色填充
      borderWidth: 0,
    } as Partial<SlideComponent>,
  },
  button: {
    type: 'button',
    defaultSize: { width: 150, height: 50 },
    icon: '🔘',
    label: '按钮',
    category: 'interactive',
    defaultProps: {
      text: '点击按钮',
      backgroundColor: '', // 将由主题颜色填充
      textColor: '#ffffff',
      borderRadius: 8,
      action: 'none',
    } as Partial<SlideComponent>,
  },
  icon: {
    type: 'icon',
    defaultSize: { width: 80, height: 80 },
    icon: '🎯',
    label: '图标',
    category: 'decoration',
    defaultProps: {
      icon: '⭐',
      size: 48,
      color: '', // 将由主题颜色填充
    } as Partial<SlideComponent>,
  },
  divider: {
    type: 'divider',
    defaultSize: { width: 400, height: 20 },
    icon: '➖',
    label: '分割线',
    category: 'decoration',
    defaultProps: {
      color: '', // 将由主题颜色填充
      style: 'solid',
      thickness: 2,
    } as Partial<SlideComponent>,
  },
  table: {
    type: 'table',
    defaultSize: { width: 500, height: 250 },
    icon: '📊',
    label: '表格',
    category: 'advanced',
    defaultProps: {
      headers: ['列1', '列2', '列3'],
      rows: [
        ['数据1', '数据2', '数据3'],
        ['数据4', '数据5', '数据6'],
      ],
      headerBackgroundColor: '', // 将由主题颜色填充
      headerTextColor: '#ffffff',
      borderColor: '', // 将由主题颜色填充
    } as Partial<SlideComponent>,
  },
  progress: {
    type: 'progress',
    defaultSize: { width: 300, height: 40 },
    icon: '📈',
    label: '进度条',
    category: 'interactive',
    defaultProps: {
      value: 60,
      max: 100,
      backgroundColor: '', // 将由主题颜色填充
      fillColor: '', // 将由主题颜色填充
      showLabel: true,
    } as Partial<SlideComponent>,
  },
  markdown: {
    type: 'markdown',
    defaultSize: { width: 500, height: 300 },
    icon: '📝',
    label: 'Markdown',
    category: 'advanced',
    defaultProps: {
      content: '# Markdown 标题\n\n- 列表项 1\n- 列表项 2\n\n**粗体** 和 *斜体*',
      theme: 'dark',
    } as Partial<SlideComponent>,
  },
  code: {
    type: 'code',
    defaultSize: { width: 500, height: 250 },
    icon: '💻',
    label: '代码块',
    category: 'advanced',
    defaultProps: {
      content: 'console.log("Hello, World!");',
      language: 'javascript',
      theme: 'dark',
    } as Partial<SlideComponent>,
  },
  chart: {
    type: 'chart',
    defaultSize: { width: 400, height: 300 },
    icon: '📊',
    label: '图表',
    category: 'advanced',
    defaultProps: {
      chartType: 'bar',
      data: [
        { label: 'A', value: 10 },
        { label: 'B', value: 20 },
        { label: 'C', value: 30 },
      ],
    } as Partial<SlideComponent>,
  },
  timeline: {
    type: 'timeline',
    defaultSize: { width: 600, height: 250 },
    icon: '📅',
    label: '时间轴',
    category: 'advanced',
    defaultProps: {
      events: [
        { date: '2024-01', title: '项目启动', description: '开始规划' },
        { date: '2024-06', title: '开发阶段', description: '核心功能开发' },
        { date: '2024-12', title: '产品发布', description: '正式上线' },
      ],
      orientation: 'horizontal',
      lineColor: '', // 将由主题颜色填充
    } as Partial<SlideComponent>,
  },
  card: {
    type: 'card',
    defaultSize: { width: 280, height: 200 },
    icon: '🃏',
    label: '卡片',
    category: 'decoration',
    defaultProps: {
      variant: 'elevated',
      backgroundColor: '', // 将由主题颜色填充
      borderRadius: 12,
      shadow: 'md',
      padding: 20,
    } as Partial<SlideComponent>,
  },
  badge: {
    type: 'badge',
    defaultSize: { width: 100, height: 40 },
    icon: '🏷️',
    label: '徽章',
    category: 'decoration',
    defaultProps: {
      text: 'NEW',
      color: '#ef4444',
      variant: 'solid',
      size: 'medium',
    } as Partial<SlideComponent>,
  },
  rating: {
    type: 'rating',
    defaultSize: { width: 150, height: 40 },
    icon: '⭐',
    label: '评分',
    category: 'interactive',
    defaultProps: {
      value: 4,
      max: 5,
      color: '#fbbf24',
      size: 24,
      readonly: true,
    } as Partial<SlideComponent>,
  },
  qrcode: {
    type: 'qrcode',
    defaultSize: { width: 150, height: 150 },
    icon: '📱',
    label: '二维码',
    category: 'advanced',
    defaultProps: {
      content: 'https://example.com',
      size: 150,
      fillColor: '#000000',
      backgroundColor: '#ffffff',
    } as Partial<SlideComponent>,
  },
  list: {
    type: 'list',
    defaultSize: { width: 300, height: 200 },
    icon: '📝',
    label: '列表',
    category: 'text',
    defaultProps: {
      items: ['列表项 1', '列表项 2', '列表项 3'],
      listStyle: 'check',
      textColor: '', // 将由主题颜色填充
      fontSize: 16,
    } as Partial<SlideComponent>,
  },
  quote: {
    type: 'quote',
    defaultSize: { width: 400, height: 150 },
    icon: '💬',
    label: '引用',
    category: 'text',
    defaultProps: {
      text: '这是一段引用文字，可以用来突出显示重要内容。',
      author: '— 作者',
      backgroundColor: '', // 将由主题颜色填充
      textColor: '', // 将由主题颜色填充
      borderColor: '', // 将由主题颜色填充
    } as Partial<SlideComponent>,
  },
  link: {
    type: 'link',
    defaultSize: { width: 200, height: 40 },
    icon: '🔗',
    label: '链接',
    category: 'interactive',
    defaultProps: {
      text: '点击访问链接',
      url: 'https://example.com',
      color: '#2563eb',
      underline: true,
      openInNewTab: true,
    } as Partial<SlideComponent>,
  },
  iframe: {
    type: 'iframe',
    defaultSize: { width: 500, height: 350 },
    icon: '🌐',
    label: '嵌入网页',
    category: 'advanced',
    defaultProps: {
      src: 'https://www.example.com',
      allowFullscreen: true,
    } as Partial<SlideComponent>,
  },

  // ============================================
  // ⭐ 新增组件模板
  // ============================================

  // 玻璃态卡片
  glass: {
    type: 'glass',
    defaultSize: { width: 400, height: 300 },
    icon: '💎',
    label: '玻璃态',
    category: 'decoration',
    defaultProps: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      blur: 10,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: 16,
      children: [],
    } as Partial<SlideComponent>,
  },

  // 统计数字
  stat: {
    type: 'stat',
    defaultSize: { width: 200, height: 120 },
    icon: '📊',
    label: '统计数字',
    category: 'data',
    defaultProps: {
      value: '98%',
      label: '完成率',
      color: '#10b981',
      size: 'lg',
      trend: 'up',
      prefix: '↑',
    } as Partial<SlideComponent>,
  },

  // 渐变背景
  gradient: {
    type: 'gradient',
    defaultSize: { width: 960, height: 540 },
    icon: '🌈',
    label: '渐变背景',
    category: 'background',
    defaultProps: {
      direction: 'diagonal',
      colors: ['#667eea', '#764ba2'],
      style: 'linear',
    } as Partial<SlideComponent>,
  },

  // 几何图案
  pattern: {
    type: 'pattern',
    defaultSize: { width: 960, height: 540 },
    icon: '✨',
    label: '几何图案',
    category: 'decoration',
    defaultProps: {
      pattern: 'dots',
      color: '#667eea',
      size: 20,
      opacity: 0.1,
      rotation: 0,
    } as Partial<SlideComponent>,
  },

  // 数字强调
  number: {
    type: 'number',
    defaultSize: { width: 200, height: 100 },
    icon: '🔢',
    label: '数字强调',
    category: 'text',
    defaultProps: {
      value: '1,234',
      label: '用户数量',
      size: 'lg',
      color: '#667eea',
      weight: 'bold',
      decoration: 'underline',
    } as Partial<SlideComponent>,
  },

  // 头像
  avatar: {
    type: 'avatar',
    defaultSize: { width: 60, height: 60 },
    icon: '👤',
    label: '头像',
    category: 'media',
    defaultProps: {
      size: 60,
      shape: 'circle',
      fallback: 'A',
      status: 'online',
    } as Partial<SlideComponent>,
  },

  // 标签组
  tag: {
    type: 'tag',
    defaultSize: { width: 400, height: 40 },
    icon: '🏷️',
    label: '标签组',
    category: 'decoration',
    defaultProps: {
      tags: [
        { label: 'React', color: '#61dafb', variant: 'outline' },
        { label: 'TypeScript', color: '#3178c6', variant: 'outline' },
        { label: 'Tailwind', color: '#38bdf8', variant: 'outline' },
      ],
      size: 'md',
      direction: 'horizontal',
      gap: 8,
    } as Partial<SlideComponent>,
  },
};

// 创建新组件
export function createComponent(
  type: string,
  position: { x: number; y: number },
  theme?: Theme
): SlideComponent {
  const template = COMPONENT_TEMPLATES[type];
  if (!template) {
    throw new Error(`Unknown component type: ${type}`);
  }

  // 如果提供了主题，应用主题颜色
  let themeColors = {};
  if (theme) {
    const colors = getThemeBasedColors(theme);
    themeColors = {
      // 文本组件使用主题颜色
      ...(template.type === 'text' && {
        color: type === 'title' ? colors.primaryColor :
              type === 'subtitle' ? colors.secondaryColor :
              colors.foregroundColor,
      }),
      // 形状组件使用主题颜色
      ...(template.type === 'shape' && {
        backgroundColor: colors.mutedColor,
        borderColor: colors.primaryColor,
      }),
      // 按钮组件使用主题颜色
      ...(template.type === 'button' && {
        backgroundColor: colors.primaryColor,
      }),
      // 图标组件使用主题颜色
      ...(template.type === 'icon' && {
        color: colors.primaryColor,
      }),
      // 分割线使用主题颜色
      ...(template.type === 'divider' && {
        color: colors.primaryColor,
      }),
      // 表格组件使用主题颜色
      ...(template.type === 'table' && {
        headerBackgroundColor: colors.primaryColor,
        borderColor: colors.borderColor,
      }),
      // 进度条使用主题颜色
      ...(template.type === 'progress' && {
        backgroundColor: colors.mutedColor,
        fillColor: colors.primaryColor,
      }),
      // 时间轴组件使用主题颜色
      ...(template.type === 'timeline' && {
        lineColor: colors.primaryColor,
      }),
      // 卡片组件使用主题颜色
      ...(template.type === 'card' && {
        backgroundColor: colors.mutedColor,
      }),
      // 列表组件使用主题颜色
      ...(template.type === 'list' && {
        textColor: colors.foregroundColor,
      }),
      // 引用组件使用主题颜色
      ...(template.type === 'quote' && {
        backgroundColor: colors.mutedColor,
        textColor: colors.foregroundColor,
        borderColor: colors.primaryColor,
      }),
      // 玻璃态组件使用主题颜色
      ...(template.type === 'glass' && {
        backgroundColor: `${colors.primaryColor}15`,
        borderColor: `${colors.primaryColor}30`,
      }),
      // 统计数字组件使用主题颜色
      ...(template.type === 'stat' && {
        color: colors.primaryColor,
      }),
      // 渐变组件使用主题颜色
      ...(template.type === 'gradient' && {
        colors: [colors.primaryColor, colors.secondaryColor],
      }),
      // 几何图案组件使用主题颜色
      ...(template.type === 'pattern' && {
        color: colors.primaryColor,
      }),
      // 数字强调组件使用主题颜色
      ...(template.type === 'number' && {
        color: colors.primaryColor,
      }),
    };
  }

  return {
    id: generateId(),
    type: template.type,
    x: position.x,
    y: position.y,
    width: template.defaultSize.width,
    height: template.defaultSize.height,
    rotation: 0,
    opacity: 1,
    zIndex: 0,
    locked: false,
    visible: true,
    ...template.defaultProps,
    ...themeColors,
  } as SlideComponent;
}

// 获取组件模板列表（包含键名）
export function getComponentTemplates(): Array<ComponentTemplate & { key: string }> {
  return Object.entries(COMPONENT_TEMPLATES).map(([key, template]) => ({
    ...template,
    key,
  }));
}
