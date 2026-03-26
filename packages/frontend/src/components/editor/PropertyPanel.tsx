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
  GlassComponent,
  StatComponent,
  GradientComponent,
  PatternComponent,
  NumberComponent,
  AvatarComponent,
  TagComponent,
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

function isGlassComponent(component: SlideComponent): component is GlassComponent {
  return component.type === 'glass';
}

function isStatComponent(component: SlideComponent): component is StatComponent {
  return component.type === 'stat';
}

function isGradientComponent(component: SlideComponent): component is GradientComponent {
  return component.type === 'gradient';
}

function isPatternComponent(component: SlideComponent): component is PatternComponent {
  return component.type === 'pattern';
}

function isNumberComponent(component: SlideComponent): component is NumberComponent {
  return component.type === 'number';
}

function isAvatarComponent(component: SlideComponent): component is AvatarComponent {
  return component.type === 'avatar';
}

function isTagComponent(component: SlideComponent): component is TagComponent {
  return component.type === 'tag';
}

interface PropertyPanelProps {
  component: SlideComponent | null;
  onChange: (updates: Partial<SlideComponent>) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onLayerAction?: (action: 'bringToFront' | 'sendToBack' | 'moveUp' | 'moveDown') => void;
  isTemplateEditor?: boolean; // 是否为模板编辑器模式
}

