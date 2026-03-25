'use client';

import React from 'react';
import { useTheme } from '@/components/providers/theme-provider';
import { themes, ThemeId } from '@/types/theme';
import { cn } from '@/lib/utils';

interface ThemeOptionProps {
  themeId: ThemeId;
  currentTheme: ThemeId;
  onClick: () => void;
}

function ThemeOption({ themeId, currentTheme, onClick }: ThemeOptionProps) {
  const theme = themes[themeId];
  const isActive = currentTheme === themeId;

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative p-4 rounded-lg border-2 transition-all duration-200',
        'hover:scale-105 hover:shadow-lg',
        isActive ? 'shadow-lg scale-105' : 'border-transparent opacity-60 hover:opacity-100'
      )}
      style={{
        background: theme.canvas?.gradient || theme.colors.background,
        borderColor: isActive ? theme.colors.primary : 'transparent',
      }}
      title={theme.description}
    >
      {/* 颜色预览 */}
      <div className="flex gap-1 mb-2">
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.primary }}
        />
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.secondary }}
        />
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: theme.colors.accent }}
        />
      </div>

      {/* 主题名称 */}
      <div
        className="text-sm font-medium text-center"
        style={{ color: theme.colors.foreground }}
      >
        {theme.name}
      </div>

      {/* 活跃指示器 */}
      {isActive && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: theme.colors.primary }}>
          <span className="text-white text-xs">✓</span>
        </div>
      )}
    </button>
  );
}

export function ThemeSelector() {
  const { themeId, setTheme, theme } = useTheme();

  return (
    <div className="cyber-panel p-4">
      <h3 className="text-sm font-bold mb-3" style={{ background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🎨 主题风格</h3>
      <div className="grid grid-cols-3 gap-3">
        {(Object.keys(themes) as ThemeId[]).map((id) => (
          <ThemeOption
            key={id}
            themeId={id}
            currentTheme={themeId}
            onClick={() => setTheme(id)}
          />
        ))}
      </div>
    </div>
  );
}
