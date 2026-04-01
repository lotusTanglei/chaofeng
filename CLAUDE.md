# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Chaofeng 项目说明

AI 驱动的 HTML 幻灯片生成器（不是真正的幻灯片而是华丽的幻灯片风格的HTML页面）。

## 核心理念

**AI 生成完整代码**，而非组装预定义组件。

## 技术栈

前端: Next.js 14 + TypeScript + Tailwind CSS + shadcn/ui + Zustand
后端: Fastify + Prisma + SQLite/PostgreSQL
AI: Claude/OpenAI/Ollama/自定义

## 项目结构

```
packages/
├── frontend/          # 前端
│   └── src/
│       ├── app/              # 页面
│       ├── components/       # 组件
│       ├── lib/api.ts        # API 客户端
│       └── stores/           # 状态管理
└── backend/           # 后端
    └── src/
        ├── routes/           # API 路由
        ├── services/         # AI 生成服务
        └── middleware/       # 认证
```

## 核心功能

1. **AI 生成演示文稿**: 选择设计风格 + 输入需求 → AI 生成 HTML/CSS/JS
2. **设计风格系统**: Markdown 格式的设计规则
3. **API 密钥配置**: 用户自带 Key，加密存储
4. **自然语言编辑**: "把标题改成红色" → AI 修改代码

## 常用命令

### 开发

```bash
# 启动开发环境（前端+后端）
pnpm start

# 或者使用 npm
npm run dev:npm

# 仅启动前端（端口 3000）
pnpm --filter frontend dev

# 仅启动后端（端口 3001）
pnpm --filter backend dev
```

### 构建

```bash
# 构建所有包
pnpm build

# 仅构建前端
pnpm --filter frontend build

# 仅构建后端
pnpm --filter backend build
```

### 测试

```bash
# 运行所有测试
pnpm test

# 前端测试
pnpm --filter frontend test

# 后端测试
pnpm --filter backend test
```

### 代码质量

```bash
# Lint 所有代码
pnpm lint

# 修复 lint 问题
pnpm lint:fix

# 格式化代码
pnpm format
```

### 数据库（后端）

```bash
# 生成 Prisma Client
pnpm --filter backend db:generate

# 运行数据库迁移
pnpm --filter backend db:migrate

# 打开 Prisma Studio
pnpm --filter backend db:studio
```

## 核心架构

### AI 生成系统架构

AI 生成是项目的核心功能，流程如下：

1. **用户请求** → 前端发送生成请求（包含设计风格 ID 和用户需求）
2. **获取设计风格** → 后端从数据库读取设计风格规则（Markdown 格式）
3. **构建 Prompt** → 将设计规则 + 用户需求组合成 system prompt
4. **调用 LLM** → 通过 `llm-client.ts` 抽象层调用各种 LLM
5. **解析响应** → 解析 LLM 返回的 JSON（HTML/CSS/annotations）
6. **返回结果** → 前端展示生成的幻灯片

关键文件：

- `packages/backend/src/services/ai/generation.service.ts` - AI 生成服务
- `packages/backend/src/services/llm/llm-client.ts` - LLM 客户端抽象层
- `packages/backend/src/routes/ai-generation.ts` - AI 生成 API 路由

### 组件系统架构

组件系统是前端编辑器的核心：

1. **组件模板** (`COMPONENT_TEMPLATES`) - 定义 27 种组件类型（文本、图片、形状等）
2. **创建组件** (`createComponent()`) - 根据模板创建组件实例，应用主题颜色
3. **渲染组件** (`SlideComponentRenderer`) - 统一的组件渲染入口
4. **属性面板** (`PropertyPanel`) - 编辑组件属性

关键文件：

- `packages/frontend/src/lib/component-templates.ts` - 组件模板定义
- `packages/frontend/src/components/editor/components/SlideComponentRenderer.tsx` - 组件渲染器

### LLM 客户端抽象

支持多种 LLM 提供商，通过统一的接口调用：

- **Anthropic Claude** - 使用 `@anthropic-ai/sdk`
- **OpenAI** - 使用 `openai` SDK
- **Ollama** - 兼容 OpenAI API
- **自定义** - 任何兼容 OpenAI API 的服务

用户配置存储在数据库中（加密），优先使用用户配置，否则使用环境变量。

### 设计风格系统

设计风格存储在数据库中，包含：

- `name` - 风格名称
- `description` - 风格描述
- `rules` - Markdown 格式的设计规则
- `colorPalette` - 色彩方案（JSON）
- `typography` - 字体设置（JSON）
- `spacing` - 间距规范（JSON）
- `effects` - 特效（可选）

AI 生成时会将这些规则注入到 system prompt 中。

## 重要约定

**临时文件**

- **.tmp/**：存储临时文件，如编译输出、缓存、开发计划、需求文档等

**代码规范**

- 组件: PascalCase
- 函数: camelCase
- 提交: `feat/fix/docs:` 开头

**分支策略**

- `main`: 主分支
- `feature/*`: 功能分支

## 环境变量

后端需要配置以下环境变量（`.env` 文件）：

```bash
# 数据库
DATABASE_URL="file:./dev.db"  # 开发环境使用 SQLite

# LLM 配置（可选，用户可配置）
ANTHROPIC_API_KEY=""
OPENAI_API_KEY=""
DEFAULT_LLM_PROVIDER="anthropic"

# 服务配置
PORT=3001
HOST="0.0.0.0"
NODE_ENV="development"
```

## 关键实现

**AI 生成流程**

1. 用户选择风格 + 输入需求
2. 构建 prompt: 设计规则 + 用户需求
3. 调用 LLM 生成
4. 解析响应并保存

**自然语言编辑**
用户输入指令 → AI 修改代码

---

最后更新: 2026-03-30
版本: v2.1
