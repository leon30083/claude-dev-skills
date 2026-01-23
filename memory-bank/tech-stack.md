# Skills 管理器 - 技术栈文档

## 项目类型

**类型**: generic (工作区/元项目)
**主要语言**: Shell Scripts, Python 3.10

---

## 核心组件

### Shell Scripts
- 用途: MCP 配置和初始化脚本
- 文件: `.claude/skills/*/scripts/*.sh`

### Python Scripts
- 版本: 3.10.11
- 用途: 项目类型检测和文档生成
- 文件: `.claude/skills/project-init-boilerplate/scripts/*.py`

---

## MCP 服务器 (10 个)

| # | MCP | 类型 | 用途 |
|---|-----|------|------|
| 1 | Memory | knowledge | 知识图谱存储 |
| 2 | GitHub | operations | GitHub 仓库操作 |
| 3 | Context7 | documentation | 官方文档查询 |
| 4 | Chrome DevTools | automation | 浏览器自动化 |
| 5 | Sequential Thinking | reasoning | 复杂推理 |
| 6 | Fetch | http | HTTP 请求 |
| 7 | Notion | documentation | Notion 文档管理 |
| 8 | Web Search Prime | search | 网络搜索（智谱） |
| 9 | Web Reader | extraction | 网页提取（智谱） |
| 10 | ZRead | search | GitHub 仓库搜索（智谱） |

---

## 开发规范

### Git 工作流
- **主分支**: main
- **提交规范**: conventional commits

### 文档结构
```
.claude/
├── skills/           # Skills 目录
├── mcp_config.json   # MCP 配置
└── settings.local.json

docs/                 # 项目文档
memory-bank/          # 知识库
├── prd.md
├── tech-stack.md
├── implementation-plan.md
├── progress.md
├── architecture.md
└── prompts/         # 提示词模板
```

---

## 环境配置

### 必需的 API Keys

| 变量名 | 说明 | 获取方式 |
|--------|------|---------|
| `GITHUB_TOKEN` | GitHub PAT | https://github.com/settings/tokens |
| `GLM_API_KEY` | 智谱 API Key | https://open.bigmodel.cn/usercenter/apikeys |
| `ZAI_API_KEY` | 智谱视觉 API Key | https://open.bigmodel.cn/usercenter/apikeys |

---

## 参考资料

- [Claude Code Skills 文档](https://docs.anthropic.com/claude-code/skills)
- [MCP 协议文档](https://modelcontextprotocol.io/)
- [Vibe Coding 方法论](https://github.com/leon30083/vibe-coding-cn)

---

**最后更新**: 2026-01-24
