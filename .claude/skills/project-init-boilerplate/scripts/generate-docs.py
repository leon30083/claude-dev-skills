#!/usr/bin/env python3
"""
generate-docs.py - Generate project documentation based on actual state (v2.3)

This script generates project-specific documentation by:
1. Reading actual MCP configuration
2. Reading installed Skills
3. Reading project information (package.json, etc.)
4. Generating 5 core documentation files

Usage:
    python generate-docs.py <target-project-path>

Example:
    python generate-docs.py /path/to/new-project
"""

import os
import sys
import json
import subprocess
from datetime import datetime
from pathlib import Path


def run_command(cmd):
    """Run a shell command and return output."""
    try:
        result = subprocess.run(
            cmd, shell=True, capture_output=True, text=True, check=True
        )
        return result.stdout.strip()
    except subprocess.CalledProcessError:
        return ""


def get_mcp_status(target_path):
    """Get MCP server status from configuration."""
    mcp_config_path = Path(target_path) / ".claude" / "mcp_config.json"

    if not mcp_config_path.exists():
        return []

    with open(mcp_config_path, "r", encoding="utf-8") as f:
        config = json.load(f)

    mcps = []
    for name, server_config in config.get("mcpServers", {}).items():
        mcps.append({
            "name": name,
            "type": server_config.get("type", "unknown"),
            "command": server_config.get("command", ""),
            "args": server_config.get("args", [])
        })

    return mcps


def get_installed_skills(target_path):
    """Get list of installed Skills."""
    skills_dir = Path(target_path) / ".claude" / "skills"

    if not skills_dir.exists():
        return []

    skills = []
    for skill_dir in skills_dir.iterdir():
        if skill_dir.is_dir():
            skill_file = skill_dir / "SKILL.md"
            if skill_file.exists():
                # Extract description from SKILL.md
                description = ""
                with open(skill_file, "r", encoding="utf-8") as f:
                    for line in f:
                        if line.startswith("description:"):
                            description = line.split(":", 1)[1].strip().strip('"')
                            break

                skills.append({
                    "name": skill_dir.name,
                    "description": description
                })

    return skills


def get_project_info(target_path):
    """Get project information from package.json or similar."""
    project_info = {
        "name": Path(target_path).name,
        "type": "generic",
        "description": "",
        "version": "1.0.0"
    }

    # Try to read package.json
    package_json = Path(target_path) / "package.json"
    if package_json.exists():
        with open(package_json, "r", encoding="utf-8") as f:
            package = json.load(f)
            project_info["name"] = package.get("name", project_info["name"])
            project_info["description"] = package.get("description", "")
            project_info["version"] = package.get("version", "1.0.0")

            # Detect project type from dependencies
            deps = {**package.get("dependencies", {}), **package.get("devDependencies", {})}

            if "next" in deps:
                project_info["type"] = "nextjs-app"
            elif "react" in deps or "@types/react" in deps:
                project_info["type"] = "react-app"
            elif "vue" in deps:
                project_info["type"] = "vue-app"
            elif "electron" in deps:
                project_info["type"] = "electron-app"

    return project_info


def generate_mcp_usage_guide(mcps, target_path):
    """Generate MCP_USAGE_GUIDE.md based on actual MCP configuration."""
    docs_dir = Path(target_path) / "docs"
    docs_dir.mkdir(parents=True, exist_ok=True)

    content = f"""# MCP 使用指南

> 本文档由 `generate-docs.py` 于 {datetime.now().strftime("%Y-%m-%d")} 自动生成
>
> **注意**: 本文档基于项目实际的 MCP 配置动态生成，不是从母版仓库复制的模板。

## 概述

本项目配置了 **{len(mcps)} 个 MCP 服务器**，用于增强 Claude Code 的 AI 辅助开发能力。

## MCP 服务器清单

| # | 名称 | 类型 | 状态 |
|---|------|------|------|
"""

    for i, mcp in enumerate(mcps, 1):
        content += f"| {i} | {mcp['name']} | {mcp['type']} | 已配置 |\n"

    content += """
## 详细说明

"""

    for mcp in mcps:
        content += f"""
### {mcp['name']}

**类型**: {mcp['type']}

**命令**: `{mcp['command']}`

**参数**: {', '.join(f'`{arg}`' for arg in mcp['args'])}

---

"""

    content += """
## 使用提示

1. **检查 MCP 状态**: `claude mcp list`
2. **测试连接**: 确保所有 MCP 显示为 "connected"
3. **查看详细配置**: `.claude/mcp_config.json`

## 故障排除

如果 MCP 未连接，请检查：
1. Docker 是否运行（GitHub MCP 需要）
2. 环境变量是否配置 (`.env` 文件)
3. 命令路径是否正确

---

**最后更新**: {datetime.now().strftime("%Y-%m-%d")}
"""

    with open(docs_dir / "MCP_USAGE_GUIDE.md", "w", encoding="utf-8") as f:
        f.write(content)


