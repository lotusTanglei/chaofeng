# Chaofeng AI 生成引擎重构方案 (LangChain 引入)

## 1. 背景与痛点分析

当前版本的 `generation.service.ts` 采用裸写 Prompt、直接调用 OpenAI/Anthropic SDK、并使用复杂的正则表达式（如 `/<slide[^>]*>([\s\S]*?)(?=<\/slide>|<slide[^>]*>|$)/gi`）来解析大模型的 XML 输出。随着需求的复杂化，暴露出以下问题：

1. **解析极其脆弱**：大模型偶尔会漏写闭合标签、添加多余的 Markdown 代码块或返回非标准格式，导致正则表达式匹配失败，前端报 `未能从响应中解析出任何幻灯片`。
2. **上下文内容丢失**：多页生成采用大纲拆分后通过 `for` 循环逐页生成的策略，缺乏统一的上下文状态管理。大模型容易在后续页面生成中忘记用户初始的约束（如语言风格、特定排版要求）。
3. **多模型适配成本高**：不同模型提供商（OpenAI, Anthropic, DeepSeek, 月之暗面等）对系统消息、Token 限制、工具调用的支持存在差异。在 `llm-client.ts` 中手动维护 `switch (provider)` 越来越臃肿。
4. **缺乏重试与容错机制**：网络抖动或解析失败时，直接抛出异常导致整个长达 3 分钟的生成任务前功尽弃。

## 2. 重构目标与选型

**选型：引入 LangChain (TypeScript 版本)**
- 仅引入核心包 `@langchain/core` 和必要的模型包（`@langchain/openai`, `@langchain/anthropic`）。
- **原则：保持外围架构不变**。不改变 Prisma 数据库模型，不改变现有的 Fastify 路由结构，不改变前端与后端的接口协议（如任务轮询机制），**仅重构 AI 服务层（`services/ai/`）**。

### 重构收益
- **OutputParsers**：彻底消灭正则表达式。利用 LangChain 的 `StructuredOutputParser` 或基于 Zod 的对象提取器，确保拿到类型安全的 JSON 数据。
- **RetryWithErrorOutputParser**：当大模型输出格式错误导致解析失败时，LangChain 会自动将错误信息和原始输出发回给大模型，要求其修正。
- **LCEL (LangChain Expression Language)**：通过可组合的流水线（Prompt -> Model -> Parser）清晰地管理上下文流转。

## 3. 架构设计与模块划分

### 3.1 移除与替换清单
| 移除模块 | 替换为 | 说明 |
| :-- | :-- | :-- |
| `services/llm/llm-client.ts` | LangChain 原生模型类 (`ChatOpenAI`, `ChatAnthropic`) | 抹平不同模型 SDK 的调用差异。 |
| `generation.service.ts` 中的正则解析逻辑 | `@langchain/core/output_parsers` | 使用结构化解析器。 |
| 手动字符串拼接 Prompt | `ChatPromptTemplate` | 使用模板变量安全注入参数。 |

### 3.2 核心重构设计：基于 LangChain 的生成管线 (Generation Pipeline)

为了解决“内容丢失”和“解析失败”，重构后的管线分为两个明确的步骤：

#### Step 1: 大纲与结构规划 (Outline Chain)
- **目标**：生成一个稳定的 JSON 数组，包含每一页的标题、核心内容摘要和意图。
- **工具**：`StructuredOutputParser` 结合 Zod Schema 定义大纲结构。
- **优势**：强制模型先进行全局规划，防止后续偏题。

#### Step 2: 逐页内容与样式填充 (Content Chain)
- **目标**：根据 Step 1 生成的每一页摘要，结合全局的主题风格（`DesignStyle`），生成该页的 HTML/CSS 代码。
- **机制**：
  - 使用 `RunnableSequence` (LCEL) 串联 Prompt。
  - 将“全局主题信息”、“用户初始请求”、“当前页摘要”以及“上一页的上下文摘要”作为变量注入 Prompt。
  - 使用 `RetryWithErrorOutputParser` 包装这层输出，一旦 HTML/CSS 格式不符要求，立刻触发模型自我修正。

### 3.3 关键代码结构示例 (伪代码)

```typescript
// 1. 定义期望的单页输出 Schema
const slideSchema = z.object({
  title: z.string().describe("幻灯片标题"),
  html: z.string().describe("幻灯片的完整 HTML 结构"),
  css: z.string().describe("配套的 CSS 样式代码"),
  annotations: z.array(z.any()).describe("可编辑元素的注释映射")
});

const parser = StructuredOutputParser.fromZodSchema(slideSchema);
const formatInstructions = parser.getFormatInstructions();

// 2. 构建 Prompt 模板
const slidePrompt = ChatPromptTemplate.fromMessages([
  ["system", "你是一个顶级幻灯片设计师。{format_instructions}"],
  ["user", "主题风格：{style_rules}\n整体需求：{global_prompt}\n请生成第 {current_index} 页的内容，本页大纲：{slide_outline}"]
]);

// 3. 组装自动纠错链
const model = new ChatOpenAI({ modelName: "deepseek-chat", temperature: 0.7, configuration: { baseURL: "...", apiKey: "..." } });
const retryParser = RetryWithErrorOutputParser.fromLLM(model, parser);

const chain = RunnableSequence.from([
  slidePrompt,
  model,
  retryParser
]);

// 4. 执行生成
const result = await chain.invoke({
  format_instructions: formatInstructions,
  style_rules: style.rules,
  global_prompt: request.prompt,
  current_index: index,
  slide_outline: JSON.stringify(outlineItem)
});
```

## 4. 实施步骤规划

为了保证系统的稳定性，重构应分阶段平滑进行：

- **阶段 1：依赖引入与工厂改造**
  - 在 `packages/backend` 中安装 `langchain`, `@langchain/core`, `@langchain/openai`, `@langchain/anthropic`, `zod`。
  - 重写 `llm-client.ts`（或重命名为 `llm-factory.ts`），返回 LangChain 的 `BaseChatModel` 实例。

- **阶段 2：重写解析器与 Prompt**
  - 使用 Zod 定义 `AISlide` 和 `Outline` 的 Schema。
  - 使用 `ChatPromptTemplate` 替换掉原有的 `buildUserPrompt` 等字符串拼接方法。

- **阶段 3：替换 Generation Service 核心逻辑**
  - 在 `generation.service.ts` 中，将大纲生成和单页生成逻辑替换为基于 LangChain 的 `RunnableSequence`。
  - 引入 `RetryWithErrorOutputParser` 处理生成异常。

- **阶段 4：测试与回归**
  - 运行 `pnpm test:backend` 确保基础逻辑未破坏。
  - 进行端到端测试，分别使用 DeepSeek、OpenAI 和 Claude 验证复杂 Prompt 下的生成稳定性、格式准确率和响应速度。
  - 观察并调整 `maxRetries` 和超时配置，确保整体轮询任务状态能正确扭转为 `completed` 或 `failed`。