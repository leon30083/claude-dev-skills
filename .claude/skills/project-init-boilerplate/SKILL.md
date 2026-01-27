---
name: project-init-boilerplate
description: "智能项目初始化 Skill。基于实际 MCP 状态动态生成 AI 辅助开发环境：自动检测、验证、同步配置、文档、知识库。触发短语：'帮我初始化项目', 'setup project', '配置 MCP', '检查 MCP 状态'"
---

# Project Init Boilerplate v2

智能项目初始化系统 - 基于实际状态动态配置 AI 辅助开发环境。

## 前置条件

在使用此 Skill 之前，请确保满足以下条件：

### 必需条件

- ✅ **已安装 Claude CLI**: `npm install -g @anthropic-ai/claude-code`
- ✅ **已登录 Claude**: `claude auth login`
- ✅ **当前目录有写入权限**
- ✅ **已初始化 Git 仓库** (可选，但推荐)

### 验证方式

```bash
# 检查 Claude CLI 版本
claude --version

# 检查已登录状态
claude auth whoami

# 检查 MCP 状态（可选）
claude mcp list
```

### 可选条件

- ⚠️ **Docker 已运行**（如果使用 GitHub MCP）
- ⚠️ **API Keys 已配置**（根据需要配置的 MCP）
- ⚠️ **依赖工具已安装**（v2.5 新增功能需要）

### 依赖工具安装 (v2.5)

Phase 7 技能市场集成的某些功能需要额外工具：

| 工具 | 用途 | 安装方法 |
|------|------|----------|
| **jq** | 美化 JSON 输出 | `pacman -S jq` (Git Bash) 或 `brew install jq` (macOS) |
| **zip** | 打包技能为 .zip | `pacman -S zip` (Git Bash) 或 `apt-get install zip` (Linux) |
| **npx** | 安装社区技能 | 通常随 Node.js 一起安装 |

#### Windows (Git Bash) 安装

```bash
# 安装 jq（美化 JSON）
pacman -S jq

# 安装 zip（打包工具）
pacman -S zip

# 验证安装
jq --version
zip --version
```

#### macOS 安装

```bash
# 使用 Homebrew
brew install jq
brew install zip
```

#### Linux 安装

```bash
# Debian/Ubuntu
sudo apt-get install jq zip

# Fedora
sudo dnf install jq zip

# Arch Linux
sudo pacman -S jq zip
```

**注意**：这些工具是**可选的**。脚本会在工具缺失时提供备用方案或友好的错误提示。

### 如果条件不满足

| 问题 | 解决方案 |
|------|---------|
| `claude` 命令不存在 | 运行 `npm install -g @anthropic-ai/claude-code` |
| 未登录 Claude | 运行 `claude auth login` |
| Docker 未运行 | 启动 Docker Desktop（GitHub MCP 需要） |
| 无 API Keys | 初始化后会生成 `.env.example` 模板 |
| `jq` 命令不存在 | 运行 `pacman -S jq` (Git Bash) 或 `brew install jq` (macOS) |
| `zip` 命令不存在 | 运行 `pacman -S zip` (Git Bash) 或 `apt-get install zip` (Linux) |
| `npx` 命令不存在 | 运行 `npm install -g npx` 或重装 Node.js |

---

## 核心改进

**v2 相比原版本的改进**：
- ✅ **状态驱动**：先检查实际 MCP 状态，再生成文档
- ✅ **动态验证**：每个步骤后验证结果
- ✅ **智能对比**：自动同步配置文件与实际状态
- ✅ **增量更新**：支持更新已有配置，避免覆盖

## When to Use This Skill

**触发场景**：
- 新项目初始化
- 更新现有项目的 MCP 配置
- 同步文档与实际 MCP 状态
- 检查 MCP 配置完整性