def generate_mcp_best_practices(mcps, target_path):
    """Generate MCP_BEST_PRACTICES.md."""
    docs_dir = Path(target_path) / "docs"

    content = f"""# MCP 最佳实践

> 本文档由 `generate-docs.py` 于 {datetime.now().strftime("%Y-%m-%d")} 自动生成

## 核心原则

### 1. 选择合适的 MCP

| 场景 | 推荐的 MCP | 说明 |
|------|-----------|------|
| 项目结构探索 | GitHub MCP | 快速浏览大型仓库 |
| 官方文档查询 | Context7 | 获取最新文档 |
| 网页内容提取 | Web Reader | 清理后的 Markdown 输出 |
| 复杂推理 | Sequential Thinking | 分步思考过程 |
| 数据存储 | Memory MCP | 知识图谱持久化 |

### 2. 避免滥用

**❌ 不要这样做**:
- 对简单任务使用 Sequential Thinking
- 重复查询相同内容（应该缓存）
- 同时使用多个搜索 MCP

**✅ 应该这样做**:
- 简单任务直接提问
- 使用 Memory MCP 缓存重要信息
- 选择最适合的单一 MCP

### 3. 性能优化

**减少上下文浪费**:
- 明确指定查询范围
- 使用 glob 模式限制文件类型
- 避免一次性读取大量文件

**缓存策略**:
- 使用 Memory MCP 存储项目结构
- 使用本地文件缓存重复查询
- 定期清理过期的缓存

## 配置的 MCP 服务器

本项目配置了以下 **{len(mcps)} 个 MCP**：

"""

    for mcp in mcps:
        content += f"- **{mcp['name']}**: {mcp['type']}\n"

    content += """

## 常见陷阱

### 1. 过度依赖 Sequential Thinking

**问题**: 每次都使用 Sequential Thinking，导致上下文膨胀。

**解决**: 只在真正的复杂推理时使用。

### 2. 忽视 Memory MCP

**问题**: 每次都重新探索项目结构。

**解决**: 首次探索后存储到 Memory MCP，后续直接查询。

### 3. 配额浪费

**问题**: 重复查询相同的网络内容。

**解决**: 使用缓存或 Memory MCP 存储查询结果。

---

**最后更新**: {datetime.now().strftime("%Y-%m-%d")}
"""

    with open(docs_dir / "MCP_BEST_PRACTICES.md", "w", encoding="utf-8") as f:
        f.write(content)


def generate_auto_dev_workflow(project_info, skills, target_path):
    """Generate AUTO_DEV_WORKFLOW.md based on Vibe Coding methodology."""
    docs_dir = Path(target_path) / "docs"

    content = f"""# AI 辅助开发工作流

> 本文档由 `generate-docs.py` 于 {datetime.now().strftime("%Y-%m-%d")} 自动生成

## 项目信息

- **名称**: {project_info['name']}
- **类型**: {project_info['type']}
- **版本**: {project_info['version']}

## 核心理念

**"AI 是副驾驶，不是自动驾驶"**

AI 辅助开发的核心是**人机协作**，而非完全自动化：
- 人类主导决策和规划
- AI 执行重复性和技术性任务
- 持续验证和迭代改进

## Vibe Coding 工作流

### 1. 规划驱动

```
需求 → 文档 → 设计 → 实现 → 验证
```

**关键步骤**:
1. 明确项目目标（memory-bank/prd.md）
2. 选择技术栈（memory-bank/tech-stack.md）
3. 制定实施计划（memory-bank/implementation-plan.md）

### 2. 上下文管理

**文档即上下文**:
- memory-bank/ 存储项目记忆
- CLAUDE.md 定义开发规范
- docs/ 记录技术决策

### 3. 增量迭代

**一次只改一个模块**:
1. 阅读 memory-bank/ 文档
2. 确认当前任务
3. 执行单一改动
4. 验证结果
5. 更新 progress.md

## 已安装的 Skills

本项目安装了 **{len(skills)} 个 Skills**：

"""

    for skill in skills:
        content += f"- **{skill['name']}**: {skill['description']}\n"

    content += """

## 典型开发场景

### 场景 1: 新功能开发

```bash
# 1. 阅读项目文档
say "阅读 memory-bank/ 所有文档"

# 2. 规划功能
say "帮我规划 XXX 功能的实现"

# 3. 执行实现
say "按照实施计划实现 XXX 功能"

# 4. 验证测试
say "帮我测试 XXX 功能"
```

### 场景 2: Bug 修复

```bash
# 1. 描述问题
say "预期：XXX，实际：YYY"

# 2. AI 定位问题
say "帮我定位这个 bug"

# 3. 修复问题
say "帮我修复这个 bug"

# 4. 验证修复
say "帮我验证修复"
```

### 场景 3: 代码审查

```bash
# 1. 请求审查
say "帮我审查这段代码"

# 2. AI 提供反馈
# - 潜在问题
# - 改进建议
# - 最佳实践

# 3. 应用改进
say "应用这些改进建议"
```

## 效率技巧

### 1. 批量操作

将相关任务合并，减少上下文切换：
```bash
say "帮我完成以下任务：1) XXX 2) YYY 3) ZZZ"
```

### 2. 知识积累

将重要信息存储到 Memory MCP：
```bash
say "记住：XXX 是项目的核心架构决策"
```

### 3. 上下文管理

代码过多时切换会话：
```bash
say "代码太多，我们切换到新会话继续"
```

---

**最后更新**: {datetime.now().strftime("%Y-%m-%d")}
"""

    with open(docs_dir / "AUTO_DEV_WORKFLOW.md", "w", encoding="utf-8") as f:
        f.write(content)


