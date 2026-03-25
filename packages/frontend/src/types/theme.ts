export interface Theme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
    border: string;
    muted: string;
  };
  canvas?: {
    background: string;
    gradient?: string;
    gridColor?: string;
  };
  styles: {
    borderRadius: string;
    fontFamily: string;
  };
  // Convenience properties for direct access
  fontFamily?: string;
  background?: string;
  backgroundType?: 'color' | 'gradient' | 'image';
}

export const themes: Record<string, Theme> = {
  cyberpunk: {
    id: 'cyberpunk',
    name: '赛博朋克',
    description: '霓虹灯未来风格',
    colors: {
      primary: '#00fff5',
      secondary: '#ff00ff',
      accent: '#bc13fe',
      background: '#0a0e27',
      foreground: '#e0e0e0',
      border: '#00fff5',
      muted: 'rgba(0, 255, 245, 0.1)',
    },
    canvas: {
      background: '#0d1117',
      gradient: 'linear-gradient(135deg, #0d1117 0%, #0a0e27 100%)',
      gridColor: 'rgba(0, 255, 245, 0.03)',
    },
    styles: {
      borderRadius: '4px',
      fontFamily: 'system-ui, sans-serif',
    },
    fontFamily: 'system-ui, sans-serif',
    background: '#0a0e27',
    backgroundType: 'color',
  },
  minimal: {
    id: 'minimal',
    name: '简约白',
    description: '干净简洁的白色主题',
    colors: {
      primary: '#2563eb',
      secondary: '#7c3aed',
      accent: '#0891b2',
      background: '#ffffff',
      foreground: '#1f2937',
      border: '#e5e7eb',
      muted: '#f3f4f6',
    },
    canvas: {
      background: '#f9fafb',
      gradient: 'linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)',
      gridColor: 'rgba(0, 0, 0, 0.03)',
    },
    styles: {
      borderRadius: '8px',
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    fontFamily: 'Inter, system-ui, sans-serif',
    background: '#ffffff',
    backgroundType: 'color',
  },
  dark: {
    id: 'dark',
    name: '深色模式',
    description: '现代深色主题',
    colors: {
      primary: '#3b82f6',
      secondary: '#8b5cf6',
      accent: '#06b6d4',
      background: '#111827',
      foreground: '#f9fafb',
      border: '#374151',
      muted: '#1f2937',
    },
    canvas: {
      background: '#1f2937',
      gradient: 'linear-gradient(180deg, #111827 0%, #1f2937 100%)',
      gridColor: 'rgba(255, 255, 255, 0.03)',
    },
    styles: {
      borderRadius: '8px',
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    fontFamily: 'Inter, system-ui, sans-serif',
    background: '#ffffff',
    backgroundType: 'color',
  },
  business: {
    id: 'business',
    name: '商务蓝',
    description: '专业商务风格',
    colors: {
      primary: '#1e40af',
      secondary: '#0891b2',
      accent: '#0d9488',
      background: '#f0f9ff',
      foreground: '#1e3a8a',
      border: '#bae6fd',
      muted: '#e0f2fe',
    },
    canvas: {
      background: '#ffffff',
      gradient: 'linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%)',
      gridColor: 'rgba(30, 64, 175, 0.03)',
    },
    styles: {
      borderRadius: '4px',
      fontFamily: 'Georgia, serif',
    },
    fontFamily: 'Georgia, serif',
    background: '#f0f9ff',
    backgroundType: 'color',
  },
  nature: {
    id: 'nature',
    name: '自然绿',
    description: '清新自然风格',
    colors: {
      primary: '#22c55e',
      secondary: '#84cc16',
      accent: '#14b8a6',
      background: '#f0fdf4',
      foreground: '#14532d',
      border: '#bbf7d0',
      muted: '#dcfce7',
    },
    canvas: {
      background: '#ffffff',
      gradient: 'linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%)',
      gridColor: 'rgba(34, 197, 94, 0.05)',
    },
    styles: {
      borderRadius: '12px',
      fontFamily: 'system-ui, sans-serif',
    },
    fontFamily: 'system-ui, sans-serif',
    background: '#f0fdf4',
    backgroundType: 'color',
  },
  sunset: {
    id: 'sunset',
    name: '日落橙',
    description: '温暖夕阳风格',
    colors: {
      primary: '#f97316',
      secondary: '#ef4444',
      accent: '#eab308',
      background: '#fef2f2',
      foreground: '#7c2d12',
      border: '#fed7aa',
      muted: '#ffedd5',
    },
    canvas: {
      background: '#fff7ed',
      gradient: 'linear-gradient(180deg, #fff7ed 0%, #fef2f2 100%)',
      gridColor: 'rgba(249, 115, 22, 0.05)',
    },
    styles: {
      borderRadius: '8px',
      fontFamily: 'system-ui, sans-serif',
    },
    fontFamily: 'system-ui, sans-serif',
    background: '#fef2f2',
    backgroundType: 'color',
  },
  ocean: {
    id: 'ocean',
    name: '海洋蓝',
    description: '深海风格',
    colors: {
      primary: '#0ea5e9',
      secondary: '#06b6d4',
      accent: '#14b8a6',
      background: '#0c4a6e',
      foreground: '#f0f9ff',
      border: '#0ea5e9',
      muted: 'rgba(14, 165, 233, 0.1)',
    },
    canvas: {
      background: '#082f49',
      gradient: 'linear-gradient(135deg, #082f49 0%, #0c4a6e 100%)',
      gridColor: 'rgba(14, 165, 233, 0.05)',
    },
    styles: {
      borderRadius: '6px',
      fontFamily: 'system-ui, sans-serif',
    },
    fontFamily: 'system-ui, sans-serif',
    background: '#0c4a6e',
    backgroundType: 'color',
  },
  purple: {
    id: 'purple',
    name: '紫罗兰',
    description: '优雅紫色主题',
    colors: {
      primary: '#a855f7',
      secondary: '#ec4899',
      accent: '#8b5cf6',
      background: '#1e1b4b',
      foreground: '#f3e8ff',
      border: '#a855f7',
      muted: 'rgba(168, 85, 247, 0.1)',
    },
    canvas: {
      background: '#160e3d',
      gradient: 'linear-gradient(135deg, #160e3d 0%, #1e1b4b 100%)',
      gridColor: 'rgba(168, 85, 247, 0.05)',
    },
    styles: {
      borderRadius: '10px',
      fontFamily: 'system-ui, sans-serif',
    },
    fontFamily: 'system-ui, sans-serif',
    background: '#1e1b4b',
    backgroundType: 'color',
  },
  forest: {
    id: 'forest',
    name: '森林绿',
    description: '自然森林风格',
    colors: {
      primary: '#15803d',
      secondary: '#166534',
      accent: '#22c55e',
      background: '#14532d',
      foreground: '#f0fdf4',
      border: '#22c55e',
      muted: 'rgba(34, 197, 94, 0.1)',
    },
    canvas: {
      background: '#052e16',
      gradient: 'linear-gradient(135deg, #052e16 0%, #14532d 100%)',
      gridColor: 'rgba(34, 197, 94, 0.05)',
    },
    styles: {
      borderRadius: '6px',
      fontFamily: 'Georgia, serif',
    },
    fontFamily: 'Georgia, serif',
    background: '#14532d',
    backgroundType: 'color',
  },
  pink: {
    id: 'pink',
    name: '樱花粉',
    description: '温柔粉色主题',
    colors: {
      primary: '#ec4899',
      secondary: '#f472b6',
      accent: '#db2777',
      background: '#fdf2f8',
      foreground: '#831843',
      border: '#f9a8d4',
      muted: '#fce7f3',
    },
    canvas: {
      background: '#fff0f7',
      gradient: 'linear-gradient(180deg, #fff0f7 0%, #fdf2f8 100%)',
      gridColor: 'rgba(236, 72, 153, 0.05)',
    },
    styles: {
      borderRadius: '12px',
      fontFamily: 'system-ui, sans-serif',
    },
    fontFamily: 'system-ui, sans-serif',
    background: '#fdf2f8',
    backgroundType: 'color',
  },
  gold: {
    id: 'gold',
    name: '奢华金',
    description: '金色奢华风格',
    colors: {
      primary: '#d97706',
      secondary: '#b45309',
      accent: '#f59e0b',
      background: '#1c1917',
      foreground: '#fef3c7',
      border: '#d97706',
      muted: 'rgba(217, 119, 6, 0.1)',
    },
    canvas: {
      background: '#0c0a09',
      gradient: 'linear-gradient(135deg, #0c0a09 0%, #1c1917 100%)',
      gridColor: 'rgba(217, 119, 6, 0.05)',
    },
    styles: {
      borderRadius: '4px',
      fontFamily: 'Georgia, serif',
    },
    fontFamily: 'Georgia, serif',
    background: '#1c1917',
    backgroundType: 'color',
  },
  grayscale: {
    id: 'grayscale',
    name: '极简灰',
    description: '黑白极简风格',
    colors: {
      primary: '#374151',
      secondary: '#6b7280',
      accent: '#9ca3af',
      background: '#ffffff',
      foreground: '#111827',
      border: '#d1d5db',
      muted: '#f3f4f6',
    },
    canvas: {
      background: '#ffffff',
      gradient: 'linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)',
      gridColor: 'rgba(0, 0, 0, 0.05)',
    },
    styles: {
      borderRadius: '2px',
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    fontFamily: 'Inter, system-ui, sans-serif',
    background: '#ffffff',
    backgroundType: 'color',
  },
};

export type ThemeId = keyof typeof themes;