**触发短语**：
- "帮我初始化项目"（智能模式：询问是否复制 .env）
- "帮我初始化项目（包含 .env）"（强制复制环境变量）
- "帮我初始化项目（不含 .env）"（只创建模板）
- "setup project"
- "配置 MCP"
- "检查 MCP 状态"
- "同步 MCP 文档"
- "更新 MCP 配置"
- "检查技能市场" ← 新增 v2.5
- "安装热门技能" ← 新增 v2.5
- "推荐 React 技能" ← 新增 v2.5
- "使用 HTML 工具初始化" ← 新增 v0.3.0
- "打开初始化界面" ← 新增 v0.3.0
- "生成初始化指令" ← 新增 v0.3.0

## 核心工作流程

### 阶段 1：状态检测 (Phase 1: State Detection)

```bash
# 1. 检查已安装的 MCP
claude mcp list

# 2. 读取现有配置
cat .claude/mcp_config.json

# 3. 对比状态与配置
# - 检查数量是否一致
# - 检查配置是否正确
# - 识别缺失/多余的配置
```

### 阶段 2：配置同步 (Phase 2: Config Sync)

```bash
# 根据检测结果执行：
# - 新建配置：如果 mcp_config.json 不存在
# - 更新配置：如果状态与配置不符
# - 验证配置：如果状态与配置一致

# 环境变量处理（v2.4 新增）：
# 1. 运行 scripts/setup-env.sh <target-path> <mode>
# 2. 支持三种模式：
#    - auto（默认）: 检测源项目 .env，询问用户是否复制
#    - with: 强制复制 .env（如果源项目存在）
#    - without: 只创建 .env.example
# 3. 源文件查找优先级：
#    - $HOME/.claude/.env（用户全局配置）
#    - 母版仓库/.env
# 4. 始终创建 .env.example（作为模板和备份）
```

### 阶段 2.5：Skills 安装 (Phase 2.5: Skills Installation)

```bash
# 安装完整 AI 辅助开发 Skills（v2.3: 无条件完整）：
# 1. 运行 scripts/install-skills.sh <target-path>
# 2. 安装 7 个核心 Skills：
#    - project-init-boilerplate (项目初始化)
#    - vibe-coding-cn (AI 结对编程方法论 + 文档生成)
#    - skill-creator (Skill 创建工具)
#    - skill-manager (Skills 生命周期管理)
#    - skill-evolution-manager (Skills 进化追踪)
#    - glm-mcp-helper (GLM MCP 配置)
#    - github-to-skills (GitHub 仓库转 Skill)
```

**为什么需要 Skills？**

Skills 是 **AI 辅助开发能力的体现**。新项目安装这些 Skills 后：

| Skill | 用途 | 触发短语 |
|-------|------|----------|
| project-init-boilerplate | 后续更新 MCP 配置 | "帮我初始化项目" |
| vibe-coding-cn | AI 结对编程方法论 + 文档生成 | "vibe coding" |
| skill-creator | 创建项目特定的 Skills | "创建一个新 skill" |
| skill-manager | Skills 生命周期管理 | "管理 skills" |
| skill-evolution-manager | Skills 进化追踪 | "记录经验" |
| glm-mcp-helper | GLM MCP 配置 | "配置 GLM MCP" |
| github-to-skills | GitHub 仓库转 Skill | "仓库转 skill" |

### 阶段 3：知识库初始化 (Phase 3: Memory Bank Initialization)

```bash
# 检测项目类型并生成 memory-bank/ 知识库：
# 1. 运行 scripts/detect-project-type.py 检测项目类型
# 2. 创建 memory-bank/ 目录结构
# 3. 生成 5 个核心文档：
#    - prd.md (产品需求文档)
#    - tech-stack.md (技术栈文档)
#    - implementation-plan.md (实施计划)
#    - progress.md (进度记录)
#    - architecture.md (架构文档)
# 4. 生成 3 个提示词模板：
#    - prompts/initial.md (初始提示词)
#    - prompts/implementation.md (实施提示词)
#    - prompts/debug.md (调试提示词)
```

### 阶段 4：开发规范生成 (Phase 4: Development Standards)

