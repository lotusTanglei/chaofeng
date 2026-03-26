

# Chaofeng - AI辅助HTML幻灯片编辑器

[![Chaofeng Logo](https://img.shields.io/badge/Chaofeng-HTML幻灯片编辑器-blue)](https://gitee.com/LOTUStudio/chaofeng)
[![License](https://img.shields.io/badge/license-MIT-green)](https://gitee.com/LOTUStudio/chaofeng)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3.3-blue)](https://www.typescriptlang.org)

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

- **所见即所得编辑器**：拖拽组件、实时预览、多选和框选、组件对齐分布、撤销/重做
- **27种组件类型**：文本、图片、视频、音频、形状、图标、按钮、Markdown、代码块、图表、表格、时间轴、二维码等
- **12种内置主题**：赛博朋克、极简、海洋、紫罗兰等
- **动画系统**：12种组件动画 + 8种幻灯片过渡效果

### 🎬 演示模式

- **双视图模式**：观众视图（纯净展示）+ 演讲者视图（当前页/下一页预览/备注/计时器）
- **演示控制**：键盘快捷键、自动播放、全屏模式、进度条显示

### 🤖 AI功能

- 主题自动生成大纲
- AI生成幻灯片内容
- 智能布局和配色建议

## 🚀 快速开始

### 系统要求

- Node.js 18+ LTS
- pnpm 8+ (推荐) 或 npm 9+
- Git

### 安装与启动

```bash
# 克隆项目
git clone https://gitee.com/LOTUStudio/chaofeng.git
cd chaofeng

# 安装依赖（推荐使用 pnpm）
pnpm install

# 启动应用
pnpm start
```

启动后，浏览器会自动打开 `http://localhost:3000`

### 测试账号

- 邮箱: `test@chaofeng.com`
- 密码: 无需密码（开发模式）

## 🛠️ 技术栈

### 前端

- **框架**：Next.js 14+ (App Router)、React 18+、TypeScript 5.3+
- **UI**：Tailwind CSS、Radix UI、Lucide Icons
- **状态管理**：Zustand
- **编辑器**：dnd-kit (拖拽)、自定义组件渲染系统

### 后端

- **框架**：Fastify、Node.js 18+
- **数据库**：Prisma ORM + SQLite (开发) / PostgreSQL (生产)
- **认证**：Passport.js + JWT
- **AI集成**：OpenAI SDK、Anthropic SDK

### 开发工具

- **Monorepo**：Turborepo + pnpm workspace
- **代码质量**：ESLint、Prettier、Commitlint

## 📁 项目结构

```
chaofeng/
├── packages/
│   ├── frontend/          # Next.js 前端应用
│   │   └── src/
│   │       ├── app/       # 页面路由
│   │       ├── components/# React组件
│   │       ├── lib/       # 工具函数
│   │       ├── stores/    # Zustand状态
│   │       └── types/     # TypeScript类型
│   │
│   ├── backend/           # Fastify 后端服务
│   │   └── src/
│   │       ├── routes/    # API路由
│   │       ├── services/  # 业务逻辑
│   │       └── models/    # Prisma数据模型
│   │
│   └── launcher/          # Electron桌面应用（可选）
│
├── scripts/               # 构建脚本
├── docker/                # Docker配置
└── docs/                  # 项目文档
```

## 🤝 贡献指南

欢迎贡献代码！请查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详细信息。

### Git提交规范

```bash
# 功能
git commit -m "feat: 添加动画效果系统"

# 修复
git commit -m "fix: 修复组件拖拽时的性能问题"

# 文档
git commit -m "docs: 更新README安装说明"
```

## 📄 许可证

本项目采用 MIT 许可证 - 查看 LICENSE 文件了解详情。

## 📞 支持与反馈

- 🐛 问题反馈: [Issues](https://gitee.com/LOTUStudio/chaofeng/issues)
- 💡 功能建议: [Discussions](https://gitee.com/LOTUStudio/chaofeng/discussions)

---

<div align="center">

**如果觉得这个项目有帮助，请给个 ⭐️ Star 支持一下！**

Made with ❤️ by Chaofeng Team

</div>