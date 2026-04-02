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
      const config = await prisma.lLMConfig.findFirst({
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
    const defaultConfig = await prisma.lLMConfig.findFirst({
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
   * 生成演示文稿（逐页生成模式，避免超时和页数不准问题）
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

      // 2. 获取用户的LLM配置
      const userConfig = await this.getUserLLMConfig(request.userId, request.llmConfigId);
      const llmClient = getLLMClient({
        provider: userConfig.provider,
        apiKey: userConfig.apiKey,
        baseURL: userConfig.baseURL,
        model: userConfig.model,
      });

      console.log(`[逐页生成] 开始生成 ${request.slideCount} 页演示文稿...`);

      // 3. 第一步：生成大纲（每页的标题和内容概要）
      const outline = await this.generateOutline(request, style, llmClient);
      console.log(`[逐页生成] 大纲生成完成，共 ${outline.length} 页`);

      // 4. 第二步：逐页生成详细内容
      const slides: any[] = [];
      for (let i = 0; i < outline.length; i++) {
        console.log(`[逐页生成] 正在生成第 ${i + 1}/${outline.length} 页: ${outline[i].title}`);

        const slide = await this.generateSingleSlide(
          request,
          style,
          outline[i],
          i,
          outline.length,
          slides.slice(-2), // 传递最近 2 页作为上下文
          llmClient
        );

        slides.push(slide);
        console.log(`[逐页生成] 第 ${i + 1} 页完成`);
      }

      console.log(`[逐页生成] 全部完成，共 ${slides.length} 页`);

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
   * 生成大纲（每页的标题和内容概要）
   */
  private async generateOutline(
    request: GenerateRequest,
    style: DesignStyle,
    llmClient: any
  ): Promise<Array<{ title: string; description: string }>> {
    const systemPrompt = `你是一个演示文稿内容规划专家。你的任务是根据用户需求，为 ${request.slideCount} 页演示文稿规划内容大纲。

## 输出格式

请严格按照以下 JSON 格式输出，不要添加任何其他内容：
\`\`\`json
[
  {"title": "第1页标题", "description": "这一页要展示的核心内容，2-3句话描述"},
  {"title": "第2页标题", "description": "这一页要展示的核心内容，2-3句话描述"},
  ...
]
\`\`\`

## 要求

1. 恰好生成 ${request.slideCount} 个对象
2. 每个标题简洁有力（5-15字）
3. 描述要具体，包含这一页要展示的要点
4. 内容要有逻辑性和连贯性`;

    const userPrompt = `请为以下演示文稿规划 ${request.slideCount} 页内容大纲：

**主题**：${request.prompt}
**风格**：${style.name}

${request.context ? `
**演示类型**：${request.context.presentationType || '通用'}
**目标受众**：${request.context.targetAudience || '通用'}
**演讲时长**：${request.context.duration || 15} 分钟
` : ''}

请生成恰好 ${request.slideCount} 页的大纲。`;

    const response = await llmClient.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    // 解析 JSON 响应
    const jsonMatch = response.content.match(/```json\s*([\s\S]*?)\s*```/) ||
                      response.content.match(/\[\s*\{[\s\S]*\}\s*\]/);

    if (!jsonMatch) {
      console.error('大纲解析失败，原始响应:', response.content.substring(0, 500));
      throw new Error('无法解析大纲，请重试');
    }

    const outline = JSON.parse(jsonMatch[1] || jsonMatch[0]);

    // 确保数量正确
    if (outline.length < request.slideCount) {
      console.warn(`大纲只有 ${outline.length} 页，期望 ${request.slideCount} 页`);
    }

    return outline.slice(0, request.slideCount);
  }

  /**
   * 生成单页幻灯片
   */
  private async generateSingleSlide(
    request: GenerateRequest,
    style: DesignStyle,
    outlineItem: { title: string; description: string },
    index: number,
    total: number,
    previousSlides: any[],
    llmClient: any
  ): Promise<any> {
    const systemPrompt = this.buildSingleSlideSystemPrompt(style);
    const userPrompt = this.buildSingleSlideUserPrompt(
      request,
      outlineItem,
      index,
      total,
      previousSlides
    );

    const response = await llmClient.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    const slides = this.parseResponse(response.content);

    if (slides.length === 0) {
      throw new Error(`第 ${index + 1} 页解析失败`);
    }

    return {
      ...slides[0],
      title: outlineItem.title, // 使用大纲中的标题
    };
  }

  /**
   * 构建单页幻灯片的系统 Prompt
   */
  private buildSingleSlideSystemPrompt(style: DesignStyle): string {
    return `你是一个世界顶级的演示文稿设计师。你现在只需要生成**一页**幻灯片。

# 设计风格：${style.name}

${style.description}

## 设计规则

${style.rules}

## 视觉规范

- 色彩方案：${JSON.stringify(style.colorPalette)}
- 字体设置：${JSON.stringify(style.typography)}
- 间距规范：${JSON.stringify(style.spacing)}
${style.effects ? `- 特效：${JSON.stringify(style.effects)}` : ''}

## 你的任务

生成**恰好一页**幻灯片的 HTML/CSS 代码。

## 返回格式（XML标签）

<slide>
  <html>
    <!-- 完整的HTML代码 -->
  </html>
  <css>
    /* 完整的CSS代码 */
  </css>
  <annotations>
    <annotation>
      <selector>CSS选择器</selector>
      <description>元素描述</description>
      <editable>true</editable>
      <type>text|image|color|size</type>
      <currentValue>当前值</currentValue>
    </annotation>
  </annotations>
</slide>

## 重要提示

- 只生成一个 <slide> 标签
- HTML 代码应该是纯净的，直接插入即可显示
- 确保设计精美、有创意
`;
  }

  /**
   * 构建单页幻灯片的用户 Prompt
   */
  private buildSingleSlideUserPrompt(
    request: GenerateRequest,
    outlineItem: { title: string; description: string },
    index: number,
    total: number,
    previousSlides: any[]
  ): string {
    let prompt = `请生成演示文稿的第 ${index + 1}/${total} 页：

**标题**：${outlineItem.title}
**内容要求**：${outlineItem.description}

`;

    // 如果有之前的幻灯片，添加上下文
    if (previousSlides.length > 0) {
      prompt += `\n**之前的内容**（保持风格一致）：\n`;
      previousSlides.forEach((s, i) => {
        prompt += `- 第 ${index - previousSlides.length + i + 1} 页： ${s.title}\n`;
      });
    }

    prompt += `\n请生成恰好一个 <slide> 标签。设计要有创意，不要模板化。`;

    return prompt;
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
   * 构建系统Prompt - 使用XML标签格式，避免JSON转义问题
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

## 返回格式（使用XML标签，无需转义）

每个幻灯片使用以下XML格式：

<slide>
  <title>页面标题</title>
  <html>
    <!-- 完整的HTML代码，直接写，不需要转义 -->
  </html>
  <css>
    /* 完整的CSS代码，直接写，不需要转义 */
  </css>
  <annotations>
    <annotation>
      <selector>CSS选择器</selector>
      <description>元素描述</description>
      <editable>true</editable>
      <type>text|image|color|size</type>
      <currentValue>当前值</currentValue>
    </annotation>
    <annotation>
      <selector>另一个选择器</selector>
      <description>描述</description>
      <editable>true</editable>
      <type>text</type>
      <currentValue>值</currentValue>
    </annotation>
  </annotations>
</slide>

## 重要提示

- 使用XML标签包裹内容，HTML和CSS代码直接写，不需要任何转义
- HTML代码应该是纯净的，直接插入到div中即可显示
- CSS代码应该包含所有必要的样式
- 确保所有元素都有合适的class或id，便于后续编辑
- 每个幻灯片用一个 <slide> 标签包裹
- **【非常重要】你必须生成用户指定数量的幻灯片，如果用户要求5页，就必须输出5个<slide>标签，不能多也不能少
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

    prompt += `\n\n【严格要求】请务必生成恰好 ${request.slideCount} 个 <slide> 标签，每个 <slide> 代表一页幻灯片。
请使用XML标签格式返回，不要使用JSON格式。`;

    return prompt;
  }

  /**
   * 构建编辑系统Prompt - 使用XML标签格式
   */
  private buildEditSystemPrompt(): string {
    return `你是一个前端代码编辑助手。用户会告诉你如何修改演示文稿的某页，你需要修改HTML/CSS代码。

# 你的工作

1. 理解用户的修改意图
2. 修改HTML/CSS代码
3. 确保修改不破坏整体布局
4. 更新annotations

# 返回格式（使用XML标签，无需转义）

<result>
  <html>
    <!-- 修改后的完整HTML代码 -->
  </html>
  <css>
    /* 修改后的完整CSS代码 */
  </css>
  <annotations>
    <annotation>
      <selector>CSS选择器</selector>
      <description>元素描述</description>
      <editable>true</editable>
      <type>text|image|color|size</type>
      <currentValue>当前值</currentValue>
    </annotation>
  </annotations>
</result>

请严格按照上述XML格式返回，不要添加任何其他文字。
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
   * 解析生成响应 - 支持XML格式、分隔符格式和JSON格式
   */
  private parseResponse(content: string): any[] {
    // 首先尝试解析XML格式 (忽略大小写)
    if (content.toLowerCase().includes('<slide')) {
      return this.parseXmlFormat(content);
    }

    // 尝试解析分隔符格式（向后兼容）
    if (content.includes('===SLIDE===')) {
      return this.parseDelimiterFormat(content);
    }

    // 回退到JSON解析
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

      console.error('无法解析LLM响应:', content.substring(0, 500));
      throw new Error('LLM返回的格式无法解析，请重试');
    }
  }

  /**
   * 解析XML格式
   */
  private parseXmlFormat(content: string): any[] {
    const slides: any[] = [];

    // 使用正则提取所有 <slide> 块 (忽略大小写，允许属性)
    // 注意：大模型有时不写结束标签 </slide>，只在开头写 <slide>，这里做一下宽松匹配
    const slideRegex = /<slide[^>]*>([\s\S]*?)(?=<\/slide>|<slide[^>]*>|$)/gi;
    let match;

    while ((match = slideRegex.exec(content)) !== null) {
      const slideContent = match[1];
      const slide: any = {
        title: '',
        html: '',
        css: '',
        annotations: [],
      };

      // 提取标题
      const titleMatch = slideContent.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      if (titleMatch) {
        slide.title = titleMatch[1].trim();
      }

      // 提取HTML (容错：如果没有 <html> 标签，但有 <div>，则尝试提取 <div>...</div>)
      const htmlMatch = slideContent.match(/<html[^>]*>([\s\S]*?)<\/html>/i);
      if (htmlMatch) {
        // 清理可能的 Markdown 代码块包裹
        slide.html = htmlMatch[1].trim().replace(/^```html\s*\n/i, '').replace(/\n```$/i, '').trim();
      } else {
        // 退退退：尝试提取最外层内容（假设大模型忘了写 <html> 标签）
        const fallbackHtmlMatch = slideContent.match(/(<div[\s\S]*<\/div>)/i);
        if (fallbackHtmlMatch) {
          slide.html = fallbackHtmlMatch[1].trim();
        }
      }

      // 提取CSS
      const cssMatch = slideContent.match(/<css[^>]*>([\s\S]*?)<\/css>/i);
      if (cssMatch) {
        slide.css = cssMatch[1].trim().replace(/^```css\s*\n/i, '').replace(/\n```$/i, '').trim();
      }

      // 提取annotations
      const annotationsMatch = slideContent.match(/<annotations[^>]*>([\s\S]*?)<\/annotations>/i);
      if (annotationsMatch) {
        slide.annotations = this.parseXmlAnnotations(annotationsMatch[1]);
      }

      if (slide.html || slide.css) {
        slides.push(slide);
      }
    }

    if (slides.length === 0) {
      console.error('LLM 响应包含 <slide> 但未解析出任何有效幻灯片:', content.substring(0, 1000));
      throw new Error('未能从响应中解析出任何幻灯片');
    }

    return slides;
  }

  /**
   * 解析XML格式的annotations
   */
  private parseXmlAnnotations(content: string): any[] {
    const annotations: any[] = [];

    const annotationRegex = /<annotation>([\s\S]*?)<\/annotation>/g;
    let match;

    while ((match = annotationRegex.exec(content)) !== null) {
      const annotationContent = match[1];
      const annotation: any = {};

      const selectorMatch = annotationContent.match(/<selector>([\s\S]*?)<\/selector>/);
      if (selectorMatch) annotation.selector = selectorMatch[1].trim();

      const descMatch = annotationContent.match(/<description>([\s\S]*?)<\/description>/);
      if (descMatch) annotation.description = descMatch[1].trim();

      const editableMatch = annotationContent.match(/<editable>([\s\S]*?)<\/editable>/);
      if (editableMatch) annotation.editable = editableMatch[1].trim() === 'true';

      const typeMatch = annotationContent.match(/<type>([\s\S]*?)<\/type>/);
      if (typeMatch) annotation.type = typeMatch[1].trim();

      const valueMatch = annotationContent.match(/<currentValue>([\s\S]*?)<\/currentValue>/);
      if (valueMatch) annotation.currentValue = valueMatch[1].trim();

      if (annotation.selector) {
        annotations.push(annotation);
      }
    }

    return annotations;
  }

  /**
   * 解析分隔符格式
   */
  private parseDelimiterFormat(content: string): any[] {
    const slides: any[] = [];
    const slideBlocks = content.split('===SLIDE===').filter(s => s.trim());

    for (const block of slideBlocks) {
      const slide: any = {
        title: '',
        html: '',
        css: '',
        annotations: [],
      };

      // 提取标题
      const titleMatch = block.match(/title:\s*(.+?)(?:\n|===)/);
      if (titleMatch) {
        slide.title = titleMatch[1].trim();
      }

      // 提取HTML
      const htmlMatch = block.match(/===HTML===\n([\s\S]*?)(?====CSS===|===END===|===ANNOTATIONS===|$)/);
      if (htmlMatch) {
        slide.html = htmlMatch[1].trim();
      }

      // 提取CSS
      const cssMatch = block.match(/===CSS===\n([\s\S]*?)(?====ANNOTATIONS===|===END===|===SLIDE===|$)/);
      if (cssMatch) {
        slide.css = cssMatch[1].trim();
      }

      // 提取annotations
      const annotationsMatch = block.match(/===ANNOTATIONS===\n([\s\S]*?)(?====END===|===SLIDE===|$)/);
      if (annotationsMatch) {
        slide.annotations = this.parseAnnotations(annotationsMatch[1]);
      }

      if (slide.html || slide.css) {
        slides.push(slide);
      }
    }

    if (slides.length === 0) {
      throw new Error('未能从响应中解析出任何幻灯片');
    }

    return slides;
  }

  /**
   * 解析annotations
   */
  private parseAnnotations(content: string): any[] {
    const annotations: any[] = [];
    const blocks = content.split('---').filter(s => s.trim());

    for (const block of blocks) {
      const annotation: any = {};

      const selectorMatch = block.match(/selector:\s*(.+?)(?:\n|$)/);
      if (selectorMatch) annotation.selector = selectorMatch[1].trim();

      const descMatch = block.match(/description:\s*(.+?)(?:\n|$)/);
      if (descMatch) annotation.description = descMatch[1].trim();

      const editableMatch = block.match(/editable:\s*(true|false)/);
      if (editableMatch) annotation.editable = editableMatch[1] === 'true';

      const typeMatch = block.match(/type:\s*(.+?)(?:\n|$)/);
      if (typeMatch) annotation.type = typeMatch[1].trim();

      const valueMatch = block.match(/currentValue:\s*(.+?)(?:\n|$)/);
      if (valueMatch) annotation.currentValue = valueMatch[1].trim();

      if (annotation.selector) {
        annotations.push(annotation);
      }
    }

    return annotations;
  }

  /**
   * 解析编辑响应
   */
  private parseEditResponse(content: string): { html: string; css: string; annotations: any[] } {
    // 首先尝试XML格式
    if (content.includes('<result>')) {
      const result: any = { html: '', css: '', annotations: [] };

      const htmlMatch = content.match(/<html>([\s\S]*?)<\/html>/);
      if (htmlMatch) result.html = htmlMatch[1].trim();

      const cssMatch = content.match(/<css>([\s\S]*?)<\/css>/);
      if (cssMatch) result.css = cssMatch[1].trim();

      const annotationsMatch = content.match(/<annotations>([\s\S]*?)<\/annotations>/);
      if (annotationsMatch) result.annotations = this.parseXmlAnnotations(annotationsMatch[1]);

      return result;
    }

    // 尝试分隔符格式（向后兼容）
    if (content.includes('===HTML===')) {
      const result: any = { html: '', css: '', annotations: [] };

      const htmlMatch = content.match(/===HTML===\n([\s\S]*?)(?====CSS===|===END===|===ANNOTATIONS===|$)/);
      if (htmlMatch) result.html = htmlMatch[1].trim();

      const cssMatch = content.match(/===CSS===\n([\s\S]*?)(?====ANNOTATIONS===|===END===|$)/);
      if (cssMatch) result.css = cssMatch[1].trim();

      const annotationsMatch = content.match(/===ANNOTATIONS===\n([\s\S]*?)(?====END===|$)/);
      if (annotationsMatch) result.annotations = this.parseAnnotations(annotationsMatch[1]);

      return result;
    }

    // 回退到JSON解析
    try {
      return JSON.parse(content);
    } catch (error) {
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1]);
        } catch {
          // 继续
        }
      }

      const jsonObjectMatch = content.match(/\{[\s\S]*\}/);
      if (jsonObjectMatch) {
        try {
          return JSON.parse(jsonObjectMatch[0]);
        } catch {
          // 失败
        }
      }

      console.error('无法解析编辑响应:', content.substring(0, 500));
      throw new Error('LLM返回的格式无法解析，请重试');
    }
  }

  /**
   * 美化设计风格规则
   * 优化设计风格的 rules 字段，使其更清晰、更专业
   */
  async beautifyStyleRules(userId: string, rules: string): Promise<string> {
    try {
      const systemPrompt = `你是一个专业的演示文稿设计规则优化助手。你的任务是优化设计风格的规则文本，使其更清晰、更专业、更易于 AI 理解和执行。

## 核心原则

1. **保留原始设计意图** - 不要改变设计的核心风格和特点
2. **使用专业术语** - 使用设计领域的专业术语，提高规则的准确性
3. **结构化表达** - 使用标题、列表等方式组织规则，提高可读性
4. **具体化抽象概念** - 将模糊的描述转换为具体的数值、颜色、尺寸等
5. **补充缺失信息** - 如果规则有明显缺失，可以适当补充常见的设计规范

## 输出格式

使用 Markdown 格式，建议包含以下部分：
- 整体风格描述
- 色彩使用规范
- 字体排版规范
- 布局间距规范
- 视觉效果规范（如阴影、渐变等）
- 动画效果（如有）

## 示例

用户输入: "简约风格，蓝色为主，字体要大"
优化输出:
\`\`\`
## 整体风格
简约现代的设计风格，注重留白和视觉层次，避免过度装饰。

## 色彩规范
- 主色调：深蓝色 (#1E3A5F)，用于标题和重要元素
- 辅助色：浅蓝色 (#E8F4FD)，用于背景和高亮
- 强调色：亮蓝色 (#3B82F6)，用于按钮和交互元素
- 中性色：灰色系 (#6B7280, #9CA3AF)，用于正文和次要信息

## 字体规范
- 标题：大号加粗，建议 48px 以上
- 正文：常规字重，建议 18-24px
- 字体族：无衬线字体，优先使用系统默认

## 布局规范
- 页面边距：至少 60px
- 元素间距：24-32px
- 内容对齐：左对齐或居中对齐
\`\`\`

请直接输出优化后的规则，不要添加解释。`;

      const userPrompt = `请优化以下设计风格规则，保留原始设计意图，但使表达更专业、更具体：

${rules}`;

      const userConfig = await this.getUserLLMConfig(userId);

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

      return response.content.trim();
    } catch (error) {
      console.error('美化设计规则失败:', error);
      throw error;
    }
  }

  /**
   * 美化风格描述
   * 优化用户输入的描述，使其更清晰、更专业，但保留原始意图
   */
  async beautifyStyleDescription(userId: string, description: string): Promise<string> {
    try {
      const systemPrompt = `你是一个专业的演示文稿需求优化助手。你的任务是优化用户输入的演示文稿描述，使其更清晰、更具体、更容易被 AI 理解。

## 核心原则

1. **保留用户原始意图** - 不要改变用户想要表达的核心内容
2. **优化表达方式** - 使描述更清晰、更专业、更具体
3. **补充必要细节** - 如果用户描述模糊，可以适当补充合理的细节
4. **不要添加用户未提及的主题** - 只优化表达，不添加新内容

## 输出格式

使用简洁的 Markdown 格式，可以包括：
- 简短的背景说明
- 主要内容要点（使用列表）
- 期望的风格或效果
- 其他重要信息

## 示例

用户输入: "做一个产品介绍，5页，科技风格"
优化输出:
\`\`\`
## 演示目的
产品介绍演示文稿

## 内容要点
- 产品概述与核心价值
- 主要功能特点
- 技术优势
- 应用场景
- 总结与展望

## 风格要求
- 科技感、现代感
- 简洁清晰的布局
- 适合 5 页演示
\`\`\`

请直接输出优化后的内容，不要添加解释。`;

      const userPrompt = `请优化以下演示文稿描述，保留我的原始意图，但使表达更清晰：

${description}`;

      // 获取用户的LLM配置
      const userConfig = await this.getUserLLMConfig(userId);

      // 调用LLM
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

      return response.content.trim();
    } catch (error) {
      console.error('美化风格描述失败:', error);
      throw error;
    }
  }
}

// 导出单例
export const generationService = new GenerationService();
