# Everything-Claude-Code 集成指南

> 本文档介绍如何使用 [everything-claude-code](https://github.com/affaan-m/everything-claude-code) 的组件

## 📖 概述

[Everything-Claude-Code](https://github.com/affaan-m/everything-claude-code) 是 Anthropic 黑客松的获奖项目，提供了经过实战验证的 Claude Code 配置集合。

**项目统计**：
- 31,572+ ⭐ Stars
- 3,812+ 🍴 Forks
- 12 Agents
- 16 Commands
- 8 Rules
- 完整的 Hooks 自动化系统

---

## 🤖 Agents（专业子代理）

Agents 是专门的 AI 代理，每个代理都有特定的专长和配置。

### 可用 Agents

#### 1. planner（规划专家）
- **用途**：功能实现规划、架构设计
- **工具**：Read, Grep, Glob
- **模型**：Opus
- **使用**：`/plan 添加用户登录功能`

#### 2. architect（架构设计师）
- **用途**：系统架构设计、技术选型
- **使用场景**：大型功能重构、技术栈迁移

#### 3. code-reviewer（代码审查员）
- **用途**：代码质量审查、最佳实践检查
- **使用**：`/code-review 审查最近的 PR`

#### 4. tdd-guide（TDD 指导专家）
- **用途**：测试驱动开发指导
- **使用**：`/tdd 实现用户注册功能`

#### 5. security-reviewer（安全审查员）
- **用途**：安全漏洞分析、OWASP Top 10 检查
- **使用场景**：处理用户输入、认证授权代码

#### 6. build-error-resolver（构建错误排查员）
- **用途**：构建失败诊断和修复
- **使用**：`/build-fix`

#### 7. database-reviewer（数据库审查员）
- **用途**：SQL 优化、架构审查
- **使用场景**：慢查询优化、数据建模

#### 8. refactor-cleaner（重构清理员）
- **用途**：代码重构、死代码清理
- **使用**：`/refactor-clean`

#### 9. doc-updater（文档更新员）
- **用途**：文档同步更新
- **使用场景**：API 变更后更新文档

#### 10. e2e-runner（E2E 测试员）
- **用途**：端到端测试生成和执行
- **使用**：`/e2e`

#### 11. go-build-resolver（Go 构建解析员）
- **用途**：Go 语言构建错误修复
- **使用**：`/go-build`

#### 12. go-reviewer（Go 审查员）
- **用途**： Go 代码惯用法检查
- **使用**：`/go-review`

### 如何使用 Agents

#### 方式 1：通过 Commands
```bash
# 使用 /plan 命令会自动调用 planner agent
/plan 我需要添加一个用户认证功能
```

#### 方式 2：通过 /orchestrate
```bash
# 编排多个 agents
/orchestrate 规划 + 实现 + 测试
```

#### 方式 3：直接调用
在 Claude Code 中直接描述需求，系统会自动选择合适的 agent。

---

## 📋 Commands（斜杠命令）

Commands 是预定义的工作流，用于快速执行常见任务。

### 核心命令

#### /plan - 功能规划
```bash
/plan 添加实时通知功能
```
**作用**：调用 planner agent 创建实施计划

#### /tdd - TDD 开发流程
```bash
/tdd 实现用户登录
```
**作用**：使用测试驱动开发实现功能

#### /code-review - 代码审查
```bash
/code-review 审查最近的 PR
```
**作用**：执行全面的代码审查

#### /verify - 验证循环
```bash
/verify
```
**作用**：运行完整的验证循环

#### /learn - 提取模式
```bash
/learn
```
**作用**：从当前会话中提取和学习模式

#### /refactor-clean - 重构清理
```bash
/refactor-clean
```
**作用**：清理死代码和重构

#### /checkpoint - 保存状态
```bash
/checkpoint
```
**作用**：保存当前项目状态

#### /eval - 评估会话
```bash
/eval
```
**作用**：评估当前会话质量

#### /orchestrate - 编排代理
```bash
/orchestrate 规划 + 实现
```
**作用**：编排多个 agents 协同工作

### Go 专用命令

- `/go-build` - Go 构建和错误修复
- `/go-review` - Go 代码审查
- `/go-test` - Go 测试运行

### 其他命令

- `/build-fix` - 修复构建错误
- `/e2e` - 生成 E2E 测试
- `/setup-pm` - 配置包管理器
- `/test-coverage` - 检查测试覆盖率
- `/update-codemaps` - 更新代码映射
- `/update-docs` - 更新文档

---

## 📏 Rules（开发规则）

Rules 是项目开发时必须遵守的规则。

### 安全规则 (security.md)

提交前必须检查：
- [ ] 无硬编码密钥
- [ ] 所有用户输入已验证
- [ ] SQL 注入防护
- [ ] XSS 防护
- [ ] CSRF 防护
- [ ] 认证/授权验证
- [ ] 端点限流
- [ ] 错误消息不泄露敏感数据

### 代码风格 (coding-style.md)

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 函数不超过 50 行
- 文件不超过 300 行
- 使用有意义的变量名

### 测试规则 (testing.md)

- 新功能必须有测试
- 测试覆盖率 > 80%
- 使用描述性测试名称
- 一个测试一个断言

### Git 工作流 (git-workflow.md)

- 提交前运行测试
- 使用语义化提交消息
- 不要提交已编译文件
- PR 必须通过审查

### 代理使用规则 (agents.md)

- 复杂任务使用 agents
- 规划任务使用 planner
- 审查代码使用 code-reviewer

### 性能规则 (performance.md)

- 避免 N+1 查询
- 使用索引
- 缓存频繁访问的数据
- 懒加载大型组件

### Hooks 规则 (hooks.md)

- hooks 自动运行
- 不要禁用 hooks
- hooks 失败时修复问题

### 设计模式 (patterns.md)

- 优先使用组合而非继承
- 使用工厂模式创建对象
- 使用策略模式封装算法
- 使用观察者模式处理事件

---

## 🔗 Hooks（自动化系统）

Hooks 是在特定事件触发的自动化脚本。

### 可用的 Hooks

#### PreToolUse（工具使用前）

1. **Dev 服务器检查**：阻止在 tmux 外运行 dev 服务器
2. **Tmux 提醒**：提醒在 tmux 中运行长时间命令
3. **Git push 提醒**：推送前提醒检查更改
4. **文档创建警告**：在标准位置外创建文档时发出警告（已改为白名单模式）
5. **压缩建议**：建议手动压缩上下文

#### SessionStart（会话开始）

- 加载上一个会话的上下文
- 检测包管理器（npm, pnpm, yarn, bun）

#### SessionEnd（会话结束）

- 持久化会话状态
- 评估会话以提取可学习的模式

#### PreCompact（压缩前）

- 保存状态在上下文压缩前

#### PostToolUse（工具使用后）

1. **PR 日志**：创建 PR 后记录 URL 和审查命令
2. **构建分析**：构建后异步分析结果
3. **代码格式化**：编辑后自动格式化 JS/TS
4. **TypeScript 检查**：编辑 TS 文件后运行类型检查
5. **Console.log 警告**：警告代码中的 console.log 语句

#### Stop（停止时）

- 检查修改文件中的 console.log

### 自定义 Hooks

Hook 脚本位于 `.claude/hooks/scripts/`：

- `session-start.js` - 会话开始脚本
- `session-end.js` - 会话结束脚本
- `pre-compact.js` - 压缩前脚本
- `suggest-compact.js` - 建议压缩脚本
- `evaluate-session.js` - 评估会话脚本
- `check-console-log.js` - 检查 console.log 脚本

---

## 🎭 Contexts（动态上下文）

Contexts 是不同的工作模式，可以改变 Claude 的行为。

### 可用的 Contexts

#### dev.md（开发模式）

- 优先实现代码
- 偏好工作解决方案而非完美方案
- 更改后运行测试
- 保持提交原子化

**优先级**：先让它工作 → 再让它正确 → 最后让它整洁

#### review.md（审查模式）

- 专注于代码质量和安全
- 检查测试覆盖
- 验证文档
- 确保符合最佳实践

**优先级**：安全性 → 正确性 → 性能 → 可维护性

#### research.md（研究模式）

- 阅读代码多于编写代码
- 使用 Read 工具而非 Edit
- 探索和发现
- 记录发现

**优先级**：理解 → 探索 → 记录

---

## 🚀 快速开始

### 1. 使用 Agents 规划功能

```bash
/plan 添加用户认证功能
```

planner agent 将：
1. 重述需求
2. 识别风险
3. 创建分步计划
4. 等待你的确认

### 2. 使用 TDD 工作流实现

```bash
/tdd 实现用户登录
```

tdd-guide agent 将：
1. 先写测试
2. 实现功能
3. 运行测试
4. 确保覆盖率

### 3. 使用代码审查

```bash
/code-review 审查最近的 PR
```

code-reviewer agent 将：
1. 检查代码质量
2. 识别潜在问题
3. 建议改进
4. 验证测试覆盖

### 4. 编排多个 Agents

```bash
/orchestrate 规划 + 实现 + 审查
```

这将按顺序调用：
1. planner - 创建计划
2. architect - 设计架构
3. tdd-guide - TDD 实现
4. code-reviewer - 审查代码

---

## 💡 最佳实践

### 1. 根据项目类型选择方法论

| 项目类型 | 推荐方法 | 原因 |
|---------|---------|------|
| API/后端 | TDD | 接口明确，测试先行 |
| UI/前端 | Vibe Coding | 视觉迭代，快速反馈 |
| 全栈 | 两者结合 | 兼顾前后端特点 |

### 2. Hooks 配置建议

- **开发模式**：启用所有 hooks
- **快速原型**：禁用文档限制 hook
- **团队协作**：启用 Git hooks

### 3. Agents 选择指南

| 任务 | 推荐 Agent |
|------|-----------|
| 需求不明确 | planner |
| 架构重构 | architect |
| 性能问题 | performance 规则 + refactor-cleaner |
| 安全漏洞 | security-reviewer |
| 构建失败 | build-error-resolver |

### 4. Commands 使用场景

```bash
# 开始新功能
/plan 需求描述

# 实现（TDD）
/tdd 功能实现

# 修复问题
/build-fix 或 /go-build

# 代码审查
/code-review

# 提取学习
/learn
```

---

## 🛠️ 故障排除

### Agent 未触发

确保：
1. Agent 文件存在于 `.claude/agents/`
2. 使用正确的命令格式（如 `/plan`）
3. 检查 settings.local.json 权限

### Hook 未运行

检查：
1. `hooks.json` 配置正确
2. Hook 脚本有执行权限
3. 脚本中的 Node.js 路径正确

### Command 未找到

确保：
1. Command 文件存在于 `.claude/commands/`
2. 文件名与命令名匹配（如 `plan.md` → `/plan`）

---

## 📚 相关资源

- [everything-claude-code GitHub](https://github.com/affaan-m/everything-claude-code)
- [Claude Code 官方文档](https://docs.anthropic.com/claude-code)
- [项目 README](../README.md)
- [CHANGELOG](../CHANGELOG.md)

---

**最后更新**: 2026-01-27
**版本**: 0.4.0
