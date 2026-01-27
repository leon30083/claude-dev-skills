# Skills 管理器 - 项目概述

## 📖 项目简介

**Skills 管理器** 是一个用于开发和测试 [Claude Code Skills](https://docs.anthropic.com/claude-code/skills) 的工作区。

Claude Code Skills 是模块化的"能力包"，通过提供专门的领域知识、工作流程和工具集成，将通用 AI 转换为专用的领域专家。

## 🎯 核心功能

### 1. Skills 管理
- ✅ 安装和管理 Claude Code Skills
- ✅ 创建和测试自定义 Skills
- ✅ 验证 Skill 格式和安全性

### 2. MCP 配置
- ✅ 配置 10 个 MCP 服务器
- ✅ 环境变量模板管理
- ✅ 完整的使用文档

### 3. 开发工作流
- ✅ AI 辅助的项目初始化
- ✅ 自动化文档生成
- ✅ 知识库管理

### 4. 可视化工具 🆕
- ✅ **project-init-gui/standalone/index.html** - Standalone HTML 工具
  - 单文件、零依赖
  - 浏览器直接运行
  - 可视化配置界面
  - 一键生成指令

**运行方式**：
```bash
# 在浏览器中打开
open project-init-gui/standalone/index.html
```

## 🛠️ 已安装的 Skills

### project-init-boilerplate
**项目初始化 Skill**

将任意空仓库快速转换为生产就绪的 AI 辅助开发环境。

**触发短语**：
- "帮我初始化项目"
- "setup project"
- "配置 MCP"
- "使用 HTML 工具初始化" 🆕
- "打开初始化界面" 🆕
- "生成初始化指令" 🆕

**功能**：
- 配置 10 个 MCP 服务器
- 生成 2000+ 行文档
- 初始化 Memory MCP 知识库
- 配置开发规范
- 可视化工具集成（v0.3.0 新增）🆕

---

### skill-creator
**Skill 创建工具**

创建符合官方最佳实践的 Claude Code Skills。

**触发短语**：
- "创建一个新 skill"

**功能**：
- 生成 Skill 模板
- 安全扫描检查
- 打包和验证工具

**核心脚本**：
- `init_skill.py` - 初始化 Skill 模板
- `security_scan.py` - 安全扫描
- `package_skill.py` - 打包工具

---

### glm-mcp-helper
**GLM MCP 配置助手**

帮助配置和使用智谱 GLM 的 MCP 服务器。

**触发短语**：
- "配置 GLM MCP"

**功能**：
- Web Search Prime（网络搜索）
- Web Reader（网页提取）
- Visual Understanding（图像/视频理解）

---

## 📁 项目结构

```
skill-manager/
├── .claude/                        # Claude 配置
│   ├── skills/                     # 已安装的 Skills
│   │   ├── project-init-boilerplate/
│   │   ├── skill-creator/
│   │   └── glm-mcp-helper/
│   ├── mcp_config.json            # MCP 配置
│   └── settings.local.json        # 本地设置
│
├── docs/                          # 项目文档
│   ├── MCP_USAGE_GUIDE.md         # MCP 使用指南
│   ├── MCP_BEST_PRACTICES.md       # MCP 最佳实践
│   └── AUTO_DEV_WORKFLOW.md        # AI 辅助开发工作流
│
├── GLM使用教程/                   # GLM MCP 教程
│   ├── 开源仓库 MCP.md
│   ├── 联网搜索 MCP.md
│   ├── 视觉理解 MCP.md
│   └── 网页读取 MCP.md
│
├── project-init-gui/              # 🆕 可视化初始化工具
│   └── standalone/
│       └── index.html             # 单文件 HTML 工具
│
├── .env.example                   # 环境变量模板
├── .cursorrules                   # Cursor 开发规范
├── CLAUDE.md                      # 本文件
└── README.md                      # 项目说明
```

---

## 🔧 环境配置

### 必需的 API Keys

| 变量名 | 说明 | 获取方式 |
|--------|------|---------|
| `GITHUB_TOKEN` | GitHub PAT | https://github.com/settings/tokens |
| `GLM_API_KEY` | 智谱 API Key | https://open.bigmodel.cn/usercenter/apikeys |
| `ZAI_API_KEY` | 智谱视觉 API Key | https://open.bigmodel.cn/usercenter/apikeys |

### 配置步骤

1. 复制环境变量模板：
   ```bash
   cp .env.example .env
   ```

2. 编辑 `.env` 文件，填入实际值

3. 验证 MCP 连接：
   ```bash
   claude mcp list
   ```

---

## 🚀 快速开始

### 场景 1：初始化新项目（命令行）

```bash
# 触发 project-init-boilerplate
say "帮我初始化项目"

# AI 自动完成：
# - 分析项目结构
# - 配置 MCP 服务器
# - 生成文档
# - 初始化知识库
```

### 场景 2：使用可视化工具初始化🆕

```bash
# 在浏览器中打开可视化工具
open project-init-gui/standalone/index.html

# 在工具中：
# 1. 配置项目路径、环境变量、Memory 初始化选项
# 2. 点击"生成指令"
# 3. 复制到 Claude Code 执行
```

### 场景 3：创建新 Skill

```bash
# 触发 skill-creator
say "创建一个新 skill，名称为 my-skill"

# AI 引导：
# - 生成 SKILL.md 模板
# - 提供安全检查
# - 给出使用建议
```

### 场景 4：探索代码库

```bash
# 使用 GitHub MCP
say "获取 vitejs/vite 项目的结构"

# 使用 ZRead（大型项目）
say "用 ZRead 获取 Vite 仓库文档"
```

---

## 📚 文档

### 核心文档

| 文档 | 说明 |
|------|------|
| [MCP 使用指南](docs/MCP_USAGE_GUIDE.md) | 10 个 MCP 服务器的详细说明 |
| [MCP 最佳实践](docs/MCP_BEST_PRACTICES.md) | 高效使用 MCP 的经验总结 |
| [AI 辅助开发工作流](docs/AUTO_DEV_WORKFLOW.md) | AI 驱动的开发流程 |

### 参考文档

| 文档 | 说明 |
|------|------|
| [.cursorrules](.cursorrules) | Cursor IDE 开发规范 |
| [.env.example](.env.example) | 环境变量配置模板 |
| [GLM 使用教程](GLM使用教程/) | GLM MCP 配置教程 |

---

## 🔍 MCP 服务器

本项目配置了 **10 个 MCP 服务器**：

| # | MCP 服务器 | 用途 |
|---|-----------|------|
| 1 | Memory | 知识图谱存储 |
| 2 | GitHub | GitHub 仓库操作 |
| 3 | Context7 | 官方文档查询 |
| 4 | Chrome DevTools | 浏览器自动化 |
| 5 | Sequential Thinking | 复杂推理 |
| 6 | Fetch | HTTP 请求 |
| 7 | Notion | Notion 文档管理 |
| 8 | Web Search Prime | 网络搜索（智谱） |
| 9 | Web Reader | 网页提取（智谱） |
| 10 | ZRead | GitHub 仓库搜索（智谱） |

详见 [MCP 使用指南](docs/MCP_USAGE_GUIDE.md)

---

## 🧠 知识库

Memory MCP 已初始化，包含以下实体：

- **Skills 管理器** - 项目实体
- **project-init-boilerplate** - 项目初始化 Skill
- **skill-creator** - Skill 创建工具
- **glm-mcp-helper** - GLM MCP 配置助手

查询示例：
```bash
# 搜索知识库
say "搜索所有与 Skill 相关的实体"

# 读取整个图谱
say "读取整个知识图谱"
```

---

## 🛡️ 安全

- ✅ 所有 Skills 通过安全扫描检查
- ✅ `.env.example` 提供安全配置模板
- ✅ `.gitignore` 防止敏感信息泄露

**记住**：
- 不要提交真实的 `.env` 文件
- 不要在代码中硬编码 API Keys
- 定期更新 GitHub PAT

---

## 📝 维护

### 更新日志

- **2026-01-27**: v0.3.0 - Standalone HTML 版本
  - 🔄 移除 Tauri 桌面 GUI
  - ✅ 替换为 standalone HTML 工具（单文件、零依赖）
  - 📝 更新 claude-code-gui-generator skill
  - 📝 更新 project-init-boilerplate skill（新增触发短语）

- **2026-01-25**: v0.2.0 - GUI 版本
  - 🆕 添加 project-init-gui 图形界面（Tauri）
  - 🎨 实现 4 个主要功能模块
  - 📦 集成技能市场（skills.sh API）
  - 📊 实时进度跟踪和日志显示
  - 🏗️ 基于 Tauri 2.0 + React + TypeScript

- **2026-01-23**: v0.1.0 - 初始版本
  - 安装 3 个核心 Skills
  - 配置 10 个 MCP 服务器
  - 生成完整文档系统
  - 初始化 Memory MCP 知识库

### 维护者

- **GitHub**: https://github.com/leon30083
- **项目**: https://github.com/leon30083/skill-manager

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

---

**最后更新**: 2026-01-25
**License**: MIT