```bash
# 生成/更新项目开发规范：
# 1. 更新 CLAUDE.md (Claude Code 开发规范)
#    - 项目概述和目标
#    - 技术栈和目录结构
#    - 开发规范和 NPM scripts
#    - MCP 服务器清单
#    - Vibe Coding 工作流
#    - 已安装 Skills 清单
# 2. (可选) 生成 .cursorrules (仅当使用 Cursor IDE)
# 3. 集成 Vibe Coding 工作流
```

### 阶段 5：文档生成 (Phase 5: Documentation Generation) ← 新增

```bash
# 使用 vibe-coding-cn 方法论动态生成项目文档：
# 1. 运行 scripts/generate-docs.py <target-path>
# 2. 基于项目信息和 MCP 状态生成 5 个核心文档：
#    - docs/MCP_USAGE_GUIDE.md (基于实际 MCP 配置)
#    - docs/MCP_BEST_PRACTICES.md (基于 MCP 最佳实践)
#    - docs/AUTO_DEV_WORKFLOW.md (Vibe Coding 工作流)
#    - docs/SKILLS_USAGE_GUIDE.md (已安装 Skills 说明)
#    - docs/TROUBLESHOOTING.md (常见问题)
# 3. 文档内容基于项目特定信息动态生成
# 4. 不是直接复制母版仓库的文档
```

**为什么文档需要动态生成？**

文档内容应该基于**目标项目**的实际状态：
- MCP 服务器列表和配置
- 已安装 Skills 及其触发短语
- 项目特定的技术栈和结构
- 实际的开发工作流

### 阶段 6：验证检查 (Phase 6: Validation)

```bash
# 质量门检查：
# - [ ] MCP 状态与配置一致
# - [ ] 文档与实际状态匹配
# - [ ] Skills 已安装 (7 个核心 Skills)
# - [ ] memory-bank/ 已创建
# - [ ] CLAUDE.md 已更新 (包含 Skills 清单)
# - [ ] docs/ 目录已生成 (5 个核心文档)
# - [ ] 环境变量已配置
# - [ ] 所有 MCP 已连接
# - [ ] (可选) Memory MCP 知识图谱已初始化
```

### 阶段 7：智能技能推荐 (Phase 7: Intelligent Skills Recommendation) ← v2.6

```bash
# 集成 skills-market-helper skill，智能推荐并安装社区技能：
# 1. 调用 skills-market-helper skill 获取推荐
#    触发："推荐 [项目类型] 技能"
# 2. 显示推荐技能列表（含描述和触发短语）
# 3. 询问用户是否安装
# 4. 如确认，使用 scripts/install.py 或 npx add-skill 安装
# 5. 验证安装并更新文档
```

**触发方式**：
```bash
"推荐 Next.js 技能"       # 获取 Next.js 相关技能推荐
"推荐 React 技能"         # 获取 React 相关技能推荐
"检查技能市场"            # 显示技能排行榜
"安装 web-design-guidelines"  # 安装特定技能
```

**推荐技能映射**：

| 项目类型 | 推荐技能 | 触发短语 |
|---------|---------|----------|
| Next.js | vercel-react-best-practices | "Review performance" |
| Next.js | web-design-guidelines | "Review my UI" |
| Next.js | vercel-deploy-claimable | "Deploy my app" |
| React | vercel-react-best-practices | "Review performance" |
| React | web-design-guidelines | "Review my UI" |
| Vue | web-design-guidelines | "Review my UI" |
| Go/Python | web-design-guidelines | "Review my UI" |
| 通用 | web-design-guidelines | "Review my UI" |

**技能市场功能**：
- 📊 获取 skills.sh 排行榜（12,000+ 技能库）
- 🎯 智能推荐（基于项目类型）
- 📦 一键安装（使用 add-skill CLI）
- 🔄 与 Claude Code 工作流集成

**回退方案**：如果 skills-market-helper 不可用，使用 scripts/skills-market.sh

---

## Vibe Coding 工作流

### 项目类型检测

在初始化知识库之前，会自动检测项目类型：

