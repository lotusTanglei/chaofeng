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
import { Input } from '@/components/ui/input';
import { aiAPI, designStyleAPI, type AIPresentation, type DesignStyle } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/auth-store';

interface GenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerated: (presentation: AIPresentation) => void;
}

type Step = 'config' | 'outline' | 'generating';

export function GenerateDialog({ open, onOpenChange, onGenerated }: GenerateDialogProps) {
  const { toast } = useToast();
  const { user } = useAuthStore();
  
  const [step, setStep] = useState<Step>('config');
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState([5]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [styles, setStyles] = useState<DesignStyle[]>([]);
  const [selectedStyleId, setSelectedStyleId] = useState<string>('');
  
  const [outline, setOutline] = useState<Array<{ title: string; description: string }>>([]);
  const [progress, setProgress] = useState<{ current: number; total: number; currentTitle: string } | null>(null);

  useEffect(() => {
    if (open) {
      setStep('config');
      setIsGenerating(false);
      setProgress(null);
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

  const handleGenerateOutline = async () => {
    const plainText = topic.replace(/<[^>]*>?/gm, '').trim();
    if (!plainText) {
      toast({
        title: '请输入主题',
        description: '请输入您想要创建的演示文稿主题',
        variant: 'destructive',
      });
      return;
    }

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
      const result = await aiAPI.generateOutline({
        prompt: topic.trim(),
        styleId: selectedStyleId || 'default',
        slideCount: slideCount[0],
      });

      if (result.success && result.outline) {
        setOutline(result.outline);
        setStep('outline');
      } else {
        throw new Error('获取大纲失败');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '大纲生成失败';
      toast({
        title: '生成大纲失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGeneratePresentation = async () => {
    setIsGenerating(true);
    setStep('generating');
    setProgress(null);
    try {
      const plainText = topic.replace(/<[^>]*>?/gm, '').trim();
      const result = await aiAPI.generatePresentation({
        prompt: topic.trim(),
        title: plainText.slice(0, 50),
        styleId: selectedStyleId || 'default',
        slideCount: slideCount[0],
        userId: user?.id,
        outline,
      }, (current, total, currentTitle) => {
        setProgress({ current, total, currentTitle });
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
      setOutline([]);
      setStep('config');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI 生成失败';
      toast({
        title: '生成失败',
        description: message,
        variant: 'destructive',
      });
      setStep('outline'); // 如果失败，退回大纲编辑界面
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOutlineChange = (index: number, field: 'title' | 'description', value: string) => {
    const newOutline = [...outline];
    newOutline[index] = { ...newOutline[index], [field]: value };
    setOutline(newOutline);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!isGenerating) onOpenChange(val);
    }}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>AI 生成演示文稿</DialogTitle>
          <DialogDescription>
            {step === 'config' ? '输入主题或详细内容，AI 将自动为您规划大纲' : 
             step === 'outline' ? '请确认或修改AI为您生成的大纲' : 
             '正在努力生成幻灯片内容与排版，请稍候...'}
          </DialogDescription>
        </DialogHeader>

        {step === 'config' && (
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
        )}

        {step === 'outline' && (
          <div className="grid gap-4 py-4">
            {outline.map((item, index) => (
              <div key={index} className="p-3 border rounded-md bg-muted/20 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-muted-foreground w-6">#{index + 1}</span>
                  <Input 
                    value={item.title} 
                    onChange={(e) => handleOutlineChange(index, 'title', e.target.value)}
                    placeholder="页面标题"
                    className="font-medium"
                  />
                </div>
                <div className="pl-8">
                  <Textarea
                    value={item.description}
                    onChange={(e) => handleOutlineChange(index, 'description', e.target.value)}
                    placeholder="页面内容概要"
                    className="h-20 text-sm resize-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 'generating' && (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            {progress ? (
              <>
                <p className="text-sm font-medium">
                  正在生成第 {progress.current}/{progress.total} 页
                </p>
                <p className="text-sm text-muted-foreground">{progress.currentTitle}</p>
                <div className="w-full max-w-xs h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {progress.current}/{progress.total} 页完成
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">AI 正在准备生成，请稍候...</p>
            )}
          </div>
        )}

        <DialogFooter>
          {step === 'config' && (
            <>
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
                onClick={handleGenerateOutline}
                disabled={isGenerating || !topic.trim()}
              >
                {isGenerating ? '生成大纲中...' : '生成大纲'}
              </Button>
            </>
          )}

          {step === 'outline' && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('config')}
                disabled={isGenerating}
              >
                上一步
              </Button>
              <Button
                type="button"
                onClick={handleGeneratePresentation}
                disabled={isGenerating}
              >
                确认并生成幻灯片
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
