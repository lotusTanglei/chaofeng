'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ApiClientError,
  Project,
  Template,
  projectAPI,
  slideAPI,
  exportAPI,
  templateAPI,
  type GeneratedPresentation,
} from '@/lib/api';
import { Slide, SlideComponent } from '@/types/slide';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/components/providers/theme-provider';
import { GenerateDialog } from '@/components/ai/GenerateDialog';
import { Button } from '@/components/ui/button';
import { SlideThumbnailList } from '@/components/editor/SlideThumbnailList';
import { SlideCanvas } from '@/components/editor/SlideCanvas';
import { ComponentToolbar } from '@/components/editor/ComponentToolbar';
import { PropertyPanel } from '@/components/editor/PropertyPanel';
import { PresentationMode } from '@/components/editor/PresentationMode';
import { ThemeSelector } from '@/components/editor/ThemeSelector';
import { CanvasSettings } from '@/components/editor/CanvasSettings';
import { SlideSettings } from '@/components/editor/SlideSettings';
import { AlignmentToolbar } from '@/components/editor/AlignmentToolbar';
import { createComponent } from '@/lib/component-templates';
import { cn } from '@/lib/utils';
import { useEditorHistory } from '@/hooks/useEditorHistory';
import { Undo, Redo } from 'lucide-react';
import { alignComponents, distributeComponents, canAlignComponents, canDistributeComponents } from '@/lib/alignment-utils';
import type { AlignmentType, DistributionType } from '@/lib/alignment-utils';

