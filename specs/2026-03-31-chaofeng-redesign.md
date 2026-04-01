# Chaofeng 产品重构设计文档

> 创建日期: 2026-03-31
> 版本: 1.0
> 状态: 待实现

## 一、设计背景

### 1.1 现有问题

| 问题 | 描述 | 影响 |
|------|------|------|
| 风格管理缺失 | 后端 API 存在，无前端管理页面 | 用户无法自定义/管理设计风格 |
| 编辑能力不足 | 仅支持原始 HTML/CSS 代码编辑 | 普通用户难以使用 |
| 生成页逻辑矛盾 | 快捷模板按钮会覆盖用户输入的描述 | 用户体验差，数据丢失 |
| LLM 配置不完整 | 缺少直观的模型配置管理 | 配置复杂，易出错 |
| 页面分散 | 多个独立页面，状态不连贯 | 操作流程割裂 |

### 1.2 设计目标

- **AI 优先**：让 AI 自由发挥，不用预定义组件限制 AI 能力
- **单页应用**：所有功能集成在一个主界面，流畅切换
- **混合用户**：同时支持技术用户（代码编辑）和普通用户（AI 对话）
- **完整流程**：从创建到导出的完整业务闭环

---

## 二、核心设计决策

| 决策项 | 选择 | 理由 |
|--------|------|------|
| 目标用户 | 混合用户 | 技术用户可直接编辑代码，普通用户通过 AI 对话修改 |
| 风格管理 | 完整 CRUD + 导入导出 | 支持预设、自定义、社区分享 |
| 编辑方式 | 代码编辑 + 实时预览 + AI 对话 | 不用拖拽组件限制 AI，让 AI 生成完整代码 |
| 生成流程 | 四步向导 | 风格 → 描述 → 参数 → 模型确认 |
| LLM 配置 | 用户自添加配置 | 不预设厂商，用户按需添加 |
| 生成后流程 | 先预览整体效果 | 用户先浏览再决定是否编辑 |
| 架构模式 | 单页应用式 | 上下文保持，体验流畅 |
| 代码编辑器 | CodeMirror | 轻量级，加载快，扩展性好 |

---

## 三、整体架构

### 3.1 单页应用结构

```
┌─────────────────────────────────────────────────────────────────┐
│                        App Shell                                │
├─────────┬───────────────────────────────────────────────────────┤
│         │                                                       │
│  侧边栏  │                    主内容区                           │
│         │                                                       │
│ ┌─────┐ │    根据当前视图状态显示不同内容：                       │
│ │文稿  │ │    - 演示文稿列表 (presentations)                     │
│ ├─────┤ │    - 创建向导 (wizard)                                 │
│ │风格  │ │    - 预览模式 (preview)                               │
│ ├─────┤ │    - 编辑器 (editor)                                  │
│ │设置  │ │    - 风格管理 (styles)                                │
│ └─────┘ │    - 设置页 (settings)                                │
│         │                                                       │
└─────────┴───────────────────────────────────────────────────────┘
```

### 3.2 核心状态管理

```typescript
// 全局视图状态
type AppView =
  | 'presentations'    // 演示文稿列表
  | 'wizard'           // 创建向导
  | 'preview'          // 预览模式
  | 'editor'           // 编辑器
  | 'styles'           // 风格管理
  | 'settings'         // 设置

// 向导步骤
type WizardStep = 'style' | 'description' | 'params' | 'model'
```

### 3.3 文件结构（前端重构）

