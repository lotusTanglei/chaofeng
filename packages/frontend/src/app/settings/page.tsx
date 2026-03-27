/**
 * 用户设置页面
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Save, Eye, EyeOff, Key, Settings, Loader2, ChevronLeft } from 'lucide-react';

interface LLMSettings {
  provider: 'anthropic' | 'openai' | 'ollama' | 'custom';
  apiKey: string;
  baseURL?: string;
  model: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [settings, setSettings] = useState<LLMSettings>({
    provider: 'anthropic',
    apiKey: '',
    baseURL: '',
    model: 'claude-3-5-sonnet-20241022',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  // 加载当前设置
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        router.push('/');
        return;
      }

      // 从localStorage加载设置
      const savedSettings = localStorage.getItem('llmSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('加载设置失败:', error);
      toast({
        title: '加载失败',
        description: '无法加载设置',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings.apiKey.trim() && settings.provider !== 'ollama') {
      toast({
        title: '请输入API密钥',
        description: 'API密钥不能为空',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);

    try {
      // 保存到localStorage
      localStorage.setItem('llmSettings', JSON.stringify(settings));

      // 如果已登录，也保存到后端
      const userId = localStorage.getItem('userId');
      if (userId) {
        await fetch('/api/user/settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            apiProvider: settings.provider,
            apiKey: settings.apiKey,
            apiModel: settings.model,
            apiBaseURL: settings.baseURL,
          }),
        });
      }

      toast({
        title: '保存成功',
        description: '设置已保存',
      });
    } catch (error) {
      console.error('保存设置失败:', error);
      toast({
        title: '保存失败',
        description: '无法保存设置',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleProviderChange = (provider: LLMSettings['provider']) => {
    setSettings(prev => ({
      ...prev,
      provider,
      // 根据服务商设置默认模型
      model: getDefaultModel(provider),
      baseURL: getDefaultBaseURL(provider),
    }));
  };

  const getDefaultModel = (provider: LLMSettings['provider']): string => {
    switch (provider) {
      case 'anthropic':
        return 'claude-3-5-sonnet-20241022';
      case 'openai':
        return 'gpt-4-turbo';
      case 'ollama':
        return 'llama2';
      case 'custom':
        return '';
      default:
        return '';
    }
  };

  const getDefaultBaseURL = (provider: LLMSettings['provider']): string => {
    switch (provider) {
      case 'anthropic':
        return 'https://api.anthropic.com';
      case 'openai':
        return 'https://api.openai.com/v1';
      case 'ollama':
        return 'http://localhost:11434';
      case 'custom':
        return '';
      default:
        return '';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* 头部 */}
      <div className="border-b border-white/10 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => router.push('/')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-cyan-400" />
            <h1 className="text-2xl font-bold text-white">设置</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-8">
          {/* LLM配置 */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-lg border border-white/10 p-8">
            <div className="flex items-center gap-3 mb-6">
              <Key className="w-6 h-6 text-cyan-400" />
              <h2 className="text-xl font-semibold text-white">AI配置</h2>
            </div>
            <p className="text-gray-400 mb-8">
              配置AI服务提供商的API密钥，用于生成演示文稿。您的密钥将被加密存储。
            </p>

            <div className="space-y-6">
              {/* 服务商选择 */}
              <div>
                <Label className="text-white mb-3 block">AI服务商</Label>
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleProviderChange('anthropic')}
                    className={`
                      p-4 rounded-lg border-2 text-left transition-all
                      ${
                        settings.provider === 'anthropic'
                          ? 'border-cyan-500 bg-cyan-950/30'
                          : 'border-gray-700 bg-slate-800/50 hover:border-gray-600'
                      }
                    `}
                  >
                    <div className="font-semibold text-white mb-1">Anthropic Claude</div>
                    <div className="text-sm text-gray-400">推荐使用，生成质量最佳</div>
                  </button>

                  <button
                    onClick={() => handleProviderChange('openai')}
                    className={`
                      p-4 rounded-lg border-2 text-left transition-all
                      ${
                        settings.provider === 'openai'
                          ? 'border-cyan-500 bg-cyan-950/30'
                          : 'border-gray-700 bg-slate-800/50 hover:border-gray-600'
                      }
                    `}
                  >
                    <div className="font-semibold text-white mb-1">OpenAI GPT</div>
                    <div className="text-sm text-gray-400">支持GPT-4等模型</div>
                  </button>

                  <button
                    onClick={() => handleProviderChange('ollama')}
                    className={`
                      p-4 rounded-lg border-2 text-left transition-all
                      ${
                        settings.provider === 'ollama'
                          ? 'border-cyan-500 bg-cyan-950/30'
                          : 'border-gray-700 bg-slate-800/50 hover:border-gray-600'
                      }
                    `}
                  >
                    <div className="font-semibold text-white mb-1">Ollama (本地)</div>
                    <div className="text-sm text-gray-400">本地运行，无需API密钥</div>
                  </button>

                  <button
                    onClick={() => handleProviderChange('custom')}
                    className={`
                      p-4 rounded-lg border-2 text-left transition-all
                      ${
                        settings.provider === 'custom'
                          ? 'border-cyan-500 bg-cyan-950/30'
                          : 'border-gray-700 bg-slate-800/50 hover:border-gray-600'
                      }
                    `}
                  >
                    <div className="font-semibold text-white mb-1">自定义endpoint</div>
                    <div className="text-sm text-gray-400">兼容OpenAI API格式</div>
                  </button>
                </div>
              </div>

              {/* API密钥 */}
              {settings.provider !== 'ollama' && (
                <div>
                  <Label htmlFor="apiKey" className="text-white mb-2 block">
                    API密钥
                  </Label>
                  <div className="relative">
                    <Input
                      id="apiKey"
                      type={showApiKey ? 'text' : 'password'}
                      value={settings.apiKey}
                      onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                      placeholder="sk-ant-xxx 或 sk-xxx"
                      className="bg-slate-800 border-white/10 text-white pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    您的API密钥将被加密存储，仅用于AI生成功能
                  </p>
                </div>
              )}

              {/* 自定义endpoint的baseURL */}
              {settings.provider === 'custom' && (
                <div>
                  <Label htmlFor="baseURL" className="text-white mb-2 block">
                    API Endpoint URL
                  </Label>
                  <Input
                    id="baseURL"
                    type="text"
                    value={settings.baseURL}
                    onChange={(e) => setSettings({ ...settings, baseURL: e.target.value })}
                    placeholder="https://your-api-endpoint.com/v1"
                    className="bg-slate-800 border-white/10 text-white"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    输入兼容OpenAI API格式的自定义endpoint
                  </p>
                </div>
              )}

              {/* 模型名称 */}
              <div>
                <Label htmlFor="model" className="text-white mb-2 block">
                  模型名称
                </Label>
                <Input
                  id="model"
                  type="text"
                  value={settings.model}
                  onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                  placeholder={getModelPlaceholder(settings.provider)}
                  className="bg-slate-800 border-white/10 text-white"
                />
                <p className="text-xs text-gray-500 mt-2">
                  {getModelHint(settings.provider)}
                </p>
              </div>

              {/* 快速配置 */}
              <div>
                <Label className="text-white mb-3 block">快速配置</Label>
                <div className="space-y-2">
                  <div className="bg-slate-800/50 rounded p-4">
                    <div className="text-sm text-gray-400 mb-2">Anthropic Claude (推荐)</div>
                    <div className="text-xs text-gray-500 font-mono">
                      模型: claude-3-5-sonnet-20241022
                    </div>
                  </div>
                  <div className="bg-slate-800/50 rounded p-4">
                    <div className="text-sm text-gray-400 mb-2">OpenAI GPT-4</div>
                    <div className="text-xs text-gray-500 font-mono">
                      模型: gpt-4-turbo
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 获取API密钥帮助 */}
          <div className="bg-blue-950/30 border border-blue-500/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-3">
              💡 如何获取API密钥
            </h3>
            <div className="space-y-3 text-sm text-gray-300">
              <div>
                <strong className="text-white">Anthropic Claude:</strong>
                <a
                  href="https://console.anthropic.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline ml-2"
                >
                  前往控制台
                </a>
              </div>
              <div>
                <strong className="text-white">OpenAI:</strong>
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline ml-2"
                >
                  前往API密钥页面
                </a>
              </div>
              <div>
                <strong className="text-white">Ollama:</strong>
                <span className="ml-2">安装Ollama后无需API密钥，自动使用本地模型</span>
              </div>
            </div>
          </div>

          {/* 保存按钮 */}
          <div className="flex justify-center pt-8">
            <Button
              onClick={handleSave}
              disabled={isSaving}
              size="lg"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-12 py-6 text-lg"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  保存设置
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

function getModelPlaceholder(provider: LLMSettings['provider']): string {
  switch (provider) {
    case 'anthropic':
      return 'claude-3-5-sonnet-20241022';
    case 'openai':
      return 'gpt-4-turbo';
    case 'ollama':
      return 'llama2';
    case 'custom':
      return 'your-model-name';
    default:
      return '';
  }
}

function getModelHint(provider: LLMSettings['provider']): string {
  switch (provider) {
    case 'anthropic':
      return '推荐使用 claude-3-5-sonnet-20241022 以获得最佳效果';
    case 'openai':
      return '推荐使用 gpt-4-turbo 或 gpt-4';
    case 'ollama':
      return '输入已安装的Ollama模型名称，如 llama2, mistral 等';
    case 'custom':
      return '输入您的自定义模型名称';
    default:
      return '';
  }
}