export default function EditorPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const { checkAuth } = useAuthStore();
  const { theme } = useTheme();

  // 状态管理
  const [project, setProject] = useState<Project | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showPresentation, setShowPresentation] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<'components' | 'properties' | 'theme' | 'canvas' | 'slide'>('components');
  const [projectTemplate, setProjectTemplate] = useState<Template | null>(null);
  const [showLayoutSelector, setShowLayoutSelector] = useState(false);
  const slidesRef = useRef<Slide[]>([]);
  const slideSaveVersionRef = useRef<Record<string, number>>({});

  const projectId = typeof params.projectId === 'string' ? params.projectId : '';

  const updateSlidesState = useCallback(
    (updater: Slide[] | ((currentSlides: Slide[]) => Slide[])) => {
      const nextSlides =
        typeof updater === 'function'
          ? (updater as (currentSlides: Slide[]) => Slide[])(slidesRef.current)
          : updater;

      slidesRef.current = nextSlides;
      setSlides(nextSlides);

      return nextSlides;
    },
    []
  );

  // 撤销/重做功能
  const {
    canUndo,
    canRedo,
    debouncedAddToHistory,
    saveImmediate,
    undo,
    redo,
    initializeHistory,
  } = useEditorHistory({ maxSize: 50, debounceTime: 500 });

  // 撤销操作
  const handleUndo = useCallback(() => {
    const previousSlides = undo();
    if (previousSlides) {
      updateSlidesState(previousSlides);
      toast({
        title: '撤销成功',
        description: '已恢复到上一个状态',
      });
    }
  }, [undo, updateSlidesState, toast]);

  // 重做操作
  const handleRedo = useCallback(() => {
    const nextSlides = redo();
    if (nextSlides) {
      updateSlidesState(nextSlides);
      toast({
        title: '重做成功',
        description: '已恢复到下一个状态',
      });
    }
  }, [redo, updateSlidesState, toast]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 检查是否在输入框中
      const target = e.target as HTMLElement;
      const isInputFocused = target.tagName === 'INPUT' ||
                             target.tagName === 'TEXTAREA' ||
                             target.isContentEditable;

      if (isInputFocused) return;

      // Ctrl+Z 或 Cmd+Z: 撤销
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }

      // Ctrl+Shift+Z 或 Cmd+Shift+Z: 重做
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // 当前选中的幻灯片和组件
  const selectedSlide = useMemo(
    () => slides.find((slide) => slide.id === selectedSlideId) || null,
    [slides, selectedSlideId]
  );

  const selectedComponent = useMemo(
    () =>
      selectedSlide?.content?.components?.find((c) => c.id === selectedComponentId) || null,
    [selectedSlide, selectedComponentId]
  );

  // 获取项目数据
  const fetchProject = useCallback(async () => {
    try {
      setIsLoading(true);
      const target = await projectAPI.getProject(projectId);
      setProject(target);

      // 如果项目关联了模板，加载模板配置
      if (target.templateId) {
        try {
          const tpl = await templateAPI.getTemplate(target.templateId);
          setProjectTemplate(tpl);
        } catch (e) {
          console.error('加载项目模板失败', e);
        }
      }
    } catch (error) {
      console.error('获取项目失败', error);
      const message = error instanceof Error ? error.message : '无法加载项目数据';
      toast({
        title: '获取项目失败',
        description: message,
        variant: 'destructive',
      });
      if (error instanceof ApiClientError && (error.status === 403 || error.status === 404)) {
        router.push('/dashboard');
      }
    } finally {
      setIsLoading(false);
    }
  }, [projectId, router, toast]);

  // 获取幻灯片列表
  const fetchSlides = useCallback(async () => {
    try {
      const data = await slideAPI.getSlides(projectId);
      updateSlidesState(data);
      // 初始化撤销/重做历史记录
      initializeHistory(data);
      setSelectedSlideId((currentSelectedSlideId) => {
        if (currentSelectedSlideId && data.some((slide) => slide.id === currentSelectedSlideId)) {
          return currentSelectedSlideId;
        }

        return data[0]?.id || null;
      });
    } catch (error) {
      console.error('获取幻灯片失败', error);
      toast({
        title: '获取幻灯片失败',
        description: '无法加载幻灯片数据',
        variant: 'destructive',
      });
    }
  }, [projectId, toast, updateSlidesState, initializeHistory]);

  // 初始化
  useEffect(() => {
    const init = async () => {
      const isAuthenticated = await checkAuth();
      if (!isAuthenticated) {
        router.push('/');
        return;
      }
      await fetchProject();
    };

    void init();
  }, [checkAuth, router, fetchProject]);

  useEffect(() => {
    if (project) {
      fetchSlides();
    }
  }, [project, fetchSlides]);

  // 创建新幻灯片
  const handleCreateSlide = async (layout?: TemplateSlide) => {
    try {
      console.log('Creating slide with projectId:', projectId);
      console.log('Current slides count:', slides.length);

      // 验证项目是否存在
      if (!project) {
        toast({
          title: '创建失败',
          description: '项目未加载，请刷新页面重试',
          variant: 'destructive',
        });
        return;
      }

      // 如果提供了版式,使用版式的组件和样式
      if (layout) {
        try {
          const content = JSON.parse(layout.content);
          const components = content.components || [];

          const newSlide = await slideAPI.createSlide(projectId, {
            title: layout.name,
            components,
            background: layout.background,
            backgroundType: (layout.backgroundType as any) || 'color',
            backgroundPosition: layout.backgroundPosition || undefined,
            backgroundSize: layout.backgroundSize || undefined,
          });

          updateSlidesState((currentSlides) => [...currentSlides, newSlide]);
          setSelectedSlideId(newSlide.id);
          setShowLayoutSelector(false);
          toast({
            title: '创建成功',
            description: `已使用"${layout.name}"版式创建幻灯片`,
          });
          return;
        } catch (error) {
          console.error('使用版式创建幻灯片失败', error);
        }
      }

      // 如果有模板配置，解析出来给新幻灯片使用
      let templateConfig: any = null;
      if (projectTemplate) {
        try {
          templateConfig = JSON.parse(projectTemplate.themeConfig);
        } catch (e) {}
      }

      const newSlide = await slideAPI.createSlide(projectId, {
        title: `幻灯片 ${slides.length + 1}`,
        components: [],
        background: templateConfig?.canvas?.background,
        backgroundType: 'color',
      });

      console.log('Slide created successfully:', newSlide);
      updateSlidesState((currentSlides) => [...currentSlides, newSlide]);
      setSelectedSlideId(newSlide.id);
      toast({
        title: '创建成功',
        description: '新幻灯片已创建',
      });
    } catch (error) {
      console.error('创建幻灯片失败', error);

      // 详细的错误信息
      let errorDetail = '无法创建新幻灯片';
      let errorTitle = '创建失败';

      if (error instanceof ApiClientError) {
        console.error('Error status:', error.status);
        console.error('Error code:', error.code);
        console.error('Error details:', error.details);
        console.error('Error isNetworkError:', error.isNetworkError);

        if (error.status === 401) {
          errorTitle = '认证失败';
          errorDetail = '登录状态已失效，正在跳转到登录页...';
          setTimeout(() => router.push('/'), 2000);
        } else if (error.status === 403) {
          errorTitle = '权限不足';
          errorDetail = '您无权访问该项目，请确认您是项目所有者';
        } else if (error.status === 404) {
          errorTitle = '项目不存在';
          errorDetail = '项目可能已被删除，请返回仪表板刷新';
        } else if (error.status === 422) {
          errorDetail = '请求参数错误: ' + JSON.stringify(error.details);
        } else if (error.isNetworkError) {
          errorTitle = '网络错误';
          errorDetail = '无法连接到服务器，请检查：\n1. 后端服务是否运行在端口3001\n2. 网络连接是否正常';
        } else {
          errorDetail = `服务器错误 (${error.status}): ${error.message}`;
        }
      } else if (error instanceof Error) {
        errorDetail = error.message;
      }

      toast({
        title: errorTitle,
        description: errorDetail,
        variant: 'destructive',
      });
    }
  };

  // 删除幻灯片
  const handleDeleteSlide = async (slideId: string) => {
    try {
      await slideAPI.deleteSlide(slideId);
      let nextSelectedSlideId: string | null = selectedSlideId;

      const updatedSlides = updateSlidesState((currentSlides) => {
        const updatedSlides = currentSlides.filter((slide) => slide.id !== slideId);

        if (selectedSlideId === slideId) {
          const index = currentSlides.findIndex((slide) => slide.id === slideId);
          const nextSlide = updatedSlides[index] || updatedSlides[index - 1] || null;
          nextSelectedSlideId = nextSlide?.id || null;
        }

        return updatedSlides;
      });

      // 添加到历史记录
      saveImmediate(updatedSlides, '删除幻灯片');

      if (selectedSlideId === slideId) {
        setSelectedSlideId(nextSelectedSlideId);
      }

      toast({
        title: '删除成功',
        description: '幻灯片已删除',
      });
    } catch (error) {
      console.error('删除幻灯片失败', error);
      toast({
        title: '删除失败',
        description: '无法删除幻灯片',
        variant: 'destructive',
      });
    }
  };

  // 复制幻灯片
  const handleDuplicateSlide = async (slideId: string) => {
    try {
      const slide = slidesRef.current.find((currentSlide) => currentSlide.id === slideId);
      if (!slide) return;

      const newSlide = await slideAPI.createSlide(projectId, {
        title: `${slide.content?.title || '未命名幻灯片'} (副本)`,
        components: slide.content?.components || [],
      });
      const updatedSlides = updateSlidesState((currentSlides) => [...currentSlides, newSlide]);

      // 添加到历史记录
      saveImmediate(updatedSlides, '复制幻灯片');

      setSelectedSlideId(newSlide.id);

      toast({
        title: '复制成功',
        description: '幻灯片已复制',
      });
    } catch (error) {
      console.error('复制幻灯片失败', error);
      toast({
        title: '复制失败',
        description: '无法复制幻灯片',
        variant: 'destructive',
      });
    }
  };

  // 添加组件到幻灯片
  const handleAddComponent = async (componentType: string) => {
    if (!selectedSlide) return;

    const newComponent = createComponent(componentType, {
      x: 100,
      y: 100,
    }, theme);

    await updateSlideComponents(selectedSlide.id, (currentComponents) => [
      ...currentComponents,
      newComponent,
    ]);
  };

  // 上传图片
  const handleUploadImage = async (file: File) => {
    if (!selectedSlide) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const src = e.target?.result as string;
      const newComponent = createComponent('image', { x: 100, y: 100 }, theme);
      (newComponent as any).src = src;

      await updateSlideComponents(selectedSlide.id, (currentComponents) => [
        ...currentComponents,
        newComponent as SlideComponent,
      ]);

      toast({
        title: '图片添加成功',
        description: '图片已添加到幻灯片',
      });
    };
    reader.onerror = () => {
      toast({
        title: '上传失败',
        description: '图片读取失败，请重试',
        variant: 'destructive',
      });
    };
    reader.readAsDataURL(file);
  };

  // 上传视频
  const handleUploadVideo = async (file: File) => {
    if (!selectedSlide) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const src = e.target?.result as string;
      const newComponent = createComponent('video', { x: 100, y: 100 }, theme);
      (newComponent as any).src = src;

      await updateSlideComponents(selectedSlide.id, (currentComponents) => [
        ...currentComponents,
        newComponent as SlideComponent,
      ]);

      toast({
        title: '视频添加成功',
        description: '视频已添加到幻灯片',
      });
    };
    reader.onerror = () => {
      toast({
        title: '上传失败',
        description: '视频读取失败，请重试',
        variant: 'destructive',
      });
    };
    reader.readAsDataURL(file);
  };

  // 上传音频
  const handleUploadAudio = async (file: File) => {
    if (!selectedSlide) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const src = e.target?.result as string;
      const newComponent = createComponent('audio', { x: 100, y: 100 }, theme);
      (newComponent as any).src = src;

      await updateSlideComponents(selectedSlide.id, (currentComponents) => [
        ...currentComponents,
        newComponent as SlideComponent,
      ]);

      toast({
        title: '音频添加成功',
        description: '音频已添加到幻灯片',
      });
    };
    reader.onerror = () => {
      toast({
        title: '上传失败',
        description: '音频读取失败，请重试',
        variant: 'destructive',
      });
    };
    reader.readAsDataURL(file);
  };

  // 更新组件
  const handleUpdateComponent = async (componentId: string, updates: Partial<SlideComponent>) => {
    if (!selectedSlide) return;

    await updateSlideComponents(selectedSlide.id, (currentComponents) =>
      currentComponents.map((component) =>
        component.id === componentId
          ? ({ ...component, ...updates } as SlideComponent)
          : component
      )
    );
  };

  // 图层操作
  const handleLayerAction = async (action: 'bringToFront' | 'sendToBack' | 'moveUp' | 'moveDown') => {
    if (!selectedSlide || !selectedComponentId) return;

    await updateSlideComponents(selectedSlide.id, (currentComponents) => {
      const componentToMove = currentComponents.find(c => c.id === selectedComponentId);
      if (!componentToMove) return currentComponents;

      const currentZIndex = componentToMove.zIndex ?? 0;

      switch (action) {
        case 'bringToFront':
          // 找到最大的 z-index，然后设置为最大值 + 1
          const maxZ = Math.max(...currentComponents.map(c => c.zIndex ?? 0), 0);
          return currentComponents.map(c =>
            c.id === selectedComponentId ? { ...c, zIndex: maxZ + 1 } as SlideComponent : c
          );

        case 'sendToBack':
          // 找到最小的 z-index，然后设置为最小值 - 1
          const minZ = Math.min(...currentComponents.map(c => c.zIndex ?? 0), 0);
          return currentComponents.map(c =>
            c.id === selectedComponentId ? { ...c, zIndex: minZ - 1 } as SlideComponent : c
          );

        case 'moveUp':
          // 增加 z-index
          return currentComponents.map(c =>
            c.id === selectedComponentId ? { ...c, zIndex: currentZIndex + 1 } as SlideComponent : c
          );

        case 'moveDown':
          // 减少 z-index
          return currentComponents.map(c =>
            c.id === selectedComponentId ? { ...c, zIndex: currentZIndex - 1 } as SlideComponent : c
          );

        default:
          return currentComponents;
      }
    });
  };

  // 选中组件时自动切换到属性面板
  const handleSelectComponent = (componentId: string | null, addToSelection = false) => {
    if (addToSelection && componentId) {
      // Shift + 点击：添加到选择或从选择中移除
      setSelectedComponentIds((prev) => {
        if (prev.includes(componentId)) {
          return prev.filter(id => id !== componentId);
        } else {
          return [...prev, componentId];
        }
      });
      setSelectedComponentId(componentId);
    } else {
      // 普通点击：替换选择
      setSelectedComponentId(componentId);
      setSelectedComponentIds(componentId ? [componentId] : []);
    }

    if (componentId) {
      setRightPanelTab('properties');
    } else {
      // 取消选中时，返回到组件选项卡
      setRightPanelTab('components');
    }
  };

  // 框选组件
  const handleBoxSelect = (componentIds: string[]) => {
    setSelectedComponentIds(componentIds);
    if (componentIds.length > 0) {
      setSelectedComponentId(componentIds[componentIds.length - 1]);
      setRightPanelTab('properties');
    } else {
      setSelectedComponentId(null);
    }
  };

  // 删除组件
  const handleDeleteComponent = async () => {
    if (!selectedSlide) return;

    // 如果有多个选中的组件，删除所有选中的
    if (selectedComponentIds.length > 0) {
      await updateSlideComponents(selectedSlide.id, (currentComponents) =>
        currentComponents.filter((component) => !selectedComponentIds.includes(component.id))
      );

      setSelectedComponentId(null);
      setSelectedComponentIds([]);

      toast({
        title: '组件已删除',
        description: `已删除 ${selectedComponentIds.length} 个组件`,
      });
    } else if (selectedComponentId) {
      // 删除单个组件
      await updateSlideComponents(selectedSlide.id, (currentComponents) =>
        currentComponents.filter((component) => component.id !== selectedComponentId)
      );

      setSelectedComponentId(null);
      setSelectedComponentIds([]);

      toast({
        title: '组件已删除',
        description: '组件已从幻灯片中移除',
      });
    }
  };

  // 复制组件
  const handleDuplicateComponent = async () => {
    if (!selectedSlide) return;

    // 如果有多个选中的组件，复制所有选中的
    if (selectedComponentIds.length > 0) {
      const duplicatedIds: string[] = [];

      await updateSlideComponents(selectedSlide.id, (currentComponents) => {
        const newComponents = [...currentComponents];
        const offsetX = 20;
        const offsetY = 20;

        selectedComponentIds.forEach((id) => {
          const componentToDuplicate = currentComponents.find((c) => c.id === id);
          if (!componentToDuplicate) return;

          const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
          duplicatedIds.push(newId);

          const duplicatedComponent = {
            ...componentToDuplicate,
            id: newId,
            x: componentToDuplicate.x + offsetX,
            y: componentToDuplicate.y + offsetY,
            zIndex: (componentToDuplicate.zIndex ?? 0) + 1,
          } as SlideComponent;

          newComponents.push(duplicatedComponent);
        });

        toast({
          title: '组件已复制',
          description: `已复制 ${duplicatedIds.length} 个组件`,
        });

        return newComponents;
      });

      // 选中新复制的组件
      if (duplicatedIds.length > 0) {
        setSelectedComponentId(duplicatedIds[0]);
        setSelectedComponentIds(duplicatedIds);
      }
    } else if (selectedComponentId) {
      // 复制单个组件
      let duplicatedComponentId: string | null = null;

      await updateSlideComponents(selectedSlide.id, (currentComponents) => {
        const componentToDuplicate = currentComponents.find(
          (component) => component.id === selectedComponentId
        );

        if (!componentToDuplicate) {
          return currentComponents;
        }

        duplicatedComponentId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
        const duplicatedComponent = {
          ...componentToDuplicate,
          id: duplicatedComponentId,
          x: componentToDuplicate.x + 20,
          y: componentToDuplicate.y + 20,
        } as SlideComponent;

        toast({
          title: '组件已复制',
          description: '组件副本已添加到画布',
        });

        return [...currentComponents, duplicatedComponent];
      });

      if (duplicatedComponentId) {
        setSelectedComponentId(duplicatedComponentId);
        setSelectedComponentIds([duplicatedComponentId]);
      }
    }
  };

  // 对齐组件
  const handleAlignComponents = async (alignmentType: AlignmentType) => {
    if (!selectedSlide || selectedComponentIds.length < 2) return;

    const componentsToAlign = selectedSlide.content?.components?.filter((c) =>
      selectedComponentIds.includes(c.id)
    ) || [];

    if (componentsToAlign.length < 2) return;

    await updateSlideComponents(selectedSlide.id, (currentComponents) => {
      const alignedComponents = alignComponents(componentsToAlign, alignmentType);
      const alignedIds = new Set(alignedComponents.map((c) => c.id));

      return currentComponents.map((component) => {
        if (alignedIds.has(component.id)) {
          return alignedComponents.find((c) => c.id === component.id) || component;
        }
        return component;
      });
    });

    toast({
      title: '对齐成功',
      description: '组件已对齐',
    });
  };

  // 分布组件
  const handleDistributeComponents = async (distributionType: DistributionType) => {
    if (!selectedSlide || selectedComponentIds.length < 3) return;

    const componentsToDistribute = selectedSlide.content?.components?.filter((c) =>
      selectedComponentIds.includes(c.id)
    ) || [];

    if (componentsToDistribute.length < 3) return;

    await updateSlideComponents(selectedSlide.id, (currentComponents) => {
      const distributedComponents = distributeComponents(componentsToDistribute, distributionType);
      const distributedIds = new Set(distributedComponents.map((c) => c.id));

      return currentComponents.map((component) => {
        if (distributedIds.has(component.id)) {
          return distributedComponents.find((c) => c.id === component.id) || component;
        }
        return component;
      });
    });

    toast({
      title: '分布成功',
      description: '组件已均匀分布',
    });
  };

  // 更新幻灯片设置
  const handleUpdateSlide = async (updates: Partial<Slide>) => {
    if (!selectedSlide) return;

    try {
      // 只发送允许更新的字段
      const allowedUpdates: Parameters<typeof slideAPI.updateSlide>[1] = {};
      if (updates.content?.title !== undefined) allowedUpdates.title = updates.content.title;
      if (updates.content?.components !== undefined) allowedUpdates.components = updates.content.components;
      if (updates.content?.layout !== undefined) allowedUpdates.layout = updates.content.layout;
      if (updates.content?.theme !== undefined) allowedUpdates.theme = updates.content.theme;
      if (updates.background !== undefined) allowedUpdates.background = updates.background;
      if (updates.backgroundType !== undefined) allowedUpdates.backgroundType = updates.backgroundType;
      if (updates.backgroundPosition !== undefined) allowedUpdates.backgroundPosition = updates.backgroundPosition;
      if (updates.backgroundSize !== undefined) allowedUpdates.backgroundSize = updates.backgroundSize;
      if (updates.music !== undefined) allowedUpdates.music = updates.music;
      if (updates.musicLoop !== undefined) allowedUpdates.musicLoop = updates.musicLoop;
      if (updates.transition !== undefined) allowedUpdates.transition = typeof updates.transition === 'string' ? updates.transition : updates.transition?.type;
      if (updates.speakerNotes !== undefined) allowedUpdates.speakerNotes = updates.speakerNotes;

      const updatedSlide = await slideAPI.updateSlide(selectedSlide.id, allowedUpdates);
      updateSlidesState((currentSlides) =>
        currentSlides.map((slide) =>
          slide.id === updatedSlide.id ? updatedSlide : slide
        )
      );

      toast({
        title: '设置已更新',
        description: '幻灯片设置已保存',
      });
    } catch (error) {
      console.error('更新幻灯片失败', error);
      toast({
        title: '更新失败',
        description: '无法更新幻灯片设置',
        variant: 'destructive',
      });
    }
  };

  // 更新幻灯片组件
  const updateSlideComponents = async (
    slideId: string,
    updater: SlideComponent[] | ((currentComponents: SlideComponent[]) => SlideComponent[])
  ) => {
    let nextComponents: SlideComponent[] | null = null;

    const updatedSlides = updateSlidesState((currentSlides) =>
      currentSlides.map((slide) => {
        if (slide.id !== slideId) {
          return slide;
        }

        const currentComponents = slide.content?.components || [];
        nextComponents =
          typeof updater === 'function'
            ? (updater as (currentComponents: SlideComponent[]) => SlideComponent[])(
                currentComponents
              )
            : updater;

        return {
          ...slide,
          content: {
            ...slide.content,
            components: nextComponents,
          },
          updatedAt: new Date(),
        };
      })
    );

    // 添加到历史记录
    debouncedAddToHistory(updatedSlides, '更新组件');

    if (!nextComponents) {
      return;
    }

    const requestVersion = (slideSaveVersionRef.current[slideId] || 0) + 1;
    slideSaveVersionRef.current[slideId] = requestVersion;

    try {
      await slideAPI.updateSlide(slideId, { components: nextComponents });
    } catch (error) {
      if (slideSaveVersionRef.current[slideId] !== requestVersion) {
        return;
      }

      console.error('更新组件失败', error);
      toast({
        title: '更新失败',
        description: '无法保存组件更改',
        variant: 'destructive',
      });
      await fetchSlides();
    }
  };

  // AI 生成完成
  const handleAIGenerated = async (data: GeneratedPresentation & { templateId?: string }) => {
    try {
      setIsGenerating(true);

      // 如果 AI 生成时选择了新的模板，更新项目关联
      let activeTemplate: Template | null = null;
      let activeTemplateConfig: any = null;
      if (data.templateId && data.templateId !== project?.templateId) {
        try {
          const newTpl = await templateAPI.getTemplate(data.templateId);
          setProjectTemplate(newTpl);
          activeTemplate = newTpl;
          activeTemplateConfig = JSON.parse(newTpl.themeConfig);
        } catch (e) {
          console.error('加载新模板配置失败', e);
        }
      } else if (projectTemplate) {
        activeTemplate = projectTemplate;
        try {
          activeTemplateConfig = JSON.parse(projectTemplate.themeConfig);
        } catch (e) {}
      }

      // 如果有模板且有版式页,使用版式页创建幻灯片
      if (activeTemplate && activeTemplate.slides && activeTemplate.slides.length > 0) {
        // 遍历 AI 生成的内容和模板的版式页
        for (let i = 0; i < data.slides.length; i++) {
          const slideData = data.slides[i];
          // 选择版式页 (循环使用)
          const layoutIndex = i % activeTemplate.slides.length;
          const layout = activeTemplate.slides[layoutIndex];

          try {
            const layoutContent = JSON.parse(layout.content);
            let components = layoutContent.components || [];

            // 查找占位符并填充内容
            components = components.map((comp: any) => {
              if (comp.isPlaceholder) {
                switch (comp.placeholderRole) {
                  case 'title':
                    return { ...comp, content: slideData.title };
                  case 'subtitle':
                    return { ...comp, content: slideData.title };
                  case 'body':
                    return { ...comp, content: slideData.body };
                  case 'image':
                    // 可以在这里添加图片生成逻辑
                    return comp;
                  default:
                    return comp;
                }
              }
              return comp;
            });

            const newSlide = await slideAPI.createSlide(projectId, {
              title: layout.name,
              components,
              background: layout.background,
              backgroundType: (layout.backgroundType as any) || 'color',
              backgroundPosition: layout.backgroundPosition || undefined,
              backgroundSize: layout.backgroundSize || undefined,
            });

            updateSlidesState((currentSlides) => [...currentSlides, newSlide]);
          } catch (error) {
            console.error('使用版式创建幻灯片失败', error);
          }
        }
      } else {
        // 如果没有模板,使用原来的逻辑
        for (let i = 0; i < data.slides.length; i++) {
          const slideData = data.slides[i];
          // 调整默认坐标和尺寸，留出安全边距，并让文本框自适应居中或对齐
          const components: SlideComponent[] = [
            createComponent('title', { x: 50, y: 50 }),
            createComponent('bodyText', { x: 50, y: 150 }),
          ];

          // 设置组件内容和更合理的尺寸约束
          (components[0] as any).content = slideData.title;
          (components[0] as any).width = 860; // 预留左右各50px边距 (960 - 100)

          // 应用模板主题颜色
          if (activeTemplateConfig?.colors?.primary) {
            (components[0] as any).style = {
              ...((components[0] as any).style || {}),
              color: activeTemplateConfig.colors.primary
            };
          }

          (components[1] as any).content = slideData.body;
          (components[1] as any).width = 860;
          (components[1] as any).height = 350; // 给正文更大的高度空间

          if (activeTemplateConfig?.colors?.text) {
            (components[1] as any).style = {
              ...((components[1] as any).style || {}),
              color: activeTemplateConfig.colors.text
            };
          }

          const newSlide = await slideAPI.createSlide(projectId, {
            title: slideData.title,
            components,
            background: activeTemplateConfig?.canvas?.background,
            backgroundType: 'color',
          });

          updateSlidesState((currentSlides) => [...currentSlides, newSlide]);
        }
      }

      toast({
        title: '生成成功',
        description: `已生成 ${data.slides.length} 张幻灯片`,
      });

      setShowAIDialog(false);
    } catch (error) {
      console.error('AI 生成失败', error);
      toast({
        title: '生成失败',
        description: '无法生成幻灯片',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // 导出 HTML
  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportAPI.exportProject(projectId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project?.title || 'presentation'}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: '导出成功',
        description: '演示文稿已导出',
      });
    } catch (error) {
      console.error('导出失败', error);
      toast({
        title: '导出失败',
        description: '无法导出演示文稿',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  // 加载状态
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-cyber-darker flex items-center justify-center z-50">
        <div className="text-center">
          <div className="cyber-loader mx-auto mb-4"></div>
          <p className="text-cyan-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="h-screen flex flex-col overflow-hidden" style={{ backgroundColor: theme.colors.background }}>
      <GenerateDialog
        open={showAIDialog}
        onOpenChange={setShowAIDialog}
        onGenerated={handleAIGenerated}
      />

      {/* 版式选择对话框 */}
      {showLayoutSelector && projectTemplate && projectTemplate.slides && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="cyber-panel rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gradient mb-4">选择版式</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {projectTemplate.slides.map((slide) => (
                <div
                  key={slide.id}
                  onClick={() => handleCreateSlide(slide)}
                  className="cursor-pointer p-4 rounded-lg border-2 transition-all hover:scale-105"
                  style={{
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.muted,
                  }}
                >
                  <div className="aspect-video rounded mb-2 flex items-center justify-center text-4xl">
                    {slide.layoutType === 'cover' && '📄'}
                    {slide.layoutType === 'content' && '📝'}
                    {slide.layoutType === 'image' && '🖼️'}
                    {slide.layoutType === 'thank-you' && '🙏'}
                    {!slide.layoutType && '📄'}
                  </div>
                  <h3 className="text-sm font-medium text-center">{slide.name}</h3>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowLayoutSelector(false)}
                className="px-4 py-2 rounded border border-gray-600 hover:bg-gray-800 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setShowLayoutSelector(false);
                  handleCreateSlide();
                }}
                className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 transition-colors"
              >
                空白幻灯片
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 顶部工具栏 */}
      <header className="cyber-panel border-b px-6 py-4 flex items-center justify-between z-20" style={{ borderColor: theme.colors.border }}>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="cyber-btn cyber-btn-secondary text-sm">
            ← 返回
          </Link>

          {/* 撤销/重做按钮 */}
          <div className="flex items-center gap-2 border-l pl-4" style={{ borderColor: theme.colors.border }}>
            <button
              onClick={handleUndo}
              disabled={!canUndo}
              className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="撤销 (Ctrl+Z)"
            >
              <Undo size={16} />
            </button>
            <button
              onClick={handleRedo}
              disabled={!canRedo}
              className="p-2 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="重做 (Ctrl+Shift+Z)"
            >
              <Redo size={16} />
            </button>
          </div>

          <div>
            <h1 className="text-lg font-bold text-gradient">{project?.title}</h1>
            <p className="text-xs text-gray-500 font-mono">ID: {projectId}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowAIDialog(true)}
            disabled={isGenerating}
            className="cyber-btn cyber-btn-secondary text-sm"
          >
            {isGenerating ? '🔄 生成中...' : '🤖 AI生成'}
          </Button>

          <button
            onClick={() => setShowPresentation(true)}
            className="cyber-btn text-sm"
            disabled={slides.length === 0}
          >
            🎬 演示
          </button>

          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isExporting}
            className="cyber-btn cyber-btn-secondary text-sm"
          >
            {isExporting ? '🔄 导出中...' : '📤 导出HTML'}
          </Button>

          <Link
            href="/dashboard"
            onClick={(event) => {
              if (!confirm('确定要退出编辑吗？未保存的更改将会丢失。')) {
                event.preventDefault();
              }
            }}
            className="px-4 py-2 text-sm border border-red-900/50 text-red-400 hover:bg-red-950/50 hover:border-red-500/50 rounded transition-all"
          >
            退出
          </Link>
        </div>
      </header>

      {/* 主体内容 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧：幻灯片缩略图 */}
        <div className="w-80 border-r" style={{ borderColor: theme.colors.border }}>
          <SlideThumbnailList
            slides={slides}
            selectedSlideId={selectedSlideId}
            onSelectSlide={setSelectedSlideId}
            onCreateSlide={() => {
              if (projectTemplate && projectTemplate.slides && projectTemplate.slides.length > 0) {
                setShowLayoutSelector(true);
              } else {
                handleCreateSlide();
              }
            }}
            onDeleteSlide={handleDeleteSlide}
            onDuplicateSlide={handleDuplicateSlide}
          />
        </div>

        {/* 中间：画布编辑器 */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* 对齐工具栏 - 仅在多选组件时显示 */}
          {selectedComponentIds.length >= 2 && (
            <div className="px-4 py-2 border-b" style={{ borderColor: theme.colors.border }}>
              <AlignmentToolbar
                onAlign={handleAlignComponents}
                onDistribute={handleDistributeComponents}
                canAlign={canAlignComponents(
                  selectedSlide?.content?.components?.filter((c) => selectedComponentIds.includes(c.id)) || [],
                  'align-left'
                )}
                canDistribute={canDistributeComponents(
                  selectedSlide?.content?.components?.filter((c) => selectedComponentIds.includes(c.id)) || [],
                  'distribute-horizontal'
                )}
              />
            </div>
          )}

          <div className="flex flex-1 overflow-hidden">
            <SlideCanvas
              slide={selectedSlide}
              selectedComponentId={selectedComponentId}
              selectedComponentIds={selectedComponentIds}
              onSelectComponent={handleSelectComponent}
              onBoxSelect={handleBoxSelect}
              onUpdateComponent={handleUpdateComponent}
              onDeleteComponent={handleDeleteComponent}
            />
          </div>
        </div>

        {/* 右侧：选项卡面板 */}
        <div className="border-l flex flex-col" style={{ width: '420px', borderColor: theme.colors.border }}>
          {/* 选项卡切换 */}
          <div className="flex border-b" style={{ borderColor: theme.colors.border }}>
            {[
              { key: 'components', label: '📦 组件', value: 'components' as const },
              { key: 'properties', label: '⚙️ 属性', value: 'properties' as const },
              { key: 'slide', label: '📄 幻灯片', value: 'slide' as const },
              { key: 'theme', label: '🎨 主题', value: 'theme' as const },
              { key: 'canvas', label: '🖼️ 画布', value: 'canvas' as const },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setRightPanelTab(tab.value)}
                className={cn(
                  'flex-1 px-4 py-3 text-sm font-medium transition-all',
                  rightPanelTab === tab.value
                    ? 'text-white border-b-2'
                    : 'hover:opacity-80'
                )}
                style={rightPanelTab === tab.value ? {
                  backgroundColor: theme.colors.primary,
                  borderColor: theme.colors.secondary,
                } : {
                  color: theme.colors.foreground,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 选项卡内容 */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {rightPanelTab === 'components' && (
              <ComponentToolbar
                onAddComponent={handleAddComponent}
                onUploadImage={handleUploadImage}
                onUploadVideo={handleUploadVideo}
                onUploadAudio={handleUploadAudio}
              />
            )}
            {rightPanelTab === 'properties' && (
              <PropertyPanel
                component={selectedComponent}
                onChange={(updates) => selectedComponentId && handleUpdateComponent(selectedComponentId, updates)}
                onDelete={handleDeleteComponent}
                onDuplicate={handleDuplicateComponent}
                onLayerAction={handleLayerAction}
              />
            )}
            {rightPanelTab === 'slide' && (
              <SlideSettings
                slide={selectedSlide}
                onUpdateSlide={handleUpdateSlide}
              />
            )}
            {rightPanelTab === 'theme' && <ThemeSelector />}
            {rightPanelTab === 'canvas' && <CanvasSettings />}
          </div>
        </div>
      </div>

      {/* 底部状态栏 */}
      <footer className="cyber-panel border-t px-6 py-2 flex items-center justify-between text-xs" style={{ borderColor: theme.colors.border, color: theme.colors.foreground }}>
        <div className="flex items-center gap-4">
          <span>幻灯片: <span className="font-mono" style={{ color: theme.colors.primary }}>{slides.length}</span></span>
          <span>组件: <span className="font-mono" style={{ color: theme.colors.primary }}>{selectedSlide?.content?.components?.length || 0}</span></span>
          {selectedComponent && (
            <span>选中: <span style={{ color: theme.colors.primary }}>{selectedComponent.type}</span></span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono">{selectedSlide?.content?.title || '未命名幻灯片'}</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span>已保存</span>
          </div>
          <button
            onClick={async () => {
              const { runFullDiagnostics } = await import('@/lib/diagnostics');
              const results = await runFullDiagnostics(projectId);
              console.log('=== 诊断结果 ===', results);
              alert(
                `诊断结果:\n\n` +
                `后端连接: ${results.backend.success ? '✅ ' + results.backend.message : '❌ ' + results.backend.message}\n` +
                `认证状态: ${results.auth.authenticated ? '✅ ' + results.auth.message : '❌ ' + results.auth.message}\n` +
                `项目访问: ${results.project.hasAccess ? '✅ ' + results.project.message : '❌ ' + results.project.message}\n\n` +
                `详细信息请查看浏览器控制台 (F12)`
              );
            }}
            className="px-2 py-1 text-xs border border-cyan-900/50 text-cyan-400 hover:bg-cyan-950/50 rounded transition-all"
            title="运行诊断检查"
          >
            🔍 诊断
          </button>
        </div>
      </footer>

      {/* 演示模式 */}
      {showPresentation && (
        <PresentationMode
          slides={slides}
          startIndex={Math.max(0, slides.findIndex((slide) => slide.id === selectedSlideId))}
          onClose={() => setShowPresentation(false)}
        />
      )}
    </main>
  );
}
