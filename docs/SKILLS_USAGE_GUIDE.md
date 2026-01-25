# Skills 使用指南

> **版本**: 1.1.0
> **更新日期**: 2026-01-25
> **适用项目**: Skills Manager (v0.2.0 GUI)

---

## 目录

1. [已安装的 Skills](#已安装的-skills)
2. [核心 Skills 详解](#核心-skills-详解)
3. [触发短语速查](#触发短语速查)
4. [使用场景示例](#使用场景示例)
5. [工作流集成](#工作流集成)
6. [最佳实践](#最佳实践)

---

## 已安装的 Skills

| # | Skill 名称 | 用途 | 触发短语 |
|---|-----------|------|---------|
| 1 | **project-init-boilerplate** | 项目初始化 | "帮我初始化项目" |
| 2 | **skill-creator** | 创建新 Skill | "创建一个新 skill" |
| 3 | **github-to-skills** | GitHub 仓库转 Skill | "Package this repo into a skill" |
| 4 | **skill-manager** | 管理 Skills | "/skill-manager check" |
| 5 | **skill-evolution-manager** | 记录使用经验 | "/evolve" |
| 6 | **glm-mcp-helper** | GLM MCP 配置 | "配置 GLM MCP" |
| 7 | **vibe-coding-cn** | Vibe Coding 方法论 | "vibe coding" |
| 8 | **claude-code-gui-generator** | GUI 生成器 | "创建 GUI 工具" |

---

## 核心 Skills 详解

### 1. project-init-boilerplate

**项目初始化 Skill**

#### 功能

- ✅ 自动检测 MCP 状态
- ✅ 动态生成配置文件
- ✅ 创建完整文档体系
- ✅ 初始化 Memory MCP 知识库
- ✅ 配置开发规范

#### 触发短语

```
"帮我初始化项目"
"setup project"
"配置 MCP"
"检查 MCP 状态"
"同步 MCP 文档"
"更新 MCP 配置"
```

#### 使用场景

**场景 1：全新项目初始化**

```bash
mkdir my-new-project && cd my-new-project
git init
say "帮我初始化项目"
```

**AI 会自动执行**：
1. 检查 MCP 状态
2. 生成 `mcp_config.json`
3. 创建文档（MCP_USAGE_GUIDE.md 等）
4. 初始化 Memory MCP 知识库
5. 配置 `.env.example`
6. 更新 `.cursorrules`

**场景 2：更新现有配置**

```bash
cd existing-project
say "检查 MCP 状态"
```

**场景 3：Vibe Coding 模式初始化**

```bash
say "帮我初始化项目，使用 Vibe Coding 方法论"
```

**额外功能**：
- 创建 `memory-bank/` 目录结构
- 在 `CLAUDE.md` 中添加 Vibe Coding 原则
- 提供提示词模板

#### 参考

- SKILL.md: `.claude/skills/project-init-boilerplate/SKILL.md`
- GitHub: https://github.com/leon30083/claude-dev-skills

---

### 2. skill-creator

**Skill 创建工具**

#### 功能

- ✅ 生成 Skill 模板
- ✅ 安全扫描检查
- ✅ 打包和验证工具
- ✅ 提供最佳实践指导

#### 触发短语

```
"创建一个新 skill"
"创建一个 skill 叫 my-skill"
"生成 skill 模板"
```

#### 使用场景

**创建新 Skill**

```bash
say "创建一个新 skill，名称为 my-skill"
```

**AI 会引导**：
1. 生成 SKILL.md 模板
2. 创建 references/ 目录
3. 提供安全检查
4. 给出使用建议

#### 核心 Script

| 脚本 | 功能 |
|------|------|
| `init_skill.py` | 初始化 Skill 模板 |
| `security_scan.py` | 安全扫描 |
| `package_skill.py` | 打包工具 |

#### 参考

- SKILL.md: `.claude/skills/skill-creator/SKILL.md`

---

### 3. github-to-skills

**GitHub 仓库转 Skill**

#### 功能

- ✅ 自动获取仓库详情
- ✅ 生成标准化 Skill 结构
- ✅ 提取元数据增强
- ✅ 支持批量扫描

#### 触发短语

```
"Package this repo into a skill: <url>"
"将这个仓库转为 skill: <url>"
"Wrap this repo: <url>"
```

#### 使用场景

**单个仓库转换**

```bash
say "Package this repo into a skill: https://github.com/owner/repo"
```

**批量扫描 Skills 目录**

```bash
say "扫描 .claude/skills 目录，检查所有 Skills 的更新"
```

#### 功能特点

- **自动检测**: 获取最新 commit hash
- **元数据增强**: 包含 GitHub stars、描述等
- **标准化输出**: 统一的 SKILL.md 格式

#### 参考

- SKILL.md: `.claude/skills/github-to-skills/SKILL.md`

---

### 4. skill-manager

**Skills 管理工具**

#### 功能

- ✅ 批量扫描 Skills
- ✅ 检查 GitHub 更新
- ✅ 引导式升级流程
- ✅ 生命周期管理

#### 触发短语

```
"/skill-manager check"
"/skill-manager scan"
"/skill-manager upgrade"
```

#### 使用场景

**检查更新**

```bash
say "/skill-manager check"
```

**批量扫描**

```bash
say "/skill-manager scan"
```

**升级 Skill**

```bash
say "/skill-manager upgrade"
```

#### 参考

- SKILL.md: `.claude/skills/skill-manager/SKILL.md`

---

### 5. skill-evolution-manager

**Skill 进化管理器**

#### 功能

- ✅ 记录使用经验
- ✅ 总结最佳实践
- ✅ 持续演进 Skills
- ✅ 对话结束时自动触发

#### 触发短语

```
"/evolve"
"记录这次对话的经验"
"优化 skill"
```

#### 使用场景

**对话结束时记录经验**

```bash
# 在对话结束时
say "/evolve"
```

**AI 会执行**：
1. 分析对话内容
2. 提取成功经验
3. 识别失败教训
4. 更新 Skill 文档

#### 参考

- SKILL.md: `.claude/skills/skill-evolution-manager/SKILL.md`

---

### 6. glm-mcp-helper

**GLM MCP 配置助手**

#### 功能

- ✅ Web Search Prime（网络搜索）
- ✅ Web Reader（网页提取）
- ✅ Visual Understanding（图像/视频理解）

#### 触发短语

```
"配置 GLM MCP"
"设置智谱 MCP"
"GLM API 配置"
```

#### 使用场景

**配置 GLM MCP**

```bash
say "配置 GLM MCP"
```

**AI 会指导**：
1. 获取 API Key
2. 配置环境变量
3. 测试连接
4. 提供使用示例

#### 功能特点

| MCP | 功能 | 工具数量 |
|-----|------|---------|
| Web Search Prime | 联网搜索 | 1 |
| Web Reader | 网页读取 | 1 |
| 4.5v Image Analysis | 图像理解 | 1 |

#### 参考

- SKILL.md: `.claude/skills/glm-mcp-helper/SKILL.md`
- 教程: `GLM使用教程/`

---

### 7. vibe-coding-cn

**Vibe Coding 方法论**

#### 功能

- ✅ AI 结对编程方法论
- ✅ 规划驱动开发流程
- ✅ 胶水编程范式
- ✅ 提示词模板库

#### 触发短语

```
"vibe coding"
"AI结对编程"
"规划驱动开发"
"胶水编程"
"从想法到代码"
```

#### 使用场景

**学习 Vibe Coding**

```bash
say "什么是 vibe coding？"
```

**开始新项目**

```bash
say "用 Vibe Coding 方式开发这个项目"
```

**获取提示词模板**

```bash
say "给我 Vibe Coding 的提示词模板"
```

#### 核心：道·法·术

**道（核心原则）**
```
- 凡是 AI 能做的，就不要人工做
- 先结构，后代码
- 上下文是第一性要素
```

**法（工作方法）**
```
- 能抄不写，不重复造轮子
- 接口先行，实现后补
- 文档即上下文
```

**术（具体技巧）**
```
- Debug 只给预期 vs 实际
- 代码一多就切会话
- 每个里程碑更新文档
```

#### 参考

- SKILL.md: `.claude/skills/vibe-coding-cn/SKILL.md`
- GitHub: https://github.com/leon30083/vibe-coding-cn
- 版本: 0.1.0 (2026-01-23)

---

### 8. claude-code-gui-generator

**GUI 生成器 - 配置收集 + 指令生成 + 手动粘贴模式**

#### 功能

- ✅ 为 Claude Code CLI 创建图形界面
- ✅ 配置收集界面设计
- ✅ 结构化指令生成
- ✅ Master Directory Strategy（母版目录策略）
- ✅ 实时预览和编辑

#### 触发短语

```
"创建 GUI 工具"
"构建 Tauri 应用"
"设计配置界面"
"创建项目初始化 GUI"
```

#### 使用场景

**创建新的 GUI 工具**

```bash
say "创建一个 GUI 工具来配置项目初始化"
```

**AI 会引导**：
1. 设计配置界面（参数收集）
2. 实现指令生成器
3. 添加实时预览功能
4. 提供复制粘贴工作流

#### 核心模式

**配置收集 + 指令生成 + 手动粘贴**

```
┌─────────────────────────────────────────────────────────────┐
│                     GUI Frontend                          │
│  ┌─────────────┐  ┌───────────┐  ┌────────────────┐           │
│  │  用户操作   │→│ 配置收集  │→│  指令生成    │           │
│  └─────────────┘  └───────────┘  └───────┬────────┘           │
│                                       │                        │
│  ┌─────────────┐  ┌───────────┐      │                        │
│  │  参数验证   │  │  实时预览  │←─────┘                        │
│  └─────────────┘  └───────────┘                              │
│  ┌──────────────────────────────────────────────────┐          │
│  │  [复制指令]  [查看文档]  [保存配置]               │          │
│  └──────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ 用户手动复制粘贴
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Claude Code Terminal                     │
│  $ claude                                                   │
│  > [用户粘贴指令]                                            │
└─────────────────────────────────────────────────────────────┘
```

#### 适用场景

✅ **适合使用此模式的场景**：
- **项目初始化工具** - 配置 MCP、环境变量、Skills
- **代码生成器** - 生成特定模式的代码
- **文档生成器** - 根据模板生成文档
- **测试运行器** - 配置和运行测试套件
- **部署工具** - 配置部署参数

❌ **不应该使用此模式**：
- 简单的单命令操作（直接 CLI 更快）
- 需要毫秒级响应（手动粘贴太慢）
- 需要批量自动化（应该使用脚本）

#### Master Directory Strategy

**问题**：Claude Code 需要访问 Skills、MCP 配置、知识库等资源

**解决方案**：Claude Code 在母版目录（包含 Skills）运行，通过提示词操作目标项目

```rust
// 获取母版目录（skill-manager）
let master_dir = std::env::current_dir()?
    .ancestors().nth(2)?  // src-tauri → project-init-gui → skill-manager
    .to_path_buf();
```

**提示词设计**：
```rust
let prompt = format!(
    "请帮我处理目标项目：cd \"{}\"\n\
    \n\
    【任务详情】\n\
    {}\
    \n\
    请严格按照 {} skill 的要求执行。",
    target_path,        // 目标项目路径
    task_details,        // 具体任务描述
    skill_name          // 使用的 skill
);
```

#### 参考

- SKILL.md: `.claude/skills/claude-code-gui-generator/SKILL.md`
- 参考实现: `project-init-gui/`
- 技术栈: Tauri 2.0 + React + TypeScript

---

## 触发短语速查

### 项目初始化

| 短语 | 功能 | Skill |
|------|------|-------|
| "帮我初始化项目" | 完整初始化 | project-init-boilerplate |
| "setup project" | 完整初始化 | project-init-boilerplate |
| "检查 MCP 状态" | 状态检查 | project-init-boilerplate |
| "同步 MCP 配置" | 配置同步 | project-init-boilerplate |

### Skill 管理

| 短语 | 功能 | Skill |
|------|------|-------|
| "创建一个新 skill" | 创建 Skill | skill-creator |
| "/skill-manager check" | 检查更新 | skill-manager |
| "/evolve" | 记录经验 | skill-evolution-manager |
| "Package this repo" | 仓库转 Skill | github-to-skills |

### 方法论

| 短语 | 功能 | Skill |
|------|------|-------|
| "vibe coding" | Vibe Coding 方法 | vibe-coding-cn |
| "AI结对编程" | AI 结对编程 | vibe-coding-cn |
| "规划驱动开发" | 规划驱动 | vibe-coding-cn |

### GUI 工具

| 短语 | 功能 | Skill |
|------|------|-------|
| "创建 GUI 工具" | GUI 生成器 | claude-code-gui-generator |
| "构建 Tauri 应用" | Tauri 应用 | claude-code-gui-generator |
| "设计配置界面" | 配置界面 | claude-code-gui-generator |

### MCP 配置

| 短语 | 功能 | Skill |
|------|------|-------|
| "配置 GLM MCP" | GLM 配置 | glm-mcp-helper |

---

## 使用场景示例

### 场景 1：从零开始新项目

```bash
# 步骤 1：创建项目目录
mkdir my-awesome-project && cd my-awesome-project
git init

# 步骤 2：初始化项目（含 Vibe Coding）
say "帮我初始化项目，使用 Vibe Coding 方法论"

# 步骤 3：创建 Memory Bank
say "创建 memory-bank 目录结构"

# 步骤 4：开始规划
say "阅读 memory-bank/ 所有文档，帮我规划第一步"
```

### 场景 2：转换为 Skill

```bash
# 步骤 1：找到想包装的仓库
repo="https://github.com/owner/awesome-lib"

# 步骤 2：转换为 Skill
say "Package this repo into a skill: $repo"

# 步骤 3：验证 Skill
say "测试这个新 Skill"
```

### 场景 3：更新现有 Skills

```bash
# 步骤 1：检查更新
say "/skill-manager check"

# 步骤 2：升级特定 Skill
say "/skill-manager upgrade"

# 步骤 3：记录经验
say "/evolve"
```

### 场景 4：排查问题

```bash
# 步骤 1：检查 MCP 状态
say "检查 MCP 状态"

# 步骤 2：查看文档
# 打开 docs/MCP_USAGE_GUIDE.md

# 步骤 3：运行诊断
# python scripts/diagnose.py
```

---

## 工作流集成

### 完整开发流程

```
1. 项目初始化
   └── project-init-boilerplate
       └── 生成配置、文档、知识库

2. 建立 Vibe Coding 规范
   └── vibe-coding-cn
       └── 创建 Memory Bank
       └── 配置开发规范

3. 日常开发
   └── 使用 Memory MCP 查询架构
   └── 使用 Context7 MCP 查文档
   └── 使用 GitHub MCP 搜索代码

4. 持续改进
   └── skill-evolution-manager
       └── 记录经验
       └── 优化 Skills
```

### Skill 协作示例

**初始化 + Vibe Coding**

```bash
# 1. 初始化项目
say "帮我初始化项目，使用 Vibe Coding 方法论"

# AI 自动执行：
# - project-init-boilerplate: 初始化环境
# - vibe-coding-cn: 配置开发规范

# 2. 创建 Memory Bank
say "创建 memory-bank 目录结构"

# 3. 开始开发
say "阅读 memory-bank/ 所有文档，然后执行第一步"
```

**开发 + 进化**

```bash
# 开发完成后
say "/evolve"

# AI 自动：
# - skill-evolution-manager: 分析对话
# - 提取经验教训
# - 更新相关 Skills
```

---

## 最佳实践

### 1. 初始化最佳实践

✅ **推荐**：
```bash
# 总是使用 Vibe Coding 模式初始化
say "帮我初始化项目，使用 Vibe Coding 方法论"
```

❌ **不推荐**：
```bash
# 手动创建配置文件
```

### 2. Skill 使用最佳实践

✅ **推荐**：
```bash
# 使用明确的触发短语
say "创建一个新 skill，名称为 my-skill"
```

❌ **不推荐**：
```bash
# 模糊的描述
say "帮我弄个 skill"
```

### 3. 开发流程最佳实践

✅ **推荐**：
```
1. 初始化（含 Vibe Coding）
2. 创建 Memory Bank
3. 规划 → 编码 → 验证
4. 每个里程碑更新文档
5. 对话结束时 /evolve
```

❌ **不推荐**：
```
1. 直接开始编码
2. 不记录架构决策
3. 代码一团乱
```

### 4. 问题排查最佳实践

✅ **推荐**：
```bash
# 1. 检查 MCP 状态
say "检查 MCP 状态"

# 2. 查看文档
# 打开 docs/MCP_USAGE_GUIDE.md

# 3. 运行诊断
python scripts/diagnose.py

# 4. 查看故障排除
# 打开 docs/TROUBLESHOOTING.md
```

---

## 相关文档

| 文档 | 说明 |
|------|------|
| [MCP 使用指南](MCP_USAGE_GUIDE.md) | MCP 服务器详细说明 |
| [MCP 最佳实践](MCP_BEST_PRACTICES.md) | MCP 使用经验 |
| [AI 辅助开发工作流](AUTO_DEV_WORKFLOW.md) | 开发流程指南 |
| [故障排除](TROUBLESHOOTING.md) | 常见问题解决 |

---

## 快速命令参考

```bash
# 项目初始化
say "帮我初始化项目"

# Vibe Coding
say "vibe coding"

# 创建 Skill
say "创建一个新 skill"

# 检查更新
say "/skill-manager check"

# 记录经验
say "/evolve"

# MCP 状态
say "检查 MCP 状态"

# GLM 配置
say "配置 GLM MCP"
```

---

**最后更新**: 2026-01-25
**版本**: 1.1.0
**项目**: Skills Manager (v0.2.0 GUI)
