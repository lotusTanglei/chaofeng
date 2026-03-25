'use client';

import React, { useState } from 'react';
import {
  SlideComponent,
  TextComponent,
  ImageComponent,
  ShapeComponent,
  MarkdownComponent,
  CodeComponent,
  ChartComponent,
  VideoComponent,
  AudioComponent,
  ButtonComponent,
  IconComponent,
  DividerComponent,
  TableComponent,
  ProgressComponent,
  TimelineComponent,
  CardComponent,
  BadgeComponent,
  RatingComponent,
  QRCodeComponent,
  ListComponent,
  QuoteComponent,
  LinkComponent,
  IframeComponent,
} from '@/types/slide';
import { cn } from '@/lib/utils';
import { EditableText } from '@/components/ui/editable-text';
import { CodeEditorDialog } from '@/components/ui/code-editor-dialog';
import { Button } from '@/components/ui/button';
import { Edit, Code, FileCode } from 'lucide-react';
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

function isVideoComponent(component: SlideComponent): component is VideoComponent {
  return component.type === 'video';
}

function isAudioComponent(component: SlideComponent): component is AudioComponent {
  return component.type === 'audio';
}

function isButtonComponent(component: SlideComponent): component is ButtonComponent {
  return component.type === 'button';
}

function isIconComponent(component: SlideComponent): component is IconComponent {
  return component.type === 'icon';
}

function isDividerComponent(component: SlideComponent): component is DividerComponent {
  return component.type === 'divider';
}

function isTableComponent(component: SlideComponent): component is TableComponent {
  return component.type === 'table';
}

function isProgressComponent(component: SlideComponent): component is ProgressComponent {
  return component.type === 'progress';
}

function isTimelineComponent(component: SlideComponent): component is TimelineComponent {
  return component.type === 'timeline';
}

function isCardComponent(component: SlideComponent): component is CardComponent {
  return component.type === 'card';
}

function isBadgeComponent(component: SlideComponent): component is BadgeComponent {
  return component.type === 'badge';
}

function isRatingComponent(component: SlideComponent): component is RatingComponent {
  return component.type === 'rating';
}

function isQRCodeComponent(component: SlideComponent): component is QRCodeComponent {
  return component.type === 'qrcode';
}

function isListComponent(component: SlideComponent): component is ListComponent {
  return component.type === 'list';
}

function isQuoteComponent(component: SlideComponent): component is QuoteComponent {
  return component.type === 'quote';
}

function isLinkComponent(component: SlideComponent): component is LinkComponent {
  return component.type === 'link';
}

function isIframeComponent(component: SlideComponent): component is IframeComponent {
  return component.type === 'iframe';
}

interface SlideComponentRendererProps {
  component: SlideComponent;
  isSelected?: boolean;
  onSelect?: () => void;
  style?: React.CSSProperties;
  onUpdateContent?: (content: string) => void;
}