```bash
# 检测逻辑
1. 检查 package.json → Node.js 项目
   - electron → electron-app
   - next → nextjs-app
   - react → react-app
   - vue → vue-app

2. 检查 go.mod → Go 服务

3. 检查 pyproject.toml → Python 包

4. 检查 Cargo.toml → Rust CLI

5. 默认 → generic
```

**支持的类型**：
- `electron-app` (Electron 桌面应用)
- `react-app` (React Web 应用)
- `nextjs-app` (Next.js 全栈应用)
- `vue-app` (Vue Web 应用)
- `go-service` (Go 后端服务)
- `python-package` (Python 包)
- `rust-cli` (Rust CLI 工具)
- `generic` (通用项目)

### 什么是 Vibe Coding？

**Vibe Coding** 是一种以**规划驱动**和**模块化**为核心的 AI 结对编程方法论。

> **核心理念**：规划就是一切。谨慎让 AI 自主规划，否则代码库会变成无法管理的乱麻。

### 与项目初始化的集成

项目初始化完成后，建议按 Vibe Coding 方法论建立开发规范：

#### 第 1 步：创建记忆库（Memory Bank）

```bash
# 创建项目记忆库目录结构
mkdir -p memory-bank
touch memory-bank/{prd,tech-stack,implementation-plan,progress,architecture}.md
```

**目录结构**：
```
memory-bank/
├── prd.md                    # 产品需求文档
├── tech-stack.md             # 技术栈选择
├── implementation-plan.md    # 实施计划
├── progress.md              # 进度记录
└── architecture.md          # 架构文档
```

#### 第 2 步：初始化开发规范

在项目根目录创建或更新 `CLAUDE.md`，包含：

```markdown
# 项目名称

## 一句话目标
项目做什么，不做什么。

## 技术栈约定
使用哪些框架/工具，为什么选择。

## 模块化原则
按职责拆分，禁止单体文件。

## 文档先行
代码前先写设计文档。
```

#### 第 3 步：建立规划驱动流程

使用以下提示词模板开始开发：

```
阅读 memory-bank/ 中所有文档，然后：
1. 确认是否完全理解项目目标
2. 提出需要澄清的问题
3. 等待我确认后再开始编码
```

### Vibe Coding 核心原则

#### 道（核心原则）

```
- 凡是 AI 能做的，就不要人工做
- 一切问题问 AI
- 先结构，后代码
- 奥卡姆剃刀定理：如无必要，勿增代码
- 帕累托法则：关注重要的那 20%
```

#### 法（工作方法）

```
- 一句话目标 + 非目标
- 能抄不写，使用成熟方案（Glue Coding）
- 接口先行，实现后补
- 一次只改一个模块
- 文档即上下文，不是事后补
```

#### 术（具体技巧）

```
- 明确写清：能改什么，不能改什么
- Debug 只给：预期 vs 实际
- 代码一多就切会话
- 每个里程碑更新 progress.md
```

### 初始化后建议

完成项目初始化后，建议执行以下步骤：

1. **创建 Memory Bank**
   ```bash
   say "创建 memory-bank 目录结构"
   ```

2. **询问 Vibe Coding 方法**
   ```bash
   say "如何用 Vibe Coding 方式开发这个项目？"
   ```

3. **开始规划驱动开发**
   ```bash
   say "阅读 memory-bank/ 所有文档，帮我规划第一步"
   ```

### 相关 Skill

- **vibe-coding-cn** - 完整的 Vibe Coding 方法论
  - 触发短语: "vibe coding", "AI结对编程", "规划驱动开发"
  - GitHub: https://github.com/leon30083/vibe-coding-cn

---

## Quick Reference Patterns

### Pattern 1: 智能初始化（推荐）

```bash
# 一键智能初始化
say "帮我初始化项目"

# AI 执行流程：
# 1. 检查 MCP 状态
# 2. 分析项目结构
# 3. 对比配置与状态
# 4. 生成/更新配置
# 5. 安装核心 Skills ← 新增
# 6. 生成文档（基于实际状态）
# 7. 验证完整性
```

