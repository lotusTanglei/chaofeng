/**
 * LLM配置API路由
 * 支持多个AI模型配置的管理
 */

import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { encrypt, decrypt } from '../utils/encryption';
import { authenticate } from '@/utils/jwt';
import { handleUnknownError } from '@/utils/error-handler';
import { generateId } from '@/utils/id';
import axios from 'axios';

const prisma = new PrismaClient();

// Prisma client 会自动将模型名转换为 camelCase
// LLMConfig -> lLMConfig 在运行时访问

// 预设的AI提供商配置
export const PRESET_PROVIDERS = {
  anthropic: {
    name: 'Anthropic (Claude)',
    baseURL: 'https://api.anthropic.com',
    models: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
  },
  openai: {
    name: 'OpenAI',
    baseURL: 'https://api.openai.com/v1',
    models: ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'],
  },
  deepseek: {
    name: 'DeepSeek (深度求索)',
    baseURL: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-coder'],
  },
  glm: {
    name: 'GLM (智谱AI)',
    baseURL: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['glm-4-flash', 'glm-4', 'glm-5', 'glm-3-turbo'],
  },
  moonshot: {
    name: 'Moonshot (月之暗面)',
    baseURL: 'https://api.moonshot.cn/v1',
    models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  },
  qwen: {
    name: '通义千问 (阿里云)',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-turbo', 'qwen-plus', 'qwen-max'],
  },
  ollama: {
    name: 'Ollama (本地)',
    baseURL: 'http://localhost:11434/v1',
    models: ['llama3', 'llama2', 'mistral', 'codellama', 'qwen2'],
  },
  custom: {
    name: '自定义',
    baseURL: '',
    models: [],
  },
};