export function SlideComponentRenderer({
  component,
  isSelected = false,
  onSelect,
  style,
  onUpdateContent,
}: SlideComponentRendererProps) {
  const { theme } = useTheme();

  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: component.x,
    top: component.y,
    width: component.width,
    height: component.height,
    transform: `rotate(${component.rotation || 0}deg)`,
    opacity: component.opacity ?? 1,
    zIndex: component.zIndex ?? 0,
    cursor: component.locked ? 'not-allowed' : 'move',
    pointerEvents: component.visible === false ? 'none' : 'auto',
    display: component.visible === false ? 'none' : 'block',
    ...style,
  };

  const selectionStyle = isSelected
    ? {
        outline: `2px solid ${theme.colors.primary}`,
        outlineOffset: '2px',
        boxShadow: `0 0 20px ${theme.colors.muted}`,
      }
    : {};

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!component.locked && onSelect) {
      onSelect();
    }
  };

  const renderComponent = () => {
    if (isTextComponent(component)) {
      return renderText(component);
    } else if (isImageComponent(component)) {
      return renderImage(component);
    } else if (isShapeComponent(component)) {
      return renderShape(component);
    } else if (isMarkdownComponent(component)) {
      return renderMarkdown(component);
    } else if (isCodeComponent(component)) {
      return renderCode(component);
    } else if (isChartComponent(component)) {
      return renderChart(component);
    } else if (isVideoComponent(component)) {
      return renderVideo(component);
    } else if (isAudioComponent(component)) {
      return renderAudio(component);
    } else if (isButtonComponent(component)) {
      return renderButton(component);
    } else if (isIconComponent(component)) {
      return renderIcon(component);
    } else if (isDividerComponent(component)) {
      return renderDivider(component);
    } else if (isTableComponent(component)) {
      return renderTable(component);
    } else if (isProgressComponent(component)) {
      return renderProgress(component);
    } else if (isTimelineComponent(component)) {
      return renderTimeline(component);
    } else if (isCardComponent(component)) {
      return renderCard(component);
    } else if (isBadgeComponent(component)) {
      return renderBadge(component);
    } else if (isRatingComponent(component)) {
      return renderRating(component);
    } else if (isQRCodeComponent(component)) {
      return renderQRCode(component);
    } else if (isListComponent(component)) {
      return renderList(component);
    } else if (isQuoteComponent(component)) {
      return renderQuote(component);
    } else if (isLinkComponent(component)) {
      return renderLink(component);
    } else if (isIframeComponent(component)) {
      return renderIframe(component);
    }
    return null;
  };

  const renderText = (comp: TextComponent) => (
    <EditableText
      content={comp.content}
      onChange={(newContent) => onUpdateContent?.(newContent)}
      fontSize={comp.fontSize}
      fontWeight={comp.fontWeight}
      color={comp.color}
      textAlign={comp.textAlign}
      lineHeight={comp.lineHeight}
      disabled={component.locked}
    />
  );

  const renderImage = (comp: ImageComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        borderRadius: `${comp.borderRadius || 0}px`,
        backgroundColor: theme.colors.muted,
        border: `1px solid ${theme.colors.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {comp.src ? (
        <img
          src={comp.src}
          alt={comp.alt || ''}
          style={{
            width: '100%',
            height: '100%',
            objectFit: comp.objectFit || 'cover',
          }}
          draggable={false}
        />
      ) : (
        <div
          style={{
            textAlign: 'center',
            color: theme.colors.primary,
            fontSize: '14px',
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🖼️</div>
          <div>点击上传图片</div>
        </div>
      )}
    </div>
  );

  const renderShape = (comp: ShapeComponent) => {
    const shapeStyle: React.CSSProperties = {
      width: '100%',
      height: '100%',
      backgroundColor: comp.backgroundColor,
      border: comp.borderWidth
        ? `${comp.borderWidth}px solid ${comp.borderColor || theme.colors.primary}`
        : 'none',
    };

    switch (comp.shapeType) {
      case 'rectangle':
        return <div style={shapeStyle} />;
      case 'circle':
        return <div style={{ ...shapeStyle, borderRadius: '50%' }} />;
      case 'triangle':
        return (
          <div
            style={{
              width: '0',
              height: '0',
              borderLeft: `${comp.width / 2}px solid transparent`,
              borderRight: `${comp.width / 2}px solid transparent`,
              borderBottom: `${comp.height}px solid ${comp.backgroundColor}`,
            }}
          />
        );
      default:
        return <div style={shapeStyle} />;
    }
  };

  const renderMarkdown = (comp: MarkdownComponent) => {
    const [editorOpen, setEditorOpen] = useState(false);

    return (
      <CodeEditorDialog
        trigger={
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: theme.colors.muted,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              padding: '16px',
              overflow: 'auto',
              color: theme.colors.foreground,
              fontSize: '14px',
              lineHeight: '1.6',
              cursor: component.locked ? 'not-allowed' : 'pointer',
              position: 'relative',
            }}
            onClick={() => !component.locked && setEditorOpen(true)}
            className={!component.locked ? 'hover:border-opacity-50 transition-colors' : ''}
          >
            <div dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(comp.content) }} />
            {!component.locked && (
              <div
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  opacity: '0',
                  transition: 'opacity 0.2s',
                  color: theme.colors.primary,
                }}
                className="group-hover:opacity-100"
              >
                <Edit size={16} />
              </div>
            )}
          </div>
        }
        title="编辑 Markdown"
        description="支持 Markdown 语法，使用 ⌘ + Enter 保存"
        content={comp.content}
        language="markdown"
        onChange={(newContent) => onUpdateContent?.(newContent)}
        readOnly={component.locked}
        placeholder="# 标题\n\n- 列表项\n- **粗体** 和 *斜体*"
      />
    );
  };

  const renderCode = (comp: CodeComponent) => {
    const [editorOpen, setEditorOpen] = useState(false);

    return (
      <CodeEditorDialog
        trigger={
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              padding: '16px',
              overflow: 'auto',
              fontFamily: "'Courier New', monospace",
              fontSize: '14px',
              color: theme.colors.primary,
              cursor: component.locked ? 'not-allowed' : 'pointer',
              position: 'relative',
            }}
            onClick={() => !component.locked && setEditorOpen(true)}
            className={!component.locked ? 'hover:border-opacity-50 transition-colors' : ''}
          >
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              <code>{comp.content}</code>
            </pre>
            {!component.locked && (
              <div
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  opacity: '0',
                  transition: 'opacity 0.2s',
                  color: theme.colors.primary,
                }}
                className="group-hover:opacity-100"
              >
                <FileCode size={16} />
              </div>
            )}
          </div>
        }
        title="编辑代码"
        description={`语言: ${comp.language}`}
        content={comp.content}
        language={comp.language}
        onChange={(newContent) => onUpdateContent?.(newContent)}
        readOnly={component.locked}
        placeholder="console.log('Hello, World!');"
      />
    );
  };

  const renderChart = (comp: ChartComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.colors.muted,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: '8px',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          color: theme.colors.primary,
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '8px' }}>📊</div>
        <div style={{ fontSize: '14px', marginBottom: '8px' }}>{comp.chartType}</div>
        <div style={{ fontSize: '12px', color: theme.colors.foreground }}>
          {comp.data?.map((item: any) => item.label).join(', ')}
        </div>
      </div>
    </div>
  );

  const renderVideo = (comp: VideoComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.colors.muted,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: '8px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {comp.src ? (
        <video
          src={comp.src}
          autoPlay={comp.autoplay}
          controls={comp.controls}
          loop={comp.loop}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      ) : (
        <div style={{ textAlign: 'center', color: theme.colors.primary }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎬</div>
          <div style={{ fontSize: '14px' }}>点击上传视频</div>
        </div>
      )}
    </div>
  );

  const renderAudio = (comp: AudioComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.colors.muted,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: '8px',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {comp.src ? (
        <audio
          src={comp.src}
          autoPlay={comp.autoplay}
          controls={comp.controls}
          loop={comp.loop}
          style={{ width: '100%' }}
        />
      ) : (
        <div style={{ textAlign: 'center', color: theme.colors.primary }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎵</div>
          <div style={{ fontSize: '14px' }}>点击上传音频</div>
        </div>
      )}
    </div>
  );

  const renderButton = (comp: ButtonComponent) => (
    <button
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: comp.backgroundColor,
        color: comp.textColor,
        border: 'none',
        borderRadius: `${comp.borderRadius || 8}px`,
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      className="hover:opacity-90"
    >
      {comp.text}
    </button>
  );

  const renderIcon = (comp: IconComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: `${comp.size}px`,
        color: comp.color,
      }}
    >
      {comp.icon}
    </div>
  );

  const renderDivider = (comp: DividerComponent) => {
    let borderStyle = 'solid';
    if (comp.style === 'dashed') borderStyle = 'dashed';
    if (comp.style === 'dotted') borderStyle = 'dotted';

    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            height: `${comp.thickness}px`,
            backgroundColor: comp.color,
            borderStyle: borderStyle,
            borderWidth: comp.style !== 'solid' ? `${comp.thickness}px` : '0',
            borderColor: comp.color,
          }}
        />
      </div>
    );
  };

  const renderTable = (comp: TableComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        overflow: 'auto',
        backgroundColor: theme.colors.background,
        border: `1px solid ${comp.borderColor}`,
        borderRadius: '8px',
      }}
    >
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: comp.headerBackgroundColor }}>
            {comp.headers.map((header, index) => (
              <th
                key={index}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  color: comp.headerTextColor,
                  border: `1px solid ${comp.borderColor}`,
                }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comp.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  style={{
                    padding: '12px',
                    border: `1px solid ${comp.borderColor}`,
                    color: theme.colors.foreground,
                  }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderProgress = (comp: ProgressComponent) => {
    const percentage = Math.min(100, Math.max(0, (comp.value / comp.max) * 100));

    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '8px',
          padding: '12px',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '24px',
            backgroundColor: comp.backgroundColor,
            borderRadius: '12px',
            overflow: 'hidden',
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <div
            style={{
              width: `${percentage}%`,
              height: '100%',
              backgroundColor: comp.fillColor,
              transition: 'width 0.3s ease',
            }}
          />
        </div>
        {comp.showLabel && (
          <div
            style={{
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '600',
              color: theme.colors.foreground,
            }}
          >
            {comp.value} / {comp.max} ({Math.round(percentage)}%)
          </div>
        )}
      </div>
    );
  };

  const renderTimeline = (comp: TimelineComponent) => {
    const isVertical = comp.orientation === 'vertical';
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: '16px',
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          gap: '20px',
          overflow: 'auto',
        }}
      >
        {comp.events.map((event, index) => (
          <div
            key={index}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: isVertical ? 'row' : 'column',
              alignItems: isVertical ? 'flex-start' : 'center',
              position: 'relative',
              padding: isVertical ? '0 0 0 20px' : '20px 0 0 0',
            }}
          >
            {/* 时间点 */}
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: theme.colors.primary,
                position: 'absolute',
                left: isVertical ? '-6px' : '50%',
                top: isVertical ? '4px' : '-6px',
                transform: isVertical ? 'none' : 'translateX(-50%)',
                zIndex: 1,
              }}
            />
            {/* 连接线 */}
            {index < comp.events.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  backgroundColor: comp.lineColor,
                  ...(isVertical
                    ? { left: '-1px', top: '16px', width: '2px', height: 'calc(100% + 4px)' }
                    : { left: '0', top: '-1px', width: 'calc(100% + 20px)', height: '2px' }),
                }}
              />
            )}
            {/* 内容 */}
            <div
              style={{
                backgroundColor: theme.colors.muted,
                padding: '12px',
                borderRadius: '8px',
                border: `1px solid ${theme.colors.border}`,
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: theme.colors.primary, marginBottom: '4px' }}>
                {event.date}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: theme.colors.foreground, marginBottom: '4px' }}>
                {event.title}
              </div>
              {event.description && (
                <div style={{ fontSize: '12px', color: theme.colors.foreground, opacity: 0.8 }}>
                  {event.description}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCard = (comp: CardComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: comp.backgroundColor,
        borderRadius: '12px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: comp.elevation ? `0 ${comp.elevation * 4}px ${comp.elevation * 8}px rgba(0,0,0,0.1)` : 'none',
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      {comp.imageUrl && (
        <div
          style={{
            width: '100%',
            height: '120px',
            backgroundImage: `url(${comp.imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderRadius: '8px',
            marginBottom: '12px',
          }}
        />
      )}
      <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 'bold', color: comp.textColor }}>
        {comp.title}
      </h3>
      <p style={{ margin: 0, fontSize: '14px', color: comp.textColor, opacity: 0.8, lineHeight: '1.5' }}>
        {comp.content}
      </p>
    </div>
  );

  const renderBadge = (comp: BadgeComponent) => {
    const sizeStyles = {
      small: { padding: '4px 8px', fontSize: '12px' },
      medium: { padding: '6px 12px', fontSize: '14px' },
      large: { padding: '8px 16px', fontSize: '16px' },
    };

    const baseStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      fontWeight: '600',
      borderRadius: '9999px',
      cursor: 'default',
      ...sizeStyles[comp.size],
    };

    if (comp.variant === 'solid') {
      return (
        <div style={{ ...baseStyle, backgroundColor: comp.color, color: '#ffffff' }}>
          {comp.text}
        </div>
      );
    } else if (comp.variant === 'outline') {
      return (
        <div style={{ ...baseStyle, border: `2px solid ${comp.color}`, color: comp.color }}>
          {comp.text}
        </div>
      );
    } else if (comp.variant === 'dot') {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: comp.color }} />
          <span style={{ color: comp.color, fontWeight: '500' }}>{comp.text}</span>
        </div>
      );
    }
  };

  const renderRating = (comp: RatingComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
      }}
    >
      {Array.from({ length: comp.max }).map((_, index) => (
        <span
          key={index}
          style={{
            fontSize: `${comp.size}px`,
            color: index < comp.value ? comp.color : theme.colors.border,
            cursor: comp.readonly ? 'default' : 'pointer',
            transition: 'transform 0.1s',
          }}
          onMouseEnter={!comp.readonly ? (e) => e.currentTarget.style.transform = 'scale(1.2)' : undefined}
          onMouseLeave={!comp.readonly ? (e) => e.currentTarget.style.transform = 'scale(1)' : undefined}
        >
          {index < comp.value ? '⭐' : '☆'}
        </span>
      ))}
    </div>
  );

  const renderQRCode = (comp: QRCodeComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        padding: '16px',
        backgroundColor: comp.backgroundColor,
        borderRadius: '8px',
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      <div
        style={{
          width: Math.min(comp.size, component.width - 32),
          height: Math.min(comp.size, component.height - 60),
          backgroundColor: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `4px solid ${comp.fillColor}`,
          borderRadius: '4px',
        }}
      >
        <div style={{ fontSize: '12px', color: comp.fillColor, textAlign: 'center' }}>
          QR Code
          <br />
          <span style={{ fontSize: '10px', opacity: 0.7 }}>{comp.content.slice(0, 20)}...</span>
        </div>
      </div>
    </div>
  );

  const renderList = (comp: ListComponent) => {
    const getIcon = (style: string) => {
      switch (style) {
        case 'bullet': return '•';
        case 'number': return '#.';
        case 'check': return '✓';
        case 'arrow': return '→';
        default: return '•';
      }
    };

    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {comp.items.map((item, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              marginBottom: '12px',
              fontSize: `${comp.fontSize}px`,
              color: comp.textColor,
            }}
          >
            <span style={{ flexShrink: 0, fontWeight: 'bold', color: theme.colors.primary }}>
              {comp.listStyle === 'number' ? `${index + 1}.` : getIcon(comp.listStyle)}
            </span>
            <span style={{ flex: 1, lineHeight: '1.6' }}>{item}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderQuote = (comp: QuoteComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '24px',
        backgroundColor: comp.backgroundColor,
        borderLeft: `4px solid ${comp.borderColor}`,
        borderRadius: '8px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontSize: '20px',
          fontStyle: 'italic',
          color: comp.textColor,
          marginBottom: '12px',
          lineHeight: '1.6',
          position: 'relative',
        }}
      >
        <span style={{ fontSize: '40px', opacity: 0.3, position: 'absolute', top: '-20px', left: '-10px' }}>
          "
        </span>
        {comp.text}
      </div>
      {comp.author && (
        <div style={{ fontSize: '14px', color: comp.textColor, opacity: 0.7, textAlign: 'right' }}>
          {comp.author}
        </div>
      )}
    </div>
  );

  const renderLink = (comp: LinkComponent) => (
    <a
      href={comp.url}
      target={comp.openInNewTab ? '_blank' : '_self'}
      rel={comp.openInNewTab ? 'noopener noreferrer' : undefined}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px',
        fontWeight: '500',
        color: comp.color,
        textDecoration: comp.underline ? 'underline' : 'none',
        cursor: 'pointer',
        transition: 'opacity 0.2s',
      }}
      className="hover:opacity-80"
    >
      {comp.text}
    </a>
  );

  const renderIframe = (comp: IframeComponent) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        border: `1px solid ${theme.colors.border}`,
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: theme.colors.muted,
      }}
    >
      {comp.src ? (
        <iframe
          src={comp.src}
          style={{ width: '100%', height: '100%', border: 'none' }}
          allowFullScreen={comp.allowFullscreen}
          title="Embedded content"
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            color: theme.colors.primary,
          }}
        >
          <div style={{ fontSize: '48px' }}>🌐</div>
          <div style={{ fontSize: '14px' }}>嵌入网页内容</div>
        </div>
      )}
    </div>
  );

  // 获取动画类名
  const getAnimationClass = () => {
    if (!component.animation || component.animation.type === 'none') return '';
    return `animate-${component.animation.type}`;
  };

  // 设置动画CSS变量
  const animationStyle: React.CSSProperties = component.animation && component.animation.type !== 'none' ? {
    '--animation-duration': `${component.animation.duration}ms`,
    '--animation-delay': `${component.animation.delay || 0}ms`,
    '--animation-easing': component.animation.easing || 'ease',
  } as React.CSSProperties : {};

  return (
    <div
      style={{ ...baseStyle, ...selectionStyle, ...animationStyle }}
      onClick={handleClick}
      className={cn(
        'slide-component',
        getAnimationClass(),
        isSelected && 'slide-component-selected',
        component.locked && 'slide-component-locked'
      )}
    >
      {renderComponent()}

      {/* 调整大小手柄 */}
      {isSelected && !component.locked && (
        <>
          <div
            className="resize-handle resize-handle-nw"
            style={{
              position: 'absolute',
              top: '-4px',
              left: '-4px',
              width: '8px',
              height: '8px',
              backgroundColor: theme.colors.primary,
              borderRadius: '50%',
              cursor: 'nwse-resize',
            }}
          />
          <div
            className="resize-handle resize-handle-ne"
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              width: '8px',
              height: '8px',
              backgroundColor: theme.colors.primary,
              borderRadius: '50%',
              cursor: 'nesw-resize',
            }}
          />
          <div
            className="resize-handle resize-handle-sw"
            style={{
              position: 'absolute',
              bottom: '-4px',
              left: '-4px',
              width: '8px',
              height: '8px',
              backgroundColor: theme.colors.primary,
              borderRadius: '50%',
              cursor: 'nesw-resize',
            }}
          />
          <div
            className="resize-handle resize-handle-se"
            style={{
              position: 'absolute',
              bottom: '-4px',
              right: '-4px',
              width: '8px',
              height: '8px',
              backgroundColor: theme.colors.primary,
              borderRadius: '50%',
              cursor: 'nwse-resize',
            }}
          />
        </>
      )}
    </div>
  );
}

// 简单的 Markdown 转 HTML 渲染器
function renderMarkdownToHtml(markdown: string): string {
  let html = markdown;

  // 标题
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

  // 粗体和斜体
  html = html.replace(/\*\*\*(.*?)\*\*\*/gim, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');

  // 列表
  html = html.replace(/^\s*-\s+(.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>');

  // 代码块
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/gim, '<pre><code>$2</code></pre>');
  html = html.replace(/`([^`]+)`/gim, '<code>$1</code>');

  // 链接
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>');

  // 段落
  html = html.replace(/\n\n/g, '</p><p>');
  html = `<p>${html}</p>`;

  return html;
}