**检查清单**：
```
智能初始化进度：
- [ ] 检查 MCP 实际状态
- [ ] 读取现有配置
- [ ] 对比状态与配置差异
- [ ] 更新配置文件
- [ ] 安装核心 Skills (7 个)
- [ ] 检测项目类型
- [ ] 创建 memory-bank/ 目录
- [ ] 生成 5 个核心文档
- [ ] 生成 3 个提示词模板
- [ ] 更新 CLAUDE.md (含 Skills 清单)
- [ ] 生成 docs/ 目录 (5 个核心文档)
- [ ] (可选) 生成 .cursorrules
- [ ] (可选) 初始化 Memory MCP
- [ ] (新增 v2.5) 集成技能市场
- [ ] (新增 v2.5) 安装推荐社区技能
- [ ] 验证完整性
- [ ] 创建 Git 提交
```

### Pattern 1a: 使用 HTML 工具（推荐新手）

**适用场景**：
- 新手用户，不熟悉命令行参数
- 需要可视化配置界面
- 希望实时预览生成的指令

**使用步骤**：

1. **打开 HTML 工具**
   ```bash
   # 在浏览器中打开
   open project-init-gui/standalone/index.html
   ```

2. **配置选项**
   - 项目路径
   - 环境变量配置
   - Memory 初始化选项

3. **生成指令**
   - 点击"生成指令"按钮
   - 实时预览生成的 Claude Code 指令

4. **复制执行**
   - 点击"复制到剪贴板"
   - 粘贴到 Claude Code 执行

**优势**：
- ✅ 可视化界面，无需记忆参数
- ✅ 实时预览，所见即所得
- ✅ 一键复制，简化操作流程
- ✅ 单文件，零依赖，浏览器直接运行

**参考文档**：
- `project-init-gui/standalone/index.html` - Standalone HTML 工具

### Pattern 2: 状态检查与同步

```bash
# 仅检查状态
say "检查 MCP 状态"

# 同步配置与状态
say "同步 MCP 配置"

# 更新文档
say "更新 MCP 文档"
```

### Pattern 3: 增量更新

```bash
# 添加新 MCP 服务器后同步
say "添加了新 MCP，更新配置"

# 删除 MCP 服务器后同步
say "删除了 MCP，更新配置"
```

### Pattern 4: 完整性验证

```bash
# 验证所有配置正确
say "验证 MCP 配置"

# 检查文档完整性
say "检查 MCP 文档"
```

### v2.5 完整初始化模式

**v2.5 核心原则**：无条件完整初始化 + 技能市场集成

```bash
触发: "帮我初始化项目"

执行时间: 25-35 分钟

内容：
- ✅ mcp_config.json (基于实际 MCP 状态)
- ✅ .env.example (环境变量模板)
- ✅ Skills (7 个核心 Skills)
- ✅ memory-bank/ (5 个核心文档 + 3 个提示词)
- ✅ CLAUDE.md (包含 Skills 清单)
- ✅ docs/ (5 个核心文档，动态生成)
- ✅ Memory MCP 知识图谱
- 🔄 .cursorrules (可选，仅当使用 Cursor IDE)
- ✅ (v2.5 新增) 技能市场集成
- ✅ (v2.5 新增) 社区技能推荐和安装
```

**为什么无条件完整？**
1. **完整性优先**：避免遗漏关键组件
2. **一致性**：所有项目都有相同的 AI 能力
3. **简单性**：无需选择模式，减少决策负担
4. **文档驱动**：文档是项目理解的基础

## 智能决策流程

### 决策树：配置与状态对比

```
开始
  │
  ├─ mcp_config.json 存在？
  │   ├─ 否 → 创建新配置
  │   └─ 是 → 继续检查
  │
  ├─ 配置数量 == 实际数量？
  │   ├─ 否 → 更新配置数量
  │   └─ 是 → 继续检查
  │
  ├─ 所有 MCP 都已连接？
  │   ├─ 否 → 报告问题，等待用户
  │   └─ 是 → 继续检查
  │
  ├─ 文档存在且最新？
  │   ├─ 否 → 重新生成文档
  │   └─ 是 → 配置完整
  │
  └─ 完成
```

