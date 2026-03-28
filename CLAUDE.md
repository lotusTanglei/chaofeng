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

## 重要约定

**代码规范**

- 组件: PascalCase
- 函数: camelCase
- 提交: `feat/fix/docs:` 开头

**分支策略**

- `main`: 主分支
- `feature/*`: 功能分支

## 关键实现

**AI 生成流程**

1. 用户选择风格 + 输入需求
2. 构建 prompt: 设计规则 + 用户需求
3. 调用 LLM 生成
4. 解析响应并保存

**自然语言编辑**
用户输入指令 → AI 修改代码

***

最后更新: 2026-03-28
版本: v2.0
