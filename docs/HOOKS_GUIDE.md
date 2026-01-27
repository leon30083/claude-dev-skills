# Hooks 配置指南

> everything-claude-code 集成的 Hooks 自动化系统完整指南

## 📖 概述

Hooks 是在特定事件触发的自动化脚本，用于增强开发体验和保证代码质量。

**配置文件**：`.claude/hooks/hooks.json`

**脚本目录**：`.claude/hooks/scripts/`

---

## 🔄 Hook 类型

### 1. PreToolUse（工具使用前）

在执行工具前触发，可以阻止或修改工具调用。

#### 可用的 PreToolUse Hooks

##### 1.1 Dev 服务器检查

**检查**：阻止在 tmux 外运行 dev 服务器

**匹配规则**：
```javascript
tool == "Bash" && tool_input.command matches "(npm run dev|pnpm( run)? dev|yarn dev|bun run dev)"
```

**作用**：
```bash
[Hook] BLOCKED: Dev server must run in tmux for log access
[Hook] Use: tmux new-session -d -s dev "npm run dev"
[Hook] Then: tmux attach -t dev
```

**为什么需要**：dev 服务器的日志需要在 tmux 中持久化保存。

##### 1.2 Tmux 提醒

**检查**：提醒在 tmux 中运行长时间命令

**匹配规则**：
```javascript
tool == "Bash" && tool_input.command matches "(npm (install|test)|pnpm (install|test)|yarn (install|test)?|bun (install|test)|cargo build|make|docker|pytest|vitest|playwright)"
```

**作用**：
```bash
[Hook] Consider running in tmux for session persistence
[Hook] tmux new -s dev  |  tmux attach -t dev
```

##### 1.3 Git Push 提醒

**检查**：推送前提醒检查更改

**匹配规则**：
```javascript
tool == "Bash" && tool_input.command matches "git push"
```

**作用**：
```bash
[Hook] Review changes before push...
[Hook] Continuing with push (remove this hook to add interactive review)
```

##### 1.4 文档创建警告（已修改）

**检查**：在标准位置外创建文档时发出警告

**匹配规则**：
```javascript
tool == "Write" && tool_input.file_path matches "\\.(md|txt)$" && !(tool_input.file_path matches "(README|CLAUDE|...更多...)|docs/|memory-bank/)")
```

**作用**：
```bash
[Hook] WARNING: Creating documentation file outside standard locations
[Hook] File: xxx.md
[Hook] Consider using: docs/ directory or main docs (README.md, CLAUDE.md, CHANGELOG.md)
```

**白名单路径**：
- `docs/` - 项目文档目录
- `memory-bank/` - 知识库目录
- `README.md`, `CLAUDE.md`, `CHANGELOG.md` - 主文档文件
- `.github/` - GitHub 相关文件

**修改说明**：v0.4.0 已从"阻止"改为"警告"模式

##### 1.5 压缩建议

**检查**：建议在逻辑间隔处手动压缩上下文

**匹配规则**：
```javascript
tool == "Edit" || tool == "Write"
```

**脚本**：`scripts/hooks/suggest-compact.js`

---

### 2. SessionStart（会话开始）

在 Claude Code 会话开始时触发。

#### 可用的 SessionStart Hooks

##### 2.1 加载上下文和包管理器检测

**脚本**：`scripts/hooks/session-start.js`

**作用**：
- 加载上一个会话的上下文
- 检测项目的包管理器（npm, pnpm, yarn, bun）

**检测方式**：
- 检查 `package-lock.json` → npm
- 检查 `pnpm-lock.yaml` → pnpm
- 检查 `yarn.lock` → yarn
- 检查 `bun.lockb` → bun

**输出**：
```
✅ Package manager detected: pnpm
✅ Session context loaded
```

---

### 3. SessionEnd（会话结束）

在 Claude Code 会话结束时触发。

#### 可用的 SessionEnd Hooks

##### 3.1 持久化会话状态

**脚本**：`scripts/hooks/session-end.js`

**作用**：
- 保存当前会话状态
- 记录工作进度
- 保存待办事项