```
packages/frontend/src/
├── app/
│   ├── layout.tsx              # 布局
│   ├── page.tsx                # 单一入口 → App Shell
│   └── globals.css
│
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx        # 应用外壳
│   │   └── Sidebar.tsx         # 侧边栏导航
│   │
│   ├── views/
│   │   ├── PresentationsView.tsx   # 文稿列表
│   │   ├── WizardView.tsx          # 创建向导
│   │   ├── PreviewView.tsx         # 预览模式
│   │   ├── EditorView.tsx          # 编辑器
│   │   ├── StylesView.tsx          # 风格管理
│   │   └── SettingsView.tsx        # 设置页
│   │
│   ├── wizard/
│   │   ├── StyleStep.tsx       # 步骤1: 选择风格
│   │   ├── DescriptionStep.tsx # 步骤2: 描述需求
│   │   ├── ParamsStep.tsx      # 步骤3: 设置参数
│   │   └── ModelStep.tsx       # 步骤4: 选择模型
│   │
│   ├── editor/
│   │   ├── SlideNavigator.tsx  # 幻灯片缩略图导航
│   │   ├── PreviewPane.tsx     # 实时预览面板
│   │   ├── CodeEditor.tsx      # CodeMirror 编辑器
│   │   └── AIChatPanel.tsx     # AI 对话面板
│   │
│   └── styles/
│       ├── StyleCard.tsx       # 风格卡片
│       ├── StyleEditor.tsx     # 风格编辑器
│       └── StyleImporter.tsx   # 导入导出组件
│
├── stores/
│   ├── app-store.ts            # 全局视图状态
│   ├── presentation-store.ts   # 演示文稿状态
│   ├── wizard-store.ts         # 向导状态
│   ├── editor-store.ts         # 编辑器状态
│   └── settings-store.ts       # 设置状态
│
└── lib/
    └── api.ts                  # API 客户端
```

---

## 四、模块详细设计

### 4.1 创建向导

#### 向导状态

```typescript
interface WizardState {
  currentStep: WizardStep

  formData: {
    // Step 1: 风格
    styleId: string | null

    // Step 2: 描述
    title: string
    description: string

    // Step 3: 参数
    slideCount: number
    presentationType: string      // 产品介绍/技术分享/商业计划...
    targetAudience: string
    duration: number              // 演讲时长（分钟）

    // Step 4: 模型
    selectedConfigId: string | null  // 选择的 LLM 配置 ID
  }

  isGenerating: boolean
  generatedPresentationId: string | null

  // 操作
  setStep: (step: WizardStep) => void
  updateFormData: (data: Partial<WizardState['formData']>) => void
  generate: () => Promise<void>
  reset: () => void
}
```

#### 向导流程

```
[1. 选择风格] → [2. 描述需求] → [3. 设置参数] → [4. 确认生成]
     ↓               ↓               ↓               ↓
  风格卡片        标题+描述       页数/受众        模型选择
  网格展示                       /时长            + 生成按钮
```

### 4.2 编辑器

#### 编辑器布局

```
┌─────────────────────────────────────────────────────────────────────────┐
│  [← 返回列表]  我的演示文稿                    [预览] [保存] [导出]      │
├─────────────────────────────────────────────────────────────────────────┤
│  幻灯片导航                                                              │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐                                    │
│  │ 1  │ │ 2  │ │ 3  │ │ 4  │ │ +  │                                    │
│  └────┘ └────┘ └────┘ └────┘ └────┘                                    │
├───────────────────────────────────┬─────────────────────────────────────┤
│      实时预览区                    │         代码编辑区                   │
│      (iframe 渲染)                 │         (CodeMirror)                │
│                                   │                                     │
│      [◀] [1/5] [▶]                │      [HTML] [CSS] [JS]              │
├───────────────────────────────────┴─────────────────────────────────────┤
│  AI 助手                                                                 │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ [输入框]                                          [发送] [应用]   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 编辑器状态

```typescript
interface EditorState {
  presentation: AIPresentation | null
  currentSlideIndex: number
  currentSlide: AISlide | null

  activeTab: 'html' | 'css' | 'js'
  code: { html: string; css: string; js: string }
  isDirty: boolean

  chatMessages: ChatMessage[]
  isAIThinking: boolean