export function PropertyPanel({ component, onChange, onDelete, onDuplicate, onLayerAction, isTemplateEditor }: PropertyPanelProps) {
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
    } else if (isGlassComponent(component)) {
      return renderGlassProperties(component);
    } else if (isStatComponent(component)) {
      return renderStatProperties(component);
    } else if (isGradientComponent(component)) {
      return renderGradientProperties(component);
    } else if (isPatternComponent(component)) {
      return renderPatternProperties(component);
    } else if (isNumberComponent(component)) {
      return renderNumberProperties(component);
    } else if (isAvatarComponent(component)) {
      return renderAvatarProperties(component);
    } else if (isTagComponent(component)) {
      return renderTagProperties(component);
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

  const renderGlassProperties = (comp: GlassComponent) => (
    <div className="space-y-4">
      <div>
        <Label>背景颜色</Label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={comp.backgroundColor.startsWith('rgba') ? '#ffffff' : comp.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer border-2 border-cyan-900/50"
          />
          <CyberInput
            type="text"
            value={comp.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="flex-1 font-mono"
          />
        </div>
      </div>

      <div>
        <Label>模糊度: {comp.blur}px</Label>
        <Slider
          value={[comp.blur]}
          onValueChange={([value]) => onChange({ blur: value })}
          min={0}
          max={30}
          step={1}
          className="w-full"
        />
      </div>

      <div>
        <Label>边框宽度: {comp.borderWidth}px</Label>
        <Slider
          value={[comp.borderWidth]}
          onValueChange={([value]) => onChange({ borderWidth: value })}
          min={0}
          max={5}
          step={0.5}
          className="w-full"
        />
      </div>

      <div>
        <Label>边框颜色</Label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={comp.borderColor.startsWith('rgba') ? '#ffffff' : comp.borderColor}
            onChange={(e) => onChange({ borderColor: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer border-2 border-cyan-900/50"
          />
          <CyberInput
            type="text"
            value={comp.borderColor}
            onChange={(e) => onChange({ borderColor: e.target.value })}
            className="flex-1 font-mono"
          />
        </div>
      </div>

      <div>
        <Label>圆角: {comp.borderRadius}px</Label>
        <Slider
          value={[comp.borderRadius]}
          onValueChange={([value]) => onChange({ borderRadius: value })}
          min={0}
          max={50}
          step={1}
          className="w-full"
        />
      </div>
    </div>
  );

  const renderStatProperties = (comp: StatComponent) => (
    <div className="space-y-4">
      <div>
        <Label>数值</Label>
        <CyberInput
          type="text"
          value={comp.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder="98%"
        />
      </div>

      <div>
        <Label>标签</Label>
        <CyberInput
          type="text"
          value={comp.label}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="完成率"
        />
      </div>

      <div>
        <Label>前缀</Label>
        <CyberInput
          type="text"
          value={comp.prefix || ''}
          onChange={(e) => onChange({ prefix: e.target.value || undefined })}
          placeholder="↑"
        />
      </div>

      <div>
        <Label>后缀</Label>
        <CyberInput
          type="text"
          value={comp.suffix || ''}
          onChange={(e) => onChange({ suffix: e.target.value || undefined })}
          placeholder="+"
        />
      </div>

      <div>
        <Label>趋势</Label>
        <select
          value={comp.trend || 'neutral'}
          onChange={(e) => onChange({ trend: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="up">上升 ↑</option>
          <option value="down">下降 ↓</option>
          <option value="neutral">持平 →</option>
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
        <Label>尺寸</Label>
        <select
          value={comp.size}
          onChange={(e) => onChange({ size: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="sm">小</option>
          <option value="md">中</option>
          <option value="lg">大</option>
          <option value="xl">特大</option>
        </select>
      </div>
    </div>
  );

  const renderGradientProperties = (comp: GradientComponent) => (
    <div className="space-y-4">
      <div>
        <Label>渐变方向</Label>
        <select
          value={comp.direction}
          onChange={(e) => onChange({ direction: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="to-right">向右</option>
          <option value="to-left">向左</option>
          <option value="to-bottom">向下</option>
          <option value="to-top">向上</option>
          <option value="diagonal">对角线</option>
          <option value="radial">径向</option>
        </select>
      </div>

      <div>
        <Label>渐变样式</Label>
        <select
          value={comp.style}
          onChange={(e) => onChange({ style: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="linear">线性</option>
          <option value="radial">径向</option>
          <option value="conic">圆锥</option>
        </select>
      </div>

      <div>
        <Label>颜色（逗号分隔）</Label>
        <textarea
          value={comp.colors.join(', ')}
          onChange={(e) => onChange({ colors: e.target.value.split(',').map(c => c.trim()) })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[80px] resize-none font-mono"
          placeholder="#667eea, #764ba2"
        />
      </div>
    </div>
  );

  const renderPatternProperties = (comp: PatternComponent) => (
    <div className="space-y-4">
      <div>
        <Label>图案类型</Label>
        <select
          value={comp.pattern}
          onChange={(e) => onChange({ pattern: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="dots">圆点</option>
          <option value="grid">网格</option>
          <option value="lines">线条</option>
          <option value="zigzag">锯齿</option>
          <option value="waves">波浪</option>
          <option value="circles">圆圈</option>
          <option value="triangles">三角形</option>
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
        <Label>大小: {comp.size}px</Label>
        <Slider
          value={[comp.size]}
          onValueChange={([value]) => onChange({ size: value })}
          min={5}
          max={50}
          step={1}
          className="w-full"
        />
      </div>

      <div>
        <Label>透明度: {Math.round(comp.opacity * 100)}%</Label>
        <Slider
          value={[comp.opacity]}
          onValueChange={([value]) => onChange({ opacity: value })}
          min={0}
          max={1}
          step={0.05}
          className="w-full"
        />
      </div>

      <div>
        <Label>旋转: {comp.rotation || 0}°</Label>
        <Slider
          value={[comp.rotation || 0]}
          onValueChange={([value]) => onChange({ rotation: value })}
          min={0}
          max={360}
          step={15}
          className="w-full"
        />
      </div>
    </div>
  );

  const renderNumberProperties = (comp: NumberComponent) => (
    <div className="space-y-4">
      <div>
        <Label>数值</Label>
        <CyberInput
          type="text"
          value={comp.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder="1,234"
        />
      </div>

      <div>
        <Label>标签</Label>
        <CyberInput
          type="text"
          value={comp.label}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="用户数量"
        />
      </div>

      <div>
        <Label>尺寸</Label>
        <select
          value={comp.size}
          onChange={(e) => onChange({ size: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="sm">小</option>
          <option value="md">中</option>
          <option value="lg">大</option>
          <option value="xl">特大</option>
          <option value="display">超大</option>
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
        <Label>字重</Label>
        <select
          value={comp.weight}
          onChange={(e) => onChange({ weight: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="normal">正常</option>
          <option value="medium">中等</option>
          <option value="bold">粗体</option>
          <option value="heavy">重体</option>
        </select>
      </div>

      <div>
        <Label>装饰</Label>
        <select
          value={comp.decoration || 'none'}
          onChange={(e) => onChange({ decoration: e.target.value as any || undefined })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="none">无</option>
          <option value="underline">下划线</option>
          <option value="circle">圆圈</option>
          <option value="brackets">括号</option>
        </select>
      </div>
    </div>
  );

  const renderAvatarProperties = (comp: AvatarComponent) => (
    <div className="space-y-4">
      <div>
        <Label>图片地址</Label>
        <CyberInput
          type="text"
          value={comp.src || ''}
          onChange={(e) => onChange({ src: e.target.value || undefined })}
          placeholder="https://..."
        />
      </div>

      <div>
        <Label>大小: {comp.size}px</Label>
        <Slider
          value={[comp.size]}
          onValueChange={([value]) => onChange({ size: value })}
          min={24}
          max={200}
          step={4}
          className="w-full"
        />
      </div>

      <div>
        <Label>形状</Label>
        <select
          value={comp.shape}
          onChange={(e) => onChange({ shape: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="circle">圆形</option>
          <option value="rounded">圆角</option>
          <option value="square">方形</option>
        </select>
      </div>

      <div>
        <Label>头像文字</Label>
        <CyberInput
          type="text"
          value={comp.fallback || ''}
          onChange={(e) => onChange({ fallback: e.target.value || undefined })}
          placeholder="A"
        />
      </div>

      <div>
        <Label>状态</Label>
        <select
          value={comp.status || 'offline'}
          onChange={(e) => onChange({ status: e.target.value as any || undefined })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="online">在线</option>
          <option value="offline">离线</option>
          <option value="busy">忙碌</option>
          <option value="away">离开</option>
        </select>
      </div>
    </div>
  );

  const renderTagProperties = (comp: TagComponent) => (
    <div className="space-y-4">
      <div>
        <Label>标签 (JSON)</Label>
        <textarea
          value={JSON.stringify(comp.tags, null, 2)}
          onChange={(e) => {
            try {
              onChange({ tags: JSON.parse(e.target.value) });
            } catch (err) {
              // Invalid JSON, ignore
            }
          }}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm min-h-[150px] resize-none font-mono"
          placeholder='[{"label": "React", "color": "#61dafb", "variant": "outline"}]'
        />
      </div>

      <div>
        <Label>尺寸</Label>
        <select
          value={comp.size}
          onChange={(e) => onChange({ size: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="sm">小</option>
          <option value="md">中</option>
          <option value="lg">大</option>
        </select>
      </div>

      <div>
        <Label>方向</Label>
        <select
          value={comp.direction}
          onChange={(e) => onChange({ direction: e.target.value as any })}
          className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="horizontal">水平</option>
          <option value="vertical">垂直</option>
        </select>
      </div>

      <div>
        <Label>间距: {comp.gap}px</Label>
        <Slider
          value={[comp.gap]}
          onValueChange={([value]) => onChange({ gap: value })}
          min={4}
          max={24}
          step={2}
          className="w-full"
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

          {/* 占位符设置 - 仅在模板编辑器模式下显示 */}
          {isTemplateEditor && (
            <div className="space-y-3 pt-3 border-t border-cyan-900/30">
              <label className="block text-xs font-medium text-cyan-400">🎯 占位符设置</label>
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-800/50 border border-gray-700/50">
                <span className="text-sm">设为占位符</span>
                <button
                  onClick={() => onChange({
                    isPlaceholder: !(component as any).isPlaceholder,
                    placeholderRole: (component as any).isPlaceholder ? null : ((component as any).placeholderRole || 'title')
                  } as any)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    (component as any).isPlaceholder ? 'bg-cyan-600' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      (component as any).isPlaceholder ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {(component as any).isPlaceholder && (
                <div>
                  <label className="block text-xs text-gray-400 mb-1">占位符角色</label>
                  <select
                    value={(component as any).placeholderRole || 'title'}
                    onChange={(e) => onChange({ placeholderRole: e.target.value } as any)}
                    className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="title">标题</option>
                    <option value="subtitle">副标题</option>
                    <option value="body">正文</option>
                    <option value="image">图片</option>
                    <option value="author">作者</option>
                    <option value="date">日期</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    💡 AI 生成时会根据角色自动填充内容
                  </p>
                </div>
              )}
            </div>
          )}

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
