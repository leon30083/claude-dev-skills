#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
项目初始化诊断脚本

用于检测项目初始化过程中的常见问题。
"""

import os
import sys
import json
import shutil
import subprocess
from pathlib import Path
from typing import List, Tuple

# Windows 兼容性：设置 UTF-8 编码
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')


class Colors:
    """终端颜色常量"""
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

    # Windows 兼容符号
    OK = "[OK]"
    FAIL = "[FAIL]"
    WARN = "[WARN]"
    ARROW = "->"


def print_result(status: str, message: str, solution: str = None):
    """打印检查结果"""
    # Windows 兼容：使用 ASCII 符号
    if sys.platform == 'win32':
        if status == "✅":
            status = Colors.OK
        elif status == "❌":
            status = Colors.FAIL
        elif status == "⚠️":
            status = Colors.WARN
        arrow = Colors.ARROW
    else:
        arrow = "➜"

    if status == Colors.OK or status == "✅":
        print(f"{Colors.GREEN}{status} {message}{Colors.RESET}")
    elif status == Colors.FAIL or status == "❌":
        print(f"{Colors.RED}{status} {message}{Colors.RESET}")
    elif status == Colors.WARN or status == "⚠️":
        print(f"{Colors.YELLOW}{status} {message}{Colors.RESET}")

    if solution:
        print(f"  {Colors.BLUE}{arrow}{Colors.RESET} {solution}")


def check_claude_cli() -> Tuple[str, str, str]:
    """检查 Claude CLI 是否安装"""
    if shutil.which("claude"):
        try:
            result = subprocess.run(
                ["claude", "--version"],
                capture_output=True,
                text=True,
                timeout=5
            )
            version = result.stdout.strip()
            return "✅", f"Claude CLI 已安装 ({version})", None
        except Exception as e:
            return "⚠️", "Claude CLI 已安装但无法获取版本", str(e)
    else:
        return "❌", "Claude CLI 未安装", "npm install -g @anthropic-ai/claude-code"


def check_claude_auth() -> Tuple[str, str, str]:
    """检查 Claude 登录状态"""
    try:
        result = subprocess.run(
            ["claude", "auth", "whoami"],
            capture_output=True,
            text=True,
            timeout=5
        )
        if result.returncode == 0:
            user = result.stdout.strip()
            return "✅", f"已登录 Claude (用户: {user})", None
        else:
            return "❌", "未登录 Claude", "claude auth login"
    except Exception as e:
        return "⚠️", "无法检查登录状态", str(e)


def check_docker() -> Tuple[str, str, str]:
    """检查 Docker 是否安装和运行"""
    if shutil.which("docker"):
        try:
            result = subprocess.run(
                ["docker", "version"],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.returncode == 0:
                return "✅", "Docker 已安装并运行", None
            else:
                return "⚠️", "Docker 已安装但未运行", "启动 Docker Desktop"
        except Exception:
            return "⚠️", "Docker 已安装但无法连接", "启动 Docker Desktop"
    else:
        return "⚠️", "Docker 未安装（GitHub MCP 需要）", "访问 https://www.docker.com/products/docker-desktop/"


def check_git() -> Tuple[str, str, str]:
    """检查 Git 是否安装"""
    if shutil.which("git"):
        try:
            result = subprocess.run(
                ["git", "--version"],
                capture_output=True,
                text=True,
                timeout=5
            )
            version = result.stdout.strip()
            return "✅", f"Git 已安装 ({version})", None
        except Exception:
            return "⚠️", "Git 已安装但无法获取版本", None
    else:
        return "❌", "Git 未安装", "访问 https://git-scm.com/downloads"


def check_write_permission() -> Tuple[str, str, str]:
    """检查当前目录写入权限"""
    if os.access(".", os.W_OK):
        return "✅", "当前目录可写", None
    else:
        return "❌", "当前目录无写入权限", "切换到有权限的目录或使用 sudo"


def check_git_repo() -> Tuple[str, str, str]:
    """检查是否在 Git 仓库中"""
    try:
        result = subprocess.run(
            ["git", "rev-parse", "--is-inside-work-tree"],
            capture_output=True,
            text=True,
            timeout=5
        )
        if result.returncode == 0:
            return "✅", "当前在 Git 仓库中", None
        else:
            return "⚠️", "不在 Git 仓库中", "运行: git init"
    except Exception:
        return "⚠️", "无法检查 Git 状态", None


def check_mcp_config() -> Tuple[str, str, str]:
    """检查 MCP 配置文件"""
    config_path = Path(".claude/mcp_config.json")

    if not config_path.exists():
        return "⚠️", "MCP 配置文件不存在", "运行: claude mcp list 或初始化项目"

    try:
        with open(config_path, 'r', encoding='utf-8') as f:
            config = json.load(f)

        mcp_count = len(config.get("mcpServers", {}))
        return "✅", f"MCP 配置文件存在 ({mcp_count} 个服务器)", None
    except json.JSONDecodeError as e:
        return "❌", f"MCP 配置文件 JSON 格式错误", f"错误: {e}"
    except Exception as e:
        return "⚠️", "无法读取 MCP 配置文件", str(e)


def check_env_example() -> Tuple[str, str, str]:
    """检查 .env.example 文件"""
    env_example_path = Path(".env.example")

    if env_example_path.exists():
        return "✅", ".env.example 文件存在", None
    else:
        return "⚠️", ".env.example 文件不存在", "运行: 初始化项目"


def check_env_file() -> Tuple[str, str, str]:
    """检查 .env 文件"""
    env_path = Path(".env")

    if env_path.exists():
        return "⚠️", ".env 文件存在（不要提交到版本控制）", "确保 .env 在 .gitignore 中"
    else:
        return "✅", ".env 文件不存在（正常）", None


def check_docs() -> Tuple[str, str, str]:
    """检查文档文件"""
    docs_path = Path("docs")

    required_docs = [
        "MCP_USAGE_GUIDE.md",
        "MCP_BEST_PRACTICES.md",
        "AUTO_DEV_WORKFLOW.md"
    ]

    if not docs_path.exists():
        return "⚠️", "docs/ 目录不存在", "运行: 初始化项目"

    missing_docs = []
    existing_docs = []

    for doc in required_docs:
        if (docs_path / doc).exists():
            existing_docs.append(doc)
        else:
            missing_docs.append(doc)

    if not missing_docs:
        return "✅", f"所有文档存在 ({len(existing_docs)} 个)", None
    else:
        return "⚠️", f"缺少 {len(missing_docs)} 个文档", f"缺失: {', '.join(missing_docs)}"


def check_gitignore() -> Tuple[str, str, str]:
    """检查 .gitignore 文件"""
    gitignore_path = Path(".gitignore")

    if not gitignore_path.exists():
        return "⚠️", ".gitignore 文件不存在", "创建 .gitignore 文件"

    with open(gitignore_path, 'r', encoding='utf-8') as f:
        content = f.read()

    required_entries = [".env", "node_modules/", ".DS_Store"]
    missing_entries = []

    for entry in required_entries:
        if entry not in content:
            missing_entries.append(entry)

    if not missing_entries:
        return "✅", ".gitignore 配置正确", None
    else:
        return "⚠️", f".gitignore 缺少 {len(missing_entries)} 项", f"添加: {', '.join(missing_entries)}"


def check_memory_bank() -> Tuple[str, str, str]:
    """检查 Memory Bank 目录"""
    memory_bank_path = Path("memory-bank")

    if not memory_bank_path.exists():
        return "⚠️", "memory-bank/ 目录不存在", "创建 Memory Bank 目录"

    required_files = [
        "prd.md",
        "tech-stack.md",
        "implementation-plan.md",
        "progress.md",
        "architecture.md"
    ]

    missing_files = []
    for file in required_files:
        if not (memory_bank_path / file).exists():
            missing_files.append(file)

    if not missing_files:
        return "✅", "Memory Bank 目录完整", None
    else:
        return "⚠️", f"Memory Bank 缺少 {len(missing_files)} 个文件", f"缺失: {', '.join(missing_files)}"


def run_all_checks() -> List[Tuple[str, str, str]]:
    """运行所有检查"""
    checks = [
        ("Claude CLI", check_claude_cli()),
        ("Claude 登录状态", check_claude_auth()),
        ("Docker", check_docker()),
        ("Git", check_git()),
        ("写入权限", check_write_permission()),
        ("Git 仓库", check_git_repo()),
        ("MCP 配置", check_mcp_config()),
        (".env.example", check_env_example()),
        (".env 文件", check_env_file()),
        ("文档文件", check_docs()),
        (".gitignore", check_gitignore()),
        ("Memory Bank", check_memory_bank()),
    ]

    return checks


def print_summary(checks: List[Tuple[str, Tuple[str, str, str]]]):
    """打印检查摘要"""
    passed = sum(1 for _, (status, _, _) in checks if "✅" in status or "[OK]" in status)
    failed = sum(1 for _, (status, _, _) in checks if "❌" in status or "[FAIL]" in status)
    warnings = sum(1 for _, (status, _, _) in checks if "⚠️" in status or "[WARN]" in status)

    print(f"\n{Colors.BOLD}检查摘要{Colors.RESET}")
    print(f"{'=' * 50}")
    print(f"通过: {Colors.GREEN}{passed}{Colors.RESET} | "
          f"失败: {Colors.RED}{failed}{Colors.RESET} | "
          f"警告: {Colors.YELLOW}{warnings}{Colors.RESET}")

    if failed == 0 and warnings == 0:
        print(f"\n{Colors.GREEN}{Colors.BOLD}🎉 所有检查通过！{Colors.RESET}")
        print("可以开始初始化项目了。")
    elif failed == 0:
        print(f"\n{Colors.YELLOW}⚠️ 有 {warnings} 个警告，但不影响初始化。{Colors.RESET}")
    else:
        print(f"\n{Colors.RED}❌ 有 {failed} 个错误需要修复。{Colors.RESET}")
        print("请按照上面的解决方案修复问题。")


def main():
    """主函数"""
    print(f"{Colors.BOLD}{Colors.BLUE}")
    print("=" * 50)
    print("项目初始化诊断脚本")
    print("=" * 50)
    print(f"{Colors.RESET}\n")

    print(f"{Colors.BOLD}前置条件检查{Colors.RESET}")
    print("-" * 50)

    checks = run_all_checks()

    for name, (status, message, solution) in checks:
        print_result(status, f"{name}: {message}", solution)

    print_summary(checks)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print(f"\n\n{Colors.YELLOW}检查已取消{Colors.RESET}")
        sys.exit(0)
    except Exception as e:
        print(f"\n{Colors.RED}发生错误: {e}{Colors.RESET}")
        sys.exit(1)
