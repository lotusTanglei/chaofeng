# Chaofeng - AI辅助HTML幻灯片编辑器

!\[Chaofeng Logo]\(<https://img.shields.io/badge/Chaofeng-HTML幻灯片编辑器-blue> null)
!\[License]\(<https://img.shields.io/badge/license-MIT-green> null)
!\[Node.js]\(<https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen> null)
!\[TypeScript]\(<https://img.shields.io/badge/TypeScript-5.3.3-blue> null)

**Chaofeng** 是一款基于浏览器的专业在线幻灯片编辑器，核心价值是**用 AI 辅助快速生成 PPT 风格的 HTML 演示文稿**，支持导出为独立 HTML 文件离线演示。

## ✨ 核心特性

- **🤖 AI驱动**：输入主题，AI生成完整大纲和内容（支持OpenAI/Claude）
- **🔒 隐私优先**：BYOK模式，用户自带API Key，数据本地存储
- **🚀 一键部署**：支持Windows/Mac双击启动，无需复杂配置
- **🎨 专业编辑器**：拖拽排序、富文本编辑、实时预览
- **📤 高质量导出**：基于Reveal.js生成专业HTML演示文稿
- **💻 本地优先**：SQLite数据库，完全离线使用

## 🎯 功能列表

### 📝 编辑器功能

- **所见即所得编辑器**
  - 拖拽组件到画布
  - 实时预览和编辑
  - 多选和框选组件（Shift+点击、拖拽框选）
  - 组件对齐和分布工具
  - 撤销/重做功能
- **丰富的组件库**（27种组件类型）
  - **文本类**：标题、副标题、正文、列表、引用
  - **媒体类**：图片、视频、音频（支持本地上传）
  - **形状类**：矩形、圆形、三角形、星形、箭头
  - **装饰类**：图标、分割线、徽章、卡片
  - **交互类**：按钮、进度条、评分、链接
  - **高级类**：Markdown、代码块、图表、表格、时间轴、二维码、iframe
- **样式和主题**
  - 12种内置主题（赛博朋克、极简、海洋、紫罗兰等）
  - 动态主题切换，组件颜色自动适配
  - 自定义颜色方案
  - 字体和排版控制
- **动画和过渡效果**
  - **组件动画**（12种）：淡入淡出、滑入、缩放、旋转、弹跳、翻转
  - **幻灯片过渡**（8种）：淡入淡出、滑动、缩放、旋转
  - 可配置动画时长、延迟、缓动函数
  - 动画时间线预览
- **图层管理**
  - 置于顶层/底层
  - 上移/下移一层
  - Z-index控制
  - 锁定和隐藏组件

### 🎬 演示模式

- **双视图模式**
  - 观众视图：纯净的幻灯片展示
  - 演讲者视图：当前页、下一页预览、演讲者备注、计时器
- **演示控制**
  - 键盘快捷键（方向键、空格、Enter）
  - 自动播放功能
  - 全屏模式支持
  - 进度条显示
- **演讲者工具**
  - 实时计时器
  - 演讲者备注（观众不可见）
  - 下一张预览
  - 幻灯片导航

### 🎨 幻灯片设置

- **背景设置**
  - 纯色背景
  - 渐变背景
  - 图片背景（支持上传）
  - 背景位置和尺寸控制
- **音乐设置**
  - 背景音乐上传
  - 循环播放选项
  - 自动播放控制
- **幻灯片属性**
  - 幻灯片标题和描述
  - 演讲者备注
  - 过渡效果配置

### 🤖 AI功能

- **智能生成**
  - 主题自动生成大纲
  - AI生成幻灯片内容
  - 智能布局建议
  - 配色方案推荐
- **内容优化**
  - 文字润色和精简
  - 智能配图建议
  - 数据可视化建议

### 📤 导出功能

- **HTML导出**
  - 基于Reveal.js的标准格式
  - 完全独立，无需服务器
  - 支持所有动画和过渡效果
  - 可移植的离线文件
- **其他格式**（计划中）
  - PDF导出
  - 图片导出（PNG/JPG）
  - PPTX导出

## 🚀 快速开始

### 系统要求

- Node.js 18+ LTS
- pnpm 8+ (推荐) 或 npm 9+
- Git

### 安装与启动

#### 方法一：使用 pnpm（推荐）

```bash
# 1. 克隆项目
git clone https://gitee.com/your-repo/chaofeng.git
cd chaofeng

# 2. 安装 pnpm（如果尚未安装）
npm install -g pnpm

# 3. 安装依赖
pnpm install

# 4. 启动应用
pnpm start
```

#### 方法二：使用 npm（无需安装 pnpm）

```bash
# 1. 克隆项目
git clone https://gitee.com/your-repo/chaofeng.git
cd chaofeng

# 2. 安装依赖
npm run install:all

# 3. 启动应用
npm run dev:npm
# Mac/Linux 也可以直接运行：
./start-dev.sh
```

启动后，浏览器会自动打开 `http://localhost:3000`

### 测试账号

- 邮箱: `test@chaofeng.com`
- 密码: 无需密码（开发模式）

## 🏗️ 项目结构

```
chaofeng/
├── packages/                          # Monorepo结构
│   ├── frontend/                     # Next.js前端应用
│   │   ├── src/
│   │   │   ├── app/                  # Next.js App Router页面
│   │   │   │   ├── editor/[projectId]/  # 编辑器主页面
│   │   │   │   ├── present/[projectId]/ # 演示模式
│   │   │   │   └── page.tsx           # 首页
│   │   │   ├── components/           # React组件
│   │   │   │   ├── editor/           # 编辑器相关组件
│   │   │   │   │   ├── SlideCanvas.tsx       # 画布组件
│   │   │   │   │   ├── PropertyPanel.tsx    # 属性面板
│   │   │   │   │   ├── ComponentToolbar.tsx # 组件工具栏
│   │   │   │   │   ├── SlideSettings.tsx    # 幻灯片设置
│   │   │   │   │   ├── PresentationMode.tsx # 演示模式
│   │   │   │   │   └── components/        # 子组件
│   │   │   │   ├── ui/                # 通用UI组件
│   │   │   │   └── providers/         # Context提供者
│   │   │   ├── lib/                   # 工具函数
│   │   │   │   ├── api.ts             # API客户端
│   │   │   │   ├── component-templates.ts # 组件模板
│   │   │   │   └── utils.ts           # 工具函数
│   │   │   ├── stores/                # Zustand状态管理
│   │   │   │   ├── auth-store.ts      # 认证状态
│   │   │   │   ├── editor-store.ts    # 编辑器状态
│   │   │   │   └── project-store.ts   # 项目状态
│   │   │   ├── styles/                # 样式文件
│   │   │   │   ├── globals.css        # 全局样式
│   │   │   │   └── animations.css     # 动画样式
│   │   │   └── types/                 # TypeScript类型定义
│   │   │       ├── slide.ts           # 幻灯片类型
│   │   │       ├── theme.ts           # 主题类型
│   │   │       └── index.ts           # 导出所有类型
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── backend/                      # Fastify后端服务
│   │   ├── src/
│   │   │   ├── routes/                # API路由
│   │   │   │   ├── auth.ts            # 认证相关
│   │   │   │   ├── projects.ts        # 项目管理
│   │   │   │   ├── slides.ts          # 幻灯片CRUD
│   │   │   │   └── ai.ts              # AI生成接口
│   │   │   ├── services/              # 业务逻辑
│   │   │   │   ├── ai-service.ts      # AI服务封装
│   │   │   │   ├── export-service.ts  # 导出服务
│   │   │   │   └── crypto-service.ts  # 加密服务
│   │   │   ├── models/                # 数据模型
│   │   │   │   └── prisma/            # Prisma schema
│   │   │   ├── middleware/            # 中间件
│   │   │   │   ├── auth.ts            # 认证中间件
│   │   │   │   └── error-handler.ts   # 错误处理
│   │   │   └── app.ts                 # Fastify应用入口
│   │   ├── prisma/
│   │   │   └── schema.prisma          # 数据库schema
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── launcher/                     # 桌面应用（可选）
│       ├── src/
│       │   ├── main.ts                # Electron主进程
│       │   └── preload.ts             # 预加载脚本
│       └── package.json
│
├── scripts/                          # 构建和部署脚本
│   ├── build.sh                      # 构建脚本
│   ├── dev.sh                        # 开发启动脚本
│   └── release.sh                    # 发布脚本
│
├── docker/                           # Docker配置
│   ├── Dockerfile                    # 生产环境镜像
│   ├── docker-compose.yml            # 开发环境配置
│   └── nginx.conf                    # Nginx配置
│
├── docs/                             # 项目文档
│   ├── API.md                        # API文档
│   ├── DEPLOYMENT.md                 # 部署指南
│   └── CONTRIBUTING.md               # 贡献指南
│
├── .husky/                           # Git hooks
├── package.json                      # 根package.json
├── pnpm-workspace.yaml               # pnpm workspace配置
├── turbo.json                        # Turborepo配置
├── commitlint.config.js              # Commitlint配置
├── lint-staged.config.js             # Lint-staged配置
├── .prettierrc                       # Prettier配置
└── README.md                         # 项目说明
```

### 关键目录说明

#### 前端核心目录

- **`src/app/editor/[projectId]/`** - 编辑器主页面，包含画布、工具栏、属性面板
- **`src/components/editor/`** - 编辑器核心组件
  - `SlideCanvas.tsx` - 画布，负责组件渲染和交互
  - `PropertyPanel.tsx` - 属性面板，编辑组件属性
  - `ComponentToolbar.tsx` - 组件工具栏，拖拽添加组件
  - `SlideSettings.tsx` - 幻灯片设置，背景、音乐、过渡效果
  - `PresentationMode.tsx` - 演示模式，支持演讲者视图和观众视图
- **`src/components/editor/components/`** - 组件渲染器
  - `SlideComponentRenderer.tsx` - 统一的组件渲染入口
- **`src/lib/component-templates.ts`** - 组件模板定义
- **`src/styles/animations.css`** - 所有动画效果定义
- **`src/types/slide.ts`** - 幻灯片和组件类型定义

#### 后端核心目录

- **`src/routes/`** - API路由定义
- **`src/services/`** - 业务逻辑服务层
- **`src/models/prisma/`** - 数据库模型和Schema

## 🛠️ 技术栈

### 前端技术栈

- **核心框架**
  - [Next.js 14+](https://nextjs.org/) - React框架，使用App Router
  - [React 18+](https://react.dev/) - UI库，使用CSR模式
  - [TypeScript 5.3+](https://www.typescriptlang.org/) - 类型安全的JavaScript
- **UI和样式**
  - [Tailwind CSS](https://tailwindcss.com/) - 原子化CSS框架
  - [Radix UI](https://www.radix-ui.com/) - 无障碍组件库
  - [Lucide Icons](https://lucide.dev/) - 图标库
  - CSS动画 - 自定义动画系统（12种组件动画 + 8种幻灯片过渡）
- **状态管理**
  - [Zustand](https://zustand-demo.pmnd.rs/) - 轻量级状态管理
  - [React Hooks](https://react.dev/reference/react) - 内置状态管理
- **编辑器相关**
  - [dnd-kit](https://dndkit.com/) - 拖拽功能
  - [React Hotkeys Hook](https://github.com/JohannesKlaiber/react-hotkeys-hook) - 快捷键支持
  - 自定义组件渲染系统 - 支持动态组件加载
- **主题系统**
  - CSS变量 - 动态主题切换
  - 12种预设主题 - 赛博朋克、极简、海洋等
  - 主题感知组件 - 自动适配主题颜色

### 后端技术栈

- **核心框架**
  - [Node.js 18+ LTS](https://nodejs.org/) - JavaScript运行时
  - [Fastify](https://fastify.io/) - 高性能Web框架
  - [TypeScript](https://www.typescriptlang.org/) - 类型安全
- **数据库和ORM**
  - [Prisma](https://www.prisma.io/) - 类型安全的ORM
  - [SQLite](https://www.sqlite.org/) - 开发环境
  - [PostgreSQL](https://www.postgresql.org/) - 生产环境
- **认证和安全**
  - [Passport.js](http://www.passportjs.org/) - 认证中间件
  - [JWT](https://jwt.io/) - JSON Web Token
  - [AES-GCM](https://en.wikipedia.org/wiki/Galois/Counter_Mode) - API Key加密存储
  - [bcrypt](https://github.com/kelektiv/node.bcrypt.js) - 密码哈希
- **API集成**
  - [OpenAI SDK](https://github.com/openai/openai-node) - GPT模型集成
  - [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript) - Claude模型集成
  - [Axios](https://axios-http.com/) - HTTP客户端

### 开发工具

- **构建工具**
  - [Turborepo](https://turbo.build/repo) - Monorepo构建系统
  - [pnpm](https://pnpm.io/) - 快速的包管理器
  - [TypeScript Compiler](https://www.typescriptlang.org/docs/handbook/compiler-options.html) - 类型检查
- **代码质量**
  - [ESLint](https://eslint.org/) - 代码检查
  - [Prettier](https://prettier.io/) - 代码格式化
  - [Commitlint](https://commitlint.js.org/) - 提交信息检查
  - [Lint-staged](https://github.com/okonet/lint-staged) - 暂存文件检查
- **测试**（计划中）
  - [Vitest](https://vitest.dev/) - 单元测试
  - [Playwright](https://playwright.dev/) - E2E测试
  - [Testing Library](https://testing-library.com/) - React组件测试

## 🏗️ 开发思路

### 架构设计原则

#### 1. 前后端分离 + Monorepo

```
采用 Monorepo 结构管理前后端代码，通过 Turborepo 实现统一的构建和开发流程。
- packages/frontend/ - Next.js 前端应用
- packages/backend/ - Fastify 后端服务
- packages/launcher/ - Electron 桌面应用（可选）
```

#### 2. 纯前端渲染（CSR）

```typescript
// 采用客户端渲染模式，无需服务端渲染
// 优势：更好的交互体验、离线支持、部署简单
export const dynamic = 'force-dynamic'; // 禁用 Next.js SSR
```

#### 3. 组件化设计

```typescript
// 所有幻灯片内容都是组件，统称为 SlideComponent
export type SlideComponent =
  | TextComponent
  | ImageComponent
  | ShapeComponent
  | CodeComponent
  | ChartComponent
  // ... 27种组件类型
```

### 核心功能实现

#### 组件系统架构

```
ComponentTemplate (模板定义)
    ↓
createComponent() (创建组件实例)
    ↓
SlideComponentRenderer (渲染组件)
    ↓
PropertyPanel (属性编辑)
```

#### 主题系统实现

```css
/* 使用 CSS 变量实现动态主题 */
:root {
  --theme-primary: #00fff5;
  --theme-secondary: #ff00ff;
  --theme-background: #0a0e27;
  /* ... 更多主题变量 */
}

/* JavaScript 动态更新主题 */
document.documentElement.style.setProperty('--theme-primary', newColor);
```

#### 动画系统

```typescript
// 动画配置接口
interface Animation {
  type: AnimationType;      // 动画类型
  duration: number;         // 持续时间（ms）
  delay?: number;           // 延迟（ms）
  easing?: EasingFunction;  // 缓动函数
}

// 组件级动画
component.animation = {
  type: 'fadeIn',
  duration: 500,
  delay: 100,
  easing: 'ease-out'
};

// 幻灯片级过渡
slide.transition = {
  type: 'slideLeft',
  duration: 600,
  easing: 'ease-in-out'
};
```

### 数据流设计

#### 状态管理（Zustand）

```typescript
// 编辑器状态
interface EditorState {
  selectedSlideId: string | null;
  selectedComponentId: string | null;
  selectedComponentIds: string[];  // 多选支持
  clipboard: SlideComponent[] | null;
  history: EditorHistoryItem[];
  historyIndex: number;
}

// 使用 Zustand 管理状态
const useEditorStore = create<EditorState>((set) => ({
  selectedSlideId: null,
  selectedComponentId: null,
  selectedComponentIds: [],
  // ...
}));
```

#### 数据持久化

```typescript
// 本地优先策略
const saveSlide = async (slide: Slide) => {
  // 1. 更新本地状态
  updateLocalState(slide);

  // 2. 保存到本地数据库（SQLite）
  await db.slide.update({ where: { id }, data: slide });

  // 3. 同步到服务器（如果在线）
  if (navigator.onLine) {
    await api.slides.update(slide);
  }
};
```

### 性能优化策略

#### 1. 组件渲染优化

```typescript
// 使用 React.memo 避免不必要的重渲染
export const SlideComponentRenderer = memo(function SlideComponentRenderer({
  component,
  isSelected,
  onSelect
}: Props) {
  // ...
});
```

#### 2. 拖拽性能优化

```typescript
// 使用 pendingUpdate 减少拖拽时的 API 调用
const [pendingUpdate, setPendingUpdate] = useState(null);

const handleMouseMove = (e: MouseEvent) => {
  // 只更新临时状态，不调用 API
  setPendingUpdate({ x: newX, y: newY });
};

const handleMouseUp = () => {
  // 拖拽结束时才保存到后端
  if (pendingUpdate) {
    onUpdateComponent(pendingUpdate);
    setPendingUpdate(null);
  }
};
```

#### 3. 虚拟滚动（计划中）

```typescript
// 对于大量幻灯片，使用虚拟滚动
import { VirtualScroller } from '@/components/VirtualScroller';

<VirtualScroller
  items={slides}
  itemHeight={100}
  renderItem={(slide) => <SlideThumbnail slide={slide} />}
/>
```

### 安全设计

#### API Key 加密存储

```typescript
// 使用 AES-GCM 加密 API Key
const encryptedKey = crypto.encrypt({
  algorithm: 'aes-256-gcm',
  key: userDerivedKey,
  data: apiKey
});

// 存储加密后的密钥
await db.userAPIKey.create({
  userId: user.id,
  provider: 'openai',
  encryptedKey
});
```

#### 内容安全策略（CSP）

```typescript
// 设置严格的 CSP 头
app.addHook('onSend', async (request, reply, payload) => {
  reply.header('Content-Security-Policy', [
    "default-src 'self'",
    "img-src 'self' data: https:",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'"
  ].join('; '));
});
```

### 可扩展性设计

#### 插件系统架构（计划中）

```typescript
// 插件接口定义
interface Plugin {
  name: string;
  version: string;
  init: (context: PluginContext) => void;
  components?: ComponentDefinition[];
  commands?: CommandDefinition[];
}

// 插件注册
const pluginRegistry = new Map<string, Plugin>();

function registerPlugin(plugin: Plugin) {
  pluginRegistry.set(plugin.name, plugin);
  plugin.init(context);
}
```

#### 自定义组件扩展

```typescript
// 用户可以定义自己的组件
const customComponent: ComponentTemplate = {
  type: 'custom-widget',
  defaultSize: { width: 300, height: 200 },
  icon: '🧩',
  label: '自定义组件',
  category: 'custom',
  defaultProps: {
    // 组件属性
  }
};

COMPONENT_TEMPLATES['custom-widget'] = customComponent;
```

## 📖 详细文档

- [开发指南](docs/DEVELOPMENT.md) - 完整的开发文档和技术细节
- [API文档](docs/API.md) - API接口说明 (待完善)
- [部署指南](docs/DEPLOYMENT.md) - 单机/生产部署说明 (待完善)

## 🎯 功能路线图

### ✅ 已完成功能 (v1.0)

- [x] 基础编辑器功能
  - [x] 拖拽添加组件
  - [x] 实时预览和编辑
  - [x] 组件选择和多选
  - [x] 框选功能
  - [x] 键盘快捷键支持
- [x] 27种组件类型
  - [x] 文本、图片、视频、音频
  - [x] 形状、按钮、图标
  - [x] Markdown、代码、图表
  - [x] 表格、时间轴、二维码等
- [x] 主题系统
  - [x] 12种内置主题
  - [x] 动态主题切换
  - [x] 组件颜色自动适配
- [x] 动画效果
  - [x] 12种组件动画
  - [x] 8种幻灯片过渡
  - [x] 可配置动画参数
- [x] 演示模式
  - [x] 观众视图
  - [x] 演讲者视图
  - [x] 实时计时器
  - [x] 演讲者备注
- [x] 图层管理
  - [x] 置于顶层/底层
  - [x] 上移/下移一层
  - [x] Z-index控制
- [x] 幻灯片设置
  - [x] 背景图片上传
  - [x] 背景音乐上传
  - [x] 过渡效果配置

### 🚧 开发中功能 (v1.1)

- [x] AI集成增强
  - [x] AI集成，提供页面进行url、model、api-key的配置（支持自定义兼容模型）
  - [x] 智能内容生成（支持富文本提示词）
  - [x] 图片自动配图
- [x] 导出功能
  - [x] HTML导出（基于Reveal.js）
  - [ ] PDF导出
  - [ ] 图片导出
- [x] 撤销/重做系统
  - [x] 操作历史记录
  - [x] 快捷键支持
  - [x] 历史导航

### 📅 计划中功能 (v2.0)

- [ ] 团队协作
  - [ ] 多人实时编辑
  - [ ] 评论和批注
  - [ ] 版本历史
  - [ ] 权限管理
- [ ] 模板系统
  - [ ] 预设模板库
  - [ ] 自定义模板
  - [ ] 模板分享
- [ ] 高级编辑功能
  - [ ] 吸附对齐
  - [ ] 网格系统
  - [ ] 标尺和参考线
  - [ ] 批量操作
- [ ] 移动端支持
  - [ ] 响应式编辑器
  - [ ] 触摸手势支持
  - [ ] 移动端预览
- [ ] 桌面应用
  - [ ] Electron封装
  - [ ] 本地文件直接编辑
  - [ ] 离线模式增强
- [ ] 插件系统
  - [ ] 插件API
  - [ ] 插件市场
  - [ ] 自定义组件扩展

### 💡 未来展望 (v3.0+)

- [ ] AI辅助设计
  - [ ] 智能布局建议
  - [ ] 自动配色方案
  - [ ] 内容优化建议
- [ ] 数据可视化增强
  - [ ] 更多图表类型
  - [ ] 实时数据绑定
  - [ ] 交互式图表
- [ ] 云端同步
  - [ ] 多设备同步
  - [ ] 自动保存
  - [ ] 冲突解决
- [ ] 社区功能
  - [ ] 公开分享
  - [ ] 模板市场
  - [ ] 协作空间

## ⌨️ 快捷键

### 编辑器快捷键

- **导航**
  - `← →` - 选择上一个/下一个幻灯片
  - `↑ ↓ ← →` - 微调选中组件位置
  - `Shift + ↑ ↓ ← →` - 快速移动组件（10px）
- **编辑操作**
  - `Delete / Backspace` - 删除选中组件
  - `Ctrl/Cmd + C` - 复制组件
  - `Ctrl/Cmd + V` - 粘贴组件
  - `Ctrl/Cmd + Z` - 撤销（计划中）
  - `Ctrl/Cmd + Shift + Z` - 重做（计划中）
- **选择操作**
  - `Shift + 点击` - 多选组件
  - `拖拽鼠标` - 框选组件

### 演示模式快捷键

- **幻灯片导航**
  - `← →` - 上一张/下一张幻灯片
  - `Space / Enter` - 下一张幻灯片
  - `Home` - 跳转到第一张
  - `End` - 跳转到最后一张
- **视图控制**
  - `F` - 切换全屏模式
  - `S` - 切换演讲者/观众视图
  - `ESC` - 退出演示模式

### 浏览器快捷键

- `Ctrl/Cmd + S` - 保存项目
- `Ctrl/Cmd + /` - 显示/帮助

## 🤝 贡献指南

欢迎贡献代码！请查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详细信息。

### 开发规范

#### Git提交规范

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```bash
# 功能
git commit -m "feat: 添加动画效果系统"

# 修复
git commit -m "fix: 修复组件拖拽时的性能问题"

# 文档
git commit -m "docs: 更新README安装说明"

# 样式
git commit -m "style: 格式化代码"

# 重构
git commit -m "refactor: 重构主题系统"

# 测试
git commit -m "test: 添加组件渲染单元测试"

# 构建
git commit -m "build: 更新构建配置"
```

#### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 和 Prettier 配置
- 组件使用函数式组件和 Hooks
- 状态管理使用 Zustand
- 样式使用 Tailwind CSS

#### Pull Request流程

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feat/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feat/amazing-feature`)
5. 开启 Pull Request
6. 等待 Code Review
7. 根据反馈修改
8. 合并到主分支

### 报告问题

- 使用 [Issues](https://gitee.com/LOTUStudio/chaofeng/issues) 报告Bug
- 提供详细的复现步骤
- 附上错误日志和截图
- 说明你的环境信息（操作系统、浏览器版本等）

### 功能建议

- 使用 [Discussions](https://gitee.com/LOTUStudio/chaofeng/discussions) 讨论新功能
- 说明功能的用例和价值
- 提供可能的实现方案

## 📄 许可证

本项目采用 [MIT 许可证](LICENSE) - 查看 LICENSE 文件了解详情。

```
MIT License

Copyright (c) 2024 Chaofeng Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🌟 致谢

感谢以下开源项目：

- [Next.js](https://nextjs.org/) - React框架
- [Fastify](https://fastify.io/) - Web框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架
- [Radix UI](https://www.radix-ui.com/) - UI组件库
- [dnd-kit](https://dndkit.com/) - 拖拽库
- [Prisma](https://www.prisma.io/) - ORM
- [Reveal.js](https://revealjs.com/) - HTML幻灯片框架

## 📞 支持与反馈

- 📧 邮箱: <support@chaofeng.com>
- 🐛 问题反馈: [Issues](https://gitee.com/LOTUStudio/chaofeng/issues)
- 💡 功能建议: [Discussions](https://gitee.com/LOTUStudio/chaofeng/discussions)
- 📖 文档: [开发指南](docs/DEVELOPMENT.md)
- 💬 社区讨论: \[Discord/微信群]（待定）

## 🔗 相关链接

- [在线演示](https://demo.chaofeng.com)（即将上线）
- [更新日志](CHANGELOG.md)（待完善）
- [常见问题](docs/FAQ.md)（待完善）

***

<div align="center">

**如果觉得这个项目有帮助，请给个 ⭐️ Star 支持一下！**

Made with ❤️ by Chaofeng Team

</div>