### 状态检测逻辑

```python
# 伪代码：智能状态检测
def smart_check():
    # 1. 获取实际状态
    actual_mcp = run_command("claude mcp list")
    actual_count = count_connected(actual_mcp)

    # 2. 读取配置
    config = read_json(".claude/mcp_config.json")
    config_count = len(config["mcpServers"])

    # 3. 对比
    if actual_count != config_count:
        return f"配置数量不一致：实际 {actual_count}，配置 {config_count}"

    # 4. 检查文档
    if doc_exists():
        doc_count = extract_mcp_count_from_doc()
        if doc_count != actual_count:
            return f"文档数量过时：文档 {doc_count}，实际 {actual_count}"

    return "状态一致，无需更新"
```

## 文档生成规则

### 规则 1：基于实际状态

```markdown
# ✅ 正确：从实际状态生成
actual_mcp = run_mcp_list()
for mcp in actual_mcp:
    add_to_doc(mcp.name, mcp.status, mcp.type)

# ❌ 错误：使用固定模板
doc = """这里有 10 个 MCP：..."""  # 硬编码数量
```

### 规则 2：动态表格生成

```markdown
# 从 MCP 状态动态生成表格
| # | MCP | 类型 | 状态 |
|---|-----|------|------|
{% for mcp in mcps %}
| {{ loop.index }} | {{ mcp.name }} | {{ mcp.type }} | {{ mcp.status }} |
{% endfor %}
```

### 规则 3：验证命令输出

```bash
# 文档中的示例输出应与实际一致
预期输出：
```
{{ run_command("claude mcp list") }}
```
```

## 环境变量管理

### 规则

1. **从不创建真实 .env** - 只创建 .env.example
2. **检测现有 .env** - 如果存在，询问是否更新
3. **安全警告** - 添加敏感信息警告

### .env.example 模板

```bash
# MCP 服务器环境变量
# ⚠️ 警告：不要提交真实的 .env 文件到版本控制
# 请复制此文件为 .env 并填入真实值

# GitHub MCP - GitHub 仓库操作
GITHUB_TOKEN=your_github_pat_here

# 智谱 GLM MCP - 网络搜索、网页读取、仓库搜索
GLM_API_KEY=your_glm_api_key_here

# 智谱视觉 MCP - 图像/视频理解
ZAI_API_KEY=your_zai_api_key_here

# 可选配置
# GEMINI_API_KEY=your_gemini_key_here
# OPENAI_API_KEY=your_openai_key_here
```

## 质量门检查表

### 初始化前检查

- [ ] 当前目录是 Git 仓库
- [ ] 有写入权限
- [ ] Docker 已安装（如果使用 GitHub MCP）

### 初始化中检查

- [ ] MCP 状态检测成功
- [ ] 配置文件正确创建/更新
- [ ] 环境变量模板已创建
- [ ] 文档生成成功

### 初始化后验证

- [ ] `claude mcp list` 显示所有服务器已连接
- [ ] 配置文件中 MCP 数量与实际一致
- [ ] 文档中 MCP 数量与实际一致
- [ ] .env.example 已创建
- [ ] CLAUDE.md 已更新

## Examples

### Example 1: 新项目智能初始化

**输入**：
```text
User: "帮我初始化项目"
Context: 空 Git 仓库
```

**执行流程**：
```
1. 检查 MCP 状态
   → 检测到 11 个 MCP 已连接

2. 读取现有配置
   → .claude/mcp_config.json 不存在

3. 创建配置
   → 从实际状态生成 mcp_config.json

4. 生成文档
   → 基于实际 11 个 MCP 生成文档

5. 验证
   → 配置数量：11
   → 文档数量：11
   → 实际数量：11
   → ✅ 一致
```

**输出**：
- 配置文件：11 个 MCP
- 文档：与实际状态一致
- 验证：通过

### Example 2: 状态同步

**输入**：
```text
User: "检查 MCP 状态"
Context: 配置文件记录 10 个，实际 11 个
```

