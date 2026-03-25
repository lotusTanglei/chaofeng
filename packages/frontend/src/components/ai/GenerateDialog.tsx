'use client';

import { useState } from 'react';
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
import { RichTextEditor } from '@/components/editor/RichTextEditor';
import { aiAPI, type GeneratedPresentation } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface GenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerated: (presentation: GeneratedPresentation) => void;
}

export function GenerateDialog({ open, onOpenChange, onGenerated }: GenerateDialogProps) {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState([5]);
  const [isGenerating, setIsGenerating] = useState(false);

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

    setIsGenerating(true);
    try {
      const result = await aiAPI.generatePresentation(topic.trim(), slideCount[0]);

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
              <RichTextEditor
                content={topic}
                onChange={setTopic}
                placeholder="例如：人工智能的未来发展趋势。请包含以下几点：1. 现状 2. 挑战 3. 展望..."
                className="min-h-[200px] max-h-[400px] overflow-y-auto border border-input rounded-md"
              />
            </div>
          </div>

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
            <p className="text-xs text-gray-500">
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
            disabled={isGenerating || !topic.replace(/<[^>]*>?/gm, '').trim()}
          >
            {isGenerating ? '生成中...' : '开始生成'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
