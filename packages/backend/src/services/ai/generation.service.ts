/**
 * AI演示文稿生成服务
 *
 * 使用通用LLM客户端生成演示文稿
 */

import { PrismaClient } from '@prisma/client';
import type { LLMMessage } from '@/types/llm';
import { getLLMClient } from '../llm/llm-client';
import type {
  GenerateRequest,
  GenerateResponse,
  DesignStyle,
} from '@/types/ai-presentation';
import { decrypt } from '@/utils/encryption';

const prisma = new PrismaClient();

export class GenerationService {
  /**
   * 获取用户的LLM配置
   */
  private async getUserLLMConfig(userId: string, llmConfigId?: string) {
    // 如果指定了llmConfigId，从LlmConfig表获取
    if (llmConfigId) {
      const config = await prisma.llmConfig.findFirst({
        where: { id: llmConfigId, userId },
      });

      if (config) {
        return {
          apiKey: decrypt(config.apiKey),
          provider: config.provider as any,
          baseURL: config.baseURL || undefined,
          model: config.model,
        };
      }
    }

    // 否则获取用户的默认配置
    const defaultConfig = await prisma.llmConfig.findFirst({
      where: { userId, isDefault: true },
    });

    if (defaultConfig) {
      return {
        apiKey: decrypt(defaultConfig.apiKey),
        provider: defaultConfig.provider as any,
        baseURL: defaultConfig.baseURL || undefined,
        model: defaultConfig.model,
      };
    }

    // 如果没有任何配置，检查User表的旧配置（向后兼容）
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        apiKey: true,
        apiProvider: true,
        apiUrl: true,
        apiModel: true,
      },
    });

    if (user?.apiKey) {
      return {
        apiKey: decrypt(user.apiKey),
        provider: user.apiProvider as any,
        baseURL: user.apiUrl || undefined,
        model: user.apiModel || undefined,
      };
    }

    // 如果用户没有配置API密钥，使用环境变量中的默认配置
    return {
      apiKey: process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY || '',
      provider: (process.env.DEFAULT_LLM_PROVIDER as any) || 'anthropic',
      baseURL: undefined,
      model: process.env.ANTHROPIC_MODEL || process.env.OPENAI_MODEL,
    };
  }

  /**
   * 生成演示文稿
   */
  async generatePresentation(request: GenerateRequest & { userId: string }): Promise<GenerateResponse> {
    try {
      // 1. 获取设计风格
      const style = await this.getDesignStyle(request.styleId);
      if (!style) {
        return {
          slides: [],
          success: false,
          message: '设计风格不存在',
        };
      }

      // 2. 构建Prompt
      const systemPrompt = this.buildSystemPrompt(style);
      const userPrompt = this.buildUserPrompt(request, style);

      // 3. 获取用户的LLM配置
      const userConfig = await this.getUserLLMConfig(request.userId, request.llmConfigId);

      // 4. 调用LLM
      const llmClient = getLLMClient({
        provider: userConfig.provider,
        apiKey: userConfig.apiKey,
        baseURL: userConfig.baseURL,
        model: userConfig.model,
      });

      const response = await llmClient.chat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ]);

      // 4. 解析响应
      const slides = this.parseResponse(response.content);

      return {
        slides,
        success: true,
      };
    } catch (error) {
      console.error('生成演示文稿失败:', error);
      return {
        slides: [],
        success: false,
        message: error instanceof Error ? error.message : '未知错误',
      };
    }
  }

  /**
   * 编辑幻灯片
   */
  async editSlide(
    userId: string,
    slideId: string,
    instruction: string,
    currentCode: { html: string; css: string },
    annotations: any[]
  ): Promise<{ html: string; css: string; annotations: any[] } | null> {
    try {
      // 1. 构建编辑Prompt
      const systemPrompt = this.buildEditSystemPrompt();
      const userPrompt = this.buildEditUserPrompt(instruction, currentCode, annotations);

      // 2. 获取用户的LLM配置
      const userConfig = await this.getUserLLMConfig(userId);

      // 3. 调用LLM
      const llmClient = getLLMClient({
        provider: userConfig.provider,
        apiKey: userConfig.apiKey,
        baseURL: userConfig.baseURL,
        model: userConfig.model,
      });

      const response = await llmClient.chat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ]);

      // 3. 解析响应
      const result = this.parseEditResponse(response.content);

      return result;
    } catch (error) {
      console.error('编辑幻灯片失败:', error);
      return null;
    }
  }

  /**
   * 获取设计风格
   */
  private async getDesignStyle(styleId: string): Promise<DesignStyle | null> {
    const style = await prisma.designStyle.findUnique({
      where: { id: styleId },
    });

    if (!style) return null;

    // 解析JSON字段
    return {
      ...style,
      colorPalette: JSON.parse(style.colorPalette),
      typography: JSON.parse(style.typography),
      spacing: JSON.parse(style.spacing),
      effects: style.effects ? JSON.parse(style.effects) : undefined,
      examples: JSON.parse(style.examples),
    };
  }

  /**
   * 构建系统Prompt
   */
  private buildSystemPrompt(style: DesignStyle): string {
    return `你是一个世界顶级的演示文稿设计师。你擅长将用户的想法转化为美观、专业的演示文稿。

# 设计风格：${style.name}

${style.description}

## 设计规则

${style.rules}

## 视觉规范

- 色彩方案：${JSON.stringify(style.colorPalette)}
- 字体设置：${JSON.stringify(style.typography)}
- 间距规范：${JSON.stringify(style.spacing)}
${style.effects ? `- 特效：${JSON.stringify(style.effects)}` : ''}

## 你的工作

1. 理解用户的需求和场景
2. 根据设计风格生成完整的HTML/CSS代码
3. 为每个页面添加详细的注释，标注可编辑元素
4. 确保所有页面风格一致

## 返回格式

返回JSON数组，每个元素包含：
\`\`\`json
{
  "title": "页面标题",
  "html": "完整的HTML代码（不包含html/head/body标签）",
  "css": "完整的CSS代码",
  "annotations": [
    {
      "selector": "CSS选择器",
      "description": "元素描述",
      "editable": true,
      "type": "text|image|color|size|position",
      "currentValue": "当前值"
    }
  ]
}
\`\`\`

## 重要提示

- HTML代码应该是纯净的，直接插入到div中即可显示
- CSS代码应该包含所有必要的样式
- 确保所有元素都有合适的class或id，便于后续编辑
- 注释要详细，帮助用户理解每个元素的作用
`;
  }

  /**
   * 构建用户Prompt
   */
  private buildUserPrompt(request: GenerateRequest, style: DesignStyle): string {
    let prompt = `请为以下需求生成${request.slideCount}页演示文稿：\n\n`;
    prompt += `**需求描述**：${request.prompt}\n\n`;

    if (request.context) {
      if (request.context.presentationType) {
        prompt += `**演示类型**：${request.context.presentationType}\n`;
      }
      if (request.context.targetAudience) {
        prompt += `**目标受众**：${request.context.targetAudience}\n`;
      }
      if (request.context.duration) {
        prompt += `**演讲时长**：${request.context.duration}分钟\n`;
      }
    }

    prompt += `\n请按照"${style.name}"风格生成${request.slideCount}页演示文稿。`;
    prompt += `\n\n请以JSON数组格式返回，不要包含任何其他文字。`;

    return prompt;
  }

  /**
   * 构建编辑系统Prompt
   */
  private buildEditSystemPrompt(): string {
    return `你是一个前端代码编辑助手。用户会告诉你如何修改演示文稿的某页，你需要修改HTML/CSS代码。

# 你的工作

1. 理解用户的修改意图
2. 修改HTML/CSS代码
3. 确保修改不破坏整体布局
4. 更新注释

# 返回格式

\`\`\`json
{
  "html": "修改后的HTML代码",
  "css": "修改后的CSS代码",
  "annotations": "更新后的注释数组"
}
\`\`\`

请以JSON格式返回，不要包含任何其他文字。
`;
  }

  /**
   * 构建编辑用户Prompt
   */
  private buildEditUserPrompt(
    instruction: string,
    currentCode: { html: string; css: string },
    annotations: any[]
  ): string {
    let prompt = `用户要求：${instruction}\n\n`;
    prompt += `**当前HTML代码**：\n\`\`\`html\n${currentCode.html}\n\`\`\`\n\n`;
    prompt += `**当前CSS代码**：\n\`\`\`css\n${currentCode.css}\n\`\`\`\n\n`;
    prompt += `**元素注释**：\n\`\`\`json\n${JSON.stringify(annotations, null, 2)}\n\`\`\`\n\n`;
    prompt += `请根据用户要求修改代码。`;

    return prompt;
  }

  /**
   * 解析生成响应
   */
  private parseResponse(content: string): any[] {
    try {
      // 尝试直接解析JSON
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (error) {
      // 尝试提取JSON代码块
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[1]);
          return Array.isArray(parsed) ? parsed : [parsed];
        } catch {
          // 继续尝试其他方法
        }
      }

      // 尝试提取JSON（无代码块标记）
      const jsonObjectMatch = content.match(/\[[\s\S]*\]/);
      if (jsonObjectMatch) {
        try {
          return JSON.parse(jsonObjectMatch[0]);
        } catch {
          // 继续尝试其他方法
        }
      }

      console.error('无法解析LLM响应:', content);
      throw new Error('LLM返回的不是有效的JSON格式');
    }
  }

  /**
   * 解析编辑响应
   */
  private parseEditResponse(content: string): { html: string; css: string; annotations: any[] } {
    try {
      // 尝试直接解析JSON
      return JSON.parse(content);
    } catch (error) {
      // 尝试提取JSON代码块
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1]);
        } catch {
          // 继续尝试
        }
      }

      // 尝试提取JSON对象
      const jsonObjectMatch = content.match(/\{[\s\S]*\}/);
      if (jsonObjectMatch) {
        try {
          return JSON.parse(jsonObjectMatch[0]);
        } catch {
          // 失败
        }
      }

      console.error('无法解析编辑响应:', content);
      throw new Error('LLM返回的不是有效的JSON格式');
    }
  }
}

// 导出单例
export const generationService = new GenerationService();
