'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { Slide, SlideComponent } from '@/types/slide';
import { SlideComponentRenderer } from './components/SlideComponentRenderer';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/providers/theme-provider';

interface SlideCanvasProps {
  slide: Slide | null;
  selectedComponentId: string | null;
  selectedComponentIds?: string[];
  onSelectComponent: (componentId: string | null, addToSelection?: boolean) => void;
  onBoxSelect?: (componentIds: string[]) => void;
  onUpdateComponent: (componentId: string, updates: Partial<SlideComponent>) => void;
  onDeleteComponent: (componentId: string) => void;
}

export function SlideCanvas({
  slide,
  selectedComponentId,
  selectedComponentIds = [],
  onSelectComponent,
  onBoxSelect,
  onUpdateComponent,
  onDeleteComponent,
}: SlideCanvasProps) {
  const { customCanvasBackground, theme } = useTheme();
  type PendingComponentLayoutUpdate = Partial<Pick<SlideComponent, 'x' | 'y' | 'width' | 'height'>>;

  const canvasRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isBoxSelecting, setIsBoxSelecting] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [initialSize, setInitialSize] = useState({ width: 0, height: 0, x: 0, y: 0 });
  const [initialMouse, setInitialMouse] = useState({ x: 0, y: 0 });
  const [boxSelectStart, setBoxSelectStart] = useState<{ x: number; y: number } | null>(null);
  const [boxSelectEnd, setBoxSelectEnd] = useState<{ x: number; y: number } | null>(null);
  // 添加临时状态来存储拖动时的位置和大小，避免频繁 API 调用
  const [pendingUpdate, setPendingUpdate] = useState<PendingComponentLayoutUpdate | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const component = slide?.content?.components?.find((c) => c.id === active.id);

    if (component) {
      onUpdateComponent(component.id, {
        x: component.x + delta.x,
        y: component.y + delta.y,
      });
    }

    setActiveId(null);
    setIsDragging(false);
  };

  const handleComponentMouseDown = useCallback(
    (e: React.MouseEvent, component: SlideComponent) => {
      if (component.locked) return;

      // 清除之前的待处理更新
      setPendingUpdate(null);

      // 检查是否 Shift + 点击（多选）
      if (e.shiftKey) {
        onSelectComponent(component.id, true);
        e.stopPropagation();
        return;
      }

      // 检查是否点击的是调整大小手柄
      const target = e.target as HTMLElement;
      if (target.classList.contains('resize-handle')) {
        setIsResizing(true);
        setResizeHandle(target.className);
        setInitialSize({
          width: component.width,
          height: component.height,
          x: component.x,
          y: component.y,
        });
        setInitialMouse({ x: e.clientX, y: e.clientY });
        e.stopPropagation();
        return;
      }

      // 如果组件未被选中，先选中它
      if (component.id !== selectedComponentId) {
        onSelectComponent(component.id, false);
      }

      // 开始拖拽 - 保存组件初始位置和鼠标偏移
      setIsDragging(true);
      setInitialSize({
        width: component.width,
        height: component.height,
        x: component.x,
        y: component.y,
      });
      setInitialMouse({ x: e.clientX, y: e.clientY });
    },
    [selectedComponentId, onSelectComponent]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!slide) return;

      const selectedComponent = slide.content?.components?.find((c) => c.id === selectedComponentId);
      if (!selectedComponent) return;

      if (isResizing && resizeHandle) {
        // 处理调整大小 - 只更新临时状态，不调用 API
        const dx = e.clientX - initialMouse.x;
        const dy = e.clientY - initialMouse.y;

        let newWidth = initialSize.width;
        let newHeight = initialSize.height;
        let newX = initialSize.x;
        let newY = initialSize.y;

        if (resizeHandle.includes('e')) {
          newWidth = Math.max(50, initialSize.width + dx);
        }
        if (resizeHandle.includes('w')) {
          newWidth = Math.max(50, initialSize.width - dx);
          newX = initialSize.x + dx;
        }
        if (resizeHandle.includes('s')) {
          newHeight = Math.max(50, initialSize.height + dy);
        }
        if (resizeHandle.includes('n')) {
          newHeight = Math.max(50, initialSize.height - dy);
          newY = initialSize.y + dy;
        }

        setPendingUpdate({
          width: newWidth,
          height: newHeight,
          x: newX,
          y: newY,
        });
      } else if (isDragging && !selectedComponent.locked) {
        // 处理拖拽 - 基于初始位置计算新位置，不调用 API
        const dx = e.clientX - initialMouse.x;
        const dy = e.clientY - initialMouse.y;

        setPendingUpdate({
          x: initialSize.x + dx,
          y: initialSize.y + dy,
        });
      }
    },
    [
      isDragging,
      isResizing,
      initialSize,
      initialMouse,
      resizeHandle,
      selectedComponentId,
      slide,
    ]
  );

  const handleMouseUp = useCallback(() => {
    // 在拖动/调整大小结束时，应用待处理的更新
    if (pendingUpdate && selectedComponentId) {
      onUpdateComponent(selectedComponentId, pendingUpdate);
      setPendingUpdate(null);
    }

    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle(null);
  }, [pendingUpdate, selectedComponentId, onUpdateComponent]);

  // 添加全局鼠标事件监听
  React.useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      // 检查是否正在框选
      if (isBoxSelecting) {
        setIsBoxSelecting(false);
        setBoxSelectStart(null);
        setBoxSelectEnd(null);
      } else {
        // 如果没有 Shift 键，清除选择
        if (!e.shiftKey) {
          onSelectComponent(null);
        }
      }
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      // 开始框选
      const rect = canvasRef.current!.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setBoxSelectStart({ x, y });
      setBoxSelectEnd({ x, y });
      setIsBoxSelecting(true);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isBoxSelecting && boxSelectStart) {
      const rect = canvasRef.current!.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setBoxSelectEnd({ x, y });
    }
  };

  // 框选完成处理
  useEffect(() => {
    if (!isBoxSelecting && boxSelectStart && boxSelectEnd && onBoxSelect) {
      // 计算框选区域
      const left = Math.min(boxSelectStart.x, boxSelectEnd.x);
      const right = Math.max(boxSelectStart.x, boxSelectEnd.x);
      const top = Math.min(boxSelectStart.y, boxSelectEnd.y);
      const bottom = Math.max(boxSelectStart.y, boxSelectEnd.y);

      // 检查哪些组件在框选区域内
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return;

      const canvasLeft = canvasRect.left + (canvasRect.width - 960) / 2;
      const canvasTop = canvasRect.top + (canvasRect.height - 540) / 2;

      const selectedIds: string[] = [];
      (slide?.content?.components || []).forEach((component) => {
        const compLeft = canvasLeft + component.x;
        const compRight = compLeft + component.width;
        const compTop = canvasTop + component.y;
        const compBottom = compTop + component.height;

        // 检查组件是否与框选区域相交
        if (
          compLeft < right &&
          compRight > left &&
          compTop < bottom &&
          compBottom > top
        ) {
          selectedIds.push(component.id);
        }
      });

      // 如果框选了多个组件，更新选择
      if (selectedIds.length > 0) {
        onBoxSelect(selectedIds);
      }

      setBoxSelectStart(null);
      setBoxSelectEnd(null);
    }
  }, [isBoxSelecting, boxSelectStart, boxSelectEnd, slide, onBoxSelect]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!selectedComponentId) return;

      const component = slide?.content?.components?.find((c) => c.id === selectedComponentId);
      if (!component || component.locked) return;

      switch (e.key) {
        case 'Delete':
        case 'Backspace':
          if (!e.shiftKey && !(e.target instanceof HTMLElement && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA'))) {
            e.preventDefault();
            onDeleteComponent(selectedComponentId);
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          onUpdateComponent(selectedComponentId, { y: component.y - (e.shiftKey ? 10 : 1) });
          break;
        case 'ArrowDown':
          e.preventDefault();
          onUpdateComponent(selectedComponentId, { y: component.y + (e.shiftKey ? 10 : 1) });
          break;
        case 'ArrowLeft':
          e.preventDefault();
          onUpdateComponent(selectedComponentId, { x: component.x - (e.shiftKey ? 10 : 1) });
          break;
        case 'ArrowRight':
          e.preventDefault();
          onUpdateComponent(selectedComponentId, { x: component.x + (e.shiftKey ? 10 : 1) });
          break;
      }
    },
    [selectedComponentId, slide, onUpdateComponent, onDeleteComponent]
  );

  React.useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!slide) {
    return (
      <div className="flex-1 flex items-center justify-center bg-cyber-darker/30">
        <div className="text-center text-gray-500">
          <div className="text-6xl mb-4">📭</div>
          <p>选择或创建一个幻灯片开始编辑</p>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={() => setIsBoxSelecting(false)}
        className="flex-1 relative overflow-hidden"
        style={{
          background: customCanvasBackground || theme.canvas?.gradient || theme.canvas?.background || '#0d1117',
          userSelect: 'none',
        }}
      >
        {/* 网格背景 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(${theme.canvas?.gridColor || 'rgba(0, 0, 0, 0.03)'} 1px, transparent 1px),
              linear-gradient(90deg, ${theme.canvas?.gridColor || 'rgba(0, 0, 0, 0.03)'} 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px',
          }}
        />
        {/* 幻灯片画布区域 */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 shadow-2xl overflow-hidden"
          style={{
            width: '960px',
            height: '540px',
            aspectRatio: '16/9',
            border: `2px solid ${theme.colors.primary}`,
            boxShadow: `0 0 30px ${theme.colors.muted}, inset 0 0 60px rgba(0,0,0,0.3)`,
            backgroundColor: slide?.backgroundType === 'image' ? 'transparent' : (slide?.background || '#1a1a2e'),
            backgroundImage: slide?.backgroundType === 'image' && slide?.background ? `url(${slide.background})` : 'none',
            backgroundPosition: slide?.backgroundPosition || 'center',
            backgroundSize: slide?.backgroundSize || 'cover',
            backgroundRepeat: slide?.backgroundSize === 'tile' ? 'repeat' : 'no-repeat',
          }}
        >
          {/* 画布标题 */}
          <div
            className="absolute top-3 left-3 px-3 py-1 rounded text-xs font-medium"
            style={{
              backgroundColor: `${theme.colors.primary}20`,
              color: theme.colors.primary,
              border: `1px solid ${theme.colors.primary}50`,
            }}
          >
            幻灯片画布 (960 × 540)
          </div>

          {/* 角落标记 */}
          <div
            className="absolute top-0 left-0 w-8 h-8 pointer-events-none"
            style={{
              borderTop: `3px solid ${theme.colors.primary}`,
              borderLeft: `3px solid ${theme.colors.primary}`,
            }}
          />
          <div
            className="absolute top-0 right-0 w-8 h-8 pointer-events-none"
            style={{
              borderTop: `3px solid ${theme.colors.primary}`,
              borderRight: `3px solid ${theme.colors.primary}`,
            }}
          />
          <div
            className="absolute bottom-0 left-0 w-8 h-8 pointer-events-none"
            style={{
              borderBottom: `3px solid ${theme.colors.primary}`,
              borderLeft: `3px solid ${theme.colors.primary}`,
            }}
          />
          <div
            className="absolute bottom-0 right-0 w-8 h-8 pointer-events-none"
            style={{
              borderBottom: `3px solid ${theme.colors.primary}`,
              borderRight: `3px solid ${theme.colors.primary}`,
            }}
          />

          {(slide.content?.components || []).map((component) => {
            // 如果有待处理的更新且是当前选中的组件，应用临时位置
            const renderComponent: SlideComponent =
              pendingUpdate && (component.id === selectedComponentId || selectedComponentIds.includes(component.id))
                ? { ...component, ...pendingUpdate }
                : component;

            const isSelected = component.id === selectedComponentId || selectedComponentIds.includes(component.id);

            return (
              <div
                key={component.id}
                onMouseDown={(e) => handleComponentMouseDown(e, renderComponent)}
              >
                <SlideComponentRenderer
                  component={renderComponent}
                  isSelected={isSelected}
                  onSelect={() => onSelectComponent(component.id)}
                  onUpdateContent={(newContent) =>
                    onUpdateComponent(component.id, { content: newContent } as any)
                  }
                />
              </div>
            );
          })}

          {(slide.content?.components || []).length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-4xl mb-3">🎨</div>
                <p className="text-sm">从左侧拖拽组件到画布</p>
              </div>
            </div>
          )}

          {/* 框选矩形 */}
          {isBoxSelecting && boxSelectStart && boxSelectEnd && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: Math.min(boxSelectStart.x, boxSelectEnd.x),
                top: Math.min(boxSelectStart.y, boxSelectEnd.y),
                width: Math.abs(boxSelectEnd.x - boxSelectStart.x),
                height: Math.abs(boxSelectEnd.y - boxSelectStart.y),
                border: `2px dashed ${theme.colors.primary}`,
                backgroundColor: `${theme.colors.primary}20`,
                zIndex: 9999,
              }}
            />
          )}
        </div>

        {/* 画布信息 */}
        <div className="absolute bottom-4 left-4 text-xs text-gray-500 font-mono">
          <div>画布: 960 × 540</div>
          <div>组件: {slide.content?.components?.length || 0}</div>
          {selectedComponentIds.length > 0 && (
            <div className="text-cyan-400">
              已选中: {selectedComponentIds.length} 个组件
            </div>
          )}
          {slide.music && (
            <div className="flex items-center gap-2 mt-2">
              <span>🎵</span>
              <span className="text-green-400">有背景音乐</span>
            </div>
          )}
        </div>

        {/* 缩放控制 */}
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button
            className="w-8 h-8 rounded bg-cyan-950/50 border border-cyan-900/30 text-cyan-400 hover:bg-cyan-950/70 transition-colors"
            onClick={() => {/* TODO: Zoom out */}}
          >
            −
          </button>
          <span className="w-16 h-8 rounded bg-cyan-950/50 border border-cyan-900/30 text-cyan-400 flex items-center justify-center text-xs font-mono">
            100%
          </span>
          <button
            className="w-8 h-8 rounded bg-cyan-950/50 border border-cyan-900/30 text-cyan-400 hover:bg-cyan-950/70 transition-colors"
            onClick={() => {/* TODO: Zoom in */}}
          >
            +
          </button>
        </div>
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="opacity-50">
            {slide.content?.components?.find((c) => c.id === activeId) && (
              <SlideComponentRenderer
                component={slide.content?.components?.find((c) => c.id === activeId)!}
              />
            )}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
