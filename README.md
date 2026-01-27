# Project Init

> 🚀 AI 辅助开发 Skills 套装 - 一键初始化生产级项目

[![Version](https://img.shields.io/badge/version-0.4.0-blue.svg)](https://github.com/leon30083/project-init)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

## 简介

这是一个经过实战验证的 Claude Code Skills 集合，帮助您**一键建立完整的 AI 辅助开发环境**。

✨ **核心特性**：
- 🎯 **一键初始化** - 自动配置 MCP、Skills、文档、知识库
- 📚 **智能文档生成** - 基于项目信息动态生成文档
- 🔐 **环境变量管理** - 智能检测并复制配置
- 🧠 **Vibe Coding 方法论** - 规划驱动的 AI 结对编程
- 🌐 **技能市场集成** - 接入 12,000+ 社区技能库（v2.5 新增）
- 🌐 **可视化工具** - Standalone HTML 配置工具（v0.3.0 新增）
- 🚀 **everything-claude-code 集成** - 12 agents + 16 commands + 8 rules（v0.4.0 新增）

## 包含的 Skills（25 个）

### 原有 Skills（10 个）

| Skill | 描述 | 核心功能 |
|-------|------|----------|
| **project-init-boilerplate** | 项目初始化标准流程 | MCP 配置、Skills 安装、文档生成、知识库 |
| **vibe-coding-cn** | AI 结对编程方法论 | 规划驱动、文档即上下文、增量迭代 |
| **skill-creator** | Skill 创建工具 | 创建符合官方最佳实践的 Skills |
| **skill-manager** | Skills 生命周期管理 | 批量扫描、检查更新、引导升级 |
| **skill-evolution-manager** | 经验迭代管理 | 从使用中学习，让 Skills 自我进化 |
| **glm-mcp-helper** | GLM MCP 配置助手 | 网络搜索、网页提取、视觉理解 |
| **github-to-skills** | GitHub 仓库转换工厂 | 将 GitHub 项目自动化转换为 Skill |
| **claude-code-gui-generator** | Standalone HTML 工具生成器 | 创建单文件、零依赖的浏览器工具 |
| **web-design-guidelines** | Web 设计规范指南 | UI/UX 审查和最佳实践 |
| **skills-market-helper** | 技能市场助手 | 技能搜索、推荐和安装 |

### Everything 新增 Skills（15 个）

| Skill | 描述 | 核心功能 |
|-------|------|----------|
| **coding-standards** | 通用编码标准 | TypeScript、JavaScript、React 最佳实践 |
| **backend-patterns** | 后端架构模式 | Express、Next.js API、数据库优化 |
| **frontend-patterns** | 前端开发模式 | React、Next.js、状态管理、性能优化 |
| **tdd-workflow** | TDD 工作流 | 测试驱动开发流程和最佳实践 |
| **security-review** | 安全审查 | OWASP Top 10、认证、授权、数据保护 |
| **continuous-learning** | 持续学习系统 | 从会话中提取和保存模式 |
| **continuous-learning-v2** | 持续学习 v2 | 本能驱动的学习系统 |
| **iterative-retrieval** | 迭代检索 | 进步式上下文检索模式 |
| **strategic-compact** | 战略压缩 | 智能上下文压缩建议 |
| **eval-harness** | 评估框架 | 形式化会话评估和 EDD 原则 |
| **verification-loop** | 验证循环 | 持续验证和测试循环 |
| **golang-patterns** | Go 语言模式 | 惯用 Go 编程和最佳实践 |
| **golang-testing** | Go 测试模式 | 表驱动测试、子测试、基准测试 |
| **postgres-patterns** | PostgreSQL 模式 | 查询优化、架构设计、安全实践 |
| **clickhouse-io** | ClickHouse 数据分析 | 高性能分析工作流和查询优化 |

## 🚀 everything-claude-code 集成（v0.4.0 新增）

项目现已完整集成 [everything-claude-code](https://github.com/affaan-m/everything-claude-code)，
提供经过 Anthropic 黑客松验证的 Claude Code 配置集合。

### 新增组件

#### Agents（12 个专业子代理）

| Agent | 功能 | 使用场景 |
|-------|------|----------|
| **planner** | 功能实现规划 | 需求澄清、实施计划 |
| **architect** | 系统架构设计 | 技术选型、系统设计 |
| **code-reviewer** | 代码审查 | PR 审查、质量检查 |
| **tdd-guide** | TDD 开发指导 | 测试驱动开发 |
| **security-reviewer** | 安全漏洞分析 | 安全审计、漏洞扫描 |
| **build-error-resolver** | 构建错误排查 | 构建失败修复 |
| **database-reviewer** | 数据库审查 | SQL 优化、架构审查 |
| **refactor-cleaner** | 代码重构清理 | 死代码清理、重构 |
| **doc-updater** | 文档更新 | 文档同步更新 |
| **e2e-runner** | E2E 测试运行 | 端到端测试 |
| **go-build-resolver** | Go 构建解析 | Go 构建错误修复 |
| **go-reviewer** | Go 代码审查 | Go 惯用法检查 |

#### Commands（16 个斜杠命令）

| Command | 功能 | 使用方式 |
|---------|------|----------|
| **/plan** | 启动功能规划 | `/plan 添加用户登录功能` |
| **/tdd** | TDD 开发流程 | `/tdd 实现用户注册` |
| **/code-review** | 代码审查 | `/code-review 审查最近的 PR` |
| **/build-fix** | 修复构建错误 | `/build-fix` |
| **/refactor-clean** | 重构清理代码 | `/refactor-clean` |
| **/learn** | 提取模式 | `/learn` |
| **/checkpoint** | 保存验证状态 | `/checkpoint` |
| **/verify** | 运行验证循环 | `/verify` |
| **/eval** | 评估会话 | `/eval` |
| **/orchestrate** | 编排多个代理 | `/orchestrate` |
| **/e2e** | 生成 E2E 测试 | `/e2e` |
| **/go-build** | Go 构建 | `/go-build` |
| **/go-review** | Go 审查 | `/go-review` |
| **/go-test** | Go 测试 | `/go-test` |
| **/setup-pm** | 配置包管理器 | `/setup-pm` |
| **/test-coverage** | 测试覆盖率 | `/test-coverage` |

#### Rules（8 条开发规则）

- **security** - 安全规则
- **coding-style** - 代码风格
- **testing** - 测试规则
- **git-workflow** - Git 工作流
- **agents** - 代理使用规则
- **performance** - 性能规则
- **hooks** - Hook 规则
- **patterns** - 设计模式

#### Hooks 自动化系统

完整的 hooks 自动化，包括：
- **PreToolUse** - 工具使用前检查（文档限制、格式化、TypeScript 检查）
- **SessionStart** - 会话开始（加载上下文、检测包管理器）
- **SessionEnd** - 会话结束（持久化状态、评估会话）
- **PreCompact** - 压缩前保存状态
- **PostToolUse** - 工具使用后处理（PR 日志、异步分析）

#### Contexts（3 个动态上下文）

- **dev** - 开发模式
- **review** - 审查模式
- **research** - 研究模式

### 使用方法

#### 使用 Agents
```bash
# 使用规划 agent
/plan 我想添加一个用户认证功能

# 使用代码审查 agent
/code-review 审查最近的 PR

# 编排多个 agents
/orchestrate 规划 + 实现 + 测试
```

#### 使用 Commands
```bash
# 启动 TDD 工作流
/tdd 实现用户登录功能

# 运行验证循环
/verify

# 提取学习到的模式
/learn
```

### 开发方法论选择

根据项目类型智能推荐：

| 项目类型 | 推荐方法论 | 原因 |
|---------|-----------|------|
| **API/后端** | TDD 优先 | 接口明确，测试先行 |
| **UI/前端** | Vibe Coding 优先 | 视觉迭代，快速反馈 |
| **全栈** | 两者结合 | 兼顾前后端特点 |

详见 [docs/TDD_VIBE_CODING.md](docs/TDD_VIBE_CODING.md)



## 快速开始

### 方式一：Git Clone

```bash
# 在您的项目根目录执行
git clone https://github.com/leon30083/project-init.git .claude/skills
```

### 方式二：安装脚本

```bash
curl -sSL https://raw.githubusercontent.com/leon30083/project-init/main/install.sh | bash
```

### 方式三：可视化工具（推荐新手）🆕

```bash
# 在浏览器中打开
open project-init-gui/standalone/index.html

# 在工具中：
# 1. 配置项目路径、环境变量、Memory 初始化选项
# 2. 点击"生成指令"
# 3. 复制到 Claude Code 执行
```

**优势**：
- 单文件、零依赖
- 浏览器直接运行
- 实时预览生成的指令
- 适合不熟悉命令行的用户

## 使用示例

### 初始化新项目（三种模式）

```bash
# 模式 1: 智能模式（询问是否复制 .env）
say "帮我初始化项目"

# 模式 2: 包含环境变量（本地开发推荐）
say "帮我初始化项目（包含 .env）"

# 模式 3: 不含环境变量（团队协作推荐）
say "帮我初始化项目（不含 .env）"

# 模式 4: 使用可视化工具（推荐新手）🆕
say "使用 HTML 工具初始化"
```

### AI 将自动完成

1. ✅ **检测 MCP 状态** - 分析已连接的 MCP 服务器
2. ✅ **同步配置文件** - 生成 mcp_config.json 和 .env.example
3. ✅ **安装 8 个 Skills** - 无条件完整安装所有核心 Skills
4. ✅ **初始化知识库** - 创建 memory-bank/（5 个文档 + 3 个提示词）
5. ✅ **生成开发规范** - 创建 CLAUDE.md
6. ✅ **生成项目文档** - 动态生成 docs/（5 个核心文档）
7. ✅ **技能市场集成** - 接入 skills.sh，推荐和安装社区技能（v2.5 新增）
8. ✅ **环境变量处理** - 智能复制或创建 .env 模板

### 创建新 Skill

```bash
say "创建一个新 skill"
```

## 完整初始化流程

```
新项目空仓库
    ↓
Phase 1: 状态检测
    ├─ 检查 MCP 实际状态
    ├─ 读取现有配置
    └─ 分析项目类型
    ↓
Phase 2: 配置同步
    ├─ 创建 mcp_config.json（基于实际 MCP）
    ├─ 创建 .env.example
    └─ 智能环境变量处理（v2.4）
    ↓
Phase 2.5: Skills 安装
    └─ 安装 8 个核心 Skills
    ↓
Phase 3: 知识库初始化
    ├─ 创建 memory-bank/ 目录
    ├─ 生成 5 个核心文档
    └─ 生成 3 个提示词模板
    ↓
Phase 4: 开发规范生成
    ├─ 更新 CLAUDE.md
    └─ 集成 Vibe Coding 工作流
    ↓
Phase 5: 文档生成 ← 新增 v2.3
    └─ 动态生成 docs/（5 个文档）
    ↓
Phase 7: 技能市场集成 ← 新增 v2.5
    ├─ 从 skills.sh 获取排行榜
    ├─ 推荐相关技能（基于项目类型）
    ├─ 使用 add-skill 安装社区技能
    └─ 安装 Vercel 官方技能
    ↓
Phase 6: 验证检查
    └─ 验证所有组件完整性
```

## 项目结构

初始化后的完整项目结构：

```
your-project/
├── .claude/
│   ├── mcp_config.json          # 10 个 MCP 服务器配置
│   └── skills/                  # 8 个核心 Skills
│       ├── project-init-boilerplate/
│       ├── vibe-coding-cn/
│       ├── skill-creator/
│       ├── skill-manager/
│       ├── skill-evolution-manager/
│       ├── glm-mcp-helper/
│       ├── github-to-skills/
│       └── claude-code-gui-generator/
├── memory-bank/                 # 项目知识库
│   ├── prd.md                   # 产品需求文档
│   ├── tech-stack.md            # 技术栈文档
│   ├── implementation-plan.md   # 实施计划
│   ├── progress.md              # 进度记录
│   ├── architecture.md          # 架构文档
│   └── prompts/                 # 提示词模板
│       ├── initial.md
│       ├── implementation.md
│       └── debug.md
├── docs/                        # 项目文档（动态生成）
│   ├── MCP_USAGE_GUIDE.md       # MCP 使用指南
│   ├── MCP_BEST_PRACTICES.md    # MCP 最佳实践
│   ├── AUTO_DEV_WORKFLOW.md     # AI 辅助开发工作流
│   ├── SKILLS_USAGE_GUIDE.md    # Skills 使用指南
│   └── TROUBLESHOOTING.md       # 故障排除
├── CLAUDE.md                    # 项目开发规范
└── .env.example                 # 环境变量模板
```

## Skills 详细说明

### project-init-boilerplate（v2.6）

**一键初始化生产级 AI 辅助开发环境**

**核心功能**：
- ✅ 10 个 MCP 服务器配置
- ✅ 8 个核心 Skills 安装
- ✅ 动态文档生成（5 个文档）
- ✅ 知识库初始化
- ✅ 环境变量智能处理
- ✅ **技能市场集成**（v2.5 新增）
- ✅ **5 个新增脚本**（v2.5 新增）
- ✅ **可视化工具集成**（v0.3.0 新增）

**新增脚本（v2.5）**：
- `skills-market.sh` - 技能市场集成
- `install-community-skill.sh` - 社区技能安装
- `package-skill.sh` - 技能打包工具
- `validate-skill.sh` - 技能格式验证
- `secure-install.sh` - 安全安装逻辑

**触发短语**：
- `帮我初始化项目` - 智能模式
- `帮我初始化项目（包含 .env）` - 强制复制环境变量
- `帮我初始化项目（不含 .env）` - 只创建模板
- `使用 HTML 工具初始化` ← 新增 v0.3.0
- `打开初始化界面` ← 新增 v0.3.0
- `生成初始化指令` ← 新增 v0.3.0
- `检查技能市场` ← 新增 v2.5
- `安装热门技能` ← 新增 v2.5
- `推荐 React 技能` ← 新增 v2.5

**版本**: v2.6

---

### vibe-coding-cn

**Vibe Coding 方法论 - AI 结对编程的终极工作方式**

**核心理念**：
> "规划就是一切。谨慎让 AI 自主规划，否则代码库会变成无法管理的乱麻。"

**三要素**：
1. **规划驱动** - 先结构，后代码
2. **上下文固定** - 文档即上下文
3. **AI 结对执行** - 凡是 AI 能做的，就不要人工做

**道·法·术**：
- **道**：奥卡姆剃刀、帕累托法则、先结构后代码
- **法**：能抄不写（Glue Coding）、接口先行、一次只改一个模块
- **术**：明确边界、预期 vs 实际、代码一多就切会话

**触发短语**：
- `vibe coding`
- `AI结对编程`
- `规划驱动开发`

---

### skill-creator

**创建符合官方最佳实践的 Skills**

**核心功能**：
- 生成 SKILL.md 模板
- Privacy 检查
- 安全扫描
- 打包和验证

**触发短语**：
- `创建一个新 skill`

---

### skill-manager

**Skills 生命周期管理**

**核心功能**：
- 批量扫描本地 Skills
- 检查 GitHub 更新
- 引导式升级流程
- 删除过时 Skills

**触发短语**：
- `管理 skills`
- `检查 skills 更新`

---

### skill-evolution-manager

**Skills 进化中枢**

**核心理念**：
> "从对话中学习，让 Skills 持续进化"

**工作流**：
1. 用户反馈 → 提取经验
2. 写入 evolution.json
3. 自动缝合到 SKILL.md
4. Skill 更新后自动恢复经验

**触发短语**：
- `记录经验`
- `优化 skill`
- `复盘一下`

---

### glm-mcp-helper

**智谱 GLM MCP 配置助手**

**支持的 MCP**：
- Web Search Prime - 网络搜索
- Web Reader - 网页提取
- Visual Understanding - 图像/视频理解

**触发短语**：
- `配置 GLM MCP`

---

### github-to-skills

**GitHub 仓库自动化转换工厂**

**核心功能**：
- 自动获取仓库元数据
- 生成标准 Skill 结构
- 注入追踪字段

**触发短语**：
- `仓库转 skill`
- `GitHub 转 skill`

---

### claude-code-gui-generator

**Standalone HTML 工具生成器 - 配置收集 + 指令生成 + 手动粘贴模式**

**核心理念**：
> 为 Claude Code CLI 工具创建单文件、零依赖的浏览器工具，降低复杂工作流的使用门槛

**核心功能**：
- ✅ 单文件 HTML（所有 CSS/JS 内嵌）
- ✅ 零依赖（无需 npm install 或构建）
- ✅ 浏览器直接运行
- ✅ 配置收集界面
- ✅ 结构化指令生成
- ✅ 实时预览和编辑

**触发短语**：
- `创建 HTML 工具`
- `生成命令界面`
- `standalone tool`

**适用场景**：
- 项目初始化工具
- 代码生成器
- 文档生成器
- 测试运行器
- 部署工具

**参考实现**：`project-init-gui/standalone/index.html`

---

## 完整工作流

八个 Skills + 一个方法论协同工作：

```
┌─────────────────────────────────────────────────────────────────────┐
│                  AI 辅助开发完整生命周期                              │
└─────────────────────────────────────────────────────────────────────┘

1️⃣ 初始化阶段
   [可视化选项] project-init-gui/standalone → 可视化配置 + 指令生成
         ↓
   project-init-boilerplate → 完整环境（MCP + Skills + 文档 + 知识库）
         ↓
2️⃣ 规划阶段
   vibe-coding-cn → 规划驱动开发、文档即上下文
         ↓
3️⃣ 执行阶段
   使用 MCP 工具 + 8 个 Skills → 高效开发
         ↓
4️⃣ 迭代阶段
   skill-evolution-manager → 记录经验、持续优化
         ↓
5️⃣ 维护阶段
   skill-manager → 检查更新、批量升级
         ↓
6️⃣ 工具扩展
   claude-code-gui-generator → 创建自定义 HTML 工具
         ↓

   循环改进 🔄
```

## 环境变量智能处理（v2.4 新增）

### 三种模式

| 模式 | 触发短语 | 行为 | 适用场景 |
|------|----------|------|----------|
| **auto** | `帮我初始化项目` | 检测并询问 | 首次使用 |
| **with** | `帮我初始化项目（包含 .env）` | 强制复制 | 本地开发 |
| **without** | `帮我初始化项目（不含 .env）` | 仅模板 | 团队协作 |

### 源文件查找

优先级：
1. `$HOME/.claude/.env` - 用户全局配置
2. 母版仓库（skill-manager）的 `.env`

### 安全保障

- ✅ 始终创建 `.env.example`（备份）
- ✅ 复制前显示安全警告
- ✅ 确保 `.gitignore` 忽略 `.env`

## 文档生成（v2.3 新增）

### 动态生成的 5 个文档

| 文档 | 内容 | 生成方式 |
|------|------|----------|
| **MCP_USAGE_GUIDE.md** | 10 个 MCP 使用指南 | 基于实际配置 |
| **MCP_BEST_PRACTICES.md** | MCP 最佳实践 | 基于推荐实践 |
| **AUTO_DEV_WORKFLOW.md** | AI 辅助开发工作流 | Vibe Coding 方法论 |
| **SKILLS_USAGE_GUIDE.md** | 8 个 Skills 使用说明 | 基于已安装 Skills |
| **TROUBLESHOOTING.md** | 故障排除指南 | 常见问题 |

**核心原则**：
- 基于项目实际信息生成
- 不是复制母版仓库的模板
- 每个项目的文档都是独特的

## 技能市场集成（v2.5 新增）🌐

### 功能概览

集成 [skills.sh](https://skills.sh) API，接入 **12,000+** 社区技能库。

### 核心能力

| 功能 | 说明 |
|------|------|
| **排行榜** | 从 skills.sh 获取热门技能排行 |
| **智能推荐** | 基于项目类型推荐相关技能 |
| **一键安装** | 使用 add-skill CLI 快速安装 |
| **跨平台支持** | 支持 Claude Code、Cursor、Codex 等 15+ Agent |

### 推荐技能

| 项目类型 | 推荐技能 | 安装量 |
|---------|---------|--------|
| Next.js | vercel-react-best-practices | 45,000+ |
| React | vercel-react-best-practices | 45,000+ |
| Vue | web-design-guidelines | 33,000+ |
| 通用 | web-design-guidelines | 33,000+ |

### 使用示例

```bash
# 查看技能排行榜
say "检查技能市场"

# 安装热门技能
say "安装热门技能"

# 获取项目类型推荐
say "推荐 React 技能"
```

### 依赖工具

部分功能需要额外工具（可选）：

| 工具 | 用途 | 安装 |
|------|------|------|
| **jq** | 美化 JSON 输出 | `pacman -S jq` |
| **zip** | 打包技能为 .zip | `pacman -S zip` |

> 💡 **注意**：这些工具是可选的。脚本会在工具缺失时提供备用方案或友好的错误提示。

## Vibe Coding 方法论

### 核心原则

```
道（核心原则）:
- 凡是 AI 能做的，就不要人工做
- 先结构，后代码
- 奥卡姆剃刀：如无必要，勿增代码

法（工作方法）:
- 一句话目标 + 非目标
- 能抄不写（Glue Coding）
- 文档即上下文

术（具体技巧）:
- 明确边界：能改什么，不能改什么
- Debug 只给：预期 vs 实际
- 代码一多就切会话
```

### 开发流程

```
需求澄清 → 上下文文档 → 规划执行 → 增量迭代
```

## 可视化工具（v0.3.0 新增）🌐

### Standalone HTML 工具

项目包含 standalone HTML 配置工具：

**特点**：
- 单文件（HTML + CSS + JS 内嵌）
- 零依赖（无需 npm install）
- 浏览器直接运行
- 实时预览生成的指令

**使用**：
```bash
# 在浏览器中打开
open project-init-gui/standalone/index.html
```

**功能**：
1. 配置项目路径
2. 选择环境变量模式
3. Memory 初始化选项
4. 一键生成指令
5. 复制到 Claude Code 执行

## 开发与发布

### 开发版本

最新的开发版本位于：[skill-manager/.claude/skills/](https://github.com/leon30083/skill-manager/tree/main/.claude/skills)

### 发布版本

稳定的发布版本（此仓库）：[project-init](https://github.com/leon30083/project-init)

## 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

MIT License - 详见 [LICENSE](./LICENSE)

## 致谢

基于 [Penguin-Magic](https://github.com/leon30083/Penguin-Magic) 项目的实战经验提炼而成。

---
**版本**: 0.4.0
**最后更新**: 2026-01-27
**仓库**: https://github.com/leon30083/project-init

## 更新日志

### v0.4.0 (2026-01-27) - everything-claude-code 集成 🚀

#### 重大变更
- ✅ **完整集成 everything-claude-code**
  - 12 个专业子代理（agents/）
  - 16 个斜杠命令（commands/）
  - 8 条开发规则（rules/）
  - 完整的 Hooks 自动化系统
  - 3 个动态上下文（contexts/）

#### 新增 Skills（15 个）
- coding-standards, backend-patterns, frontend-patterns
- tdd-workflow, security-review
- continuous-learning, continuous-learning-v2
- iterative-retrieval, strategic-compact
- eval-harness, verification-loop
- golang-patterns, golang-testing
- postgres-patterns, clickhouse-io

#### 新增 MCP 服务器（10 个）
- firecrawl（网页爬取）
- supabase（数据库）
- vercel（部署）
- railway（部署）
- cloudflare suite（5 个 Cloudflare MCP）
- filesystem（文件系统）

#### GitHub MCP 变更
- 🔄 **BREAKING**: 从 Docker 版本切换到 npx 版本
  - 更轻量，不需要 Docker
  - 与 everything 生态保持一致

#### Standalone HTML 工具更新
- ✅ 添加 Agents 选择界面（12 个复选框）
- ✅ 添加 Commands 选择界面（16 个复选框）
- ✅ 添加开发方法论选择（TDD / Vibe Coding / 两者）
- ✅ 添加 Hooks 开关配置
- ✅ 改进命令生成逻辑

#### 文档更新
- 📝 新增 docs/EVERYTHING_GUIDE.md
- 📝 新增 docs/TDD_VIBE_CODING.md
- 📝 新增 docs/AGENTS_COMMANDS.md
- 📝 新增 docs/HOOKS_GUIDE.md

#### 安装脚本
- 📜 scripts/install-everything.sh - 一键集成安装
- 📜 scripts/merge-mcp-config.sh - MCP 配置合并
- 📜 scripts/setup-hooks.sh - Hooks 配置
- 📜 scripts/validate-integration.sh - 集成验证

---

### v0.3.0 (2026-01-27) - Standalone HTML 版本 🌐

#### 重大变更
- 🔄 **BREAKING**: 移除 Tauri 桌面 GUI
- ✅ **替换为**: Standalone HTML 工具（单文件、零依赖）
- 📝 更新 `claude-code-gui-generator` skill 文档
  - 从"Tauri 桌面应用生成器"改为"Standalone HTML 工具生成器"
  - 强调"单文件、零依赖、浏览器直接运行"

#### 新增功能
- ✅ **可视化工具**: `project-init-gui/standalone/index.html`
  - 单文件 HTML（所有 CSS/JS 内嵌）
  - 零依赖（无需构建工具）
  - 浏览器直接运行
  - 实时预览生成的指令

#### 移除内容
- ❌ Tauri 2.0 桌面应用（45 个文件）
  - React 组件（17 个）
  - Rust 命令（8 个）
  - Node.js 构建依赖
  - 所有 GUI 相关配置文件

#### 文档更新
- 📝 更新 `project-init-boilerplate` skill
  - 新增触发短语："使用 HTML 工具初始化"
  - 新增 Pattern 1a: 使用 HTML 工具初始化
- 📝 更新 README.md
  - 删除 GUI 启动说明
  - 添加 standalone HTML 工具说明
- 📝 更新 CLAUDE.md
  - 替换 GUI 引用为 standalone 工具说明

---

### v0.2.0 (2026-01-25) - GUI 版本 🎉

重大更新：添加 project-init-gui 图形界面和重新设计的 CLI 指令生成模式。

#### 新增功能
- ✅ **project-init-gui** - Tauri 桌面应用
  - 4 阶段初始化向导（Welcome → Project → Analyze → Configure → Generate）
  - 技能市场集成（skills.sh API）
  - MCP 可视化配置界面
  - 环境变量智能配置
  - 实时配置摘要显示

- ✅ **claude-code-gui-generator skill** - GUI 生成器（第 8 个 skill）
  - CLI 指令生成模式
  - Frontend-first 设计理念
  - 结果解析策略
  - 多步工作流模式

- ✅ **技能市场集成**（skills.sh API）
  - 12,000+ 社区技能库
  - 智能推荐技能（基于项目类型）
  - 使用 add-skill CLI 安装

#### 核心改进
- 🔄 **从自动执行改为指令生成** - 用户完全控制执行过程
- 📋 **手动粘贴执行模式** - 生成指令 → 复制到 Claude Code → 执行
- 🔍 **结果解析回显** - 执行结果粘贴回 GUI 解析和显示
- 💡 **Frontend-first 架构** - 简化后端，前端生成指令字符串

---

### v2.5.0 (2026-01-24) - 技能市场集成 🌐

### v2.4.0 (2026-01-24) - 智能环境变量处理 🎉
- ✅ **新增**: setup-env.sh - 智能环境变量配置脚本
- ✅ **新增**: 三种模式 - auto（询问）、with（强制复制）、without（仅模板）
- ✅ **新增**: 自动检测源项目 .env 文件
- ✅ **解决**: 本地开发重复配置环境变量的痛点
- ✅ **安全**: 始终创建 .env.example 作为备份

### v2.3.0 (2026-01-24) - 无条件完整初始化 🚀
- ✅ **重大变更**: Skills 安装从 3 个扩展到 7 个（无条件完整）
- ✅ **新增**: generate-docs.py - 文档生成脚本
- ✅ **新增**: Phase 5 - 文档生成阶段
- ✅ **改进**: 去除分层初始化模式，简化为单一完整模式
- ✅ **改进**: 文档基于项目信息动态生成，而非复制母版仓库
- ✅ **新增**: vibe-coding-cn Skill - AI 结对编程方法论
- ✅ **新增**: glm-mcp-helper Skill - GLM MCP 配置

### v2.2.0 (2026-01-24)
- ✅ 新增 Phase 2.5: Skills 安装
- ✅ 复制 3 个核心 Skills 到新项目
- ✅ 确保新项目具备 AI 辅助开发能力

### v2.1.0 (2026-01-24)
- ✅ 实现标准项目初始化流程
- ✅ 新增 Phase 3: 知识库初始化
- ✅ 新增 Phase 4: 开发规范生成
- ✅ 项目类型自动检测（支持 8 种类型）
- ✅ Vibe Coding 工作流集成

### v2.0.0 (2026-01-23)
- ✅ 新增 github-to-skills
- ✅ 新增 skill-manager
- ✅ 新增 skill-evolution-manager

### v1.0.0 (2026-01-21)
- 初始版本
- 包含 project-init-boilerplate 和 skill-creator
