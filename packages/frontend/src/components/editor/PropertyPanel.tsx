'use client';

import React from 'react';
import {
  SlideComponent,
  TextComponent,
  ImageComponent,
  ShapeComponent,
  MarkdownComponent,
  CodeComponent,
  ChartComponent,
  Animation,
  AnimationType,
  EasingFunction,
} from '@/types/slide';
import { cn } from '@/lib/utils';
import { CyberInput, CyberButton } from '@/components/ui';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useTheme } from '@/components/providers/theme-provider';

// 类型守卫函数
function isTextComponent(component: SlideComponent): component is TextComponent {
  return component.type === 'text';
}

function isImageComponent(component: SlideComponent): component is ImageComponent {
  return component.type === 'image';
}

function isShapeComponent(component: SlideComponent): component is ShapeComponent {
  return component.type === 'shape';
}

function isMarkdownComponent(component: SlideComponent): component is MarkdownComponent {
  return component.type === 'markdown';
}

function isCodeComponent(component: SlideComponent): component is CodeComponent {
  return component.type === 'code';
}

function isChartComponent(component: SlideComponent): component is ChartComponent {
  return component.type === 'chart';
}

interface PropertyPanelProps {
  component: SlideComponent | null;
  onChange: (updates: Partial<SlideComponent>) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onLayerAction?: (action: 'bringToFront' | 'sendToBack' | 'moveUp' | 'moveDown') => void;
}