**执行流程**：
```
1. 检查实际状态
   → 11 个 MCP 已连接

2. 读取配置
   → 记录 10 个

3. 对比
   → 配置过时

4. 更新配置
   → 更新为 11 个

5. 更新文档
   → 更新文档中的数量

6. 验证
   → ✅ 一致
```

**输出**：
```
检测到配置与实际状态不一致：
- 配置数量：10
- 实际数量：11
- 差异：+1 (zai-mcp-server)

已自动更新配置和文档。
```

### Example 3: 增量更新

**输入**：
```text
User: "添加了新 MCP，更新配置"
Context: 用户刚安装了新 MCP
```

**执行流程**：
```
1. 检查状态
   → 12 个 MCP（新增 1 个）

2. 读取配置
   → 11 个

3. 识别差异
   → 新增：new-mcp-server

4. 更新配置
   → 添加新 MCP 配置

5. 更新文档
   → 添加新 MCP 文档

6. 验证
   → ✅ 一致
```

## 错误处理

### 场景 1：MCP 连接失败

```bash
# 检测到部分 MCP 未连接
❌ github: Docker 连接失败

解决方案：
1. 检查 Docker 是否运行
2. 检查环境变量是否配置
3. 运行 claude mcp list 查看详情
```

### 场景 2：配置文件损坏

```bash
# 配置文件 JSON 格式错误
❌ mcp_config.json: 语法错误

解决方案：
1. 备份现有配置
2. 从实际状态重建配置
3. 验证 JSON 格式
```

### 场景 3：文档不一致

```bash
# 文档数量与实际不符
⚠️ 文档记录 10 个，实际 11 个

解决方案：
1. 重新生成文档
2. 基于 MCP 状态更新
3. 验证一致性
```

## 维护说明

### 版本历史
- **v2.6** (2026-01-27):
  - ✅ Phase 7 集成 skills-market-helper skill
  - ✅ 智能技能推荐（基于项目类型）
  - ✅ 交互式确认和自动安装
  - ✅ 向后兼容 skills-market.sh
- **v2.5** (2026-01-24):
  - ✅ 新增 Phase 7: 技能市场集成 (skills-market.sh)
  - ✅ 集成 skills.sh API（12,000+ 技能库）
  - ✅ 新增技能推荐功能（基于项目类型）
  - ✅ 新增 add-skill CLI 集成 (install-community-skill.sh)
  - ✅ 新增技能打包工具 (package-skill.sh)
  - ✅ 新增技能格式验证 (validate-skill.sh)
  - ✅ 新增安全安装逻辑 (secure-install.sh)
  - ✅ 支持 Vercel 官方技能安装
  - ✅ 新增触发短语：检查技能市场、安装热门技能、推荐 React 技能
- **v2.4** (2026-01-24):
  - ✅ 新增智能环境变量处理 (setup-env.sh)
  - ✅ 支持三种模式：auto（询问）、with（强制复制）、without（仅模板）
  - ✅ 自动检测源项目 .env 文件（$HOME/.claude/.env 或母版仓库）
  - ✅ 始终创建 .env.example 作为模板和备份
  - ✅ 解决本地开发重复配置环境变量的痛点
- **v2.3** (2026-01-24):
  - ✅ 新增 Phase 5: 文档生成 (generate-docs.py)
  - ✅ Skills 安装从 3 个扩展到 7 个 (无条件完整)
  - ✅ 去除分层初始化模式，简化为单一完整模式
  - ✅ 文档基于项目信息动态生成，而非复制母版仓库
  - ✅ 确保新项目具备完整的 AI 辅助开发能力
- **v2.2** (2026-01-24):
  - ✅ 新增 Phase 2.5: Skills 安装 (install-skills.sh)
  - ✅ 复制 3 个核心 Skills 到新项目
  - ✅ 更新所有初始化检查清单
  - ✅ CLAUDE.md 包含已安装 Skills 清单
  - ✅ 确保新项目具备 AI 辅助开发能力