**保存位置**：
- `.claude/session/state.json`
- `.claude/session/progress.json`

##### 3.2 评估会话提取模式

**脚本**：`scripts/hooks/evaluate-session.js`

**作用**：
- 评估会话质量
- 提取可学习的模式
- 保存到知识库

**评估指标**：
- 任务完成度
- 代码质量
- 测试覆盖
- 文档完整性

---

### 4. PreCompact（压缩前）

在上下文压缩前触发。

#### 可用的 PreCompact Hooks

##### 4.1 保存状态

**脚本**：`scripts/hooks/pre-compact.js`

**作用**：
- 在上下文压缩前保存状态
- 确保不丢失重要信息

**保存内容**：
- 当前工作进度
- 重要发现
- 待解决问题

---

### 5. PostToolUse（工具使用后）

在执行工具后触发。

#### 可用的 PostToolUse Hooks

##### 5.1 PR URL 和审查命令

**检查**：创建 PR 后记录 URL

**匹配规则**：
```javascript
tool == "Bash" && gh pr create
```

**作用**：
```bash
[Hook] PR created: https://github.com/owner/repo/pull/123
[Hook] To review: gh pr review 123 --repo owner/repo
```

##### 5.2 构建后异步分析

**检查**：构建后分析结果

**匹配规则**：
```javascript
tool == "Bash" && tool_input.command matches "(npm run build|pnpm build|yarn build)"
```

**作用**：
```bash
[Hook] Build completed - async analysis running in background
```

**特点**：异步执行，不阻塞主流程

##### 5.3 自动格式化 JS/TS

**检查**：编辑 JS/TS 文件后自动格式化

**匹配规则**：
```javascript
tool == "Edit" && tool_input.file_path matches "\\.(ts|tsx|js|jsx)$"
```

**作用**：
```bash
npx prettier --write "文件路径"
```

##### 5.4 TypeScript 类型检查

**检查**：编辑 TS 文件后运行类型检查

**匹配规则**：
```javascript
tool == "Edit" && tool_input.file_path matches "\\.(ts|tsx)$"
```

**作用**：
```bash
npx tsc --noEmit --pretty false 2>&1
```

**输出**：显示与编辑文件相关的类型错误

##### 5.5 Console.log 警告

**检查**：编辑文件后警告 console.log 语句

**匹配规则**：
```javascript
tool == "Edit" && tool_input.file_path matches "\\.(ts|tsx|js|jsx)$"
```

**作用**：
```bash
[Hook] WARNING: console.log found in xxx.ts
[Hook] Remove console.log before committing
```

---

### 6. Stop（停止时）

在每个响应后触发。

#### 可用的 Stop Hooks

##### 6.1 检查 Console.log

**脚本**：`scripts/hooks/check-console-log.js`

**作用**：检查修改文件中的 console.log

**检查**：所有被修改的文件

**输出**：
```bash
[Hook] WARNING: console.log found in:
- src/auth/login.ts:25
- src/utils/helpers.ts:12
```

---

## 🛠️ 自定义 Hooks

### 创建自定义 Hook

#### 步骤 1：创建脚本

在 `.claude/hooks/scripts/` 创建脚本文件：

```javascript
// .claude/hooks/scripts/custom-hook.js
const fs = require('fs');
let data = '';

process.stdin.on('data', (chunk) => {
  data += chunk;
});

process.stdin.on('end', () => {
  const input = JSON.parse(data);

  // 你的逻辑
  console.error('[Hook] Custom hook executed');

  // 输出原始数据
  console.log(data);
});
```

#### 步骤 2：注册 Hook

在 `.claude/hooks/hooks.json` 中添加：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "tool == \"YourTool\"",
        "hooks": [
          {
            "type": "command",
            "command": "node \"${PROJECT_ROOT}/.claude/hooks/scripts/custom-hook.js\""
          }
        ]
      }
    ]
  }
}
```

### Hook 匹配规则

#### 基本语法

```javascript
// 匹配特定工具
tool == "Bash"

// 匹配命令内容
tool_input.command matches "npm run dev"

// 组合匹配
tool == "Bash" && tool_input.command matches "npm run dev"

