# Tasks

- [ ] Task 1: 扩展后端 `Template` 数据库模型及模块
  - [ ] SubTask 1.1: 在 `prisma/schema.prisma` 中新增 `Template` 模型，并关联到项目。
  - [ ] SubTask 1.2: 运行数据库迁移并初始化基础模板数据（如：默认暗色、极简亮色、赛博朋克）。
  - [ ] SubTask 1.3: 实现简单的模板查询 API。

- [ ] Task 2: 前端“新建项目”和“AI 生成”弹窗集成模板选择器
  - [ ] SubTask 2.1: 在 `packages/frontend/src/app/dashboard/page.tsx` 的创建项目表单中，添加可视化模板选择 UI。
  - [ ] SubTask 2.2: 在 `packages/frontend/src/components/ai/GenerateDialog.tsx` 弹窗中，同样集成模板选择。

- [ ] Task 3: 实现基于模板的主题应用与 AI 内容渲染同步
  - [ ] SubTask 3.1: 在项目创建逻辑中，将选中的模板 ID 传给后端保存。
  - [ ] SubTask 3.2: 调整 `packages/frontend/src/app/editor/[projectId]/page.tsx` 的渲染逻辑，使 AI 生成新幻灯片时，读取并应用当前项目关联模板的初始样式（背景色、文本默认颜色等）。

# Task Dependencies
- Task 2 和 Task 3 依赖于 Task 1 提供的数据库结构和 API。
- Task 3 的渲染调整可能需要配合之前修复的样式约束逻辑。
