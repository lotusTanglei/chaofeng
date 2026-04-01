'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { aiAPI, designStyleAPI, type AIPresentation, type DesignStyle } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/auth-store';

interface GenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerated: (presentation: AIPresentation) => void;
}

export function GenerateDialog({ open, onOpenChange, onGenerated }: GenerateDialogProps) {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState([5]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [styles, setStyles] = useState<DesignStyle[]>([]);
  const [selectedStyleId, setSelectedStyleId] = useState<string>('');

  useEffect(() => {
    if (open) {
      designStyleAPI.getAll()
        .then(styleList => {
          setStyles(styleList);
          if (styleList.length > 0 && !selectedStyleId) {
            setSelectedStyleId(styleList[0].id);
          }
        })
        .catch(err => console.error('Failed to load styles in GenerateDialog:', err));
    }
  }, [open, selectedStyleId]);

  const handleGenerate = async () => {
    const plainText = topic.replace(/<[^>]*>?/gm, '').trim();
    if (!plainText) {
      toast({
        title: '请输入主题',
        description: '请输入您想要创建的演示文稿主题',
        variant: 'destructive',
      });
      return;
    }

    // 检查用户是否登录
    if (!user?.id) {
      toast({
        title: '请先登录',
        description: '您需要登录后才能生成演示文稿',
        variant: 'destructive',
      });
      onOpenChange(false);
      return;
    }

    setIsGenerating(true);
    try {
      const result = await aiAPI.generatePresentation({
        prompt: topic.trim(),
        title: plainText.slice(0, 50), // 使用主题的前50个字符作为标题
        styleId: selectedStyleId || 'default',
        slideCount: slideCount[0],
        userId: user.id,  // 传递用户ID
      });

      toast({
        title: '生成成功',
        description: `已生成包含 ${result.slides.length} 页的演示文稿`,
        variant: 'success',
      });

      onGenerated(result);
      onOpenChange(false);

      // 重置表单
      setTopic('');
      setSlideCount([5]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI 生成失败';
      toast({
        title: '生成失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>AI 生成演示文稿</DialogTitle>
          <DialogDescription>
            输入主题或详细内容，AI 将自动为您生成演示文稿大纲和内容
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="topic">演示文稿内容与要求</Label>
            <div className={isGenerating ? 'opacity-50 pointer-events-none' : ''}>
              <Textarea
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="例如：人工智能的未来发展趋势。请包含以下几点：1. 现状 2. 挑战 3. 展望..."
                className="min-h-[200px] max-h-[400px] overflow-y-auto"
                disabled={isGenerating}
              />
            </div>
          </div>

          {/* 设计风格选择区 */}
          {styles.length > 0 && (
            <div className="grid gap-2">
              <Label>应用设计风格</Label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {styles.map(style => (
                  <div
                    key={style.id}
                    onClick={() => !isGenerating && setSelectedStyleId(style.id)}
                    className={`p-2 rounded-md border text-center cursor-pointer transition-all text-xs ${
                      isGenerating ? 'opacity-50 cursor-not-allowed' : ''
                    } ${
                      selectedStyleId === style.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50 text-muted-foreground'
                    }`}
                  >
                    {style.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="slideCount">
              幻灯片页数: {slideCount[0]}
            </Label>
            <Slider
              id="slideCount"
              min={3}
              max={20}
              step={1}
              value={slideCount}
              onValueChange={setSlideCount}
              disabled={isGenerating}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              建议 5-10 页，内容更精炼
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isGenerating}
          >
            取消
          </Button>
          <Button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
          >
            {isGenerating ? '生成中...' : '开始生成'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
