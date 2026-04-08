/**
 * 通用LLM客户端工厂
 *
 * 根据配置创建不同服务商的客户端
 */

import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { ChatOpenAI } from '@langchain/openai';
import { ChatAnthropic } from '@langchain/anthropic';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import type {
  ILLMClient,
  LLMConfig,
  LLMMessage,
  LLMResponse,
  LLMProvider,
} from '@/types/llm';

/**
 * Anthropic Claude客户端
 */
class AnthropicClient implements ILLMClient {
  private client: Anthropic;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new Anthropic({
      apiKey: config.apiKey!,
      baseURL: config.baseURL,
      timeout: config.timeout || 300000, // 5 minutes default for complex generation tasks
    });
  }

  async chat(messages: LLMMessage[], options?: any): Promise<LLMResponse> {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const response = await this.client.messages.create({
      model: this.config.model,
      system: systemMessage?.content,
      messages: userMessages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      temperature: this.config.temperature ?? 0.7,
      max_tokens: this.config.maxTokens ?? 16384,
      ...options,
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    return {
      content: content.text,
      model: response.model,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }

  async *streamChat(messages: LLMMessage[], options?: any): AsyncIterable<string> {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const stream = await this.client.messages.stream({
      model: this.config.model,
      system: systemMessage?.content,
      messages: userMessages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      temperature: this.config.temperature ?? 0.7,
      max_tokens: this.config.maxTokens ?? 16384,
      ...options,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield event.delta.text;
      }
    }
  }
}

/**
 * OpenAI客户端（兼容OpenAI API格式）
 */
class OpenAIClient implements ILLMClient {
  private client: OpenAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey || 'sk-placeholder',  // 本地模型可能不需要key
      baseURL: config.baseURL,
      timeout: config.timeout || 300000, // 5 minutes default for complex generation tasks
      maxRetries: 2, // 允许一定程度的重试
    });
  }

  async chat(messages: LLMMessage[], options?: any): Promise<LLMResponse> {
    const response = await this.client.chat.completions.create({
      model: this.config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      temperature: this.config.temperature ?? 0.7,
      max_tokens: this.config.maxTokens ?? 16384,
      ...options,
    });

    const choice = response.choices[0];
    if (!choice?.message?.content) {
      throw new Error('Empty response from LLM');
    }

    return {
      content: choice.message.content,
      model: response.model,
      usage: {
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
      },
    };
  }

  async *streamChat(messages: LLMMessage[], options?: any): AsyncIterable<string> {
    // Create streaming completion with explicit type
    const stream = await this.client.chat.completions.create({
      model: this.config.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      temperature: this.config.temperature ?? 0.7,
      max_tokens: this.config.maxTokens ?? 16384,
      stream: true,
      ...options,
    }) as any;

    // Iterate over the stream
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
}

/**
 * LLM客户端工厂
 */
export class LLMClientFactory {
  private static clients: Map<string, ILLMClient> = new Map();
  private static lcModels: Map<string, BaseChatModel> = new Map();

  /**
   * 创建 LangChain 兼容的 Chat Model
   */
  static createLangChainModel(config: LLMConfig): BaseChatModel {
    // 缓存 key 包含 provider、model、apiKey 前缀和 baseURL，确保不同用户配置不会复用
    const keyPrefix = config.apiKey ? config.apiKey.substring(0, 8) : 'nokey';
    const key = `${config.provider}-${config.model}-${keyPrefix}-${config.baseURL || ''}`;

    if (this.lcModels.has(key)) {
      return this.lcModels.get(key)!;
    }

    let model: BaseChatModel;

    switch (config.provider) {
      case 'anthropic':
        model = new ChatAnthropic({
          modelName: config.model,
          anthropicApiKey: config.apiKey!,
          anthropicApiUrl: config.baseURL,
          temperature: config.temperature ?? 0.7,
          maxTokens: config.maxTokens ?? 16384,
          clientOptions: {
            timeout: config.timeout || 300000,
          },
        });
        break;

      case 'openai':
      case 'ollama':
      case 'custom':
      case 'deepseek':
      case 'glm':
      case 'moonshot':
      case 'qwen':
      case 'zhipu':
        model = new ChatOpenAI({
          modelName: config.model,
          openAIApiKey: config.apiKey || 'sk-placeholder',
          configuration: {
            baseURL: config.baseURL,
            apiKey: config.apiKey || 'sk-placeholder',
          },
          temperature: config.temperature ?? 0.7,
          maxTokens: config.maxTokens ?? 16384,
          timeout: config.timeout || 300000,
          maxRetries: 2,
        });
        break;

      default:
        console.warn(`Unknown LLM provider: ${config.provider}, treating as OpenAI-compatible`);
        model = new ChatOpenAI({
          modelName: config.model,
          openAIApiKey: config.apiKey || 'sk-placeholder',
          configuration: {
            baseURL: config.baseURL,
            apiKey: config.apiKey || 'sk-placeholder',
          },
          temperature: config.temperature ?? 0.7,
          maxTokens: config.maxTokens ?? 16384,
          timeout: config.timeout || 300000,
          maxRetries: 2,
        });
        break;
    }

    this.lcModels.set(key, model);
    return model;
  }

