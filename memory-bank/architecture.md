# Skills 管理器 - 架构文档

## 架构概览

**架构类型**: 元项目/工作区
**设计模式**: 插件化 (Skills) + 服务化 (MCP)

---

## 系统架构

### 整体架构

```
skill-manager/
├── .claude/                    # Claude 配置层
│   ├── skills/                 # Skills 插件系统
│   │   ├── project-init-boilerplate/
│   │   ├── skill-creator/
│   │   └── glm-mcp-helper/
│   ├── mcp_config.json         # MCP 服务配置
│   └── settings.local.json     # 本地设置
│
├── memory-bank/                # 知识库层
│   ├── prd.md
│   ├── tech-stack.md
│   ├── implementation-plan.md
│   ├── progress.md
│   ├── architecture.md
│   └── prompts/               # 提示词模板
│
├── docs/                      # 文档层
│   ├── MCP_USAGE_GUIDE.md
│   ├── MCP_BEST_PRACTICES.md
│   └── AUTO_DEV_WORKFLOW.md
│
└── GLM使用教程/               # 教程层
```

### 架构层次

#### 配置层 (Configuration Layer)
- **职责**: 管理 Claude Code 配置
- **主要组件**:
  - Skills 管理系统
  - MCP 服务器配置
  - 本地设置

#### 插件层 (Plugin Layer)
- **职责**: 提供可复用的能力包
- **主要组件**:
  - project-init-boilerplate
  - skill-creator
  - glm-mcp-helper

#### 知识层 (Knowledge Layer)
- **职责**: 存储项目知识
- **主要组件**:
  - 产品需求文档
  - 技术栈文档
  - 实施计划
  - 进度记录
  - 架构文档
  - 提示词模板

#### 文档层 (Documentation Layer)
- **职责**: 提供使用指南
- **主要组件**:
  - MCP 使用指南
  - MCP 最佳实践
  - AI 辅助开发工作流

---

## 核心组件

### project-init-boilerplate
**职责**: 标准化项目初始化流程

**接口**:
- `帮我初始化项目` - 标准模式初始化
- `帮我初始化项目（最小）` - 最小模式初始化
- `帮我初始化项目（完整）` - 完整模式初始化
- `检查 MCP 状态` - 状态检查

**依赖**:
- Claude Code CLI
- Python 3.10+
- 实际 MCP 状态

---

### skill-creator
**职责**: 创建 Claude Code Skills

**接口**:
- `创建一个新 skill` - 创建 Skill
- 安全扫描检查
- 打包和验证

**依赖**:
- Skill 模板系统
- 安全检查规则

---

### glm-mcp-helper
**职责**: GLM MCP 配置助手

**接口**:
- `配置 GLM MCP` - 配置向导

**依赖**:
- GLM API Keys
- MCP 配置文件

---

## 设计原则

### 核心原则

- **插件化**: Skills 作为独立的能力包
- **状态驱动**: 基于实际状态生成配置
- **模块化**: 每个 Skill 职责单一
- **可扩展**: 支持自定义 Skills
- **文档即上下文**: 知识库存储在文档中

---

## 技术选型

| 技术 | 版本 | 用途 | 选择理由 |
|------|------|------|----------|
| Shell Scripts | - | 配置脚本 | 简单、跨平台 |
| Python | 3.10+ | 生成脚本 | 强大、灵活 |
| Markdown | - | 文档格式 | 可读性强、通用 |
| JSON | - | 配置格式 | 标准、易解析 |

---

## 自定义架构规则

项目使用标准架构模式，位于 `.claude/skills/` 目录。

每个 Skill 包含：
- SKILL.md - Skill 定义和说明
- scripts/ - 可执行脚本
- assets/ - 资源文件（模板等）
- references/ - 参考文档

---

## 部署架构

### 部署图

```
┌─────────────────────────────────────┐
│         Claude Code CLI              │
└──────────────┬──────────────────────┘
               │
       ┌───────┴────────┐
       │                │
┌──────▼──────┐  ┌──────▼──────┐
│   Skills    │  │    MCP      │
│  (插件)     │  │  (服务)     │
└─────────────┘  └─────────────┘
       │                │
       └────────┬───────┘
                │
        ┌───────▼────────┐
        │  skill-manager  │
        │   (工作区)       │
        └─────────────────┘
```

### 环境配置

#### 本地环境
- **用途**: 日常开发和测试
- **配置**: `.claude/settings.local.json`

#### 生产环境
- **用途**: 实际项目使用
- **配置**: 从本地导出

---

## 监控和日志

### 监控指标

- Skills 数量
- MCP 连接状态
- 文档完整性
- 初始化成功率

### 日志策略

- **日志级别**: INFO
- **日志存储**: 控制台输出
- **日志分析**: 手动检查

---

**最后更新**: 2026-01-24
**版本**: 0.2.0
