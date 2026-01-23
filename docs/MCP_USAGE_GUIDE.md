# MCP 服务器使用指南

> **Skills 管理工作区** - MCP 配置与使用文档

## 📋 目录

- [已安装的 MCP 服务器](#已安装的-mcp-服务器)
- [快速开始](#快速开始)
- [各服务器详细说明](#各服务器详细说明)
- [环境变量配置](#环境变量配置)
- [常见问题](#常见问题)

---

## 已安装的 MCP 服务器

本项目配置了 **10 个 MCP 服务器**，涵盖知识管理、代码操作、网络访问、视觉理解等能力。

| # | MCP 服务器 | 类型 | 用途 | 状态 |
|---|-----------|------|------|------|
| 1 | **Memory** | Local | 知识图谱存储与检索 | ✅ Connected |
| 2 | **GitHub** | Docker | GitHub 仓库操作 | ✅ Connected |
| 3 | **Context7** | Remote | 官方文档查询 | ✅ Connected |
| 4 | **Chrome DevTools** | Local | 浏览器自动化 | ✅ Connected |
| 5 | **Sequential Thinking** | Local | 复杂推理 | ✅ Connected |
| 6 | **Fetch** | Local | HTTP 请求 | ✅ Connected |
| 7 | **Notion** | Local | Notion 文档管理 | ✅ Connected |
| 8 | **Web Search Prime** | HTTP | 网络搜索 | ✅ Connected |
| 9 | **Web Reader** | HTTP | 网页内容提取 | ✅ Connected |
| 10 | **ZAI MCP Server** | Local | 视觉/图像/视频理解 | ✅ Connected |

---

## 快速开始

### 1. 环境配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入 API Keys
nano .env  # 或使用你喜欢的编辑器
```

**必需的 API Keys**：
- `GITHUB_TOKEN` - GitHub Personal Access Token
- `GLM_API_KEY` - 智谱 GLM API Key（用于 Web Search、Web Reader）
- `ZAI_API_KEY` - 智谱视觉 API Key（用于 ZAI MCP Server）

### 2. 验证 MCP 连接

```bash
# 查看所有 MCP 服务器状态
claude mcp list
```

预期输出：
```
Checking MCP server health...
memory: cmd /c npx -y @modelcontextprotocol/server-memory - ✓ Connected
github: docker run -i --rm -e GITHUB_PERSONAL_ACCESS_TOKEN ghcr.io/github/github-mcp-server - ✓ Connected
context7: cmd /c npx -y @upstash/context7-mcp - ✓ Connected
chrome-devtools: cmd /c npx -y chrome-devtools-mcp@latest - ✓ Connected
sequential-thinking: cmd /c npx -y @modelcontextprotocol/server-sequential-thinking - ✓ Connected
fetch: uvx mcp-server-fetch - ✓ Connected
notion: cmd /c npx -y @notionhq/notion-mcp-server - ✓ Connected
web-search-prime: https://open.bigmodel.cn/api/mcp/web_search_prime/mcp (HTTP) - ✓ Connected
web-reader: https://open.bigmodel.cn/api/mcp/web_reader/mcp (HTTP) - ✓ Connected
zai-mcp-server: cmd /c npx -y @z_ai/mcp-server - ✓ Connected
```

### 3. 基本使用示例

```bash
# 使用 Memory MCP 保存信息
say "记住：项目名称是 Skills 管理器"

# 使用 GitHub MCP 读取仓库
say "获取 leon30083/claude-dev-skills 的 README"

# 使用 Web Search 搜索
say "搜索最新的 Claude Code 更新"

# 使用 Sequential Thinking 复杂推理
say "用逐步推理的方式分析这个问题"
```

---

## 各服务器详细说明

### 1. Memory MCP - 知识图谱

**用途**：持久化知识存储，支持实体、关系、观察记录

**核心工具**：
- `create_entities` - 创建实体
- `create_relations` - 创建关系
- `add_observations` - 添加观察
- `search_nodes` - 搜索节点
- `read_graph` - 读取整个图谱

**使用示例**：
```bash
# 创建实体
say "创建实体：Skills Manager，类型为项目"

# 添加观察
say "添加观察：Skills Manager 用于管理 Claude Code Skills"

# 搜索
say "搜索所有与 Skill 相关的实体"
```

---

### 2. GitHub MCP - GitHub 仓库操作

**用途**：完整的 GitHub API 访问，支持所有公开/私有仓库

**类型**：Docker (Local)
**配置**：使用 `.env` 中的 `GITHUB_TOKEN`

#### 📂 仓库操作工具

| 工具 | 说明 | 使用示例 |
|------|------|---------|
| `search_repositories` | 搜索仓库 | 按名称、星标数、语言搜索 |
| `get_file_contents` | 获取文件内容 | 读取任意文件或目录 |
| `get_repository_tree` | 获取目录树 | 递归获取仓库结构 |
| `create_branch` | 创建分支 | 基于指定分支创建新分支 |
| `list_branches` | 列出分支 | 获取仓库所有分支 |

#### 🐛 Issue 管理工具

| 工具 | 说明 | 使用示例 |
|------|------|---------|
| `issue_write` | 创建/更新 Issue | 创建新 Issue 或更新现有 Issue |
| `issue_read` | 读取 Issue | 获取 Issue 详情、评论、标签 |
| `list_issues` | 列出 Issues | 搜索和过滤 Issues |
| `search_issues` | 搜索 Issues | 使用 GitHub 搜索语法 |
| `add_issue_comment` | 添加评论 | 给 Issue 添加评论 |

#### 🔀 Pull Request 工具

| 工具 | 说明 | 使用示例 |
|------|------|---------|
| `create_pull_request` | 创建 PR | 创建新的 Pull Request |
| `pull_request_read` | 读取 PR | 获取 PR 详情、diff、状态 |
| `list_pull_requests` | 列出 PRs | 搜索和过滤 PRs |
| `merge_pull_request` | 合并 PR | 合并 Pull Request |
| `add_comment_to_pending_review` | 添加审查评论 | 给 PR 添加审查评论 |

#### 📝 其他工具

| 工具 | 说明 | 使用示例 |
|------|------|---------|
| `list_commits` | 列出提交 | 获取提交历史 |
| `get_commit` | 获取提交详情 | 获取提交的详细信息和 diff |
| `create_release` | 创建发布 | 创建 GitHub Release |
| `search_code` | 搜索代码 | 在仓库中搜索代码 |

#### 🔒 安全工具

| 工具 | 说明 | 使用示例 |
|------|------|---------|
| `list_code_scanning_alerts` | 列出代码扫描告警 | 查看 Code Scanning 结果 |
| `list_secret_scanning_alerts` | 列出密钥扫描告警 | 查看 Secret Scanning 结果 |

#### 💡 高级功能

**Copilot 集成**：
- `create_pull_request_with_copilot` - 使用 Copilot AI 创建 PR

**Discussions**：
- `list_discussions` - 列出讨论
- `get_discussion` - 获取讨论详情

**Projects**：
- `list_projects` - 列出项目
- `get_project` - 获取项目详情

---

#### 📖 使用示例

##### 基础操作

```bash
# 搜索仓库
say "搜索用户 leon30083 的所有仓库"
say "搜索 stars>10 的 Python 仓库"
say "搜索主题包含 'ai-assistant' 的仓库"

# 读取文件
say "获取 vitejs/vite 项目的 package.json"
say "获取 main 分支的 README.md"
say "获取 src 目录的所有文件"

# 分支操作
say "列出仓库的所有分支"
say "创建新分支 feature/new-feature"
```

##### Issue 管理

```bash
# 创建 Issue
say "创建 Issue：修复登录 bug，优先级高"
say "在仓库中创建 Issue：
  标题：用户登录失败
  描述：当用户输入错误密码 3 次后账号被锁定
  标签：bug, high-priority"

# 查看 Issues
say "列出所有 open 状态的 Issues"
say "搜索带有 'bug' 标签的 Issues"

# 更新 Issue
say "将 Issue #123 的状态改为 in progress"
```

##### Pull Request 操作

```bash
# 创建 PR
say "从分支 feature/new-feature 创建 PR 到 main 分支，
  标题：Add new feature
  描述：实现了用户管理功能"

# 查看 PR
say "获取 PR #45 的详细信息和 diff"
say "列出所有 open 的 Pull Requests"

# 合并 PR
say "合并 PR #67 使用 merge 方法"
```

##### 搜索和探索

```bash
# 搜索代码
say "在仓库中搜索 'function fetchData'"
say "搜索使用 React Hooks 的代码文件"

# 搜索 Issues 和 PRs
say "搜索包含 'performance' 的 Issues"
say "搜索我的 pull requests"
```

##### 高级功能

```bash
# 查看 Code Scanning
say "列出仓库的所有代码扫描告警"

# 查看 Secret Scanning
say "列出所有密钥泄露告警"

# Copilot 集成
say "使用 Copilot 创建 PR 来实现这个功能"

# 管理项目
say "列出项目的所有 Projects"
say "获取项目详情"
```

---

#### ⚡ 性能提示

**批量操作**：
```bash
# ✅ 推荐：一次获取多个文件
say "获取 README.md, package.json, tsconfig.json 并汇总"

# ❌ 避免：多次单独请求
say "获取 README.md"
say "获取 package.json"
say "获取 tsconfig.json"
```

**分页处理**：
```bash
# 使用 perPage 控制返回数量
say "列出 Issues，每页 20 条"
say "列出所有 commits，每页 50 条"
```

**搜索优化**：
```bash
# ✅ 使用精确搜索语法
say "搜索 is:open is:issue label:bug 语言:Python 的仓库"

# ❌ 避免模糊搜索
say "搜索一些 bug"
```

---

#### 🔧 环境变量

GitHub MCP 使用 `.env` 文件中的 `GITHUB_TOKEN`：

```bash
# .env 文件
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
```

**Token 权限要求**：
- `repo` - 完整仓库控制（必需）
- `read:org` - 组织访问（可选）
- `read:packages` - 包访问（可选）

---

### 3. Context7 MCP - 官方文档查询

**用途**：查询最新的技术文档（React、Vue、Next.js 等）

**使用示例**：
```bash
# 查询 React 文档
say "查询 React Hooks 的最新文档"

# 查询 Next.js 文档
say "Next.js 15 的 App Router 怎么用？"
```

---

### 4. Chrome DevTools MCP - 浏览器自动化

**用途**：自动化浏览器操作，用于 UI 测试、网页抓取

**核心功能**：
- 截图和快照
- 点击、填表单
- 执行 JavaScript
- 网络监控

**使用示例**：
```bash
# 打开网页
say "打开 https://github.com"

# 截图
say "截取当前页面"

# 点击元素
say "点击搜索按钮"
```

---

### 5. Sequential Thinking MCP - 复杂推理

**用途**：分步推理复杂问题，提高分析质量

**使用示例**：
```bash
# 复杂问题分析
say "用逐步推理的方式分析这个架构设计的问题"

# 多角度思考
say "从性能、安全、可维护性三个角度分析代码"
```

---

### 6. Fetch MCP - HTTP 请求

**用途**：发送 HTTP 请求，获取网页内容

**使用示例**：
```bash
# 获取网页
say "获取 https://example.com 的内容"

# 下载文件
say "下载这个 URL 的文件"
```

---

### 7. Notion MCP - Notion 文档管理

**用途**：操作 Notion 数据库和页面

**使用示例**：
```bash
# 创建页面
say "在 Notion 中创建新页面"

# 查询数据库
say "查询 Notion 数据库中的任务"
```

---

### 8. Web Search Prime - 网络搜索（智谱）

**用途**：实时网络搜索，获取最新信息

**配额**：与 Web Reader 共享，每月 100-4000 次（根据套餐）

**使用示例**：
```bash
# 搜索新闻
say "搜索 2026 年 1 月 AI 行业最新动态"

# 搜索技术文章
say "搜索 Python 3.13 的新特性"
```

---

### 9. Web Reader - 网页内容提取（智谱）

**用途**：提取网页结构化内容

**使用示例**：
```bash
# 读取文档
say "提取这个文档页面的主要内容"

# 读取博客
say "获取这篇博客文章的标题和正文"
```

---

### 10. ZAI MCP Server - 视觉理解（智谱）

**用途**：图像、视频、数据可视化的 AI 理解和分析

**类型**：Local (npx)
**配置**：使用 `.env` 中的 `ZAI_API_KEY`

#### 🎨 核心功能工具

| 工具 | 说明 | 使用场景 |
|------|------|---------|
| `ui_to_artifact` | UI 截图转代码/设计规范 | 前端开发、设计还原 |
| `extract_text_from_screenshot` | OCR 文字提取 | 提取代码、文档、终端输出 |
| `diagnose_error_screenshot` | 错误截图诊断 | 调试、问题排查 |
| `understand_technical_diagram` | 技术图解理解 | 架构图、流程图、UML |
| `analyze_data_visualization` | 数据图表分析 | 仪表盘、报表、趋势分析 |
| `ui_diff_check` | UI 对比检查 | 设计验收、测试验证 |
| `analyze_image` | 通用图像分析 | 备用工具，处理不常见的图像类型 |
| `analyze_video` | 视频内容分析 | 视频理解、关键帧提取 |

#### 📖 详细使用说明

##### 1. UI 转代码 (ui_to_artifact)

**支持输出类型**：
- `code` - 生成前端代码
- `prompt` - 生成 AI 提示词
- `spec` - 提取设计规范
- `description` - 自然语言描述

**使用示例**：
```bash
# 生成前端代码
say "分析这张 UI 图，生成 React 代码"

# 提取设计规范
say "从这张设计图中提取颜色、字体、间距等规范"

# 生成 AI 提示词
say "为这个 UI 创建一个详细的 AI 重现提示词"
```

##### 2. 文字提取 (extract_text_from_screenshot)

**支持内容类型**：
- 代码（支持自动语言检测）
- 终端输出
- 文档内容
- 通用文字

**使用示例**：
```bash
# 提取代码
say "提取这张截图中的 Python 代码"

# 提取终端输出
say "读取这个终端错误信息"

# 提取文档
say "提取这个 PDF 页面的文字内容"
```

##### 3. 错误诊断 (diagnose_error_screenshot)

**适用场景**：
- 编译错误
- 运行时异常
- 测试失败
- 依赖问题

**使用示例**：
```bash
# 诊断编译错误
say "这个 TypeScript 编译错误怎么修复？"

# 诊断运行时错误
say "分析这个浏览器控制台错误"

# 诊断测试失败
say "这个 pytest 失败的原因是什么？"
```

##### 4. 图表分析 (analyze_data_visualization)

**分析类型**：
- 折线图（趋势）
- 柱状图（对比）
- 饼图（占比）
- 仪表盘（综合指标）

**使用示例**：
```bash
# 分析趋势
say "这个销售图表的主要趋势是什么？"

# 提取数据
say "从这个图表中提取具体的数值数据"

# 分析异常
say "这个仪表盘中有哪些异常指标？"
```

##### 5. 技术图解 (understand_technical_diagram)

**支持图类型**：
- 架构图
- 流程图
- UML 图
- ER 图
- 时序图

**使用示例**：
```bash
# 理解架构
say "解释这个微服务架构的工作流程"

# 理解 UML
say "分析这个类图的关系和设计模式"

# 理解流程图
say "描述这个业务流程的各个步骤"
```

##### 6. UI 对比检查 (ui_diff_check)

**使用场景**：
- 设计还原验证
- UI 测试
- 版本对比

**使用示例**：
```bash
# 对比设计与实现
say "对比这两张图，找出实现的差异"

# 验证 UI 改动
say "检查这个 PR 的 UI 变化是否符合设计稿"
```

##### 7. 视频分析 (analyze_video)

**支持格式**：MP4, MOV, M4V
**最大文件大小**：8MB

**使用示例**：
```bash
# 理解视频内容
say "描述这个视频中发生的事情"

# 提取关键帧
say "分析这个演示视频的关键步骤"

# 识别活动
say "这个视频中包含哪些人物和动作？"
```

#### ⚡ 使用技巧

**选择合适的工具**：
```bash
# ✅ UI 图 → ui_to_artifact
say "把这个设计图转成 HTML/CSS 代码"

# ✅ 错误图 → diagnose_error_screenshot
say "这个错误怎么修复？"

# ✅ 图表 → analyze_data_visualization
say "分析这个趋势图"

# ✅ 不确定 → analyze_image（备用）
say "分析这张图片的内容"
```

**提供详细提示**：
```bash
# ✅ 好的提示
say "分析这个 React 组件的 UI 设计，提取：1. 颜色方案 2. 组件结构 3. 交互方式"

# ❌ 差的提示
say "看看这个图"
```

#### 🔧 环境变量

ZAI MCP Server 使用 `.env` 文件中的 `ZAI_API_KEY`：

```bash
# .env 文件
ZAI_API_KEY=your_zhipu_visual_api_key
```

**API Key 获取**：
1. 访问 https://open.bigmodel.cn/usercenter/apikeys
2. 创建新 API Key
3. 复制到 `.env` 文件

---

## 环境变量配置

### 必需配置

| 变量名 | 说明 | 获取方式 |
|--------|------|---------|
| `GITHUB_TOKEN` | GitHub PAT | https://github.com/settings/tokens |
| `GLM_API_KEY` | 智谱 API Key | https://open.bigmodel.cn/usercenter/apikeys |
| `ZAI_API_KEY` | 智谱视觉 API Key | https://open.bigmodel.cn/usercenter/apikeys |

### 可选配置

| 变量名 | 说明 |
|--------|------|
| `GEMINI_API_KEY` | Google Gemini API |
| `OPENAI_API_KEY` | OpenAI API |

---

## 常见问题

### Q1: MCP 服务器显示连接失败？

**A**: 检查以下几点：
1. 确认 `.env` 文件中的 API Key 正确
2. 运行 `claude mcp list` 检查状态
3. 对于 Docker 类型的 MCP（如 GitHub），确认 Docker Desktop 正在运行

### Q2: 配额已用完怎么办？

**A**: 智谱 MCP 配额说明：
- **Web Search Prime + Web Reader**: 共享配额
  - Lite: 100 次/月
  - Pro: 1,000 次/月
  - Max: 4,000 次/月
- **ZAI MCP Server**: 单独配额
  - 按实际 API 调用计费

升级套餐或等待下月重置。

### Q4: 如何添加新的 MCP 服务器？

**A**: 参考 `.claude/mcp_config.json`，运行：
```bash
claude mcp add -s user <server-name> <config>
```

---

## 更新日志

- **2026-01-23**: 完整版本，配置 11 个 MCP 服务器
  - 添加 ZAI MCP Server（视觉理解）文档
  - 完善所有工具的使用示例
  - 更新环境变量说明
  - 添加智谱配额说明
