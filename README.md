# Project Init

> AI 辅助开发 Skills 套装 - 快速初始化生产级项目

## 简介

这是一个独立的 Skills 仓库，包含经过实战验证的 Claude Code Skills，帮助您快速建立 AI 辅助开发环境。

### 包含的 Skills

| Skill | 描述 | 用途 |
|-------|------|------|
| **project-init-boilerplate** | 项目初始化标准流程 | 快速建立完整的 AI 辅助开发体系 |
| **skill-creator** | Skill 创建工具 | 创建符合官方最佳实践的 Skills |
| **github-to-skills** | GitHub 仓库转换工厂 | 将 GitHub 项目自动化转换为 Skill |
| **skill-manager** | Skills 生命周期管理 | 查询、更新、删除 Skills |
| **skill-evolution-manager** | 经验迭代管理 | 从使用中学习，让 Skills 自我进化 |

## 快速开始

### 方式一：Git Clone（推荐）

```bash
# 在您的项目根目录执行
git clone https://github.com/leon30083/project-init.git .claude/skills
```

### 方式二：安装脚本

```bash
curl -sSL https://raw.githubusercontent.com/leon30083/project-init/main/install.sh | bash
```

## 使用示例

### 初始化新项目

```bash
# 在空白新项目中
say "帮我初始化项目"
```

AI 将自动：
1. 分析项目结构
2. 配置 MCP 服务器
3. 生成项目文档
4. 初始化知识库
5. 配置开发规范

### 创建新 Skill

```bash
# 使用 skill-creator 创建新 Skill
say "创建一个新 skill"
```

## Skills 详细说明

### project-init-boilerplate

将任意空仓库转换为生产就绪的 AI 辅助开发环境：

- **10 个 MCP 服务器配置**（Memory, GitHub, Context7 等）
- **完整文档体系**（2000+ 行）
- **Memory MCP 知识库初始化**
- **开发规范配置**（.cursorrules, CLAUDE.md）

详见：[project-init-boilerplate/README.md](./project-init-boilerplate/README.md)

### skill-creator

交互式 Skill 创建指南，确保新 Skills 符合官方最佳实践：

- Privacy 和路径引用检查
- Versioning 规则
- Writing Style 要求
- Progressive Disclosure 原则

详见：[skill-creator/README.md](./skill-creator/README.md)

---

### github-to-skills

**GitHub 仓库自动化转换工厂**

将任意 GitHub 项目一键转换为 Claude Code Skill：

- **自动获取**：抓取仓库元数据（描述、README、最新提交哈希）
- **标准结构**：生成符合规范的 Skill 目录结构
- **元数据注入**：自动添加 `github_url`、`github_hash`、`version` 等追踪字段
- **Wrapper 生成**：创建调用工具的包装脚本

**触发方式**：
```
/GitHub-to-skills <github_url>
或 "Package this repo into a skill: <url>"
```

**输出示例**：
```yaml
---
github_url: https://github.com/owner/repo
github_hash: abc123def456
version: 2.1.0
created_at: 2026-01-23
---
```

### skill-manager

**Skills 生命周期管理工具**

维护你的 GitHub-based Skills 库：

- **审计**：扫描本地 Skills 目录，识别有 `github_url` 的 Skills
- **检查**：对比本地哈希与远程最新提交，检测过时 Skills
- **更新**：结构化更新流程，智能合并新功能和修复
- **清单管理**：列出所有 Skills，支持删除操作

**触发方式**：
```
/skill-manager check  - 检查更新
/skill-manager list    - 列出所有 Skills
/skill-manager delete <name>  - 删除 Skill
```

**依赖**：依赖 `github-to-skills` 注入的元数据（`github_url`、`github_hash`）

### skill-evolution-manager

**Skills 进化中枢**

从对话中学习，让 Skills 持续进化：

- **复盘诊断**：分析对话中被调用 Skill 的表现
- **经验提取**：将用户反馈转化为结构化的 `evolution.json`
- **智能缝合**：自动将经验写入 SKILL.md，确保持久化
- **跨版本对齐**：Skill 更新后自动恢复经验

**evolution.json 格式**：
```json
{
  "preferences": ["用户偏好1", "用户偏好2"],
  "fixes": ["已知问题修复"],
  "custom_prompts": "自定义工作流提示"
}
```

**触发方式**：
```
/evolve
或 "复盘一下刚才的对话"
```

**工作流**：
1. 用户反馈 → 提取经验
2. 调用 `merge_evolution.py` → 写入 evolution.json
3. 调用 `smart_stitch.py` → 缝合到 SKILL.md
4. Skill 更新 → 调用 `align_all.py` → 恢复经验

---

## 完整工作流

五个 Skills 协同工作，形成完整的 Skills 生命周期：

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Skills 生命周期                                  │
└─────────────────────────────────────────────────────────────────────┘

1️⃣ 创建阶段
   使用 skill-creator 创建新 Skill
   或使用 github-to-skills 转换 GitHub 项目
         ↓
2️⃣ 使用阶段
   正常使用 Skill → 遇到问题或发现改进点
         ↓
3️⃣ 迭代阶段
   使用 skill-evolution-manager 记录经验
   → 经验自动缝合到 SKILL.md
         ↓
4️⃣ 维护阶段
   使用 skill-manager 检查更新
   → 拉取最新代码
   → 自动恢复经验（align_all.py）
         ↓
   循环改进 🔄
```

## 安装位置

Skills 应该安装在项目的 `.claude/skills/` 目录：

```
your-project/
└── .claude/
    └── skills/
        ├── project-init-boilerplate/
        │   └── SKILL.md
        ├── skill-creator/
        │   └── SKILL.md
        ├── github-to-skills/        ← 转换 GitHub 项目
        ├── skill-manager/           ← 管理生命周期
        └── skill-evolution-manager/ ← 经验迭代
```

## 文档

- [安装指南](./INSTALLATION.md)
- [project-init-boilerplate 文档](./project-init-boilerplate/README.md)
- [skill-creator 文档](./skill-creator/README.md)

## 开发与发布

### 开发版本

最新的开发版本位于：[Penguin-Magic/.claude/skills/](https://github.com/leon30083/Penguin-Magic/tree/main/.claude/skills)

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

**版本**: 2.1.0
**最后更新**: 2026-01-24

## 更新日志

### v2.1.0 (2026-01-24) - 里程碑版本 🎉
- ✅ **重大更新**: 实现标准项目初始化流程
- ✅ 新增 Phase 3: 知识库初始化 (memory-bank/)
- ✅ 新增 Phase 4: 开发规范生成 (CLAUDE.md)
- ✅ 项目类型自动检测 (支持 8 种类型)
- ✅ 模板系统 (10 个可复用模板)
- ✅ 分层初始化模式 (最小/标准/完整)
- ✅ Vibe Coding 工作流集成
- ✅ 仓库重命名: claude-dev-skells → project-init

### v2.0.0 (2026-01-23)
- ✅ 新增 **github-to-skills** - GitHub 仓库自动化转换工厂
- ✅ 新增 **skill-manager** - Skills 生命周期管理工具
- ✅ 新增 **skill-evolution-manager** - 经验迭代管理系统
- 基于 [KKKKhazix/Khazix-Skills](https://github.com/KKKKhazix/Khazix-Skills) 实现

### v1.0.0 (2026-01-21)
- 初始版本
- 包含 project-init-boilerplate 和 skill-creator
