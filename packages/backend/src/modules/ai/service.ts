import OpenAI from 'openai';
import { decrypt } from '@/utils/encryption';
import { prisma } from '@/utils/db';
import { logger } from '@/utils/logger';
import { AppError, ErrorCode } from '@/errors/app-error';

export interface SlideContent {
  title: string;
  body: string;
}

export interface GeneratedPresentation {
  title: string;
  slides: SlideContent[];
}

export interface AIProvider {
  generatePresentation(topic: string, slideCount: number): Promise<GeneratedPresentation>;
}

class OpenAIProvider implements AIProvider {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, baseURL?: string, model?: string) {
    this.client = new OpenAI({ 
      apiKey,
      baseURL: baseURL || undefined,
      timeout: 300000, // 给 OpenAI SDK 设置 5 分钟超时，防止内部默认超时过短
      maxRetries: 2,   // 允许网络波动重试 2 次
    });
    this.model = model || 'gpt-4o-mini';
  }

  async generatePresentation(topic: string, slideCount: number): Promise<GeneratedPresentation> {
    try {
      const prompt = this.buildPrompt(topic, slideCount);

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content:
              '你是一个专业的幻灯片内容生成器。请根据用户提供的主题，生成一个结构清晰、内容丰富的演示文稿。每一页幻灯片应该包含一个标题和正文内容。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        // 移除 response_format 强制要求，因为有些自定义模型不支持该字段
        temperature: 0.7,
        max_tokens: 3000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, 'AI 生成失败：返回内容为空');
      }

      // 尝试提取 JSON 块（为了兼容没有 strict json mode 的模型，它们可能会加上 markdown code blocks）
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/) || content.match(/```\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : content;

      const parsed = JSON.parse(jsonString);
      return this.validateResponse(parsed);
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      logger.error('OpenAI API 调用失败', error);
      
      // Extract detailed error message from OpenAI response if available
      let errorMessage = '未知错误';
      if (error.response?.data?.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      // 处理常见的连接/网络错误
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.message?.includes('Connection error')) {
        errorMessage = '无法连接到 AI 服务，请检查 Base URL 是否正确，以及网络连接是否正常。';
      }
      
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, `AI 服务调用失败: ${errorMessage}`);
    }
  }

  private buildPrompt(topic: string, slideCount: number): string {
    return `请为主题"${topic}"生成一个包含 ${slideCount} 页的演示文稿。

要求：
1. 第一页应该是标题页，包含主题和简短介绍
2. 中间几页应该涵盖主题的主要方面
3. 最后一页应该是总结页
4. 每页内容应该简洁明了，适合演示
5. 为了在 16:9 画布中完美展示，body 内容的长度必须精简，通常不要超过 3-5 个要点，或者限制在 200 字以内，以防超出画布高度。

请按照以下 JSON 格式返回：
{
  "title": "演示文稿标题",
  "slides": [
    {
      "title": "第一页标题",
      "body": "第一页正文内容，应该是简短的要点或段落"
    },
    ...
  ]
}`;
  }

  private validateResponse(data: any): GeneratedPresentation {
    if (!data || typeof data !== 'object') {
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, 'AI 返回数据格式错误');
    }

    if (!data.title || typeof data.title !== 'string') {
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '缺少演示文稿标题');
    }

    if (!Array.isArray(data.slides) || data.slides.length === 0) {
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '缺少幻灯片内容');
    }

    for (const slide of data.slides) {
      if (!slide.title || typeof slide.title !== 'string') {
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '幻灯片缺少标题');
      }
      if (!slide.body || typeof slide.body !== 'string') {
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '幻灯片缺少正文');
      }
    }

    return data as GeneratedPresentation;
  }
}

class ClaudeProvider implements AIProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generatePresentation(topic: string, slideCount: number): Promise<GeneratedPresentation> {
    try {
      const prompt = this.buildPrompt(topic, slideCount);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 3000,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        logger.error('Claude API 错误', error);
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, 'Claude API 调用失败');
      }

      const data = await response.json() as {
        content?: Array<{
          text?: string;
        }>;
      };
      const content = data.content?.[0]?.text;

      if (!content) {
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, 'Claude 返回内容为空');
      }

      // Claude 可能会返回 markdown 代码块，需要提取 JSON
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/) || content.match(/```\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : content;
      const parsed = JSON.parse(jsonString);

      return this.validateResponse(parsed);
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Claude API 调用失败', error);
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, 'AI 服务调用失败');
    }
  }

  private buildPrompt(topic: string, slideCount: number): string {
    return `你是一个专业的幻灯片内容生成器。请为主题"${topic}"生成一个包含 ${slideCount} 页的演示文稿。

要求：
1. 第一页应该是标题页，包含主题和简短介绍
2. 中间几页应该涵盖主题的主要方面
3. 最后一页应该是总结页
4. 每页内容应该简洁明了，适合演示

请严格按照以下 JSON 格式返回，不要包含任何其他说明文字：
{
  "title": "演示文稿标题",
  "slides": [
    {
      "title": "第一页标题",
      "body": "第一页正文内容"
    },
    ...
  ]}`;
  }

  private validateResponse(data: any): GeneratedPresentation {
    if (!data || typeof data !== 'object') {
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, 'AI 返回数据格式错误');
    }

    if (!data.title || typeof data.title !== 'string') {
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '缺少演示文稿标题');
    }

    if (!Array.isArray(data.slides) || data.slides.length === 0) {
      throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '缺少幻灯片内容');
    }

    for (const slide of data.slides) {
      if (!slide.title || typeof slide.title !== 'string') {
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '幻灯片缺少标题');
      }
      if (!slide.body || typeof slide.body !== 'string') {
        throw new AppError(500, ErrorCode.INTERNAL_SERVER_ERROR, '幻灯片缺少正文');
      }
    }

    return data as GeneratedPresentation;
  }
}