  // 操作
  loadPresentation: (id: string) => Promise<void>
  switchSlide: (index: number) => void
  updateCode: (type: 'html' | 'css' | 'js', code: string) => void
  save: () => Promise<void>
  sendAIMessage: (message: string) => Promise<void>
  applyAISuggestion: () => void
}
```

### 4.3 风格管理

#### 功能清单

- 查看所有风格（网格/列表视图）
- 创建新风格
- 编辑现有风格
- 删除风格
- 导入风格（JSON 文件）
- 导出风格（JSON 文件）
- 复制风格

#### 风格数据结构

```typescript
interface DesignStyle {
  id: string
  name: string
  description: string
  category: string
  rules: string           // Markdown 格式的设计规则
  colorPalette: {
    primary: string
    secondary: string
    background: string
    text: string
    accent?: string[]
  }
  typography: {
    headingFont: string
    bodyFont: string
    headingSizes: number[]
    bodySize: number
  }
  spacing: {
    section: number
    element: number
    text: number
  }
  effects?: {
    gradients?: string[]
    shadows?: string[]
    animations?: string[]
  }
  examples: string[]
}
```

### 4.4 LLM 配置

#### 配置管理界面

- 显示已添加的配置列表
- 添加新配置
- 编辑配置
- 删除配置
- 测试连接
- 设置默认配置

#### 数据模型

```prisma
model LLMConfig {
  id          String   @id @default(cuid())
  userId      String
  name        String              // 配置名称
  provider    String              // anthropic / openai-compatible / ollama / custom
  baseURL     String              // API 地址
  apiKey      String              // 加密存储
  model       String              // 模型名称
  isDefault   Boolean   @default(false)

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@unique([userId, name])
}
```

### 4.5 预览与导出

#### 预览功能

- 全屏预览当前幻灯片
- 幻灯片缩略图导航
- 上一页/下一页切换
- 自动播放
- 全屏演示模式

#### 导出格式

| 格式 | 说明 |
|------|------|
| HTML | 单个 HTML 文件，包含所有样式 |
| 项目 | HTML + CSS + JS 分离文件 |
| 分享链接 | 在线预览链接（可选） |

---

## 五、业务流程

### 5.1 完整用户流程

```
1. 首次使用
   登录/注册 → 进入应用 → 添加 LLM 配置

2. 创建演示文稿
   点击新建 → 选择风格 → 描述需求 → 设置参数 → 确认模型 → AI 生成 → 预览效果 → 进入编辑/返回

3. 编辑演示文稿
   选择文稿 → 预览/编辑 → 代码修改/AI 对话 → 保存/导出

4. 管理风格
   侧栏风格 → 查看/编辑/创建 → 导入/导出
```

---

## 六、API 变更

### 6.1 新增接口

```
POST   /llm-configs           # 创建 LLM 配置
GET    /llm-configs           # 获取用户所有配置
PUT    /llm-configs/:id       # 更新配置
DELETE /llm-configs/:id       # 删除配置
POST   /llm-configs/:id/test  # 测试连接
PUT    /llm-configs/:id/default # 设为默认

POST   /design-styles/import  # 导入风格
GET    /design-styles/:id/export # 导出风格
POST   /design-styles/:id/duplicate # 复制风格
```

### 6.2 修改接口

```
POST /ai/generate-presentation
  新增参数: llmConfigId (可选，临时切换模型)
```

---

## 七、实现优先级

### Phase 1: 基础重构
1. 单页应用架构搭建
2. 侧边栏导航
3. 演示文稿列表视图

### Phase 2: 核心流程
4. 创建向导（四步）
5. LLM 配置管理
6. 预览模式

### Phase 3: 编辑器
7. CodeMirror 集成
8. 实时预览
9. AI 对话面板

### Phase 4: 风格管理
10. 风格列表/编辑
11. 导入/导出功能

### Phase 5: 完善
12. 导出功能
13. 优化与测试

---

## 八、技术选型

| 技术 | 用途 | 版本 |
|------|------|------|
| Next.js | 前端框架 | 14.x |
| Zustand | 状态管理 | 4.x |
| CodeMirror | 代码编辑器 | 6.x |
| shadcn/ui | UI 组件 | latest |
| Tailwind CSS | 样式 | 3.x |
| Fastify | 后端框架 | 4.x |
| Prisma | ORM | 5.x |

---

## 九、风险与注意事项

1. **数据迁移**：现有数据库需要添加 LLMConfig 表，需要迁移脚本
2. **代码复用**：尽量复用现有 API 和组件，减少重写
3. **状态管理**：单页应用状态复杂，需要合理设计 Store
4. **性能**：CodeMirror 和预览 iframe 需要注意内存管理

---

*文档结束*