export async function llmConfigRoutes(fastify: FastifyInstance) {
  // 获取所有预设提供商
  fastify.get('/llm-configs/presets', {
    preHandler: authenticate,
  }, async (request, reply) => {
    return reply.send(PRESET_PROVIDERS);
  });

  // 获取用户的所有LLM配置
  fastify.get('/llm-configs', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      const configs = await prisma.lLMConfig.findMany({
        where: { userId },
        orderBy: [
          { isDefault: 'desc' },
          { createdAt: 'desc' },
        ],
      });

      // 不返回API密钥，只返回是否存在
      const safeConfigs = configs.map((config) => ({
        id: config.id,
        name: config.name,
        provider: config.provider,
        baseURL: config.baseURL,
        model: config.model,
        isDefault: config.isDefault,
        hasApiKey: !!config.apiKey,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      }));

      return reply.send(safeConfigs);
    } catch (error) {
      handleUnknownError(reply, error, '获取LLM配置失败');
    }
  });

  // 获取单个LLM配置
  fastify.get<{ Params: { id: string } }>('/llm-configs/:id', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { id } = request.params;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      const config = await prisma.lLMConfig.findFirst({
        where: { id, userId },
      });

      if (!config) {
        return reply.status(404).send({ error: '配置不存在' });
      }

      return reply.send({
        id: config.id,
        name: config.name,
        provider: config.provider,
        baseURL: config.baseURL,
        model: config.model,
        isDefault: config.isDefault,
        hasApiKey: !!config.apiKey,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      });
    } catch (error) {
      handleUnknownError(reply, error, '获取LLM配置失败');
    }
  });

  // 创建新的LLM配置
  fastify.post<{
    Body: {
      name: string;
      provider: string;
      baseURL: string;
      apiKey: string;
      model: string;
      isDefault?: boolean;
    };
  }>('/llm-configs', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { name, provider, baseURL, apiKey, model, isDefault } = request.body;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      if (!name || !provider || !apiKey || !model) {
        return reply.status(400).send({ error: '缺少必填字段' });
      }

      // 如果设为默认，先取消其他默认配置
      if (isDefault) {
        await prisma.lLMConfig.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const config = await prisma.lLMConfig.create({
        data: {
          id: generateId(),
          userId,
          name,
          provider,
          baseURL: baseURL || PRESET_PROVIDERS[provider as keyof typeof PRESET_PROVIDERS]?.baseURL || '',
          apiKey: encrypt(apiKey),
          model,
          isDefault: isDefault ?? false,
          updatedAt: new Date(),
        },
      });

      return reply.send({
        id: config.id,
        name: config.name,
        provider: config.provider,
        baseURL: config.baseURL,
        model: config.model,
        isDefault: config.isDefault,
        hasApiKey: true,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      });
    } catch (error) {
      handleUnknownError(reply, error, '创建LLM配置失败');
    }
  });

  // 更新LLM配置
  fastify.put<{
    Params: { id: string };
    Body: {
      name?: string;
      provider?: string;
      baseURL?: string;
      apiKey?: string;
      model?: string;
      isDefault?: boolean;
    };
  }>('/llm-configs/:id', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { id } = request.params;
      const { name, provider, baseURL, apiKey, model, isDefault } = request.body;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      // 检查配置是否存在且属于当前用户
      const existing = await prisma.lLMConfig.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return reply.status(404).send({ error: '配置不存在' });
      }

      // 如果设为默认，先取消其他默认配置
      if (isDefault) {
        await prisma.lLMConfig.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (provider !== undefined) updateData.provider = provider;
      if (baseURL !== undefined) updateData.baseURL = baseURL;
      if (apiKey !== undefined) updateData.apiKey = encrypt(apiKey);
      if (model !== undefined) updateData.model = model;
      if (isDefault !== undefined) updateData.isDefault = isDefault;

      const config = await prisma.lLMConfig.update({
        where: { id },
        data: updateData,
      });

      return reply.send({
        id: config.id,
        name: config.name,
        provider: config.provider,
        baseURL: config.baseURL,
        model: config.model,
        isDefault: config.isDefault,
        hasApiKey: true,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      });
    } catch (error) {
      handleUnknownError(reply, error, '更新LLM配置失败');
    }
  });

  // 设置默认配置
  fastify.put<{ Params: { id: string } }>('/llm-configs/:id/default', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { id } = request.params;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      // 检查配置是否存在且属于当前用户
      const existing = await prisma.lLMConfig.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return reply.status(404).send({ error: '配置不存在' });
      }

      // 取消其他默认配置
      await prisma.lLMConfig.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });

      // 设置当前为默认
      const config = await prisma.lLMConfig.update({
        where: { id },
        data: { isDefault: true },
      });

      return reply.send({
        id: config.id,
        isDefault: config.isDefault,
      });
    } catch (error) {
      handleUnknownError(reply, error, '设置默认配置失败');
    }
  });

  // 删除LLM配置
  fastify.delete<{ Params: { id: string } }>('/llm-configs/:id', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { id } = request.params;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      // 检查配置是否存在且属于当前用户
      const existing = await prisma.lLMConfig.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return reply.status(404).send({ error: '配置不存在' });
      }

      await prisma.lLMConfig.delete({
        where: { id },
      });

      return reply.send({ success: true });
    } catch (error) {
      handleUnknownError(reply, error, '删除LLM配置失败');
    }
  });

  // 测试LLM配置连通性
  fastify.post<{
    Params: { id: string };
  }>('/llm-configs/:id/test', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { id } = request.params;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      const config = await prisma.lLMConfig.findFirst({
        where: { id, userId },
      });

      if (!config) {
        return reply.status(404).send({ error: '配置不存在' });
      }

      // 解密API密钥
      const apiKey = decrypt(config.apiKey);

      // 根据提供商类型测试连接
      let testResult: { success: boolean; message: string; latency?: number } = {
        success: false,
        message: '测试失败',
      };

      const startTime = Date.now();

      try {
        // 对于OpenAI兼容的API，发送一个简单的请求测试
        if (['openai', 'deepseek', 'glm', 'moonshot', 'qwen', 'custom'].includes(config.provider)) {
          const response = await axios.post(
            `${config.baseURL}/chat/completions`,
            {
              model: config.model,
              messages: [{ role: 'user', content: 'Hi' }],
              max_tokens: 5,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
              },
              timeout: 15000,
            }
          );

          const latency = Date.now() - startTime;

          if (response.status === 200) {
            testResult = {
              success: true,
              message: '连接成功',
              latency,
            };
          }
        } else if (config.provider === 'anthropic') {
          // Anthropic API测试
          const response = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
              model: config.model,
              max_tokens: 5,
              messages: [{ role: 'user', content: 'Hi' }],
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
              },
              timeout: 15000,
            }
          );

          const latency = Date.now() - startTime;

          if (response.status === 200) {
            testResult = {
              success: true,
              message: '连接成功',
              latency,
            };
          }
        } else if (config.provider === 'ollama') {
          // Ollama本地测试
          const response = await axios.post(
            `${config.baseURL}/chat/completions`,
            {
              model: config.model,
              messages: [{ role: 'user', content: 'Hi' }],
              max_tokens: 5,
            },
            {
              headers: {
                'Content-Type': 'application/json',
              },
              timeout: 15000,
            }
          );

          const latency = Date.now() - startTime;

          if (response.status === 200) {
            testResult = {
              success: true,
              message: '连接成功',
              latency,
            };
          }
        } else {
          testResult = {
            success: false,
            message: '不支持的提供商类型',
          };
        }
      } catch (error: any) {
        const latency = Date.now() - startTime;

        if (error.response) {
          // API返回了错误响应
          const status = error.response.status;
          const errorData = error.response.data;

          if (status === 401 || status === 403) {
            testResult = {
              success: false,
              message: 'API密钥无效或无权限',
              latency,
            };
          } else if (status === 404) {
            testResult = {
              success: false,
              message: 'API地址不正确或模型不存在',
              latency,
            };
          } else if (status === 429) {
            testResult = {
              success: false,
              message: 'API调用频率超限',
              latency,
            };
          } else {
            testResult = {
              success: false,
              message: errorData?.error?.message || `API返回错误 (${status})`,
              latency,
            };
          }
        } else if (error.code === 'ECONNABORTED') {
          testResult = {
            success: false,
            message: '连接超时，请检查网络',
            latency,
          };
        } else if (error.code === 'ECONNREFUSED') {
          testResult = {
            success: false,
            message: '无法连接到服务器，请检查API地址',
            latency,
          };
        } else {
          testResult = {
            success: false,
            message: error.message || '连接测试失败',
            latency,
          };
        }
      }

      return reply.send(testResult);
    } catch (error) {
      handleUnknownError(reply, error, '测试连通性失败');
    }
  });

  // 临时测试（不保存配置，直接测试）
  fastify.post<{
    Body: {
      provider: string;
      baseURL: string;
      apiKey: string;
      model: string;
    };
  }>('/llm-configs/test', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request as any).user?.id;
      const { provider, baseURL, apiKey, model } = request.body;

      if (!userId) {
        return reply.status(401).send({ error: '未登录' });
      }

      if (!apiKey || !model) {
        return reply.status(400).send({ error: '缺少必填字段' });
      }

      let testResult: { success: boolean; message: string; latency?: number } = {
        success: false,
        message: '测试失败',
      };

      const startTime = Date.now();

      try {
        // 对于OpenAI兼容的API
        if (['openai', 'deepseek', 'glm', 'moonshot', 'qwen', 'custom'].includes(provider)) {
          const response = await axios.post(
            `${baseURL}/chat/completions`,
            {
              model,
              messages: [{ role: 'user', content: 'Hi' }],
              max_tokens: 5,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
              },
              timeout: 15000,
            }
          );

          const latency = Date.now() - startTime;

          if (response.status === 200) {
            testResult = { success: true, message: '连接成功', latency };
          }
        } else if (provider === 'anthropic') {
          const response = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
              model,
              max_tokens: 5,
              messages: [{ role: 'user', content: 'Hi' }],
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
              },
              timeout: 15000,
            }
          );

          const latency = Date.now() - startTime;

          if (response.status === 200) {
            testResult = { success: true, message: '连接成功', latency };
          }
        } else if (provider === 'ollama') {
          const response = await axios.post(
            `${baseURL}/chat/completions`,
            {
              model,
              messages: [{ role: 'user', content: 'Hi' }],
              max_tokens: 5,
            },
            {
              headers: { 'Content-Type': 'application/json' },
              timeout: 15000,
            }
          );

          const latency = Date.now() - startTime;

          if (response.status === 200) {
            testResult = { success: true, message: '连接成功', latency };
          }
        } else {
          testResult = { success: false, message: '不支持的提供商类型' };
        }
      } catch (error: any) {
        const latency = Date.now() - startTime;

        if (error.response) {
          const status = error.response.status;
          const errorData = error.response.data;

          if (status === 401 || status === 403) {
            testResult = { success: false, message: 'API密钥无效或无权限', latency };
          } else if (status === 404) {
            testResult = { success: false, message: 'API地址不正确或模型不存在', latency };
          } else if (status === 429) {
            testResult = { success: false, message: 'API调用频率超限', latency };
          } else {
            testResult = { success: false, message: errorData?.error?.message || `API返回错误 (${status})`, latency };
          }
        } else if (error.code === 'ECONNABORTED') {
          testResult = { success: false, message: '连接超时，请检查网络', latency };
        } else if (error.code === 'ECONNREFUSED') {
          testResult = { success: false, message: '无法连接到服务器，请检查API地址', latency };
        } else {
          testResult = { success: false, message: error.message || '连接测试失败', latency };
        }
      }

      return reply.send(testResult);
    } catch (error) {
      handleUnknownError(reply, error, '测试连通性失败');
    }
  });
}
