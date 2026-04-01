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
import { designStyleAPI, type DesignStyle } from '@/lib/api';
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
} from 'lucide-react';

export function StylesView() {
  const { goToPresentations } = useAppStore();
  const { toast } = useToast();

  const [styles, setStyles] = useState<DesignStyle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStyle, setEditingStyle] = useState<DesignStyle | null>(null);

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
      <div className="h-14 px-6 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-4">
          <button
            onClick={goToPresentations}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-white">风格管理</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleImport}
            variant="outline"
            size="sm"
            className="border-gray-700 text-gray-300"
          >
            <Upload className="w-4 h-4 mr-2" />
            导入
          </Button>
          <Button
            onClick={() => handleOpenDialog()}
            className="bg-cyan-500 hover:bg-cyan-600"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            新建风格
          </Button>
        </div>
      </div>

      {/* 内容区 */}
      <div className="flex-1 p-6 overflow-auto">
        {styles.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-6">
              <Palette className="w-12 h-12 text-gray-600" />
            </div>
            <h2 className="text-xl font-bold text-white mb-3">还没有风格</h2>
            <p className="text-gray-400 mb-6">创建你的第一个设计风格</p>
            <Button onClick={() => handleOpenDialog()} className="bg-cyan-500 hover:bg-cyan-600">
              <Plus className="w-4 h-4 mr-2" />
              创建风格
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {styles.map((style) => (
              <div
                key={style.id}
                className="p-4 rounded-xl bg-slate-800/50 border border-white/10 hover:border-cyan-500/50 transition-colors"
              >
                {/* 预览 */}
                <div
                  className="aspect-video rounded-lg mb-3 overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${style.colorPalette?.primary || '#06b6d4'}20, ${style.colorPalette?.secondary || '#64748b'}20)`,
                  }}
                >
                  <div className="w-full h-full flex items-center justify-center p-4">
                    <div className="text-center">
                      <div
                        className="text-2xl font-bold mb-1"
                        style={{ color: style.colorPalette?.primary }}
                      >
                        Aa
                      </div>
                      <div
                        className="text-sm"
                        style={{ color: style.colorPalette?.secondary }}
                      >
                        示例文本
                      </div>
                    </div>
                  </div>
                </div>

                {/* 信息 */}
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-white">{style.name}</h3>
                    <p className="text-sm text-gray-400">{style.category}</p>
                  </div>
                </div>

                <p className="text-sm text-gray-400 mb-4 line-clamp-2">{style.description}</p>

                {/* 操作 */}
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleOpenDialog(style)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-gray-700 text-gray-300"
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    onClick={() => handleDuplicate(style)}
                    variant="outline"
                    size="sm"
                    className="border-gray-700 text-gray-300"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => handleExport(style)}
                    variant="outline"
                    size="sm"
                    className="border-gray-700 text-gray-300"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(style.id, style.name)}
                    variant="outline"
                    size="sm"
                    className="border-gray-700 text-red-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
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
              <Label className="text-white">设计规则 (Markdown)</Label>
              <Textarea
                value={formRules}
                onChange={(e) => setFormRules(e.target.value)}
                placeholder="## 布局原则&#10;- 大量留白&#10;- 内容居中..."
                rows={10}
                className="bg-slate-800 border-white/10 text-white font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="border-gray-700 text-gray-300"
              >
                取消
              </Button>
              <Button
                onClick={handleSave}
                className="bg-cyan-500 hover:bg-cyan-600"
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