export function PropertyPanel({ component, onChange, onDelete, onDuplicate, onLayerAction }: PropertyPanelProps) {
  const { theme } = useTheme();

  if (!component) {
    return (
      <div className="cyber-panel p-6 h-full flex flex-col">
        <h3 className="text-sm font-bold text-gradient mb-4">⚙️ 属性面板</h3>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <div className="text-6xl mb-4 opacity-30">🎯</div>
            <p className="text-sm mb-2">点击画布上的组件</p>
            <p className="text-xs opacity-70">选中后即可编辑属性</p>
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-xs font-medium mb-3 text-cyan-400">💡 快捷操作</p>
              <div className="text-left space-y-2 text-xs opacity-70">
                <p>• <kbd className="px-1.5 py-0.5 rounded bg-gray-700">Shift</kbd> + 点击：多选组件</p>
                <p>• 拖拽鼠标：框选组件</p>
                <p>• <kbd className="px-1.5 py-0.5 rounded bg-gray-700">Delete</kbd>：删除选中组件</p>
                <p>• <kbd className="px-1.5 py-0.5 rounded bg-gray-700">↑↓←→</kbd>：移动组件</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderProperties = () => {
    if (isTextComponent(component)) {
      return renderTextProperties(component);
    } else if (isImageComponent(component)) {
      return renderImageProperties(component);
    } else if (isShapeComponent(component)) {
      return renderShapeProperties(component);
    } else if (isMarkdownComponent(component)) {
      return renderMarkdownProperties(component);
    } else if (isCodeComponent(component)) {
      return renderCodeProperties(component);
    } else if (isChartComponent(component)) {
      return renderChartProperties(component);
    }
    return null;
  };

  const renderTextProperties = (comp: TextComponent) => (
    <div className="space-y-4">
      <div>
        <Label>内容</Label>
        <textarea
          value={comp.content}
          onChange={(e) => onChange({ content: e.target.value })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[100px] resize-none"
          placeholder="输入文本内容..."
        />
      </div>

      <div>
        <Label>字号: {comp.fontSize}px</Label>
        <Slider
          value={[comp.fontSize]}
          onValueChange={([value]) => onChange({ fontSize: value })}
          min={12}
          max={120}
          step={1}
          className="w-full"
        />
      </div>

      <div>
        <Label>字重</Label>
        <select
          value={comp.fontWeight}
          onChange={(e) => onChange({ fontWeight: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="normal">正常</option>
          <option value="bold">粗体</option>
          <option value="100">Thin</option>
          <option value="300">Light</option>
          <option value="400">Regular</option>
          <option value="500">Medium</option>
          <option value="600">Semibold</option>
          <option value="700">Bold</option>
          <option value="900">Black</option>
        </select>
      </div>

      <div>
        <Label>颜色</Label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={comp.color}
            onChange={(e) => onChange({ color: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer border-2 border-cyan-900/50"
          />
          <CyberInput
            type="text"
            value={comp.color}
            onChange={(e) => onChange({ color: e.target.value })}
            className="flex-1 font-mono"
          />
        </div>
      </div>

      <div>
        <Label>对齐</Label>
        <div className="flex gap-2">
          {(['left', 'center', 'right'] as const).map((align) => (
            <CyberButton
              key={align}
              variant={comp.textAlign === align ? 'primary' : 'outline'}
              size="sm"
              onClick={() => onChange({ textAlign: align })}
              className="flex-1"
            >
              {align === 'left' ? '左对齐' : align === 'center' ? '居中' : '右对齐'}
            </CyberButton>
          ))}
        </div>
      </div>
    </div>
  );

  const renderImageProperties = (comp: ImageComponent) => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">图片地址</label>
        <input
          type="text"
          value={comp.src}
          onChange={(e) => onChange({ src: e.target.value })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm font-mono"
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">替代文本</label>
        <input
          type="text"
          value={comp.alt || ''}
          onChange={(e) => onChange({ alt: e.target.value })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
          placeholder="图片描述..."
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">适应方式</label>
        <select
          value={comp.objectFit || 'cover'}
          onChange={(e) => onChange({ objectFit: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="cover">覆盖</option>
          <option value="contain">包含</option>
          <option value="fill">填充</option>
          <option value="none">原始</option>
          <option value="scale-down">缩小</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">圆角: {comp.borderRadius || 0}px</label>
        <input
          type="range"
          min="0"
          max="50"
          value={comp.borderRadius || 0}
          onChange={(e) => onChange({ borderRadius: parseInt(e.target.value) })}
          className="w-full"
        />
      </div>
    </div>
  );

  const renderShapeProperties = (comp: ShapeComponent) => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">形状类型</label>
        <select
          value={comp.shapeType}
          onChange={(e) => onChange({ shapeType: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="rectangle">矩形</option>
          <option value="circle">圆形</option>
          <option value="triangle">三角形</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">背景颜色</label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={comp.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer border-2 border-cyan-900/50"
          />
          <input
            type="text"
            value={comp.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="cyber-input flex-1 rounded-lg px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">边框颜色</label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={comp.borderColor || '#00fff5'}
            onChange={(e) => onChange({ borderColor: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer border-2 border-cyan-900/50"
          />
          <input
            type="text"
            value={comp.borderColor || ''}
            onChange={(e) => onChange({ borderColor: e.target.value })}
            className="cyber-input flex-1 rounded-lg px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">边框宽度: {comp.borderWidth || 0}px</label>
        <input
          type="range"
          min="0"
          max="20"
          value={comp.borderWidth || 0}
          onChange={(e) => onChange({ borderWidth: parseInt(e.target.value) })}
          className="w-full"
        />
      </div>
    </div>
  );

  const renderMarkdownProperties = (comp: MarkdownComponent) => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">Markdown 内容</label>
        <textarea
          value={comp.content}
          onChange={(e) => onChange({ content: e.target.value })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[200px] resize-none font-mono"
          placeholder="# 标题&#10;&#10;- 列表项&#10;- **粗体** 和 *斜体*"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">主题</label>
        <select
          value={comp.theme || 'dark'}
          onChange={(e) => onChange({ theme: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="dark">深色</option>
          <option value="light">浅色</option>
        </select>
      </div>
    </div>
  );

  const renderCodeProperties = (comp: CodeComponent) => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">代码内容</label>
        <textarea
          value={comp.content}
          onChange={(e) => onChange({ content: e.target.value })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[200px] resize-none font-mono"
          placeholder="console.log('Hello, World!');"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">语言</label>
        <select
          value={comp.language}
          onChange={(e) => onChange({ language: e.target.value })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="json">JSON</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">主题</label>
        <select
          value={comp.theme || 'dark'}
          onChange={(e) => onChange({ theme: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="dark">深色</option>
          <option value="light">浅色</option>
        </select>
      </div>
    </div>
  );

  const renderChartProperties = (comp: ChartComponent) => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">图表类型</label>
        <select
          value={comp.chartType}
          onChange={(e) => onChange({ chartType: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="bar">柱状图</option>
          <option value="line">折线图</option>
          <option value="pie">饼图</option>
          <option value="doughnut">环形图</option>
          <option value="radar">雷达图</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-cyan-400 mb-2">数据 (JSON)</label>
        <textarea
          value={JSON.stringify(comp.data, null, 2)}
          onChange={(e) => {
            try {
              onChange({ data: JSON.parse(e.target.value) });
            } catch (err) {
              // Invalid JSON, ignore
            }
          }}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[150px] resize-none font-mono"
          placeholder='[{"label": "A", "value": 10}]'
        />
      </div>
    </div>
  );

  return (
    <div className="cyber-panel p-6 h-full flex flex-col overflow-hidden">
      <h3 className="text-sm font-bold text-gradient mb-4">🎨 属性面板</h3>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        {/* 通用属性 */}
        <div className="space-y-4 mb-6 pb-6 border-b border-cyan-900/30">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-cyan-400 mb-2">X</label>
              <input
                type="number"
                value={component.x}
                onChange={(e) => onChange({ x: parseInt(e.target.value) })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cyan-400 mb-2">Y</label>
              <input
                type="number"
                value={component.y}
                onChange={(e) => onChange({ y: parseInt(e.target.value) })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-cyan-400 mb-2">宽度</label>
              <input
                type="number"
                value={component.width}
                onChange={(e) => onChange({ width: parseInt(e.target.value) })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cyan-400 mb-2">高度</label>
              <input
                type="number"
                value={component.height}
                onChange={(e) => onChange({ height: parseInt(e.target.value) })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-cyan-400 mb-2">旋转: {component.rotation || 0}°</label>
            <input
              type="range"
              min="0"
              max="360"
              value={component.rotation || 0}
              onChange={(e) => onChange({ rotation: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-cyan-400 mb-2">透明度: {Math.round((component.opacity ?? 1) * 100)}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={(component.opacity ?? 1) * 100}
              onChange={(e) => onChange({ opacity: parseInt(e.target.value) / 100 })}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-cyan-400 mb-2">图层顺序 (Z-Index): {component.zIndex ?? 0}</label>
            <input
              type="number"
              value={component.zIndex ?? 0}
              onChange={(e) => onChange({ zIndex: parseInt(e.target.value) || 0 })}
              className="cyber-input w-full rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>

          {/* 锁定和隐藏控制 */}
          <div className="space-y-3 pt-3 border-t border-cyan-900/30">
            <label className="block text-xs font-medium text-cyan-400">🔒 组件状态</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onChange({ locked: !component.locked })}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  component.locked
                    ? 'bg-red-900/30 text-red-400 border border-red-700/50'
                    : 'bg-gray-800/50 text-gray-400 border border-gray-700/50 hover:border-gray-600/50'
                }`}
              >
                {component.locked ? '🔓 已锁定' : '🔒 未锁定'}
              </button>
              <button
                onClick={() => onChange({ visible: component.visible === false ? true : false })}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  component.visible === false
                    ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700/50'
                    : 'bg-gray-800/50 text-gray-400 border border-gray-700/50 hover:border-gray-600/50'
                }`}
              >
                {component.visible === false ? '👁️ 已隐藏' : '👁️ 可见'}
              </button>
            </div>
            {component.locked && (
              <p className="text-xs text-gray-500 mt-1">💡 锁定的组件无法移动、编辑或删除</p>
            )}
            {component.visible === false && (
              <p className="text-xs text-gray-500 mt-1">💡 隐藏的组件在预览和演示中不会显示</p>
            )}
          </div>

          {/* 动画控制 */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-cyan-400">🎬 动画效果</label>
            <div>
              <select
                value={component.animation?.type || 'none'}
                onChange={(e) => onChange({
                  animation: {
                    ...component.animation,
                    type: e.target.value as AnimationType,
                    duration: component.animation?.duration || 500,
                    easing: component.animation?.easing || 'ease',
                  } as Animation
                })}
                className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
              >
                <option value="none">无动画</option>
                <optgroup label="淡入淡出">
                  <option value="fadeIn">淡入</option>
                  <option value="fadeOut">淡出</option>
                </optgroup>
                <optgroup label="滑入">
                  <option value="slideInLeft">从左滑入</option>
                  <option value="slideInRight">从右滑入</option>
                  <option value="slideInUp">从上滑入</option>
                  <option value="slideInDown">从下滑入</option>
                </optgroup>
                <optgroup label="缩放">
                  <option value="scaleIn">放大进入</option>
                  <option value="scaleOut">缩小退出</option>
                  <option value="zoomIn">缩放进入</option>
                </optgroup>
                <optgroup label="特殊效果">
                  <option value="rotateIn">旋转进入</option>
                  <option value="bounceIn">弹跳进入</option>
                  <option value="flipIn">翻转进入</option>
                </optgroup>
              </select>
            </div>

            {component.animation?.type && component.animation.type !== 'none' && (
              <>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    持续时间: {component.animation.duration}ms
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="3000"
                    step="100"
                    value={component.animation.duration}
                    onChange={(e) => onChange({
                      animation: {
                        ...component.animation!,
                        duration: parseInt(e.target.value),
                      } as Animation
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    延迟: {component.animation.delay || 0}ms
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="2000"
                    step="100"
                    value={component.animation.delay || 0}
                    onChange={(e) => onChange({
                      animation: {
                        ...component.animation!,
                        delay: parseInt(e.target.value),
                      } as Animation
                    })}
                    className="w-full"
                  />
                </div>

                <div>
                  <Label>缓动函数</Label>
                  <select
                    value={component.animation.easing || 'ease'}
                    onChange={(e) => onChange({
                      animation: {
                        ...component.animation!,
                        easing: e.target.value as EasingFunction,
                      } as Animation
                    })}
                    className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="linear">线性</option>
                    <option value="ease">默认</option>
                    <option value="ease-in">缓入</option>
                    <option value="ease-out">缓出</option>
                    <option value="ease-in-out">缓入缓出</option>
                  </select>
                </div>

                <button
                  onClick={() => onChange({ animation: undefined })}
                  className="w-full px-3 py-2 text-xs rounded border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  移除动画
                </button>
              </>
            )}
          </div>

          {/* 图层操作按钮 */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-cyan-400">图层操作</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onLayerAction?.('bringToFront')}
                className="px-3 py-2 text-xs rounded transition-colors"
                style={{
                  border: `1px solid ${theme.colors.border}`,
                  backgroundColor: theme.colors.muted,
                  color: theme.colors.foreground,
                }}
              >
                ⬆️ 置于顶层
              </button>
              <button
                onClick={() => onLayerAction?.('sendToBack')}
                className="px-3 py-2 text-xs rounded transition-colors"
                style={{
                  border: `1px solid ${theme.colors.border}`,
                  backgroundColor: theme.colors.muted,
                  color: theme.colors.foreground,
                }}
              >
                ⬇️ 置于底层
              </button>
              <button
                onClick={() => onLayerAction?.('moveUp')}
                className="px-3 py-2 text-xs rounded transition-colors"
                style={{
                  border: `1px solid ${theme.colors.border}`,
                  backgroundColor: theme.colors.muted,
                  color: theme.colors.foreground,
                }}
              >
                ↑ 上移一层
              </button>
              <button
                onClick={() => onLayerAction?.('moveDown')}
                className="px-3 py-2 text-xs rounded transition-colors"
                style={{
                  border: `1px solid ${theme.colors.border}`,
                  backgroundColor: theme.colors.muted,
                  color: theme.colors.foreground,
                }}
              >
                ↓ 下移一层
              </button>
            </div>
          </div>
        </div>

        {/* 组件特定属性 */}
        {renderProperties()}
      </div>

      {/* 操作按钮 */}
      <div className="pt-4 mt-4 border-t border-cyan-900/30 space-y-2">
        {onDuplicate && (
          <CyberButton
            onClick={onDuplicate}
            variant="outline"
            className="w-full"
            icon="📋"
          >
            复制组件
          </CyberButton>
        )}
        {onDelete && (
          <CyberButton
            onClick={onDelete}
            variant="danger"
            className="w-full"
            icon="🗑️"
          >
            删除组件
          </CyberButton>
        )}
      </div>
    </div>
  );
}
