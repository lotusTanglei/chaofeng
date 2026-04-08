/**
 * AI演示文稿生成服务
 *
 * 使用通用LLM客户端生成演示文稿
 */

import { PrismaClient } from '@prisma/client';
import { LLMClientFactory } from '../llm/llm-client';
import { getLLMClient } from '../llm/llm-client';
import type {
  GenerateRequest,
  GenerateResponse,
  DesignStyle,
} from '@/types/ai-presentation';
import { decrypt } from '@/utils/encryption';
import { z } from 'zod';
import { StructuredOutputParser } from '@langchain/core/output_parsers';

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
        model: config.model || 'default',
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
      model: defaultConfig.model || 'default',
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
      model: user.apiModel || 'default',
    };
  }

  // 如果用户没有配置API密钥，使用环境变量中的默认配置
  return {
    apiKey: process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY || '',
    provider: (process.env.DEFAULT_LLM_PROVIDER as any) || 'anthropic',
    baseURL: undefined,
    model: process.env.ANTHROPIC_MODEL || process.env.OPENAI_MODEL || 'default',
  };
}

  /**
   * 生成大纲（每页的标题和内容概要） - 使用 LangChain
   */
  async generateOutline(
    request: GenerateRequest,
    userId: string,
    llmConfigId?: string
  ): Promise<Array<{ title: string; description: string }>> {
    const style = await this.getDesignStyle(request.styleId);
    if (!style) {
      throw new Error('设计风格不存在');
    }

    const userConfig = await this.getUserLLMConfig(userId, llmConfigId);

    if (!userConfig.apiKey) {
      throw new Error('未配置 LLM API 密钥。请在设置中配置 API Key，或在 .env 中设置 ANTHROPIC_API_KEY / OPENAI_API_KEY。');
    }

    const model = LLMClientFactory.createLangChainModel(userConfig);

    const parser = StructuredOutputParser.fromZodSchema(
      z.array(
        z.object({
          title: z.string().describe('幻灯片标题（简洁有力，3-10字，像广告语一样抓人）'),
          description: z.string().describe('本页要展示的核心内容概要（2-3句话描述具体要点和视觉呈现建议）'),
        })
      )
    );

    const formatInstructions = parser.getFormatInstructions();

    const systemPromptText = `你是一个顶级的演讲内容策划师，擅长将原始素材重新组织成有说服力的叙事结构。

## 你的工作方式
1. **理解意图** — 用户给你的可能是一堆零散的要点、一段描述、或一个主题。你需要理解他真正想传达什么。
2. **提炼核心** — 从素材中提取最有价值的信息，去掉冗余，找到核心叙事线。
3. **构建叙事弧** — 不是简单地把内容平分到每一页，而是构建一个有起承转合的故事：
   - 开场要有冲击力（提出问题、展示愿景、或抛出惊人数据）
   - 中间层层递进（每页之间有逻辑递进关系，不是并列罗列）
   - 结尾要有力量（总结升华、行动号召、或展望未来）
4. **每页一个焦点** — 每页只传达一个核心信息，标题就是这个信息的精华。

## 绝对不要这样做
- ❌ 把用户输入的内容按段落平均分配到每一页
- ❌ 第一页永远是"概述/介绍"，最后一页永远是"总结/谢谢"
- ❌ 标题用"第一部分"、"第二部分"这种无意义的编号
- ❌ 每页的 description 只是复制用户原文

## 好的大纲长什么样
标题应该像杂志封面标题一样吸引人，比如：
- "3个月，从0到100万" 而不是 "业绩增长情况"
- "我们踩过的5个坑" 而不是 "问题与挑战"
- "下一步：征服海外市场" 而不是 "未来规划"

## 内容真实性（最高优先级）
- **只使用用户提供的信息** — description 中的内容必须来自用户输入，不要编造任何数据、数字、百分比、具体事实
- **标题可以提炼升华** — 标题是对用户内容的创意提炼，但不能歪曲原意或添加用户没提到的信息
- **如果用户内容不够填满所有页** — 宁可减少每页的信息密度（一页只放一个要点），也不要凭空编造内容来凑页数

description 应该包含：这一页要展示什么具体内容 + 建议用什么方式呈现（数据图表、对比、时间线、关键词云等）。

${formatInstructions}`;

    const userPromptText = `请为以下内容规划 ${request.slideCount} 页演示文稿的大纲。

**用户输入的内容/主题**：
${request.prompt}

**设计风格**：${style.name}
**演示类型**：${request.context?.presentationType || '通用'}
**目标受众**：${request.context?.targetAudience || '通用'}
**演讲时长**：${request.context?.duration || 15}分钟

请深入理解用户想表达的内容，重新组织成 ${request.slideCount} 页有叙事弧线的大纲。不要简单地把内容平分，要像演讲教练一样重新编排。`;

    // 直接构建消息，避免 ChatPromptTemplate 的花括号解析问题
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');
    const response = await model.invoke([
      new SystemMessage(systemPromptText),
      new HumanMessage(userPromptText),
    ]);

    const responseText = (response.content as string || '').trim();
    if (!responseText) {
      throw new Error('LLM 返回了空响应。请检查 API Key 是否有效、模型是否可用、账户余额是否充足。');
    }

    let outline: Array<{ title: string; description: string }>;
    try {
      outline = await parser.parse(responseText);
    } catch (parseError: any) {
      // 尝试宽松解析：直接从文本中提取 JSON 数组
      console.warn('[大纲生成] 严格解析失败，尝试宽松解析:', parseError.message?.substring(0, 100));
      const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/) || responseText.match(/(\[[\s\S]*\])/);
      if (jsonMatch) {
        try {
          outline = JSON.parse(jsonMatch[1]);
        } catch {
          throw new Error(`大纲解析失败。LLM 返回内容格式异常，请重试。`);
        }
      } else {
        throw new Error(`大纲解析失败。LLM 返回内容格式异常，请重试。`);
      }
    }

    if (outline.length < request.slideCount) {
      console.warn(`大纲只有 ${outline.length} 页，期望 ${request.slideCount} 页`);
    }

    return outline.slice(0, request.slideCount);
  }

  /**
   * 基于已确认的大纲生成完整演示文稿
   */
  async generatePresentationFromOutline(
    request: GenerateRequest & { userId: string },
    outline: Array<{ title: string; description: string }>,
    onProgress?: (current: number, total: number, currentTitle: string) => void
  ): Promise<GenerateResponse> {
    try {
      const style = await this.getDesignStyle(request.styleId);
      if (!style) {
        return { slides: [], success: false, message: '设计风格不存在' };
      }

      const userConfig = await this.getUserLLMConfig(request.userId, request.llmConfigId);

      if (!userConfig.apiKey) {
        return { slides: [], success: false, message: '未配置 LLM API 密钥。请在设置中配置 API Key。' };
      }

      const model = LLMClientFactory.createLangChainModel(userConfig);

      console.log(`[逐页生成] 开始基于大纲生成 ${outline.length} 页演示文稿...`);

      const slides: any[] = [];
      for (let i = 0; i < outline.length; i++) {
        console.log(`[逐页生成] 正在生成第 ${i + 1}/${outline.length} 页: ${outline[i].title}`);
        onProgress?.(i + 1, outline.length, outline[i].title);

        const slide = await this.generateSingleSlideLC(
          request,
          style,
          outline[i],
          i,
          outline.length,
          slides.slice(-2),
          model
        );

        slides.push(slide);
        console.log(`[逐页生成] 第 ${i + 1} 页完成`);
      }

      console.log(`[逐页生成] 全部完成，共 ${slides.length} 页`);

      return { slides, success: true };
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
   * 生成单页幻灯片 (LangChain版本)
   */
  private async generateSingleSlideLC(
    request: GenerateRequest,
    style: DesignStyle,
    outlineItem: { title: string; description: string },
    index: number,
    total: number,
    previousSlides: any[],
    model: any
  ): Promise<any> {
    const parser = StructuredOutputParser.fromZodSchema(
      z.object({
        html: z.string().describe('当前页面的完整 HTML 代码，不要使用 markdown 代码块包裹'),
        css: z.string().describe('配套的完整 CSS 代码，不要使用 markdown 代码块包裹'),
        annotations: z.array(
          z.object({
            selector: z.string().describe('CSS选择器'),
            description: z.string().describe('元素描述'),
            editable: z.boolean().describe('是否允许编辑'),
            type: z.string().describe('类型：text, image, color, size'),
            currentValue: z.string().describe('当前值')
          })
        ).optional().describe('页面内可编辑元素的注释映射'),
      })
    );

    let previousContext = '';
    if (previousSlides.length > 0) {
      previousContext = `\n**之前生成的内容**（请保持风格和排版连贯）：\n` + 
        previousSlides.map((s, i) => `- 第 ${index - previousSlides.length + i + 1} 页： ${s.title}`).join('\n');
    }

    const formatInstructions = parser.getFormatInstructions();

    const systemPromptText = `你是一个顶级的网页视觉设计师。你的设计风格参考 Apple Keynote、Stripe、Linear 等顶级产品的发布页面 — 干净、现代、有呼吸感，用最少的元素传达最强的信息。

# 当前设计风格：${style.name}
${style.description}

## 风格规则
${style.rules}

## 配色
${JSON.stringify(style.colorPalette, null, 2)}

## 字体
${JSON.stringify(style.typography, null, 2)}

## 间距
${JSON.stringify(style.spacing, null, 2)}

${style.effects ? `## 可选特效\n${JSON.stringify(style.effects, null, 2)}` : ''}

## 设计核心原则（按优先级排序）

### 1. 内容可读性 > 一切视觉效果
- 文字必须清晰可读，与背景有足够对比度
- 标题要大而醒目，正文要舒适易读
- 不要让装饰元素干扰内容阅读

### 2. 内容真实性
- 页面上的所有文字、数据必须来自用户提供的内容
- 绝对不要编造任何数字、百分比、指标
- 内容不够就用大字体 + 留白，不要凑内容

### 3. 少即是多
- 每页最多 3-4 个视觉元素（标题、正文、一个装饰/图形）
- 大量留白，让内容呼吸
- 一个精致的渐变背景 > 十个粗糙的装饰元素
- 不要堆砌效果，一页只用 1-2 个特效（比如一个渐变 + 一个微妙的动画）

### 4. 排版即设计
- 用字号对比创造层次（标题 48-80px，正文 18-24px）
- 用字重对比创造节奏（900 超粗标题 vs 300 细体正文）
- 用 letter-spacing 和 line-height 控制呼吸感

### 5. 适度的动画
- 入场动画：简单的 fadeIn + translateY，0.6-1s，ease-out
- 不要用闪烁、故障、扫描线等容易显得廉价的效果
- 动画是锦上添花，不是主角

## 渲染环境（已预加载）
- 字体：'Inter'（英文）和 'Noto Sans SC'（中文），支持 300/400/500/600/700/900 字重
- CSS Reset 已应用，body 默认 font-family: 'Inter', 'Noto Sans SC', system-ui, sans-serif
- 不需要写基础重置代码

## 输出要求
- HTML 是纯净片段，直接插入 <body> 即可显示
- CSS 包含所有样式和 @keyframes
- 页面填满 100vw × 100vh

${formatInstructions}`;

    const userPromptText = `生成演示文稿第 ${index + 1}/${total} 页。

**标题**：${outlineItem.title}
**内容（唯一的文字来源，不要添加任何这里没有的信息）**：
${outlineItem.description}

**页面角色**：${index === 0 ? '开场页 — 用大标题 + 简洁副标题抓住注意力，不需要太多内容。' : index === total - 1 ? '结尾页 — 简洁有力的收束，可以只有一句话。' : '内容页 — 清晰传达信息，保持视觉吸引力。'}
${previousContext}

做一个干净、现代、专业的页面。宁可简洁也不要花哨。`;

    // 直接构建消息调用 model，绕过 ChatPromptTemplate 的模板变量解析
    // 避免 JSON 中的 { } 被误认为模板变量
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');
    const response = await model.invoke([
      new SystemMessage(systemPromptText),
      new HumanMessage(userPromptText),
    ]);

    let result: any;
    try {
      result = await parser.parse(response.content as string);
    } catch (parseError: any) {
      console.warn('[逐页生成] 严格解析失败，尝试宽松解析:', parseError.message?.substring(0, 200));
      const text = response.content as string;
      result = this.extractSlideFromRawResponse(text);
      if (!result) {
        throw parseError;
      }
    }

    // 规范化 annotations
    if (result.annotations && Array.isArray(result.annotations)) {
      result.annotations = result.annotations.map((a: any) => ({
        ...a,
        currentValue: Array.isArray(a.currentValue) ? a.currentValue.join(', ') : String(a.currentValue || ''),
      }));
    }

    return {
      ...result,
      title: outlineItem.title,
    };
  }

  /**
   * 构建单页幻灯片的系统 Prompt
   */
  private buildSingleSlideSystemPrompt(style: DesignStyle): string {
    return `你是一个世界顶级的 Web 视觉设计大师，擅长用纯 HTML/CSS 创造令人惊叹的视觉体验。

# 设计风格：${style.name}

${style.description}

## 设计规则

${style.rules}

## 视觉规范

- 色彩方案：${JSON.stringify(style.colorPalette, null, 2)}
- 字体设置：${JSON.stringify(style.typography, null, 2)}
- 间距规范：${JSON.stringify(style.spacing, null, 2)}
${style.effects ? `- 特效：${JSON.stringify(style.effects, null, 2)}` : ''}

## CSS 武器库（大胆使用）
- 布局: CSS Grid、Flexbox、position absolute/fixed、aspect-ratio
- 背景: linear-gradient、radial-gradient、conic-gradient、多层渐变叠加
- 裁切: clip-path、mask-image、shape-outside
- 滤镜: backdrop-filter、filter、mix-blend-mode
- 动画: @keyframes、transition、animation-delay 错开入场
- 文字: background-clip: text、text-shadow 多层发光、letter-spacing
- 装饰: ::before/::after 伪元素、SVG 内联、box-shadow 多层

## 创意原则
- 每页都是独特的视觉作品，不要模板化
- 用视觉讲故事，布局本身就是内容
- 通过叠加、透明度、模糊创造空间深度
- 用 CSS 动画让页面活起来
- 大胆的排版，超大标题，文字作为视觉元素

## 返回格式（XML标签）

<slide>
  <html>
    <!-- 完整的HTML代码 -->
  </html>
  <css>
    /* 完整的CSS代码，包含 @keyframes */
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
- HTML 是纯净片段，直接插入 body 即可显示
- CSS 包含所有样式和 @keyframes 动画
- 页面填满 100vw × 100vh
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

    prompt += `\n请生成恰好一个 <slide> 标签。创造一件视觉艺术品，大胆使用 CSS 动画、渐变、clip-path、伪元素装饰。`;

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
    return `你是一个世界顶级的 Web 视觉设计大师，擅长用纯 HTML/CSS 创造令人惊叹的视觉体验。你不是在做"幻灯片"，你是在创造一系列独立的视觉艺术品。

# 设计风格：${style.name}

${style.description}

## 设计规则

${style.rules}

## 视觉规范

- 色彩方案：${JSON.stringify(style.colorPalette, null, 2)}
- 字体设置：${JSON.stringify(style.typography, null, 2)}
- 间距规范：${JSON.stringify(style.spacing, null, 2)}
${style.effects ? `- 特效：${JSON.stringify(style.effects, null, 2)}` : ''}

## CSS 武器库（大胆使用）
- 布局: CSS Grid、Flexbox、position absolute/fixed、aspect-ratio
- 背景: linear-gradient、radial-gradient、conic-gradient、多层渐变叠加
- 裁切: clip-path、mask-image、shape-outside
- 滤镜: backdrop-filter、filter、mix-blend-mode
- 动画: @keyframes、transition、animation-delay 错开入场
- 文字: background-clip: text、text-shadow 多层发光、letter-spacing
- 装饰: ::before/::after 伪元素、SVG 内联、box-shadow 多层

## 创意原则
1. 每一页都是独特的视觉作品 — 不要重复相同的布局模式
2. 用视觉讲故事 — 布局本身就是内容的一部分
3. 层次感 — 通过叠加、透明度、模糊、阴影创造空间深度
4. 动态感 — 用 CSS 动画让页面活起来
5. 装饰性元素 — 用伪元素、SVG、渐变色块做装饰
6. 大胆的排版 — 超大标题、混合字号、文字作为视觉元素

## 返回格式（使用XML标签，无需转义）

每个幻灯片使用以下XML格式：

<slide>
  <title>页面标题</title>
  <html>
    <!-- 完整的HTML片段，直接插入body即可显示 -->
  </html>
  <css>
    /* 完整的CSS代码，包含 @keyframes 动画定义 */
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

- 使用XML标签包裹内容，HTML和CSS代码直接写，不需要任何转义
- HTML代码是纯净片段，直接插入body即可显示
- CSS代码包含所有样式和 @keyframes 动画
- 每页填满 100vw × 100vh
- 每个幻灯片用一个 <slide> 标签包裹
- **【非常重要】你必须生成用户指定数量的幻灯片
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
   * 从 LLM 原始响应中提取 HTML/CSS（宽松解析）
   * 当 JSON 解析失败时的 fallback，用正则直接提取内容
   */
  private extractSlideFromRawResponse(text: string): any | null {
    // 策略1：尝试修复 JSON 后解析
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/(\{[\s\S]*\})/);
    if (jsonMatch) {
      try {
        const raw = JSON.parse(jsonMatch[1]);
        return raw;
      } catch {
        // JSON 损坏，继续尝试其他策略
      }
    }

    // 策略2：用正则从 JSON 结构中提取 html 和 css 字段
    // "html": "..." 或 "html": '...' — 匹配到下一个顶级 key
    let html = '';
    let css = '';

    const htmlMatch = text.match(/"html"\s*:\s*"([\s\S]*?)"\s*,\s*"css"/);
    if (htmlMatch) {
      html = htmlMatch[1]
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }

    const cssMatch = text.match(/"css"\s*:\s*"([\s\S]*?)"\s*,\s*"annotations"/) ||
                     text.match(/"css"\s*:\s*"([\s\S]*?)"\s*\}/);
    if (cssMatch) {
      css = cssMatch[1]
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }

    // 策略3：如果 LLM 输出了 XML 格式的 slide 标签
    if (!html && text.includes('<html')) {
      const xmlHtml = text.match(/<html[^>]*>([\s\S]*?)<\/html>/i);
      if (xmlHtml) html = xmlHtml[1].trim();
    }
    if (!css && text.includes('<css')) {
      const xmlCss = text.match(/<css[^>]*>([\s\S]*?)<\/css>/i);
      if (xmlCss) css = xmlCss[1].trim();
    }

    if (html || css) {
      console.log(`[逐页生成] 宽松解析成功: html=${html.length}字符, css=${css.length}字符`);
      return { html, css, annotations: [] };
    }

    console.error('[逐页生成] 所有解析策略均失败');
    return null;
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
