'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppStore } from '@/stores/app-store';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Cpu,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Zap,
  TestTube,
} from 'lucide-react';

// 预设提供商配置
const PRESET_PROVIDERS = [
  { value: 'anthropic', label: 'Anthropic (Claude)', baseURL: 'https://api.anthropic.com' },
  { value: 'openai', label: 'OpenAI', baseURL: 'https://api.openai.com/v1' },
  { value: 'deepseek', label: 'DeepSeek (深度求索)', baseURL: 'https://api.deepseek.com/v1' },
  { value: 'glm', label: 'GLM (智谱AI)', baseURL: 'https://open.bigmodel.cn/api/paas/v4' },
  { value: 'moonshot', label: 'Moonshot (月之暗面)', baseURL: 'https://api.moonshot.cn/v1' },
  { value: 'qwen', label: '通义千问 (阿里云)', baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1' },
  { value: 'ollama', label: 'Ollama (本地)', baseURL: 'http://localhost:11434/v1' },
  { value: 'custom', label: '自定义', baseURL: '' },
];

const DEFAULT_MODELS: Record<string, string[]> = {
  anthropic: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
  openai: ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'],
  deepseek: ['deepseek-chat', 'deepseek-coder'],
  glm: ['glm-4', 'glm-4-flash', 'glm-3-turbo'],
  moonshot: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  qwen: ['qwen-turbo', 'qwen-plus', 'qwen-max'],
  ollama: ['llama3', 'llama2', 'mistral', 'codellama', 'qwen2'],
  custom: [],
};

interface LLMConfig {
  id: string;
  name: string;
  provider: string;
  baseURL: string;
  model: string;
  isDefault: boolean;
  hasApiKey: boolean;
  createdAt: string;
  updatedAt: string;
}

export function SettingsView() {
  const { goToPresentations } = useAppStore();
  const { toast } = useToast();

  const [configs, setConfigs] = useState<LLMConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; latency?: number } | null>(null);

  const [formName, setFormName] = useState('');
  const [formProvider, setFormProvider] = useState('deepseek');
  const [formBaseURL, setFormBaseURL] = useState('https://api.deepseek.com/v1');
  const [formApiKey, setFormApiKey] = useState('');
  const [formModel, setFormModel] = useState('deepseek-chat');

  const currentModels = DEFAULT_MODELS[formProvider] || [];

  // 加载配置列表
  useEffect(() => {
    loadConfigs();
  }, []);

  async function loadConfigs() {
    try {
      setIsLoading(true);
      const response = await apiClient.get<LLMConfig[]>('/llm-configs');
      setConfigs(response.data);
    } catch (error) {
      console.error('加载配置失败:', error);
      toast({ title: '加载配置失败', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }

  function handleProviderChange(provider: string) {
    setFormProvider(provider);
    const preset = PRESET_PROVIDERS.find(p => p.value === provider);
    if (preset) {
      setFormBaseURL(preset.baseURL);
    }
    const models = DEFAULT_MODELS[provider] || [];
    if (models.length > 0) {
      setFormModel(models[0]);
    } else {
      setFormModel('');
    }
    setTestResult(null);
  }

  async function handleSetDefault(id: string) {
    try {
      await apiClient.put(`/llm-configs/${id}/default`);
      setConfigs(configs.map(c => ({ ...c, isDefault: c.id === id })));
      toast({ title: '已设为默认' });
    } catch (error) {
      toast({ title: '设置默认失败', variant: 'destructive' });
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除此配置吗？')) return;

    try {
      await apiClient.delete(`/llm-configs/${id}`);
      setConfigs(configs.filter(c => c.id !== id));
      toast({ title: '删除成功' });
    } catch (error) {
      toast({ title: '删除失败', variant: 'destructive' });
    }
  }

  async function handleTest() {
    if (!formApiKey.trim() || !formModel.trim()) {
      toast({ title: '请填写API密钥和模型', variant: 'destructive' });
      return;
    }

    try {
      setIsTesting(true);
      setTestResult(null);

      const response = await apiClient.post<{ success: boolean; message: string; latency?: number }>(
        '/llm-configs/test',
        {
          provider: formProvider,
          baseURL: formBaseURL,
          apiKey: formApiKey,
          model: formModel,
        }
      );

      setTestResult(response.data);

      if (response.data.success) {
        toast({ title: '连接测试成功', description: `延迟: ${response.data.latency}ms` });
      } else {
        toast({ title: '连接测试失败', description: response.data.message, variant: 'destructive' });
      }
    } catch (error: any) {
      const message = error.response?.data?.message || '测试失败';
      setTestResult({ success: false, message });
      toast({ title: '连接测试失败', description: message, variant: 'destructive' });
    } finally {
      setIsTesting(false);
    }
  }

  async function handleSave() {
    if (!formName.trim() || !formApiKey.trim()) {
      toast({ title: '请填写配置名称和API密钥', variant: 'destructive' });
      return;
    }

    try {
      setIsSaving(true);

      const response = await apiClient.post<LLMConfig>('/llm-configs', {
        name: formName,
        provider: formProvider,
        baseURL: formBaseURL,
        apiKey: formApiKey,
        model: formModel,
        isDefault: configs.length === 0, // 如果是第一个配置，自动设为默认
      });

      setConfigs([...configs, response.data]);
      toast({ title: '保存成功' });
      setIsAdding(false);
      resetForm();
    } catch (error: any) {
      const message = error.response?.data?.error || '保存失败';
      toast({ title: '保存失败', description: message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  }

  function resetForm() {
    setFormName('');
    setFormProvider('deepseek');
    setFormBaseURL('https://api.deepseek.com/v1');
    setFormApiKey('');
    setFormModel('deepseek-chat');
    setTestResult(null);
  }

  function getProviderLabel(provider: string) {
    return PRESET_PROVIDERS.find(p => p.value === provider)?.label || provider;
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* 头部 */}
      <div className="h-14 px-6 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-4">
          <button onClick={goToPresentations} className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-white">AI 模型配置</h1>
        </div>
        <Button onClick={() => { resetForm(); setIsAdding(true); }} className="bg-cyan-500 hover:bg-cyan-600" size="sm">
          <Plus className="w-4 h-4 mr-2" />
          添加配置
        </Button>
      </div>

      {/* 内容区 */}
      <div className="flex-1 p-6 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
        ) : configs.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-white/10">
            <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center mx-auto mb-4">
              <Cpu className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-400 mb-2">还没有配置 AI 模型</p>
            <p className="text-gray-500 text-sm mb-4">支持 DeepSeek、GLM、通义千问等国产大模型</p>
            <Button onClick={() => { resetForm(); setIsAdding(true); }} className="bg-cyan-500 hover:bg-cyan-600">
              添加第一个配置
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {configs.map((config) => (
              <div key={config.id} className="p-4 rounded-xl bg-slate-800/50 border border-white/10 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{config.name}</span>
                        {config.isDefault && (
                          <span className="px-2 py-0.5 text-xs bg-cyan-500/20 text-cyan-400 rounded">默认</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span>{getProviderLabel(config.provider)}</span>
                        <span>·</span>
                        <span>{config.model}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!config.isDefault && (
                      <button
                        onClick={() => handleSetDefault(config.id)}
                        className="p-1.5 text-gray-400 hover:text-cyan-400 transition-colors"
                        title="设为默认"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(config.id)}
                      className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 使用提示 */}
        <div className="mt-8 p-4 rounded-xl bg-slate-800/30 border border-white/5">
          <h3 className="text-sm font-medium text-gray-300 mb-2">💡 使用提示</h3>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>• DeepSeek、GLM等国产大模型使用OpenAI兼容接口，可直接接入</li>
            <li>• 添加配置后可在生成演示文稿时选择使用哪个模型</li>
            <li>• 保存前建议先测试连通性确保配置正确</li>
          </ul>
        </div>
      </div>

      {/* 添加配置面板 */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-white/10 rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-white mb-4">添加 AI 模型配置</h2>
            <div className="space-y-4">
              {/* 配置名称 */}
              <div className="space-y-2">
                <Label className="text-white">配置名称 *</Label>
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="例如：我的 DeepSeek"
                  className="bg-slate-800 border-white/10 text-white"
                />
              </div>

              {/* API 类型 */}
              <div className="space-y-2">
                <Label className="text-white">AI 模型类型</Label>
                <select
                  value={formProvider}
                  onChange={(e) => handleProviderChange(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-white/10 text-white focus:border-cyan-500 focus:outline-none"
                >
                  {PRESET_PROVIDERS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* API 地址 */}
              <div className="space-y-2">
                <Label className="text-white">API 地址</Label>
                <Input
                  value={formBaseURL}
                  onChange={(e) => setFormBaseURL(e.target.value)}
                  placeholder="API Base URL"
                  className="bg-slate-800 border-white/10 text-white"
                />
              </div>

              {/* API 密钥 */}
              <div className="space-y-2">
                <Label className="text-white">API 密钥 *</Label>
                <div className="relative">
                  <Input
                    type={showApiKey ? 'text' : 'password'}
                    value={formApiKey}
                    onChange={(e) => { setFormApiKey(e.target.value); setTestResult(null); }}
                    placeholder="sk-..."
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
              </div>

              {/* 模型名称 */}
              <div className="space-y-2">
                <Label className="text-white">模型名称</Label>
                {currentModels.length > 0 ? (
                  <select
                    value={formModel}
                    onChange={(e) => { setFormModel(e.target.value); setTestResult(null); }}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-white/10 text-white focus:border-cyan-500 focus:outline-none"
                  >
                    {currentModels.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={formModel}
                    onChange={(e) => { setFormModel(e.target.value); setTestResult(null); }}
                    placeholder="输入模型名称"
                    className="bg-slate-800 border-white/10 text-white"
                  />
                )}
              </div>

              {/* 测试结果 */}
              {testResult && (
                <div className={`p-3 rounded-lg text-sm ${testResult.success ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                  {testResult.success ? (
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      <span>连接成功</span>
                      {testResult.latency && <span className="text-gray-400">({testResult.latency}ms)</span>}
                    </div>
                  ) : (
                    <span>{testResult.message}</span>
                  )}
                </div>
              )}

              {/* 按钮组 */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handleTest}
                  disabled={isTesting || !formApiKey.trim()}
                  className="border-gray-700 text-gray-300"
                >
                  {isTesting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <TestTube className="w-4 h-4 mr-2" />
                  )}
                  测试连接
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsAdding(false)}
                    className="border-gray-700 text-gray-300"
                  >
                    取消
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-cyan-500 hover:bg-cyan-600"
                  >
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    保存
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
