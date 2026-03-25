'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Theme, themes, ThemeId } from '@/types/theme';

interface ThemeContextType {
  theme: Theme;
  themeId: ThemeId;
  setTheme: (themeId: ThemeId) => void;
  customColors: Partial<Theme['colors']>;
  setCustomColors: (colors: Partial<Theme['colors']>) => void;
  customCanvasBackground: string;
  setCustomCanvasBackground: (background: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>('cyberpunk');
  const [customColors, setCustomColors] = useState<Partial<Theme['colors']>>({});
  const [customCanvasBackground, setCustomCanvasBackground] = useState<string>('');

  // 从 localStorage 加载主题设置
  useEffect(() => {
    const savedThemeId = localStorage.getItem('themeId') as ThemeId;
    const savedCustomColors = localStorage.getItem('customColors');
    const savedCanvasBackground = localStorage.getItem('canvasBackground');

    if (savedThemeId && themes[savedThemeId]) {
      setThemeIdState(savedThemeId);
    }
    if (savedCustomColors) {
      try {
        setCustomColors(JSON.parse(savedCustomColors));
      } catch (e) {
        console.error('Failed to parse custom colors:', e);
      }
    }
    if (savedCanvasBackground) {
      setCustomCanvasBackground(savedCanvasBackground);
    }
  }, []);

  // 应用主题到 document
  useEffect(() => {
    const theme = themes[themeId];
    const root = document.documentElement;

    // 设置 CSS 变量
    root.style.setProperty('--theme-primary', theme.colors.primary);
    root.style.setProperty('--theme-secondary', theme.colors.secondary);
    root.style.setProperty('--theme-accent', theme.colors.accent);
    root.style.setProperty('--theme-background', theme.colors.background);
    root.style.setProperty('--theme-foreground', theme.colors.foreground);
    root.style.setProperty('--theme-border', theme.colors.border);
    root.style.setProperty('--theme-muted', theme.colors.muted);

    // 应用自定义颜色
    if (customColors.primary) {
      root.style.setProperty('--theme-primary', customColors.primary);
    }
    if (customColors.background) {
      root.style.setProperty('--theme-background', customColors.background);
    }

    // 设置画布背景
    if (customCanvasBackground) {
      root.style.setProperty('--canvas-background', customCanvasBackground);
    } else if (theme.canvas) {
      root.style.setProperty('--canvas-background', theme.canvas.gradient || theme.canvas.background);
    }
  }, [themeId, customColors, customCanvasBackground]);

  const setTheme = (newThemeId: ThemeId) => {
    setThemeIdState(newThemeId);
    localStorage.setItem('themeId', newThemeId);
  };

  const handleSetCustomColors = (colors: Partial<Theme['colors']>) => {
    setCustomColors((prev) => {
      const updated = { ...prev, ...colors };
      localStorage.setItem('customColors', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSetCanvasBackground = (background: string) => {
    setCustomCanvasBackground(background);
    localStorage.setItem('canvasBackground', background);
  };

  const value: ThemeContextType = {
    theme: themes[themeId],
    themeId,
    setTheme,
    customColors,
    setCustomColors: handleSetCustomColors,
    customCanvasBackground,
    setCustomCanvasBackground: handleSetCanvasBackground,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
