#!/usr/bin/env python3
"""
Memory MCP Initialization Script

Initializes the Memory MCP knowledge base with project entities and relationships.
"""

import os
import sys
from pathlib import Path
from typing import Dict, Any, Optional, List


def init_memory_mcp(project_info: Dict[str, Any]) -> bool:
    """
    Initialize Memory MCP knowledge base with project information.

    Args:
        project_info: Project information dictionary

    Returns:
        True if successful, False otherwise
    """
    from datetime import datetime

    project_name = project_info.get("name", "未命名项目")
    project_type = project_info.get("type", "generic")
    project_path = project_info.get("path", "")
    repo_url = project_info.get("repo_url", "")
    current_branch = project_info.get("branch", "main")
    version = project_info.get("version", "0.1.0")

    frameworks = project_info.get("frameworks", [])
    mcp_servers = project_info.get("mcp_servers", [])
    mcp_count = len(mcp_servers)

    # Prepare entity and relationship data
    # These will be used by the Memory MCP tools

    entities = []
    relations = []

    # 1. Project Entity
    project_observations = [
        f"{project_name} 是一个 {project_type}",
        f"当前版本: {version}",
        f"当前分支: {current_branch}",
        f"项目位置: {project_path}",
        f"已配置 {mcp_count} 个 MCP 服务器",
        f"已初始化 Vibe Coding 知识库"
    ]
    if repo_url:
        project_observations.append(f"仓库地址: {repo_url}")

    entities.append({
        "name": project_name,
        "entityType": "项目",
        "observations": project_observations
    })

    # 2. Framework Entities
    for framework in frameworks:
        framework_name = framework.get("name", "未知框架")
        framework_version = framework.get("version", "latest")
        framework_purpose = framework.get("purpose", "")

        entities.append({
            "name": framework_name,
            "entityType": "技术框架",
            "observations": [
                f"用于 {project_name} 项目",
                f"版本: {framework_version}",
                f"用途: {framework_purpose}"
            ]
        })

        # Relationship: project -> framework
        relations.append({
            "from": project_name,
            "to": framework_name,
            "relationType": "使用框架"
        })

    # 3. MCP Configuration Entity
    entities.append({
        "name": "MCP 配置",
        "entityType": "配置文件",
        "observations": [
            f"文件路径: {project_path}/.claude/mcp_config.json",
            f"已配置 {mcp_count} 个 MCP 服务器"
        ]
    })

    # Relationship: project -> MCP config
    relations.append({
        "from": project_name,
        "to": "MCP 配置",
        "relationType": "包含配置"
    })

    # 4. Memory Bank Entity
    entities.append({
        "name": "Vibe Coding 知识库",
        "entityType": "文档系统",
        "observations": [
            f"位于 {project_path}/memory-bank/",
            "包含: prd, tech-stack, implementation-plan, progress, architecture",
            "包含 prompts/ 子目录，存储提示词模板"
        ]
    })

    # Relationship: project -> Memory Bank
    relations.append({
        "from": project_name,
        "to": "Vibe Coding 知识库",
        "relationType": "包含文档"
    })

    # 5. MCP Server Entities (optional, for major MCPs)
    for mcp in mcp_servers:
        mcp_name = mcp.get("name", "")
        if mcp_name:
            entities.append({
                "name": mcp_name,
                "entityType": "MCP 服务器",
                "observations": [
                    f"用于 {project_name} 项目",
                    f"用途: {mcp.get('purpose', '')}"
                ]
            })

            relations.append({
                "from": project_name,
                "to": mcp_name,
                "relationType": "配置 MCP"
            })

    # Print instructions for manual Memory MCP initialization
    print("\n" + "="*60)
    print("Memory MCP 知识库初始化指令")
    print("="*60)
    print("\n请在 Claude Code 中执行以下步骤来初始化 Memory MCP:\n")

    print("1. 创建实体:")
    for entity in entities:
        print(f"   - {entity['entityType']}: {entity['name']}")
        print(f"     观察记录:")
        for obs in entity['observations']:
            print(f"       * {obs}")
        print()

    print("\n2. 创建关系:")
    for relation in relations:
        print(f"   - {relation['from']} -> {relation['to']}: {relation['relationType']}")

    print("\n" + "="*60)
    print("或者，使用以下 MCP 工具调用:")
    print("="*60)

    # Generate tool call format
    print("\n# 创建实体")
    for entity in entities:
        obs_list = '", "'.join(entity['observations'].replace('"', '\\"'))
        print(f'mcp__memory__create_entities')
        print(f'  entities: [')
        print(f'    {{')
        print(f'      name: "{entity["name"]}"')
        print(f'      entityType: "{entity["entityType"]}"')
        print(f'      observations: ["')
        for i, obs in enumerate(entity['observations']):
            escaped_obs = obs.replace('"', '\\"')
            print(f'        "{escaped_obs}"' + ("" if i == len(entity['observations']) - 1 else ","))
        print(f'      "]')
        print(f'    }}')
        print(f'  ]')
        print()

    print("\n# 创建关系")
    for i, relation in enumerate(relations):
        print(f'mcp__memory__create_relations')
        print(f'  relations: [')
        print(f'    {{')
        print(f'      from: "{relation["from"]}"')
        print(f'      to: "{relation["to"]}"')
        print(f'      relationType: "{relation["relationType"]}"')
        print(f'    }}')
        print(f'  ]')
        if i < len(relations) - 1:
            print()

    return True


def main():
    """Main entry point."""
    # Import project type detection
    sys.path.insert(0, str(Path(__file__).parent))
    from detect_project_type import get_project_info

    # Get project information
    project_info = get_project_info()

    # Initialize Memory MCP
    success = init_memory_mcp(project_info)

    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