  /**
   * 创建LLM客户端
   */
  static create(config: LLMConfig): ILLMClient {
    const keyPrefix = config.apiKey ? config.apiKey.substring(0, 8) : 'nokey';
    const key = `${config.provider}-${config.model}-${keyPrefix}-${config.baseURL || ''}`;

    // 复用已创建的客户端
    if (this.clients.has(key)) {
      return this.clients.get(key)!;
    }

    let client: ILLMClient;

    switch (config.provider) {
      case 'anthropic':
        client = new AnthropicClient(config);
        break;

      case 'openai':
      case 'ollama':
      case 'custom':
      case 'deepseek':
      case 'glm':
      case 'moonshot':
      case 'qwen':
      case 'zhipu':
        // Ollama、DeepSeek、GLM、Moonshot、Qwen、智谱 等都兼容 OpenAI API
        client = new OpenAIClient(config);
        break;

      default:
        // 未知提供商尝试使用 OpenAI 兼容模式
        console.warn(`Unknown LLM provider: ${config.provider}, treating as OpenAI-compatible`);
        client = new OpenAIClient(config);
        break;
    }

    this.clients.set(key, client);
    return client;
  }

  /**
   * 从环境变量创建配置
   */
  static createConfigFromEnv(
    provider: LLMProvider,
    env: NodeJS.ProcessEnv = process.env
  ): LLMConfig {
    switch (provider) {
      case 'anthropic':
        return {
          provider: 'anthropic',
          apiKey: env.ANTHROPIC_API_KEY || '',
          model: env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',
          temperature: 0.7,
          maxTokens: 16384,
        };

      case 'openai':
        return {
          provider: 'openai',
          apiKey: env.OPENAI_API_KEY || '',
          baseURL: env.OPENAI_BASE_URL,
          model: env.OPENAI_MODEL || 'gpt-4-turbo',
          temperature: 0.7,
          maxTokens: 16384,
        };

      case 'ollama':
        return {
          provider: 'ollama',
          baseURL: env.OLLAMA_BASE_URL || 'http://localhost:11434',
          model: env.OLLAMA_MODEL || 'llama2',
          temperature: 0.7,
          maxTokens: 16384,
        };

      case 'custom':
        return {
          provider: 'custom',
          baseURL: env.CUSTOM_LLM_BASE_URL || '',
          apiKey: env.CUSTOM_LLM_API_KEY,
          model: env.CUSTOM_LLM_MODEL || 'default',
          temperature: 0.7,
          maxTokens: 16384,
        };

      case 'zhipu':
      case 'glm':
        return {
          provider: 'zhipu',
          apiKey: env.ZHIPU_API_KEY || env.GLM_API_KEY || '',
          baseURL: env.ZHIPU_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4/',
          model: env.ZHIPU_MODEL || 'glm-4-flash',
          temperature: 0.7,
          maxTokens: 16384,
        };

      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  /**
   * 清除缓存的客户端
   */
  static clear(): void {
    this.clients.clear();
  }
}

/**
 * 便捷函数：获取默认LLM客户端
 */
export function getDefaultLLMClient(): ILLMClient {
  const provider = (process.env.DEFAULT_LLM_PROVIDER as LLMProvider) || 'anthropic';
  const config = LLMClientFactory.createConfigFromEnv(provider);
  return LLMClientFactory.create(config);
}

/**
 * 便捷函数：为特定任务获取LLM客户端
 */
export function getLLMClientForTask(task: 'generation' | 'editing' | 'analysis' | 'chat'): ILLMClient {
  // 可以为不同任务使用不同的模型
  const taskProviderMap: Record<string, LLMProvider> = {
    generation: process.env.LLM_GENERATION_PROVIDER as LLMProvider || 'anthropic',
    editing: process.env.LLM_EDITING_PROVIDER as LLMProvider || 'anthropic',
    analysis: process.env.LLM_ANALYSIS_PROVIDER as LLMProvider || 'openai',
    chat: process.env.LLM_CHAT_PROVIDER as LLMProvider || 'anthropic',
  };

  const provider = taskProviderMap[task] || 'anthropic';
  const config = LLMClientFactory.createConfigFromEnv(provider);
  return LLMClientFactory.create(config);
}

/**
 * 便捷函数：直接使用配置对象创建LLM客户端
 */
export function getLLMClient(config: {
  provider: LLMProvider;
  apiKey: string;
  baseURL?: string;
  model?: string;
}): ILLMClient {
  const llmConfig: LLMConfig = {
    provider: config.provider,
    apiKey: config.apiKey,
    baseURL: config.baseURL,
    model: config.model || 'default',
    temperature: 0.7,
    maxTokens: 16384,
  };

  return LLMClientFactory.create(llmConfig);
}
