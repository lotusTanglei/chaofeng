'use client';

import React, { useState } from 'react';
import { useTheme } from '@/components/providers/theme-provider';
import { Label } from '@/components/ui/label';
import { CyberInput } from '@/components/ui/cyber-input';
import { CyberButton } from '@/components/ui/cyber-button';
import { cn } from '@/lib/utils';

interface CanvasSettingsProps {
  className?: string;
}

export function CanvasSettings({ className }: CanvasSettingsProps) {
  const {
    theme,
    customCanvasBackground,
    setCustomCanvasBackground,
  } = useTheme();

  const [backgroundType, setBackgroundType] = useState<'solid' | 'gradient'>('solid');
  const [solidColor, setSolidColor] = useState(customCanvasBackground || theme.canvas?.background || '#ffffff');
  const [gradientStart, setGradientStart] = useState('#ffffff');
  const [gradientEnd, setGradientEnd] = useState('#f0f0f0');
  const [gradientDirection, setGradientDirection] = useState<'to right' | 'to bottom' | 'to bottom right'>('to bottom');

  const handleApplySolid = () => {
    setCustomCanvasBackground(solidColor);
  };

  const handleApplyGradient = () => {
    const gradient = `linear-gradient(${gradientDirection}, ${gradientStart}, ${gradientEnd})`;
    setCustomCanvasBackground(gradient);
  };

  const handleReset = () => {
    setCustomCanvasBackground('');
    setSolidColor(theme.canvas?.background || '#ffffff');
  };

  return (
    <div className={cn('cyber-panel p-4', className)}>
      <h3 className="text-sm font-bold mb-4" style={{ background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🖼️ 画布设置</h3>

      <div className="space-y-4">
        {/* 背景类型选择 */}
        <div>
          <Label>背景类型</Label>
          <div className="flex gap-2 mt-2">
            <CyberButton
              variant={backgroundType === 'solid' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setBackgroundType('solid')}
              className="flex-1"
            >
              纯色
            </CyberButton>
            <CyberButton
              variant={backgroundType === 'gradient' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setBackgroundType('gradient')}
              className="flex-1"
            >
              渐变
            </CyberButton>
          </div>
        </div>

        {backgroundType === 'solid' ? (
          /* 纯色设置 */
          <div className="space-y-3">
            <div>
              <Label>背景颜色</Label>
              <div className="flex gap-2 mt-2">
                <input
                  type="color"
                  value={solidColor}
                  onChange={(e) => setSolidColor(e.target.value)}
                  className="w-12 h-10 rounded cursor-pointer border-2"
                  style={{ borderColor: theme.colors.border }}
                />
                <CyberInput
                  type="text"
                  value={solidColor}
                  onChange={(e) => setSolidColor(e.target.value)}
                  className="flex-1 font-mono"
                  placeholder="#ffffff"
                />
              </div>
            </div>

            {/* 预设颜色 */}
            <div>
              <Label>快速选择</Label>
              <div className="grid grid-cols-6 gap-2 mt-2">
                {[
                  '#ffffff',
                  '#f8fafc',
                  '#f1f5f9',
                  '#1e293b',
                  '#0f172a',
                  '#000000',
                  '#fef2f2',
                  '#fefce8',
                  '#f0fdf4',
                  '#eff6ff',
                  '#f5f3ff',
                  '#fff1f2',
                ].map((color) => (
                  <button
                    key={color}
                    onClick={() => setSolidColor(color)}
                    className={cn(
                      'w-full aspect-square rounded border-2 transition-all',
                      'hover:scale-110 hover:shadow-md',
                      solidColor === color ? 'border-cyan-500 scale-110' : 'border-gray-300'
                    )}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>

            <CyberButton onClick={handleApplySolid} className="w-full">
              应用纯色背景
            </CyberButton>
          </div>
        ) : (
          /* 渐变设置 */
          <div className="space-y-3">
            <div>
              <Label>渐变方向</Label>
              <div className="flex gap-2 mt-2">
                {(['to right', 'to bottom', 'to bottom right'] as const).map((direction) => (
                  <CyberButton
                    key={direction}
                    variant={gradientDirection === direction ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setGradientDirection(direction)}
                    className="flex-1"
                  >
                    {direction === 'to right' ? '→' : direction === 'to bottom' ? '↓' : '↘'}
                  </CyberButton>
                ))}
              </div>
            </div>

            <div>
              <Label>起始颜色</Label>
              <div className="flex gap-2 mt-2">
                <input
                  type="color"
                  value={gradientStart}
                  onChange={(e) => setGradientStart(e.target.value)}
                  className="w-12 h-10 rounded cursor-pointer border-2"
                  style={{ borderColor: theme.colors.border }}
                />
                <CyberInput
                  type="text"
                  value={gradientStart}
                  onChange={(e) => setGradientStart(e.target.value)}
                  className="flex-1 font-mono"
                />
              </div>
            </div>

            <div>
              <Label>结束颜色</Label>
              <div className="flex gap-2 mt-2">
                <input
                  type="color"
                  value={gradientEnd}
                  onChange={(e) => setGradientEnd(e.target.value)}
                  className="w-12 h-10 rounded cursor-pointer border-2"
                  style={{ borderColor: theme.colors.border }}
                />
                <CyberInput
                  type="text"
                  value={gradientEnd}
                  onChange={(e) => setGradientEnd(e.target.value)}
                  className="flex-1 font-mono"
                />
              </div>
            </div>

            {/* 预设渐变 */}
            <div>
              <Label>预设渐变</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[
                  { start: '#ffffff', end: '#f0f0f0', name: '灰白' },
                  { start: '#fef3c7', end: '#fde68a', name: '暖阳' },
                  { start: '#dbeafe', end: '#bfdbfe', name: '天空' },
                  { start: '#dcfce7', end: '#bbf7d0', name: '草地' },
                  { start: '#fce7f3', end: '#fbcfe8', name: '樱花' },
                  { start: '#1e293b', end: '#0f172a', name: '深空' },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => {
                      setGradientStart(preset.start);
                      setGradientEnd(preset.end);
                    }}
                    className="h-10 rounded border-2 border-gray-300 hover:border-cyan-500 transition-all hover:scale-105"
                    style={{
                      background: `linear-gradient(to bottom right, ${preset.start}, ${preset.end})`,
                    }}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>

            <CyberButton onClick={handleApplyGradient} className="w-full">
              应用渐变背景
            </CyberButton>
          </div>
        )}

        {/* 预览当前设置 */}
        <div>
          <Label>当前预览</Label>
          <div
            className="mt-2 h-20 rounded-lg border-2 border-cyan-900/30"
            style={{
              background: customCanvasBackground || theme.canvas?.gradient || theme.canvas?.background,
            }}
          />
        </div>

        {/* 重置按钮 */}
        <CyberButton
          variant="outline"
          onClick={handleReset}
          className="w-full"
        >
          重置为默认
        </CyberButton>
      </div>
    </div>
  );
}
