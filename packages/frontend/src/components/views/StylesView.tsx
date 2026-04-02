/**
 * 风格管理视图
 */

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAppStore } from '@/stores/app-store';
import { useToast } from '@/hooks/use-toast';
import { designStyleAPI, aiAPI, type DesignStyle } from '@/lib/api';
import { MarkdownPreview } from '@/components/ui/markdown-preview';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Palette,
  Download,
  Upload,
  Loader2,
  Copy,
  Sparkles,
  Eye,
  Code,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function StylesView() {
  const { goToPresentations } = useAppStore();
  const { toast } = useToast();

  const [styles, setStyles] = useState<DesignStyle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStyle, setEditingStyle] = useState<DesignStyle | null>(null);
  const [isBeautifying, setIsBeautifying] = useState(false);
  const [rulesViewMode, setRulesViewMode] = useState<'edit' | 'preview'>('edit');

  // 表单状态
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formRules, setFormRules] = useState('');

  useEffect(() => {
    loadStyles();
  }, []);

  const loadStyles = async () => {
    try {
      const data = await designStyleAPI.getAll();
      setStyles(data);
    } catch (error) {
      console.error('加载风格失败:', error);
      toast({
        title: '加载失败',
        description: '无法加载设计风格',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (style?: DesignStyle) => {
    if (style) {
      setEditingStyle(style);
      setFormName(style.name);
      setFormDescription(style.description);
      setFormCategory(style.category);
      setFormRules(style.rules);
    } else {
      setEditingStyle(null);
      setFormName('');
      setFormDescription('');
      setFormCategory('');
      setFormRules('');
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingStyle) {
        await designStyleAPI.update(editingStyle.id, {
          name: formName,
          description: formDescription,
          category: formCategory,
          rules: formRules,
        });
        toast({ title: '保存成功', description: '风格已更新' });
      } else {
        await designStyleAPI.create({
          name: formName,
          description: formDescription,
          category: formCategory,
          rules: formRules,
          colorPalette: { primary: '#06b6d4', secondary: '#64748b', background: '#0f172a', text: '#f8fafc' },
          typography: { headingFont: 'Inter', bodyFont: 'Inter', headingSizes: [48, 36, 24], bodySize: 16 },
          spacing: { section: 64, element: 24, text: 16 },
          examples: [],
        });
        toast({ title: '创建成功', description: '新风格已创建' });
      }
      setIsDialogOpen(false);
      loadStyles();
    } catch (error) {
      console.error('保存失败:', error);
      toast({
        title: '保存失败',
        description: '无法保存风格',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确定要删除风格"${name}"吗？`)) return;

    try {
      await designStyleAPI.delete(id);
      setStyles(styles.filter((s) => s.id !== id));
      toast({ title: '删除成功', description: '风格已删除' });
    } catch (error) {
      console.error('删除失败:', error);
      toast({
        title: '删除失败',
        description: '无法删除风格',
        variant: 'destructive',
      });
    }
  };

  const handleExport = (style: DesignStyle) => {
    const exportData = JSON.stringify(style, null, 2);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${style.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const text = await file.text();
      try {
        const data = JSON.parse(text);
        await designStyleAPI.create(data);
        loadStyles();
        toast({ title: '导入成功', description: '风格已导入' });
      } catch (error) {
        console.error('导入失败:', error);
        toast({
          title: '导入失败',
          description: '文件格式不正确',
          variant: 'destructive',
        });
      }
    };
    input.click();
  };

  const handleDuplicate = async (style: DesignStyle) => {
    try {
      await designStyleAPI.create({
        ...style,
        name: `${style.name} (副本)`,
      });
      loadStyles();
      toast({ title: '复制成功', description: '风格已复制' });
    } catch (error) {
      console.error('复制失败:', error);
      toast({
        title: '复制失败',
        description: '无法复制风格',
        variant: 'destructive',
      });
    }
  };

  const handleBeautify = async () => {
    if (!formRules.trim()) {
      toast({
        title: '内容为空',
        description: '请先输入设计规则内容',
        variant: 'destructive',
      });
      return;
    }

    setIsBeautifying(true);
    try {
      const result = await aiAPI.beautifyStyleRules(formRules);
      if (result.success) {
        setFormRules(result.content);
        toast({ title: '美化成功', description: '设计规则已格式化' });
      }
    } catch (error) {
      console.error('美化失败:', error);
      toast({
        title: '美化失败',
        description: '无法美化设计规则',
        variant: 'destructive',
      });
    } finally {
      setIsBeautifying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* 头部 */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <button
            onClick={goToPresentations}
            className="text-gray-400 hover:text-white transition-colors p-1"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-semibold text-white">风格管理</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleImport}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white h-8"
          >
            <Upload className="w-3.5 h-3.5 mr-1.5" />
            导入
          </Button>
          <Button
            onClick={() => handleOpenDialog()}
            className="bg-cyan-500 hover:bg-cyan-600 h-8"
            size="sm"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            新建
          </Button>
        </div>
      </div>

      {/* 内容区 */}
      <div className="flex-1 p-5 overflow-auto">
        {styles.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <Palette className="w-10 h-10 text-gray-600" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-2">还没有设计风格</h2>
            <p className="text-sm text-gray-400 mb-5">创建你的第一个设计风格</p>
            <Button onClick={() => handleOpenDialog()} size="default" className="bg-cyan-500 hover:bg-cyan-600">
              <Plus className="w-4 h-4 mr-2" />
              创建风格
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {styles.map((style) => (
              <div
                key={style.id}
                className="group p-3 rounded-lg bg-slate-800/50 border border-white/10 hover:border-cyan-500/30 transition-all hover:shadow-lg hover:shadow-cyan-500/10"
              >
                {/* 预览 */}
                <div
                  className="aspect-[4/3] rounded-md mb-2 overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${style.colorPalette?.primary || '#06b6d4'}15, ${style.colorPalette?.secondary || '#64748b'}15)`,
                  }}
                >
                  <div className="w-full h-full flex items-center justify-center p-3">
                    <div className="text-center">
                      <div
                        className="text-lg font-bold"
                        style={{ color: style.colorPalette?.primary }}
                      >
                        Aa
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: style.colorPalette?.secondary }}
                      >
                        示例
                      </div>
                    </div>
                  </div>
                </div>

                {/* 信息 */}
                <div className="px-3 pb-2">
                  <h3 className="text-sm font-medium text-white truncate">{style.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {style.category && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-slate-700 text-gray-400">{style.category}</span>
                    )}
                  </div>
                </div>

                {style.description && (
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">{style.description}</p>
                )}

                {/* 操作 */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
                  <Button
                    onClick={() => handleOpenDialog(style)}
                    variant="ghost"
                    size="sm"
                    className="flex-1 h-7 text-xs text-gray-400 hover:text-white"
                  >
                    <Pencil className="w-3 h-3 mr-1" />
                    编辑
                  </Button>
                  <Button
                    onClick={() => handleDuplicate(style)}
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 text-xs text-gray-400 hover:text-white"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button
                    onClick={() => handleExport(style)}
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 text-xs text-gray-400 hover:text-white"
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(style.id, style.name)}
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 编辑对话框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingStyle ? '编辑风格' : '创建风格'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-white">名称</Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="风格名称"
                className="bg-slate-800 border-white/10 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">描述</Label>
              <Input
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="风格描述"
                className="bg-slate-800 border-white/10 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">分类</Label>
              <Input
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                placeholder="商务 / 科技 / 创意..."
                className="bg-slate-800 border-white/10 text-white"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-white">设计规则 (Markdown)</Label>
                <div className="flex items-center gap-2">
                  {/* 编辑/预览切换 */}
                  <div className="flex bg-slate-800 rounded-lg p-1">
                    <button
                      onClick={() => setRulesViewMode('edit')}
                      className={cn(
                        'flex items-center gap-1 px-3 py-1 rounded-md text-sm transition-colors',
                        rulesViewMode === 'edit'
                          ? 'bg-cyan-500 text-white'
                          : 'text-gray-400 hover:text-white'
                      )}
                    >
                      <Code className="w-4 h-4" />
                      编辑
                    </button>
                    <button
                      onClick={() => setRulesViewMode('preview')}
                      className={cn(
                        'flex items-center gap-1 px-3 py-1 rounded-md text-sm transition-colors',
                        rulesViewMode === 'preview'
                          ? 'bg-cyan-500 text-white'
                          : 'text-gray-400 hover:text-white'
                      )}
                    >
                      <Eye className="w-4 h-4" />
                      预览
                    </button>
                  </div>
                  {/* AI 美化按钮 */}
                  <Button
                    onClick={handleBeautify}
                    disabled={isBeautifying}
                    variant="outline"
                    size="sm"
                    className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                  >
                    {isBeautifying ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-1" />
                    )}
                    AI 美化
                  </Button>
                </div>
              </div>
              {rulesViewMode === 'edit' ? (
                <Textarea
                  value={formRules}
                  onChange={(e) => setFormRules(e.target.value)}
                  placeholder="## 布局原则&#10;- 大量留白&#10;- 内容居中..."
                  rows={12}
                  className="bg-slate-800 border-white/10 text-white font-mono text-base"
                />
              ) : (
                <div className="min-h-[300px] bg-slate-800 border border-white/10 rounded-lg p-4 overflow-auto">
                  {formRules ? (
                    <MarkdownPreview content={formRules} />
                  ) : (
                    <p className="text-gray-500 text-center py-8">暂无内容，请先编辑设计规则</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <Button
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                取消
              </Button>
              <Button
                onClick={handleSave}
                size="sm"
                className="bg-cyan-500 hover:bg-cyan-600 text-white"
              >
                保存
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
