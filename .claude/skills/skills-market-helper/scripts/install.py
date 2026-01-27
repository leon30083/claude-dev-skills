#!/usr/bin/env python3
"""
Skills Installer - 使用 npx add-skill 安装技能

用法:
    python install.py <skill-name>

输出:
    JSON 格式的安装结果
"""

import json
import subprocess
import sys
from typing import Dict


def check_npx() -> bool:
    """检查 npx 是否可用"""
    try:
        result = subprocess.run(
            ["npx", "--version"],
            capture_output=True,
            text=True,
            timeout=10
        )
        return result.returncode == 0
    except Exception:
        return False


def install_skill(skill_name: str) -> Dict:
    """
    安装指定的技能

    Args:
        skill_name: 技能名称

    Returns:
        安装结果字典
    """
    # 检查 npx
    if not check_npx():
        return {
            "success": False,
            "skill": skill_name,
            "error": "npx 不可用。请安装 Node.js 和 npm。",
            "hint": "访问 https://nodejs.org/ 下载安装"
        }

    try:
        # 构建安装命令
        cmd = [
            "npx",
            "add-skill",
            "vercel-labs/agent-skills",
            "--skill", skill_name,
            "-a", "claude-code",
            "-g",
            "-y"
        ]

        # 执行安装
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=120
        )

        if result.returncode == 0:
            return {
                "success": True,
                "skill": skill_name,
                "message": f"成功安装 {skill_name}",
                "output": result.stdout
            }
        else:
            return {
                "success": False,
                "skill": skill_name,
                "error": result.stderr or result.stdout,
                "hint": f"手动安装: npx add-skill vercel-labs/agent-skills --skill {skill_name} -a claude-code -g -y"
            }

    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "skill": skill_name,
            "error": "安装超时（120秒）",
            "hint": "网络可能较慢，请手动安装或稍后重试"
        }
    except Exception as e:
        return {
            "success": False,
            "skill": skill_name,
            "error": str(e),
            "hint": f"手动安装: npx add-skill vercel-labs/agent-skills --skill {skill_name} -a claude-code -g -y"
        }


def main():
    # 检查参数
    if len(sys.argv) < 2:
        result = {
            "error": "需要技能名称参数",
            "usage": "python install.py <skill-name>",
            "example": "python install.py vercel-react-best-practices"
        }
        print(json.dumps(result, indent=2, ensure_ascii=False))
        sys.exit(1)

    skill_name = sys.argv[1]

    # 安装技能
    result = install_skill(skill_name)
    print(json.dumps(result, indent=2, ensure_ascii=False))

    # 返回适当的退出码
    sys.exit(0 if result.get("success") else 1)


if __name__ == "__main__":
    main()