export class AIService {
  private async getUserProvider(userId: string): Promise<AIProvider> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { apiKey: true, apiProvider: true, apiUrl: true, apiModel: true },
    });

    if (!user?.apiKey) {
      throw new AppError(400, ErrorCode.BAD_REQUEST, '请先配置 API Key');
    }

    if (!user.apiProvider) {
      throw new AppError(400, ErrorCode.BAD_REQUEST, '请先选择 AI 服务提供商');
    }

    // 解密 API Key
    const decryptedKey = decrypt(user.apiKey);

    // 根据提供商创建对应的 AI 服务
    switch (user.apiProvider) {
      case 'openai':
        return new OpenAIProvider(decryptedKey, user.apiUrl || undefined, user.apiModel || undefined);
      case 'custom':
        // Custom provider uses OpenAI compatible client
        return new OpenAIProvider(decryptedKey, user.apiUrl || undefined, user.apiModel || undefined);
      case 'claude':
        return new ClaudeProvider(decryptedKey);
      default:
        throw new AppError(400, ErrorCode.BAD_REQUEST, '不支持的 AI 服务提供商');
    }
  }

  async generatePresentation(userId: string, topic: string, slideCount: number = 5): Promise<GeneratedPresentation> {
    if (!topic || topic.trim().length === 0) {
      throw new AppError(400, ErrorCode.BAD_REQUEST, '请输入演示文稿主题');
    }

    if (slideCount < 3 || slideCount > 20) {
      throw new AppError(400, ErrorCode.BAD_REQUEST, '幻灯片页数应在 3-20 页之间');
    }

    const provider = await this.getUserProvider(userId);
    logger.info(`开始为用户 ${userId} 生成演示文稿，主题: ${topic}, 页数: ${slideCount}`);

    const result = await provider.generatePresentation(topic, slideCount);

    logger.info(`演示文稿生成成功，共 ${result.slides.length} 页`);
    return result;
  }
}

export const aiService = new AIService();
