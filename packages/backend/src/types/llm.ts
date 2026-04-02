/**
 * 通用LLM接口设计
 *
 * 支持多个LLM服务商：
 * - Anthropic Claude
 * - OpenAI (GPT-4, etc.)
 * - 本地模型 (Ollama, LM Studio)
 * - 其他兼容OpenAI API的服务
 */

// LLM服务商类型
export type LLMProvider = 'anthropic' | 'openai' | 'ollama' | 'custom' | 'deepseek' | 'glm' | 'zhipu' | 'moonshot' | 'qwen';

// 通用LLM配置
export interface LLMConfig {
  provider: LLMProvider;
  apiKey?: string;
  baseURL?: string;        // 用于自定义endpoint
  model: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

// LLM消息格式
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// LLM响应格式
export interface LLMResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// 通用LLM接口
export interface ILLMClient {
  chat(messages: LLMMessage[], options?: any): Promise<LLMResponse>;
  streamChat(messages: LLMMessage[], options?: any): AsyncIterable<string>;
}

// Anthropic Claude配置
export interface AnthropicConfig extends LLMConfig {
  provider: 'anthropic';
  apiKey: string;
  model: 'claude-3-5-sonnet-20241022' | 'claude-3-5-haiku-20241022' | 'claude-3-opus-20240229' | 'claude-3-sonnet-20240229';
  apiVersion?: string;
}

// OpenAI配置
export interface OpenAIConfig extends LLMConfig {
  provider: 'openai';
  apiKey: string;
  baseURL?: string;  // 例如：https://api.openai.com/v1
  model: 'gpt-4' | 'gpt-4-turbo' | 'gpt-3.5-turbo' | string;
}

// Ollama配置（本地模型）
export interface OllamaConfig extends LLMConfig {
  provider: 'ollama';
  baseURL: string;  // 例如：http://localhost:11434
  model: string;    // 例如：llama2, mistral, codellama
}

// 自定义配置（兼容OpenAI API格式）
export interface CustomConfig extends LLMConfig {
  provider: 'custom';
  baseURL: string;
  apiKey?: string;
  model: string;
}

// 应用程序LLM配置
export interface AppConfig {
  defaultProvider: LLMProvider;
  providers: {
    anthropic?: AnthropicConfig;
    openai?: OpenAIConfig;
    ollama?: OllamaConfig;
    custom?: CustomConfig;
  };
  // 每个功能的专用模型配置
  models: {
    generation: LLMProvider;    // 演示生成
    editing: LLMProvider;       // 代码编辑
    analysis: LLMProvider;      // 流程分析
    chat: LLMProvider;          // 聊天助手
  };
}

// 环境变量配置映射
export interface EnvLLMConfig {
  // Anthropic
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_MODEL?: string;

  // OpenAI
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_MODEL?: string;

  // Ollama
  OLLAMA_BASE_URL?: string;
  OLLAMA_MODEL?: string;

  // 自定义
  CUSTOM_LLM_BASE_URL?: string;
  CUSTOM_LLM_API_KEY?: string;
  CUSTOM_LLM_MODEL?: string;

  // 默认选择
  DEFAULT_LLM_PROVIDER?: LLMProvider;
}
