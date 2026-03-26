'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ApiClientError,
  Template,
  TemplateSlide,
  templateAPI,
} from '@/lib/api';
import { SlideComponent } from '@/types/slide';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { PropertyPanel } from '@/components/editor/PropertyPanel';
import { SlideCanvas } from '@/components/editor/SlideCanvas';
import { ComponentToolbar } from '@/components/editor/ComponentToolbar';
import { createComponent } from '@/lib/component-templates';
import { ArrowLeft, Plus, Trash2, Copy, Save, Trash, Layers, Settings } from 'lucide-react';

export default function TemplateEditorPage() {
  const params = useParams<{ templateId: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const { checkAuth } = useAuthStore();
  const { theme } = useTheme();

  const templateId = typeof params.templateId === 'string' ? params.templateId : '';

  // 状态管理
  const [template, setTemplate] = useState<Template | null>(null);
  const [slides, setSlides] = useState<TemplateSlide[]>([]);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<'components' | 'properties'>('components');

  // 当前选中的版式页
  const selectedSlide = useMemo(
    () => slides.find((slide) => slide.id === selectedSlideId) || null,
    [slides, selectedSlideId]
  );

  // 解析版式页内容
  const selectedSlideComponents = useMemo(() => {
    if (!selectedSlide) return [];
    try {
      const content = JSON.parse(selectedSlide.content);
      return content.components || [];
    } catch {
      return [];
    }
  }, [selectedSlide]);

  // 当前选中的组件
  const selectedComponent = useMemo(
    () =>
      selectedSlideComponents.find((c) => c.id === selectedComponentId) || null,
    [selectedSlideComponents, selectedComponentId]
  );

  // 获取模板数据
  const fetchTemplate = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await templateAPI.getTemplate(templateId);
      setTemplate(data);
      if (data.slides && data.slides.length > 0) {
        setSlides(data.slides);
        setSelectedSlideId(data.slides[0].id);
      }
    } catch (error) {
      console.error('获取模板失败', error);
      const message = error instanceof Error ? error.message : '无法加载模板数据';
      toast({
        title: '获取模板失败',
        description: message,
        variant: 'destructive',
      });
      if (error instanceof ApiClientError && (error.status === 403 || error.status === 404)) {
        router.push('/dashboard');
      }
    } finally {
      setIsLoading(false);
    }
  }, [templateId, router, toast]);

  // 初始化
  useEffect(() => {
    const init = async () => {
      const isAuthenticated = await checkAuth();
      if (!isAuthenticated) {
        router.push('/');
        return;
      }
      await fetchTemplate();
    };

    void init();
  }, [checkAuth, router, fetchTemplate]);

  // 创建新版式页
  const handleCreateSlide = async () => {
    if (!template) return;

    try {
      const newSlide = await templateAPI.createTemplateSlide(templateId, {
        name: `版式 ${slides.length + 1}`,
        layoutType: 'custom',
        content: JSON.stringify({ components: [] }),
      });

      setSlides([...slides, newSlide]);
      setSelectedSlideId(newSlide.id);
      toast({
        title: '创建成功',
        description: '新版式页已创建',
      });
    } catch (error) {
      console.error('创建版式页失败', error);
      toast({
        title: '创建失败',
        description: '无法创建版式页',
        variant: 'destructive',
      });
    }
  };

  // 删除版式页
  const handleDeleteSlide = async (slideId: string) => {
    if (!template) return;

    try {
      await templateAPI.deleteTemplateSlide(templateId, slideId);
      const updatedSlides = slides.filter((slide) => slide.id !== slideId);
      setSlides(updatedSlides);

      if (selectedSlideId === slideId) {
        setSelectedSlideId(updatedSlides[0]?.id || null);
      }

      toast({
        title: '删除成功',
        description: '版式页已删除',
      });
    } catch (error) {
      console.error('删除版式页失败', error);
      toast({
        title: '删除失败',
        description: '无法删除版式页',
        variant: 'destructive',
      });
    }
  };

  // 添加组件到版式页
  const handleAddComponent = async (componentType: string) => {
    if (!selectedSlide || !template) return;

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
        description: '图片已添加到版式页',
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
        description: '视频已添加到版式页',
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
        description: '音频已添加到版式页',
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

  // 删除组件
  const handleDeleteComponent = async () => {
    if (!selectedSlide || !selectedComponentId) return;

    await updateSlideComponents(selectedSlide.id, (currentComponents) =>
      currentComponents.filter((component) => component.id !== selectedComponentId)
    );

    setSelectedComponentId(null);
    toast({
      title: '组件已删除',
      description: '组件已从版式中移除',
    });
  };

  // 复制组件
  const handleDuplicateComponent = async () => {
    if (!selectedSlide || !selectedComponentId) return;

    await updateSlideComponents(selectedSlide.id, (currentComponents) => {
      const componentToDuplicate = currentComponents.find(
        (component) => component.id === selectedComponentId
      );

      if (!componentToDuplicate) {
        return currentComponents;
      }

      const duplicatedComponentId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      const duplicatedComponent = {
        ...componentToDuplicate,
        id: duplicatedComponentId,
        x: componentToDuplicate.x + 20,
        y: componentToDuplicate.y + 20,
      } as SlideComponent;

      setSelectedComponentId(duplicatedComponentId);

      toast({
        title: '组件已复制',
        description: '组件副本已添加到画布',
      });

      return [...currentComponents, duplicatedComponent];
    });
  };

  // 更新版式页组件
  const updateSlideComponents = async (
    slideId: string,
    updater: SlideComponent[] | ((currentComponents: SlideComponent[]) => SlideComponent[])
  ) => {
    if (!template) return;

    const slide = slides.find((s) => s.id === slideId);
    if (!slide) return;

    try {
      const currentComponents = selectedSlideComponents || [];
      const nextComponents =
        typeof updater === 'function'
          ? (updater as (currentComponents: SlideComponent[]) => SlideComponent[])(
              currentComponents
            )
          : updater;

      const content = JSON.stringify({ components: nextComponents });

      const updatedSlide = await templateAPI.updateTemplateSlide(
        templateId,
        slideId,
        { content }
      );

      setSlides((prevSlides) =>
        prevSlides.map((s) => (s.id === slideId ? updatedSlide : s))
      );
    } catch (error) {
      console.error('更新组件失败', error);
      toast({
        title: '更新失败',
        description: '无法保存组件更改',
        variant: 'destructive',
      });
    }
  };

  // 保存模板
  const handleSaveTemplate = async () => {
    if (!template) return;

    try {
      setIsSaving(true);
      await templateAPI.updateTemplate(templateId, {
        name: template.name,
        description: template.description,
        thumbnail: template.thumbnail,
        themeConfig: template.themeConfig,
      });

      toast({
        title: '保存成功',
        description: '模板已保存',
      });
    } catch (error) {
      console.error('保存模板失败', error);
      toast({
        title: '保存失败',
        description: '无法保存模板',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // 删除模板
  const handleDeleteTemplate = async () => {
    if (!template) return;

    // 确认对话框
    const confirmed = confirm(`确定要删除模板"${template.name}"吗？此操作不可恢复。`);
    if (!confirmed) return;

    try {
      await templateAPI.deleteTemplate(templateId);

      toast({
        title: '删除成功',
        description: '模板已删除',
      });

      // 返回到模板列表页
      router.push('/templates');
    } catch (error) {
      console.error('删除模板失败', error);
      toast({
        title: '删除失败',
        description: error instanceof Error ? error.message : '无法删除模板',
        variant: 'destructive',
      });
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
      {/* 顶部工具栏 */}
      <header className="cyber-panel border-b px-6 py-4 flex items-center justify-between z-20" style={{ borderColor: theme.colors.border }}>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push('/templates')}
            className="cyber-btn cyber-btn-secondary text-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回模板列表
          </Button>

          <div>
            <h1 className="text-lg font-bold text-gradient">{template?.name}</h1>
            <p className="text-xs text-gray-500">模板编辑器</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleDeleteTemplate}
            className="cyber-btn text-sm"
            style={{ borderColor: '#ef4444', color: '#ef4444' }}
          >
            <Trash className="w-4 h-4 mr-2" />
            删除模板
          </Button>
          <Button
            variant="outline"
            onClick={handleSaveTemplate}
            disabled={isSaving}
            className="cyber-btn cyber-btn-secondary text-sm"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? '保存中...' : '保存'}
          </Button>
        </div>
      </header>

      {/* 主体内容 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧：版式页列表 */}
        <div className="w-80 border-r overflow-y-auto" style={{ borderColor: theme.colors.border }}>
          <div className="p-4 border-b" style={{ borderColor: theme.colors.border }}>
            <Button
              onClick={handleCreateSlide}
              className="w-full cyber-btn text-sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              添加版式页
            </Button>
          </div>

          <div className="p-2">
            {slides.map((slide) => (
              <div
                key={slide.id}
                onClick={() => setSelectedSlideId(slide.id)}
                className={`
                  relative p-3 mb-2 rounded cursor-pointer transition-all
                  ${selectedSlideId === slide.id ? 'ring-2' : 'hover:bg-white/5'}
                `}
                style={{
                  borderColor: selectedSlideId === slide.id ? theme.colors.primary : 'transparent',
                  backgroundColor: selectedSlideId === slide.id ? `${theme.colors.primary}20` : 'transparent',
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium mb-1">{slide.name}</h3>
                    <p className="text-xs text-gray-500">{slide.layoutType}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSlide(slide.id);
                      }}
                      className="p-1 hover:bg-red-950/50 rounded transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 中间：画布编辑器 */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {selectedSlide ? (
            <SlideCanvas
              slide={{
                id: selectedSlide.id,
                projectId: templateId,
                order: selectedSlide.order,
                schemaVersion: selectedSlide.schemaVersion,
                content: {
                  title: selectedSlide.name,
                  components: selectedSlideComponents,
                },
                background: selectedSlide.background,
                backgroundType: (selectedSlide.backgroundType as any) || 'color',
                backgroundPosition: selectedSlide.backgroundPosition || undefined,
                backgroundSize: selectedSlide.backgroundSize || undefined,
                updatedAt: new Date(selectedSlide.updatedAt),
              } as any}
              selectedComponentId={selectedComponentId}
              selectedComponentIds={selectedComponentId ? [selectedComponentId] : []}
              onSelectComponent={setSelectedComponentId}
              onBoxSelect={() => {}}
              onUpdateComponent={handleUpdateComponent}
              onDeleteComponent={handleDeleteComponent}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500">请选择或创建一个版式页</p>
            </div>
          )}
        </div>

        {/* 右侧：工具栏和属性面板 */}
        <div className="border-l flex flex-col" style={{ width: '420px', borderColor: theme.colors.border }}>
          {/* 选项卡切换 */}
          <div className="flex border-b" style={{ borderColor: theme.colors.border }}>
            <button
              onClick={() => setRightPanelTab('components')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                rightPanelTab === 'components'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <Layers className="w-4 h-4" />
              组件
            </button>
            <button
              onClick={() => setRightPanelTab('properties')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                rightPanelTab === 'properties'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <Settings className="w-4 h-4" />
              属性
            </button>
          </div>

          {/* 选项卡内容 */}
          <div className="flex-1 overflow-hidden">
            {rightPanelTab === 'components' && (
              <ComponentToolbar
                onAddComponent={handleAddComponent}
                onUploadImage={handleUploadImage}
                onUploadVideo={handleUploadVideo}
                onUploadAudio={handleUploadAudio}
              />
            )}
            {rightPanelTab === 'properties' && (
              <div className="h-full flex flex-col">
                <div className="p-4 border-b" style={{ borderColor: theme.colors.border }}>
                  <h2 className="text-sm font-medium">组件属性</h2>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {selectedComponent ? (
                    <PropertyPanel
                      component={selectedComponent}
                      onChange={(updates) => selectedComponentId && handleUpdateComponent(selectedComponentId, updates)}
                      onDelete={handleDeleteComponent}
                      onDuplicate={handleDuplicateComponent}
                      onLayerAction={() => {}}
                      isTemplateEditor={true}
                    />
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      <p>请选择一个组件</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
