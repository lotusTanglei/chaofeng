/**
 * AI生成演示文稿页面
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { designStyleAPI, aiPresentationAPI, type DesignStyle } from '@/lib/api';
import { StyleCard } from '@/components/generate/StyleCard';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Loader2, Settings } from 'lucide-react';

export default function GeneratePage() {
  const router = useRouter();
  const { toast } = useToast();

  const [styles, setStyles] = useState<DesignStyle[]>([]);
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [slideCount, setSlideCount] = useState(3);
  const [targetAudience, setTargetAudience] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // 加载设计风格
  useEffect(() => {
    const loadStyles = async () => {
      try {
        const data = await designStyleAPI.getAll();
        setStyles(data);
      } catch (error) {
        console.error('加载设计风格失败:', error);
        toast({
          title: '加载失败',
          description: '无法加载设计风格',
          variant: 'destructive',
        });
      }
    };

    loadStyles();

    // 获取当前用户（从localStorage）
    const userId = localStorage.getItem('userId');
    if (userId) {
      setCurrentUserId(userId);
    }
  }, [toast]);

  const handleGenerate = async () => {
    if (!selectedStyleId) {
      toast({
        title: '请选择设计风格',
        description: '在开始之前，请选择一个设计风格',
        variant: 'destructive',
      });
      return;
    }

    if (!prompt.trim()) {
      toast({
        title: '请输入需求',
        description: '请描述你想要创建的演示文稿',
        variant: 'destructive',
      });
      return;
    }

    if (!currentUserId) {
      toast({
        title: '未登录',
        description: '请先登录后再创建演示文稿',
        variant: 'destructive',
      });
      router.push('/');
      return;
    }

    setIsGenerating(true);

    try {
      const result = await aiPresentationAPI.create({
        title: prompt.split('\n')[0].substring(0, 50), // 使用第一行作为标题
        description: prompt,
        styleId: selectedStyleId,
        userId: currentUserId,
        slides: [], // 将由AI生成
      });

      toast({
        title: '演示文稿创建成功',
        description: '正在生成幻灯片...',
      });

      // 跳转到编辑器
      setTimeout(() => {
        router.push(`/presentations/${result.id}/edit`);
      }, 1000);
    } catch (error) {
      console.error('生成失败:', error);
      const errorMessage = error instanceof Error ? error.message : '生成失败，请重试';
      toast({
        title: '生成失败',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* 头部 */}
      <div className="border-b border-white/10 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← 返回
            </button>
            <h1 className="text-2xl font-bold text-white">
              AI生成演示文稿
            </h1>
          </div>
          <Button
            onClick={() => router.push('/settings')}
            variant="outline"
            size="sm"
            className="border-white/20 text-white hover:bg-white/10"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* 步骤指示 */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold">
              1
            </div>
            <div className="w-24 h-0.5 bg-cyan-500 mx-2"></div>
            <div className="w-10 h-10 rounded-full bg-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold">
              2
            </div>
            <div className="w-24 h-0.5 bg-cyan-500/30 mx-2"></div>
            <div className="w-10 h-10 rounded-full bg-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold">
              3
            </div>
          </div>
        </div>

        {/* 主要内容 */}
        <div className="space-y-12">
          {/* 步骤1：选择设计风格 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-8 h-8 text-cyan-400" />
              <h2 className="text-2xl font-bold text-white">
                第一步：选择设计风格
              </h2>
            </div>
            <p className="text-gray-400 mb-8">
              选择一个设计风格，AI将根据这个风格生成演示文稿
            </p>

            {styles.length === 0 ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-400">加载设计风格中...</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {styles.map((style) => (
                  <StyleCard
                    key={style.id}
                    style={style}
                    selected={selectedStyleId === style.id}
                    onClick={() => setSelectedStyleId(style.id)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* 步骤2：描述你的需求 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-8 h-8 text-cyan-400" />
              <h2 className="text-2xl font-bold text-white">
                第二步：描述你的需求
              </h2>
            </div>
            <p className="text-gray-400 mb-8">
              告诉AI你想要创建什么样的演示文稿，越详细越好
            </p>

            <div className="bg-slate-900/50 backdrop-blur-sm rounded-lg border border-white/10 p-6">
              <Label htmlFor="prompt" className="text-white mb-2 block">
                需求描述
              </Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：帮我做一个产品发布会演示，3页，目标受众是投资人&#10;&#10;或者：技术分享会，介绍我们的新架构，5页"
                className="min-h-[200px] bg-slate-800 border-white/10 text-white placeholder:text-gray-500"
                rows={8}
              />
              <p className="text-sm text-gray-500 mt-2">
                提示：你可以描述演示文稿的主题、目的、目标受众、关键内容等
              </p>
            </div>
          </section>

          {/* 步骤3：设置参数 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-8 h-8 text-cyan-400" />
              <h2 className="text-2xl font-bold text-white">
                第三步：设置参数
              </h2>
            </div>
            <p className="text-gray-400 mb-8">
              调整生成参数（可选）
            </p>

            <div className="bg-slate-900/50 backdrop-blur-sm rounded-lg border border-white/10 p-6 space-y-6">
              {/* 幻灯片数量 */}
              <div>
                <Label htmlFor="slideCount" className="text-white mb-2 block">
                  幻灯片数量: {slideCount}
                </Label>
                <Input
                  id="slideCount"
                  type="range"
                  min={1}
                  max={10}
                  value={slideCount}
                  onChange={(e) => setSlideCount(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* 目标受众 */}
              <div>
                <Label htmlFor="audience" className="text-white mb-2 block">
                  目标受众（可选）
                </Label>
                <Input
                  id="audience"
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="例如：投资人、技术团队、客户"
                  className="bg-slate-800 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>

              {/* 快捷模板 */}
              <div>
                <Label className="text-white mb-2 block">快捷模板</Label>
                <div className="grid md:grid-cols-3 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPrompt('帮我做一个产品发布会演示，3页，目标受众是投资人');
                      setSlideCount(3);
                      setTargetAudience('投资人');
                    }}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    产品发布会
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPrompt('技术分享会，介绍我们的新架构，5页');
                      setSlideCount(5);
                      setTargetAudience('技术团队');
                    }}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    技术分享
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPrompt('商业提案演示，3页');
                      setSlideCount(3);
                      setTargetAudience('客户');
                    }}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    商业提案
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* 生成按钮 */}
          <div className="flex justify-center pt-8">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedStyleId || !prompt.trim()}
              size="lg"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-12 py-6 text-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  生成演示文稿
                </>
              )}
            </Button>
          </div>

          {/* 提示 */}
          <div className="bg-blue-950/30 border border-blue-500/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-3">
              💡 小贴士
            </h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>• 需求描述越详细，AI生成的效果越好</li>
              <li>• 生成过程中，你可以在编辑器中继续调整</li>
              <li>• 如果不满意，可以随时重新生成</li>
              <li>• 支持自然语言编辑："把标题改成红色"</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
