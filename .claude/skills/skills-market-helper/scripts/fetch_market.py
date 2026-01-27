#!/usr/bin/env python3
"""
Skills Market Fetcher - 调用 skills.sh API 获取技能排行榜

用法:
    python fetch_market.py [--limit N]

输出:
    JSON 格式的技能列表
"""

import json
import sys
import urllib.request
from typing import List, Dict

# API 配置
SKILLS_API = "https://skills.sh/api/skills"
TIMEOUT = 10

# 后备技能列表（当 API 不可用时）
FALLBACK_SKILLS = [
    {"name": "vercel-react-best-practices", "description": "React 性能优化", "installs": 50000, "topSource": "vercel-labs/agent-skills"},
    {"name": "web-design-guidelines", "description": "UI/UX 审查", "installs": 45000, "topSource": "vercel-labs/agent-skills"},
    {"name": "vercel-deploy-claimable", "description": "一键部署", "installs": 40000, "topSource": "vercel-labs/agent-skills"},
    {"name": "nextjs-best-practices", "description": "Next.js 最佳实践", "installs": 35000, "topSource": "community"},
    {"name": "typescript-helper", "description": "TypeScript 辅助", "installs": 30000, "topSource": "community"},
]


def fetch_leaderboard(limit: int = 20) -> List[Dict]:
    """
    从 skills.sh API 获取技能排行榜

    Args:
        limit: 返回的最大技能数量

    Returns:
        技能列表，每个技能包含 name, description, installs 等字段
    """
    try:
        # 创建请求
        req = urllib.request.Request(
            SKILLS_API,
            headers={"User-Agent": "skills-market-helper/1.0"}
        )

        # 发送请求
        with urllib.request.urlopen(req, timeout=TIMEOUT) as response:
            data = json.loads(response.read().decode())

        # 提取技能列表
        skills = data.get("skills", FALLBACK_SKILLS)[:limit]

        # 添加默认描述
        for skill in skills:
            if "description" not in skill:
                skill["description"] = f"社区技能: {skill.get('name', 'unknown')}"

        return skills

    except urllib.error.URLError as e:
        print(f"[WARN] API 请求失败: {e}", file=sys.stderr)
        print(f"[INFO] 使用后备技能列表", file=sys.stderr)
        return FALLBACK_SKILLS[:limit]

    except json.JSONDecodeError as e:
        print(f"[WARN] JSON 解析失败: {e}", file=sys.stderr)
        print(f"[INFO] 使用后备技能列表", file=sys.stderr)
        return FALLBACK_SKILLS[:limit]

    except Exception as e:
        print(f"[WARN] 未知错误: {e}", file=sys.stderr)
        print(f"[INFO] 使用后备技能列表", file=sys.stderr)
        return FALLBACK_SKILLS[:limit]


def main():
    # 解析参数
    limit = 20
    if len(sys.argv) > 1:
        try:
            limit = int(sys.argv[1])
        except ValueError:
            print(f"[ERROR] 无效的 limit 参数: {sys.argv[1]}", file=sys.stderr)
            sys.exit(1)

    # 获取排行榜
    skills = fetch_leaderboard(limit)

    # 输出 JSON
    print(json.dumps(skills, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