// 文件路径匹配
tool == "Write" && tool_input.file_path matches "\\.(md|txt)$"
```

#### 高级语法

```javascript
// 否定
!(tool_input.file_path matches "README\\.md")

// 正则表达式
tool_input.command matches "(npm|pnpm|yarn) run (dev|build)"

// 复杂条件
tool == "Edit" && tool_input.file_path matches "\\.(ts|tsx)$" && tool_input.old_string.length > 100
```

---

## 🔧 Hook 配置选项

### 类型（type）

#### command 类型

执行 shell 命令：

```json
{
  "type": "command",
  "command": "node script.js"
}
```

#### prompt 类型

使用 LLM 评估：

```json
{
  "type": "prompt",
  "prompt": "检查这个操作是否安全：$ARGUMENTS"
}
```

#### agent 类型

使用 agent 验证：

```json
{
  "type": "agent",
  "prompt": "验证测试已运行并通过：$ARGUMENTS"
}
```

### 选项

#### timeout（超时）

```json
{
  "type": "command",
  "command": "node script.js",
  "timeout": 30
}
```

#### async（异步）

```json
{
  "type": "command",
  "command": "node script.js",
  "async": true
}
```

#### once（只执行一次）

```json
{
  "type": "command",
  "command": "node script.js",
  "once": true
}
```

---

## 🧪 测试 Hooks

### 测试 Hook 脚本

```bash
# 测试 session-start hook
node .claude/hooks/scripts/session-start.js

# 测试 session-end hook
node .claude/hooks/scripts/session-end.js

# 测试 pre-compact hook
node .claude/hooks/scripts/pre-compact.js
```

### 验证 Hook 配置

```bash
# 运行验证脚本
bash scripts/validate-integration.sh
```

---

## 🐛 故障排除

### Hook 未触发

**检查**：
1. hooks.json 格式是否正确
2. matcher 规则是否匹配
3. 脚本是否有执行权限

**解决**：
```bash
# 添加执行权限
chmod +x .claude/hooks/scripts/*.js

# 验证 JSON 格式
cat .claude/hooks/hooks.json | jq .
```

### Hook 脚本错误

**检查**：
1. 脚本语法是否正确
2. Node.js 版本是否兼容
3. 依赖是否安装

**解决**：
```bash
# 运行脚本查看错误
node .claude/hooks/scripts/script-name.js < /dev/null

# 检查 Node.js 版本
node --version
```

### Hook 性能问题

**症状**：操作变慢

**解决**：
1. 使用 `async: true` 让 hook 异步运行
2. 减少 hook 的复杂度
3. 使用 `once: true` 只执行一次

```json
{
  "type": "command",
  "command": "node script.js",
  "async": true,
  "timeout": 30
}
```

---

## 💡 最佳实践

### 1. 保持 Hook 简单

Hook 脚本应该快速且简单。复杂逻辑应该放在独立的工具中。

### 2. 使用异步 Hook

对于耗时操作（如构建分析），使用 `async: true`。

### 3. 提供有用的反馈

Hook 应该提供清晰的反馈，告诉用户发生了什么。

### 4. 不要过度使用

Hook 太多会影响性能。只添加必要的 hook。

### 5. 测试 Hook

添加新 hook 后，务必测试是否正常工作。

---

## 📚 相关资源

- [EVERYTHING_GUIDE.md](EVERYTHING_GUIDE.md)
- [AGENTS_COMMANDS.md](AGENTS_COMMANDS.md)
- [everything-claude-code GitHub](https://github.com/affaan-m/everything-claude-code)

---

## 🎯 总结

Hooks 是强大的自动化工具，可以：

✅ **提高代码质量**：自动格式化、类型检查
✅ **防止错误**：文档限制、git push 提醒
✅ **增强体验**：上下文加载、状态保存
✅ **自动化流程**：PR 日志、构建分析

**关键配置文件**：
- `.claude/hooks/hooks.json` - Hooks 配置
- `.claude/hooks/scripts/` - Hook 脚本目录
- `.claude/settings.local.json` - Hooks 权限

---

**最后更新**: 2026-01-27
**版本**: 0.4.0
