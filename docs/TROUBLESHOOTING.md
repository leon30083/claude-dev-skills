# 故障排除指南

> **版本**: 1.1.0
> **更新日期**: 2026-01-25
> **适用项目**: Skills Manager (v0.2.0 GUI)

---

## 目录

1. [前置条件问题](#前置条件问题)
2. [MCP 连接问题](#mcp-连接问题)
3. [配置文件问题](#配置文件问题)
4. [文档生成问题](#文档生成问题)
5. [环境变量问题](#环境变量问题)
6. [知识库问题](#知识库问题)
7. [GUI 相关问题 🆕](#gui-相关问题)
8. [诊断工具](#诊断工具)

---

## 前置条件问题

### 问题 1：`claude` 命令不存在

**错误信息**：
```
bash: claude: command not found
```

**原因**：
Claude CLI 未安装。

**解决方案**：

```bash
# 安装 Claude CLI
npm install -g @anthropic-ai/claude-code

# 验证安装
claude --version
```

**预期输出**：
```
claude-code version 1.x.x
```

---

### 问题 2：未登录 Claude

**错误信息**：
```
Error: Not authenticated. Please run `claude auth login` first.
```

**原因**：
Claude CLI 未登录。

**解决方案**：

```bash
# 登录 Claude
claude auth login

# 验证登录状态
claude auth whoami
```

**预期输出**：
```
Logged in as your-email@example.com
```

---

### 问题 3：Docker 未运行

**错误信息**：
```
Error: Connect Docker daemon failed
```

**原因**：
Docker Desktop 未启动（GitHub MCP 需要 Docker）。

**解决方案**：

1. 启动 Docker Desktop
2. 等待 Docker 完全启动
3. 验证连接

```bash
# 验证 Docker 状态
docker version
```

**预期输出**：
```
Client: Docker Engine - Community
Server: Docker Engine - Community
```

---

### 问题 4：无写入权限

**错误信息**：
```
Error: Permission denied
```

**原因**：
当前目录无写入权限。

**解决方案**：

```bash
# 检查权限
ls -la

# 切换到有权限的目录
cd ~/workspace/

# 或使用 sudo（不推荐）
sudo say "帮我初始化项目"
```

---

## MCP 连接问题

### 问题 1：部分 MCP 未连接

**错误信息**：
```
检测到部分 MCP 未连接：
❌ github: Docker 连接失败
⚠️ memory: 连接超时
```

**原因**：
Docker 未启动或网络问题。

**解决方案**：

```bash
# 1. 检查 Docker 状态
docker ps

# 2. 检查 MCP 状态
claude mcp list

# 3. 重启 Claude
claude restart
```

---

### 问题 2：GitHub MCP 认证失败

**错误信息**：
```
Error: GitHub authentication failed
```

**原因**：
`GITHUB_TOKEN` 环境变量未配置或无效。

**解决方案**：

```bash
# 1. 检查环境变量
echo $GITHUB_TOKEN

# 2. 如果为空，创建 .env 文件
cat > .env << EOF
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
EOF

# 3. 重新加载环境变量
source .env

# 4. 验证连接
say "列出我的 GitHub 仓库"
```

**获取 GitHub Token**：
1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token (classic)"
3. 选择权限: `repo`, `issues`, `pull_requests`
4. 生成并复制 token

---

### 问题 3：Context7 MCP 查询失败

**错误信息**：
```
Error: Context7 query failed
```

**原因**：
网络问题或 Context7 服务不可用。

**解决方案**：

```bash
# 1. 测试网络连接
ping api.context7.com

# 2. 重新查询
say "查询 React 文档"

# 3. 如果持续失败，稍后重试
```

---

## 配置文件问题

### 问题 1：mcp_config.json 格式错误

**错误信息**：
```
Error: Invalid JSON in mcp_config.json
```

**原因**：
手动编辑配置文件导致 JSON 格式错误。

**解决方案**：

```bash
# 1. 验证 JSON 格式
cat .claude/mcp_config.json | jq .

# 2. 如果格式错误，备份并重建
cp .claude/mcp_config.json .claude/mcp_config.json.backup

# 3. 重新生成配置
say "检查 MCP 状态"

# 4. 或手动修复 JSON
# 使用 VS Code 或 jq 修复
```

---

### 问题 2：配置数量与实际不符

**错误信息**：
```
检测到配置与实际状态不一致：
- 配置数量：10
- 实际数量：11
- 差异：+1 (zai-mcp-server)
```

**原因**：
添加或删除了 MCP 服务器，但配置文件未更新。

**解决方案**：

```bash
# 同步配置与实际状态
say "同步 MCP 配置"

# 或手动更新
say "更新 MCP 配置"
```

---

### 问题 3：.claude/ 目录不存在

**错误信息**：
```
Error: .claude directory not found
```

**原因**：
首次运行，目录未创建。

**解决方案**：

```bash
# 自动创建目录
say "帮我初始化项目"

# 或手动创建
mkdir -p .claude/skills
```

---

## 文档生成问题

### 问题 1：docs/ 目录不存在

**错误信息**：
```
Error: docs/ directory not found
```

**原因**：
文档目录未创建。

**解决方案**：

```bash
# 创建文档目录
mkdir -p docs

# 重新生成文档
say "更新 MCP 文档"
```

---

### 问题 2：文档数量与实际 MCP 不符

**错误信息**：
```
⚠️ 文档记录 10 个 MCP，实际 11 个
```

**原因**：
添加了新的 MCP 服务器，文档未更新。

**解决方案**：

```bash
# 重新生成文档
say "更新 MCP 文档"

# 验证文档
grep -c "^## " docs/MCP_USAGE_GUIDE.md
```

---

### 问题 3：模板文件缺失

**错误信息**：
```
Error: Template file not found: references/documentation.md
```

**原因**：
Skill 的 references/ 目录不完整。

**解决方案**：

```bash
# 重新安装 Skill
cd .claude/skills/project-init-boilerplate
git pull

# 或从 GitHub 下载完整 Skill
```

---

## 环境变量问题

### 问题 1：.env 文件已存在

**错误信息**：
```
⚠️ .env 文件已存在，是否覆盖？
```

**原因**：
已配置过环境变量。

**解决方案**：

```bash
# 查看现有配置
cat .env

# 选择：
# 1. 保留现有配置
# 2. 合并新配置
# 3. 备份后重新创建
cp .env .env.backup
```

---

### 问题 2：API Keys 未配置

**错误信息**：
```
Error: GITHUB_TOKEN not found
```

**原因**：
环境变量未设置。

**解决方案**：

```bash
# 1. 复制模板
cp .env.example .env

# 2. 编辑 .env，填入真实值
# GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
# GLM_API_KEY=your_glm_api_key_here

# 3. 加载环境变量
source .env

# 4. 验证
echo $GITHUB_TOKEN
```

**API Keys 获取方式**：

| API Key | 获取地址 |
|---------|---------|
| GitHub Token | https://github.com/settings/tokens |
| GLM API Key | https://open.bigmodel.cn/usercenter/apikeys |
| ZAI API Key | https://open.bigmodel.cn/usercenter/apikeys |

---

### 问题 3：.env 文件被提交到 Git

**错误信息**：
```
⚠️ WARNING: .env file should not be committed
```

**原因**：
`.env` 文件未在 `.gitignore` 中。

**解决方案**：

```bash
# 1. 从 Git 中移除 .env（保留本地文件）
git rm --cached .env

# 2. 添加到 .gitignore
echo ".env" >> .gitignore

# 3. 提交更改
git add .gitignore
git commit -m "chore: add .env to gitignore"
```

---

## 知识库问题

### 问题 1：Memory MCP 未连接

**错误信息**：
```
Error: Memory MCP not connected
```

**原因**：
Memory MCP 服务器未启动。

**解决方案**：

```bash
# 1. 检查 MCP 状态
claude mcp list

# 2. 如果 Memory MCP 未连接
say "检查 MCP 状态"

# 3. 重启 Claude
claude restart
```

---

### 问题 2：实体创建失败

**错误信息**：
```
Error: Failed to create entity
```

**原因**：
Memory MCP 不可用或参数错误。

**解决方案**：

```bash
# 1. 验证 Memory MCP 连接
say "创建测试实体并搜索它"

# 2. 如果失败，检查 MCP 配置
cat .claude/mcp_config.json | grep -A 10 "memory"

# 3. 重启 Memory MCP
claude restart
```

---

### 问题 3：知识图谱为空

**错误信息**：
```
⚠️ 知识图谱为空
```

**原因**：
首次使用，未初始化知识库。

**解决方案**：

```bash
# 初始化知识库
say "初始化 Memory MCP 知识库"

# 验证
say "读取整个知识图谱"
```

---

## GUI 相关问题 🆕

### 问题 1：project-init-gui 无法启动

**错误信息**：
```
Error: Failed to start Tauri application
```

**原因**：
Node.js 或 Rust 工具链未正确安装。

**解决方案**：

```bash
# 1. 检查 Node.js 版本（需要 >= 18）
node --version

# 2. 检查 Rust 工具链
rustc --version
cargo --version

# 3. 如果未安装，安装依赖
cd project-init-gui
npm install

# 4. 重新启动
npm run tauri:dev
```

**预期输出**：
```
node v18.x.x 或更高
rustc 1.x.x
cargo 1.x.x
```

---

### 问题 2：Tauri 构建失败（Windows）

**错误信息**：
```
Error: WebView2 not found
```

**原因**：
Windows 缺少 WebView2 运行时。

**解决方案**：

```bash
# 1. 下载并安装 WebView2
# https://developer.microsoft.com/en-us/microsoft-edge/webview2/

# 2. 或使用 winget 安装
winget install Microsoft.WebView2Runtime

# 3. 重启应用
npm run tauri:dev
```

---

### 问题 3：Tauri 构建失败（Linux）

**错误信息**：
```
Error: OpenSSL development headers not found
```

**原因**：
Linux 缺少 OpenSSL 库。

**解决方案**：

```bash
# Ubuntu/Debian
sudo apt install libssl-dev pkg-config

# Fedora
sudo dnf install openssl-devel

# Arch Linux
sudo pacman -S openssl

# 重新构建
npm run tauri:dev
```

---

### 问题 4：Master Directory Strategy 相关错误

**错误信息**：
```
Error: Cannot access Skills directory
Error: Skill not found in master directory
```

**原因**：
Claude Code 未在正确的母版目录运行。

**解决方案**：

```bash
# 1. 确认 Claude Code 运行目录
# 应该在 skill-manager/ 目录（包含 .claude/skills/）

# 2. 检查 Skills 目录是否存在
ls -la .claude/skills/

# 3. 如果在错误目录，切换到正确目录
cd /path/to/skill-manager

# 4. 验证提示词中包含 cd 命令
# 例如：cd "/path/to/target/project"
```

**正确的工作流**：
```
skill-manager/ (母版目录，Claude Code 在此运行)
├── .claude/skills/ (可访问)
└── project-init-gui/ (GUI 应用)
    └── src-tauri/ (Tauri 后端)

生成的提示词包含：
"请帮我处理目标项目：cd /path/to/target/project"
```

---

### 问题 5：GUI 生成的指令无法执行

**错误信息**：
```
Claude 无法识别生成的指令
```

**原因**：
指令格式不正确或缺少必要的上下文。

**解决方案**：

```bash
# 1. 检查生成的指令格式
# 应包含：
# - 目标项目路径（cd 命令）
# - 任务详情（明确步骤）
# - 使用的 skill 名称

# 2. 示例正确格式：
"""
请帮我初始化目标项目：cd "/path/to/project"

【第一步：项目分析】
读取并分析项目的关键文件：
- package.json (JavaScript/Node.js)
- requirements.txt or pyproject.toml (Python)
- Cargo.toml (Rust)

【第二步：任务执行】
根据分析结果和用户配置，执行：
- MCP配置：full
- 环境变量：template
- Skills安装：true

请严格按照 project-init-boilerplate skill 的要求执行。
"""

# 3. 如果持续失败，查看 GUI 日志
cd project-init-gui
npm run tauri:dev
# 查看控制台输出
```

---

### 问题 6：技能市场 API 连接失败

**错误信息**：
```
Error: Failed to fetch skills from skills.sh API
```

**原因**：
网络问题或 API 服务不可用。

**解决方案**：

```bash
# 1. 检查网络连接
ping api.skills.sh

# 2. 测试 API
curl https://api.skills.sh/v1/skills

# 3. 检查代理设置
# GUI 可能需要配置代理

# 4. 查看 Tauri 日志
cd project-init-gui
npm run tauri:dev
# 查看详细错误信息
```

---

## 诊断工具

### 运行诊断脚本

```bash
# 运行完整诊断
python scripts/diagnose.py
```

**输出示例**：
```
==================================================
项目初始化诊断脚本
==================================================

前置条件检查
--------------------------------------------------
✅ Claude CLI: Claude CLI 已安装 (claude-code version 1.0.0)
✅ Claude 登录状态: 已登录 Claude (user@example.com)
⚠️ Docker: Docker 已安装但未运行
  ➜ 启动 Docker Desktop
✅ Git: Git 已安装 (git version 2.39.0)
✅ 写入权限: 当前目录可写
⚠️ Git 仓库: 不在 Git 仓库中
  ➜ 运行: git init

==================================================
检查摘要
==================================================
通过: 4 | 失败: 0 | 警告: 2

⚠️ 有 2 个警告，但不影响初始化。
```

---

### 手动检查清单

#### 前置条件

```bash
# 1. Claude CLI
claude --version

# 2. 登录状态
claude auth whoami

# 3. Docker（可选）
docker version

# 4. Git
git --version

# 5. 写入权限
touch .test && rm .test || echo "无写入权限"
```

#### MCP 配置

```bash
# 1. 检查 MCP 状态
claude mcp list

# 2. 验证配置文件
cat .claude/mcp_config.json | jq .

# 3. 测试 Memory MCP
say "创建测试实体并搜索它"

# 4. 测试 GitHub MCP
say "列出我的 GitHub 仓库"
```

#### 文档

```bash
# 1. 检查文档文件
ls -lh docs/

# 2. 统计文档行数
wc -l docs/*.md

# 3. 验证文档中的 MCP 数量
grep -c "^## " docs/MCP_USAGE_GUIDE.md
```

#### 环境变量

```bash
# 1. 检查 .env.example
cat .env.example

# 2. 检查 .env（不应该存在或应该在 .gitignore）
cat .env

# 3. 验证 .gitignore
grep ".env" .gitignore
```

---

## 常见错误代码

| 错误代码 | 说明 | 解决方案 |
|---------|------|---------|
| `E_NO_CLAUDE` | Claude CLI 未安装 | `npm install -g @anthropic-ai/claude-code` |
| `E_NO_AUTH` | 未登录 Claude | `claude auth login` |
| `E_NO_DOCKER` | Docker 未运行 | 启动 Docker Desktop |
| `E_NO_CONFIG` | MCP 配置缺失 | 运行初始化 |
| `E_INVALID_JSON` | JSON 格式错误 | 验证并修复 JSON |
| `E_NO_TOKEN` | API Token 缺失 | 配置环境变量 |
| `E_NO_MEMORY` | Memory MCP 不可用 | 重启 Claude |
| `E_NO_PERM` | 无写入权限 | 切换目录或使用 sudo |

---

## 获取帮助

### 文档资源

- [MCP 使用指南](MCP_USAGE_GUIDE.md)
- [MCP 最佳实践](MCP_BEST_PRACTICES.md)
- [Skills 使用指南](SKILLS_USAGE_GUIDE.md)

### 社区资源

- **GitHub Issues**: https://github.com/leon30083/skill-manager/issues
- **Claude Code Docs**: https://docs.anthropic.com/claude-code

### 联系方式

- **GitHub**: https://github.com/leon30083
- **项目**: https://github.com/leon30083/skill-manager

---

## 预防措施

### 1. 定期检查

```bash
# 每周运行一次诊断
python scripts/diagnose.py
```

### 2. 备份配置

```bash
# 备份 MCP 配置
cp .claude/mcp_config.json .claude/mcp_config.json.backup

# 备份环境变量
cp .env .env.backup
```

### 3. 版本控制

```bash
# 提交配置文件（不含敏感信息）
git add .claude/mcp_config.json .env.example .gitignore
git commit -m "chore: update MCP config"
```

### 4. 文档更新

```bash
# MCP 更改后更新文档
say "更新 MCP 文档"
```

---

**最后更新**: 2026-01-25
**版本**: 1.1.0