def generate_skills_usage_guide(skills, target_path):
    """Generate SKILLS_USAGE_GUIDE.md based on installed Skills."""
    docs_dir = Path(target_path) / "docs"

    content = f"""# Skills 使用指南

> 本文档由 `generate-docs.py` 于 {datetime.now().strftime("%Y-%m-%d")} 自动生成

## 概述

本项目安装了 **{len(skills)} 个 Claude Code Skills**。

## Skills 清单

"""

    for i, skill in enumerate(skills, 1):
        content += f"""
### {i}. {skill['name']}

**描述**: {skill['description']}

**触发**: 根据具体 Skill 的说明使用

---

"""

    content += """
## 使用场景

### 场景 1: 项目初始化

**使用**: `project-init-boilerplate`

```bash
say "帮我初始化项目"
```

**功能**:
- 检测 MCP 状态
- 生成配置文件
- 安装所有 Skills
- 创建知识库
- 生成文档

### 场景 2: AI 结对编程

**使用**: `vibe-coding-cn`

```bash
say "vibe coding"
```

**功能**:
- 规划驱动开发
- 文档即上下文
- 增量迭代

### 场景 3: 创建自定义 Skills

**使用**: `skill-creator`

```bash
say "创建一个新 skill"
```

**功能**:
- 生成 Skill 模板
- 安全扫描检查
- 打包和验证

## 工作流集成

### 完整开发流程

```
1. 初始化项目 (project-init-boilerplate)
   ↓
2. 规划功能 (vibe-coding-cn)
   ↓
3. 执行实现 (使用 MCP)
   ↓
4. 记录经验 (skill-evolution-manager)
   ↓
5. 更新 Skills (skill-manager)
```

## 最佳实践

1. **按需使用**: 根据具体场景选择合适的 Skill
2. **阅读文档**: 每个 Skill 都有详细的 SKILL.md
3. **反馈经验**: 使用 skill-evolution-manager 记录使用经验
4. **保持更新**: 使用 skill-manager 定期更新 Skills

---

**最后更新**: {datetime.now().strftime("%Y-%m-%d")}
"""

    with open(docs_dir / "SKILLS_USAGE_GUIDE.md", "w", encoding="utf-8") as f:
        f.write(content)