- **v2.1** (2026-01-23):
  - ✅ 新增 Phase 3: 知识库初始化 (memory-bank/)
  - ✅ 新增 Phase 4: 开发规范生成 (CLAUDE.md)
  - ✅ 新增项目类型自动检测
  - ✅ 新增模板系统 (templates/)
  - ✅ 新增分层初始化模式（最小/标准/完整）
  - ✅ 集成 Vibe Coding 工作流
- **v2.0** (2026-01-23): 智能状态驱动初始化
- **v1.0** (2026-01-21): 原始模板版本

### 已知限制
- 需要 `claude` CLI 工具
- Docker 需要 Docker Desktop 运行
- 状态检测依赖 `claude mcp list` 输出格式

### 改进建议
- 支持配置文件备份
- 支持配置版本回滚
- 支持 MCP 配置导入/导出

## References

- `references/index.md` - 参考文档索引
- `references/mcp-servers.md` - MCP 服务器配置详解
- `references/documentation.md` - 文档生成模板
- `references/quality-checklist.md` - 质量检查清单
- `scripts/setup-mcp.sh` - MCP 配置脚本
- `scripts/init-knowledge-base.sh` - 知识库初始化脚本
- `scripts/install-skills.sh` - Skills 安装脚本
- `scripts/setup-env.sh` - 环境变量配置脚本
- `scripts/detect-project-type.py` - 项目类型检测
- `scripts/generate-memory-bank.py` - Memory Bank 生成
- `scripts/init-memory-mcp.py` - Memory MCP 初始化
- `scripts/generate-docs.py` - 文档生成脚本
- `scripts/skills-market.sh` - 技能市场集成 ← 新增 v2.5
- `scripts/install-community-skill.sh` - 社区技能安装 ← 新增 v2.5
- `scripts/package-skill.sh` - 技能打包工具 ← 新增 v2.5
- `scripts/validate-skill.sh` - 技能格式验证 ← 新增 v2.5
- `scripts/secure-install.sh` - 安全安装逻辑 ← 新增 v2.5
- `project-init-gui/standalone/index.html` - 可视化配置工具（单文件、零依赖）← 新增 v0.3.0

---

**最后更新**: 2026-01-27
**版本**: v2.6
**仓库**: https://github.com/leon30083/claude-dev-skills

## User-Learned Best Practices & Constraints

### User Preferences

- 前置条件检查非常重要，需要明确的验证方式和解决方案
- 用户希望在初始化时就建立 Vibe Coding 工作流
- **母版仓库的 Skills 是 AI 辅助开发能力的体现，新项目必须安装** (v2.2)
- **Skills 安装是项目初始化的核心环节，不是可选功能** (v2.2)
- **docs/ 文档应该基于项目信息动态生成，而非直接复制母版仓库** (v2.3)
- **无条件完整初始化，避免遗漏关键组件** (v2.3)

### Known Fixes

- 所有示例中的敏感信息必须使用明显占位符（如 ghp_xxxxxxxxxxxxxxxxxxxx）
- Windows 下诊断脚本需要使用 ASCII 符号替代 Unicode
- **原计划遗漏了 Skills 安装步骤，这是重大错误** (v2.2)
- **添加 Phase 2.5: Skills Installation，创建 install-skills.sh 脚本** (v2.2)
- **确保 3 个核心 Skills (project-init-boilerplate, vibe-coding-cn, skill-creator) 被安装** (v2.2)
- **目标仓库缺失了 docs/ 目录，Skills 只复制了 3/7 个** (v2.3)
- **添加 Phase 5: 文档生成，创建 generate-docs.py 脚本** (v2.3)
- **确保 7 个 Skills 全部安装，无条件完整初始化** (v2.3)

### Critical Workflow Reminder (v2.3)

在初始化新项目时，始终记住完整流程：
1. 检查 MCP 状态
2. 同步配置
3. **安装 7 个 Skills (完整能力传递)**
4. 初始化知识库 (memory-bank/)
5. 生成开发规范 (CLAUDE.md)
6. **生成项目文档 (docs/)**
7. 验证完整性
