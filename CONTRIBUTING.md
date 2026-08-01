# 参与贡献

首先，非常感谢你愿意为 WebDeck 贡献代码或文档！WebDeck 是一个致力于提供更灵活的 AI 辅助 HTML 网页演示生成方案的项目，我们欢迎任何形式的贡献。

## 贡献流程

### 1. 分支规范

我们使用标准的 Git Flow 分支模型：

- `master`: 生产环境的稳定版本，包含最新发布的标签（如 v1.1.0）。请不要直接提交代码到这个分支。
- `develop`: 日常开发主线，包含下一次发布的所有新功能。
- `feature/*`: 功能分支，用于开发新特性。请基于 `develop` 分支创建（例如：`feature/ai-templates`）。
- `fix/*`: 修复分支，用于修复 Bug。

### 2. 本地开发环境设置

请参考  [README.md](../README.md) 中关于环境配置的章节。

- 确保已安装 Node.js 18+ 和 pnpm
- 运行 `pnpm install` 安装所有工作区依赖
- 运行 `./start-dev.sh` 或 `pnpm dev` 启动全栈服务

### 3. 代码提交规范 (Commit Convention)

为了自动生成变更日志并保持历史清晰，我们强制使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范。
所有提交信息必须符合以下格式：

```
<type>(<scope>): <subject>
```

**常用的 Type：**
- `feat`: 新功能 (Feature)
- `fix`: 修复 Bug
- `docs`: 文档修改
- `style`: 代码格式修改，不影响逻辑 (空格、格式化、缺失的分号等)
- `refactor`: 重构 (既不修复 Bug 也不添加新功能的代码更改)
- `perf`: 性能优化
- `test`: 增加测试或更新测试
- `ci`: 对 CI 配置文件和脚本的更改
- `chore`: 其他不修改 `src` 或测试文件的杂项更改（如构建过程或辅助工具的变动）
- `revert`: 代码回退

**提交示例：**

```bash
git commit -m "feat(ai): 增加自定义兼容模型的配置项"
git commit -m "fix(editor): 修复组件拖拽越界的问题"
```

*提示：项目中已经配置了 husky 和 commitlint，如果提交信息格式不正确会被拦截。*

### 4. 代码风格检查 (Lint & Format)

在提交代码之前，请确保你的代码通过了 ESLint 和 Prettier 的检查：

```bash
# 在根目录运行全仓检查
pnpm lint
```

项目中配置了 `lint-staged`，在你执行 `git commit` 时会自动对暂存区的文件进行格式化修复，如果存在无法自动修复的严重语法错误，提交会被终止。

### 5. 提交 Pull Request (PR)

当你完成开发后：

1. 确保本地分支已经合并了最新的 `develop` 代码（解决所有冲突）。
2. 将你的分支推送到远端仓库。
3. 在 Gitee 上提交 Pull Request，**目标分支选择** **`develop`**。
4. 在 PR 描述中清晰地说明你的修改内容，如果关联了 Issue，请在描述中带上 `#Issue编号`。
5. 等待核心维护者进行 Code Review 并合并。

## 报告 Bug 或提出建议

即使你不写代码，报告 Bug 或提出有价值的功能建议同样是对项目极大的贡献！

- **提交 Issue**: 如果发现程序报错、页面卡死或功能不符合预期，请在 [Issues](https://github.com/lotusTanglei/webdeck/issues) 页面提交，并尽量附上复现步骤、报错截图和环境信息。
- **功能讨论**: 如果你对产品有新的想法或使用场景，欢迎在 [Discussions](https://github.com/lotusTanglei/webdeck/discussions) 中开启讨论，评估后再纳入开发计划。

再次感谢你的参与！