def generate_troubleshooting(mcps, skills, target_path):
    """Generate TROUBLESHOOTING.md."""
    docs_dir = Path(target_path) / "docs"

    content = f"""# 故障排除指南

> 本文档由 `generate-docs.py` 于 {datetime.now().strftime("%Y-%m-%d")} 自动生成

## 常见问题

### MCP 相关问题

#### 问题 1: MCP 未连接

**错误信息**: `MCP server not connected`

**原因**:
1. Docker 未运行（GitHub MCP）
2. 环境变量未配置
3. 命令路径错误

**解决方案**:
```bash
# 1. 检查 Docker 状态
docker ps

# 2. 检查环境变量
cat .env

# 3. 重新连接 MCP
claude mcp list
```

#### 问题 2: MCP 数量不一致

**错误信息**: `配置记录 X 个，实际 Y 个`

**原因**: MCP 配置文件过时

**解决方案**:
```bash
say "帮我初始化项目"  # 同步 MCP 配置
```

### Skills 相关问题

#### 问题 3: Skill 未找到

**错误信息**: `Skill not found: XXX`

**原因**: Skill 未正确安装

**解决方案**:
```bash
# 检查已安装 Skills
ls .claude/skills/

# 重新安装
cd .claude/skills/project-init-boilerplate/scripts
./install-skills.sh /path/to/project
```

#### 问题 4: Skill 触发失败

**错误信息**: 触发短语无响应

**原因**:
1. SKILL.md 格式错误
2. 触发短语不匹配

**解决方案**:
```bash
# 检查 SKILL.md 格式
cat .claude/skills/XXX/SKILL.md

# 使用正确的触发短语
say "触发短语应该与 SKILL.md 中定义的一致"
```

### 知识库相关问题

#### 问题 5: memory-bank/ 不存在

**错误信息**: `memory-bank directory not found`

**原因**: 项目初始化不完整

**解决方案**:
```bash
# 重新初始化项目
say "帮我初始化项目"
```

#### 问题 6: Memory MCP 未初始化

**错误信息**: `Memory MCP graph empty`

**原因**: Memory MCP 知识图谱未初始化

**解决方案**:
```bash
# 初始化 Memory MCP
cd .claude/skills/project-init-boilerplate/scripts
python init-memory-mcp.py
```

## 诊断工具

### 快速诊断

```bash
# 1. 检查 MCP 状态
claude mcp list

# 2. 检查配置文件
cat .claude/mcp_config.json

# 3. 检查 Skills
ls .claude/skills/

# 4. 检查知识库
ls memory-bank/

# 5. 检查文档
ls docs/
```

### 完整诊断

运行完整诊断脚本：
```bash
cd .claude/skills/project-init-boilerplate/scripts
# TODO: 创建诊断脚本
```

## 预防措施

1. **定期检查**: 每周检查 MCP 状态
2. **备份配置**: 定期备份 .claude/ 目录
3. **版本控制**: 不要提交 .env 文件
4. **文档更新**: 项目变更时更新文档

## 获取帮助

如果问题仍未解决：
1. 检查具体 Skill 的 SKILL.md
2. 查阅 docs/ 中的详细文档
3. 使用 vibe-coding-cn 获取方法论指导

---

**最后更新**: {datetime.now().strftime("%Y-%m-%d")}
"""

    with open(docs_dir / "TROUBLESHOOTING.md", "w", encoding="utf-8") as f:
        f.write(content)


def main():
    """Main entry point."""
    if len(sys.argv) < 2:
        print("Usage: python generate-docs.py <target-project-path>")
        sys.exit(1)

    target_path = sys.argv[1]

    if not os.path.exists(target_path):
        print(f"Error: Target path does not exist: {target_path}")
        sys.exit(1)

    print("=" * 50)
    print("  Project Documentation Generation (v2.3)")
    print("=" * 50)
    print()

    # Step 1: Get project information
    print("[1/5] Getting project information...")
    project_info = get_project_info(target_path)
    print(f"      Project: {project_info['name']} ({project_info['type']})")

    # Step 2: Get MCP status
    print("[2/5] Getting MCP configuration...")
    mcps = get_mcp_status(target_path)
    print(f"      Found {len(mcps)} MCP servers")

    # Step 3: Get installed Skills
    print("[3/5] Getting installed Skills...")
    skills = get_installed_skills(target_path)
    print(f"      Found {len(skills)} Skills")

    # Step 4: Generate documentation
    print("[4/5] Generating documentation files...")

    print("      - MCP_USAGE_GUIDE.md")
    generate_mcp_usage_guide(mcps, target_path)

    print("      - MCP_BEST_PRACTICES.md")
    generate_mcp_best_practices(mcps, target_path)

    print("      - AUTO_DEV_WORKFLOW.md")
    generate_auto_dev_workflow(project_info, skills, target_path)

    print("      - SKILLS_USAGE_GUIDE.md")
    generate_skills_usage_guide(skills, target_path)

    print("      - TROUBLESHOOTING.md")
    generate_troubleshooting(mcps, skills, target_path)

    # Step 5: Summary
    print("[5/5] Documentation generation complete!")
    print()
    print("=" * 50)
    print("Summary:")
    print("=" * 50)
    print(f"  Project: {project_info['name']}")
    print(f"  MCPs: {len(mcps)}")
    print(f"  Skills: {len(skills)}")
    print(f"  Docs: 5 files generated in docs/")
    print()


if __name__ == "__main__":
    main()
