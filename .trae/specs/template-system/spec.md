# Template System Spec

## Why
目前用户在使用 AI 生成幻灯片或手动创建时，每次都需要从一张白纸（深色空画布）开始，缺乏预设的版式和主题。这不仅让 AI 生成的幻灯片显得过于简陋，也增加了用户的排版负担。引入模板系统可以提供预设的主题配色、背景和组件默认样式，让生成的演示文稿瞬间具备专业感。

## What Changes
- 数据库层：增加 `Template` 模型，支持存储模板的名称、封面图、主题配置（颜色、字体、背景）等。
- 后端接口：提供获取公共模板列表的 API。
- 前端页面：
  - 在“新建项目”和“AI生成”入口处，增加**选择模板**的交互环节。
  - 创建基于选中模板的统一主题提供者（Theme Provider 或结合现有机制）。
- AI 生成逻辑增强：AI 生成的组件需要继承所选模板的初始样式规范（比如：选择了赛博朋克模板，标题默认是发光青色；选择了极简白模板，标题默认是深灰色）。

## Impact
- Affected specs: `README.md` v1.1 中的“模板系统”和“AI辅助设计”。
- Affected code:
  - `packages/backend/prisma/schema.prisma`
  - `packages/backend/src/modules/` (新增 template 模块)
  - `packages/frontend/src/app/dashboard/page.tsx`
  - `packages/frontend/src/components/ai/GenerateDialog.tsx`
  - `packages/frontend/src/types/` (扩展主题相关的类型定义)

## ADDED Requirements
### Requirement: Preset Templates
系统 SHALL 提供至少 3 个预设的基础模板（如：默认暗色、极简亮色、赛博朋克风），供用户在创建项目或请求 AI 生成时选择。
#### Scenario: User creates a new AI presentation with a template
- **WHEN** 用户点击“AI生成演示文稿”，在弹窗中选中了“极简亮色”模板并输入主题
- **THEN** 生成的幻灯片画布默认背景变为白色/浅灰，AI 生成的文本颜色默认应用为深色，整体风格符合所选模板。

## MODIFIED Requirements
### Requirement: Project Creation Flow
原来仅输入项目名称的创建流程，需要扩展为支持选择基础模板 ID 的流程。如果未选择，则应用系统默认的 Fallback 模板。
