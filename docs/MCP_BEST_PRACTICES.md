# MCP 最佳实践指南

> **Skills 管理工作区** - 高效使用 MCP 服务器的经验总结
> **版本**: 1.1.0 (2026-01-25) - 新增 GUI 环境最佳实践

## 📋 目录

- [核心原则](#核心原则)
- [各 MCP 使用技巧](#各-mcp-使用技巧)
- [性能优化](#性能优化)
- [常见陷阱](#常见陷阱)
- [实战案例](#实战案例)

---

## 核心原则

### 1. 选择合适的 MCP

| 需求 | 推荐 MCP | 不推荐 |
|------|---------|--------|
| GitHub 仓库操作 | GitHub MCP | ZRead (仅索引仓库) |
| 网页内容提取 | Web Reader | 手动复制粘贴 |
| 官方技术文档 | Context7 | Web Search |
| 复杂问题分析 | Sequential Thinking | 直接回答 |
| 持久化知识 | Memory MCP | 临时变量 |

### 2. 避免 MCP 滥用

❌ **不当使用**：
- 简单计算使用 Sequential Thinking
- 本地文件操作用 Web Reader
- 已索引仓库用 GitHub MCP（ZRead 更快）

✅ **正确使用**：
- Sequential Thinking 只用于复杂推理
- Web Reader 用于外部网页
- ZRead 用于大型知名项目

---

## 各 MCP 使用技巧

### Memory MCP - 知识管理

#### 最佳实践

1. **实体设计原则**
```
✅ 好的实体命名：
- "Skills Manager" (项目)
- "project-init-boilerplate" (Skill)
- "GitHub MCP" (工具)

❌ 避免的命名：
- "thing1" (无意义)
- "data" (太宽泛)
```

2. **观察记录时机**
```
✅ 应该记录：
- 项目决策和原因
- 重要的配置变更
- 学到的经验教训

❌ 不需要记录：
- 临时调试信息
- 可从代码推断的内容
```

3. **关系建立**
```
# 创建有意义的关系
create_relation(
  from: "project-init-boilerplate",
  to: "GitHub MCP",
  type: "使用"
)
```

**实战技巧**：
```bash
# 批量创建实体
say "创建实体：所有已安装的 Skills"
say "创建关系：Skills Manager 包含这些 Skills"

# 定期同步
say "将当前项目结构同步到知识库"
```

---

### GitHub MCP - 仓库操作

#### 最佳实践

1. **仓库搜索优化**
```bash
✅ 精确搜索
say "搜索 leon30083 用户下 stars>10 的仓库"

❌ 避免模糊搜索
say "搜索一些仓库"  # 太宽泛
```

2. **文件读取策略**
```bash
# 使用 path_filter 减少噪声
say "获取 src 目录下的 TypeScript 文件列表"

# 使用 sha 指定版本
say "获取 main 分支的 README 内容"
```

3. **批量操作**
```bash
# 先探索，再操作
say "列出所有 Issues，然后创建一个汇总 Issue"
```

**性能提示**：
- 使用 `search_code` 比 `get_file_contents` 更快
- 大文件使用 `perPage` 分页
- 尽量使用 `minimal_output: true`

---

### Context7 MCP - 文档查询

#### 最佳实践

1. **明确查询目标**
```bash
✅ 好
say "查询 React Server Actions 的用法和示例"

❌ 差
say "React 怎么用？"  # 太宽泛
```

2. **结合代码场景**
```bash
# 带着具体问题查文档
say "我在用 Next.js 15，如何配置 revalidatePath？"
```

---

### Web Search Prime / Web Reader

#### 最佳实践

1. **搜索词优化**
```bash
✅ 高质量搜索
say "搜索 'Claude Code MCP tutorial 2026'"

❌ 低质量搜索
say "搜索 Claude"  # 太泛
```

2. **内容提取**
```bash
# Web Reader 提取结构化内容
say "提取这篇博客的标题、作者和主要内容"

# 指定提取格式
say "提取页面的 Markdown 格式内容"
```

3. **配额管理**
```bash
# Web Search 和 Web Reader 共享配额
# Lite: 100次/月, Pro: 1000次/月, Max: 4000次/月

✅ 节省配额
say "先搜索，确定需要再读取完整内容"

❌ 浪费配额
say "读取所有搜索结果的完整页面"  # 不必要
```

---

### Sequential Thinking MCP

#### 最佳实践

1. **使用场景**
```bash
✅ 适合 Sequential Thinking
- 架构设计决策
- 复杂 Bug 分析
- 多方案对比

❌ 不适合
- 简单信息查询
- 代码格式化
- 文件操作
```

2. **问题分解**
```bash
# 明确思考步骤
say "分步骤分析：
1. 评估性能瓶颈
2. 比较优化方案
3. 计算成本收益
4. 给出建议"
```

---

### Chrome DevTools MCP

#### 最佳实践

1. **页面操作**
```bash
# 先获取快照，再操作
say "获取页面快照，找到登录按钮，然后点击"

# 使用 uid 精确定位
say "点击 uid 为 submit-btn 的元素"
```

2. **等待策略**
```bash
# 明确等待条件
say "等待页面加载完成，直到出现 'success' 文本"
```

---

### GUI Environment - MCP Configuration 🆕

#### Master Directory Strategy

**When using GUI tools like project-init-gui:**

1. **Claude Code runs in master directory** (skill-manager)
   - Has access to all Skills and MCP configs
   - Through prompts, operates on target projects

2. **Why this strategy?**
   ```
   ❌ Don't: Install Skills in every project
   ✅ Do: Run Claude in master directory, cd to target in prompt
   ```

#### Best Practices

**1. MCP Configuration in GUI Environment**

```bash
# ✅ Recommended: Use GUI for visual configuration
cd project-init-gui
npm run tauri:dev
# Configure MCP via GUI interface

# ✅ Use configuration templates
# Save common MCP configs for reuse
```

**2. Prompt Design for GUI-Generated Commands**

```bash
# ✅ Good: Include cd command and skill reference
"""
请帮我初始化目标项目：cd "/path/to/project"

【项目分析】
1. 读取 package.json, requirements.txt, Cargo.toml
2. 确定项目类型、语言、框架

【初始化任务】
- MCP 配置：full
- 环境变量：template
- Skills：安装核心Skills

请严格按照 project-init-boilerplate skill 的要求执行。
"""

# ❌ Bad: Vague, no clear context
"帮我配置这个项目"
```

**3. GUI MCP Configuration Workflow**

```
┌─────────────────────────────────────────────────────────────┐
│                    GUI Application                         │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐       │
│  │  用户配置   │→│ MCP 配置界面  │→│ 生成指令      │       │
│  └─────────────┘  └──────────────┘  └────────┬───────┘       │
│                                              │                │
│  ┌─────────────┐  ┌──────────────┐         │                │
│  │  配置验证   │  │  实时预览     │←────────┘                │
│  └─────────────┘  └──────────────┘                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ User copies command
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Claude Code (in master directory)              │
│  $ claude                                                    │
│  > [User pastes command with cd and skill reference]         │
│  [Claude executes task on target project]                    │
└─────────────────────────────────────────────────────────────┘
```

**4. GUI-Specific MCP Considerations**

```bash
# GUI runs in project-init-gui/src-tauri/
# Master directory (skill-manager) is 2 levels up

# Rust backend gets master directory:
let master_dir = std::env::current_dir()?
    .ancestors().nth(2)?  // src-tauri → project-init-gui → skill-manager
    .to_path_buf();

# Generate prompts that reference master directory Skills
let prompt = format!(
    "请帮我处理目标项目：cd \"{}\"\n\
    \n\
    【任务详情】\n\
    {}\
    \n\
    请严格按照 {} skill 的要求执行。",
    target_path,
    task_details,
    skill_name
);
```

#### Advantages of Master Directory Strategy

- ✅ **Centralized Management**: Skills and MCP configs in one place
- ✅ **Easy Updates**: Update Skills once, all projects benefit
- ✅ **Consistent Environment**: Same Skills across all projects
- ✅ **Reduced Duplication**: No need to copy Skills to each project

#### GUI MCP Configuration Tips

```bash
# 1. Use GUI templates for common configs
# - Full MCP setup (10 servers)
# - Minimal MCP setup (5 servers)
# - Custom MCP setup (user-selected)

# 2. Validate MCP connections before generating commands
# - GUI shows connection status
# - Warn if MCPs are not connected

# 3. Include MCP status in generated command
"""
【当前 MCP 状态】
- ✅ Memory: 已连接
- ✅ GitHub: 已连接
- ⚠️ Context7: 连接超时

请初始化目标项目...
"""

# 4. Provide MCP troubleshooting links in GUI
# - Link to TROUBLESHOOTING.md
# - Show common MCP issues
```

---

## 性能优化

### 1. 减少上下文浪费

```bash
❌ 避免
say "读取整个仓库的所有文件"

✅ 推荐
say "先获取目录树，然后只读需要的文件"
```

### 2. 批量操作

```bash
❌ 低效
for file in file1 file2 file3; do
  say "读取 $file"
done

✅ 高效
say "批量读取 file1, file2, file3 并汇总"
```

### 3. 缓存策略

```bash
# 使用 Memory MCP 缓存
say "记住：React 文档的最新链接"
say "从知识库读取 React 文档链接"
```

---

## 常见陷阱

### 陷阱 1：过度依赖 Sequential Thinking

**问题**：简单问题也用 Sequential Thinking，浪费时间和 tokens。

**解决**：
```bash
# 先判断问题复杂度
if [[ "$问题复杂度" == "高" ]]; then
  say "使用 Sequential Thinking 分析"
else
  say "直接回答"
fi
```

### 陷阱 2：忽视 ZRead 限制

**问题**：ZRead 只支持被索引的仓库，导致访问失败。

**解决**：
```bash
# 先用 ZRead 尝试
if zread_failed; then
  say "改用 GitHub MCP"
fi
```

### 陷阱 3：Web Search 配额浪费

**问题**：频繁搜索重复内容。

**解决**：
```bash
# 先搜索 Memory MCP
say "搜索知识库中是否已有此信息"
if not_found; then
  say "使用 Web Search"
fi
```

---

## 实战案例

### 案例 1：探索新仓库

```bash
# 1. 先用 ZRead（快速）
say "用 ZRead 获取 vitejs/vite 的结构"

# 2. 如果失败，用 GitHub MCP
say "用 GitHub MCP 获取完整文件列表"

# 3. 保存到知识库
say "将 Vite 项目结构保存到 Memory"
```

### 案例 2：学习新技术

```bash
# 1. 用 Context7 查官方文档
say "查询 Next.js 15 Server Actions 的文档"

# 2. 用 Web Search 查实战案例
say "搜索 Next.js Server Actions 实战教程"

# 3. 综合理解
say "结合文档和教程，总结最佳实践"
```

### 案例 3：代码审查

```bash
# 1. 用 GitHub MCP 获取 PR
say "获取 PR #123 的代码变更"

# 2. 用 Sequential Thinking 分析
say "逐步分析：
1. 代码质量
2. 潜在问题
3. 改进建议"

# 3. 用 Context7 查规范
say "查询 React 代码审查规范"
```

---

## 总结

### 核心要点

1. **选择合适的 MCP** - 不依赖单一工具
2. **理解配额限制** - 合理使用，避免浪费
3. **持久化知识** - 使用 Memory MCP 积累经验
4. **性能优先** - 批量操作，减少重复请求

### 记住

```
MCP 是工具，不是目的
选择合适的工具，比拥有所有工具更重要
```

---

**更新日期**: 2026-01-25
