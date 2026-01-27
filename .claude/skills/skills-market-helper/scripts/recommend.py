#!/usr/bin/env python3
"""
Skills Recommender - 基于项目类型推荐技能

用法:
    python recommend.py <project-type>

输出:
    JSON 格式的推荐技能列表
"""

import json
import sys
from typing import List, Dict

# 项目类型到推荐技能的映射
RECOMMENDATIONS = {
    "nextjs-app": ["vercel-react-best-practices", "web-design-guidelines", "vercel-deploy-claimable"],
    "react-app": ["vercel-react-best-practices", "web-design-guidelines"],
    "vue-app": ["web-design-guidelines"],
    "electron-app": ["web-design-guidelines"],
    "go-service": ["web-design-guidelines"],
    "python-package": ["web-design-guidelines"],
    "rust-cli": ["web-design-guidelines"],
    "nodejs-app": ["web-design-guidelines"],
    "generic": ["web-design-guidelines"],
}

# 技能详细信息
SKILL_DETAILS = {
    "vercel-react-best-practices": {
        "name": "vercel-react-best-practices",
        "description": "React 和 Next.js 性能优化指南（Vercel Engineering 官方）",
        "category": "Frontend",
        "trigger": "Review performance",
        "source": "vercel-labs/agent-skills",
    },
    "web-design-guidelines": {
        "name": "web-design-guidelines",
        "description": "Web 界面设计指南审查（UI/UX 最佳实践）",
        "category": "Frontend",
        "trigger": "Review my UI",
        "source": "vercel-labs/agent-skills",
    },
    "vercel-deploy-claimable": {
        "name": "vercel-deploy-claimable",
        "description": "一键部署到 Vercel 平台",
        "category": "Deployment",
        "trigger": "Deploy my app",
        "source": "vercel-labs/agent-skills",
    },
}


def normalize_project_type(project_type: str) -> str:
    """
    标准化项目类型

    Args:
        project_type: 原始项目类型

    Returns:
        标准化的项目类型键
    """
    pt = project_type.lower().strip()

    # 处理各种变体
    if "next" in pt:
        return "nextjs-app"
    elif "react" in pt and "next" not in pt:
        return "react-app"
    elif "vue" in pt:
        return "vue-app"
    elif "electron" in pt:
        return "electron-app"
    elif "go" in pt:
        return "go-service"
    elif "python" in pt or "py" in pt:
        return "python-package"
    elif "rust" in pt:
        return "rust-cli"
    elif "node" in pt or "nodejs" in pt:
        return "nodejs-app"
    else:
        return "generic"


def recommend(project_type: str) -> List[Dict]:
    """
    基于项目类型推荐技能

    Args:
        project_type: 项目类型（如 nextjs-app, react-app, vue-app 等）

    Returns:
        推荐技能列表
    """
    # 标准化项目类型
    key = normalize_project_type(project_type)

    # 获取推荐技能名称
    names = RECOMMENDATIONS.get(key, RECOMMENDATIONS["generic"])

    # 构建技能详情列表
    skills = []
    for name in names:
        detail = SKILL_DETAILS.get(name, {
            "name": name,
            "description": f"社区技能: {name}",
            "category": "General",
            "trigger": f"Use {name}",
            "source": "community",
        })
        skills.append(detail)

    return skills


def main():
    # 获取项目类型
    if len(sys.argv) < 2:
        print(json.dumps(recommend("generic"), indent=2, ensure_ascii=False))
        return

    project_type = sys.argv[1]

    # 获取推荐
    skills = recommend(project_type)

    # 输出 JSON
    print(json.dumps(skills, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
