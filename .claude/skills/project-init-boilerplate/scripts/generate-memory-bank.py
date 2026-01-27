#!/usr/bin/env python3
"""
Memory Bank Generation Script

Generates memory-bank/ directory with template-based documentation.
"""

import os
import sys
from pathlib import Path
from typing import Dict, Any, Optional
import re


def render_template(template_path: Path, context: Dict[str, Any]) -> str:
    """
    Render a template with the given context.

    Args:
        template_path: Path to the template file
        context: Dictionary containing variable values

    Returns:
        Rendered content as string
    """
    with open(template_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Simple Jinja2-like template rendering
    # Handle {{ variable }} substitution
    pattern = r'\{\{\s*([^}]+)\s*\}\}'

    def replace_var(match):
        var_path = match.group(1).strip()
        # Handle nested access like tech_stack.0.name
        parts = var_path.split('.')
        value = context
        for part in parts:
            if isinstance(value, dict):
                value = value.get(part, '')
            elif isinstance(value, list) and part.isdigit():
                index = int(part)
                if 0 <= index < len(value):
                    value = value[index]
                else:
                    value = ''
            else:
                value = ''
        return str(value) if value not in (None, '', '待定义', '待填写') else ''

    # First pass: simple variables
    content = re.sub(pattern, replace_var, content)

    # Handle {% if %} blocks (simplified)
    content = re.sub(r'\{%\s*if\s+([^%]+)\s*%\}.*?\{%\s*endif\s*%\}',
                     lambda m: '' if not eval_condition(m.group(1), context) else m.group(0),
                     content, flags=re.DOTALL)

    # Handle {% for %} blocks (simplified)
    # This is complex, so we'll skip for now and let manual filling happen

    return content


def eval_condition(condition: str, context: Dict[str, Any]) -> bool:
    """Evaluate a simple condition."""
    condition = condition.strip()
    if condition in context:
        value = context[condition]
        return bool(value)
    return False


def generate_memory_bank(project_info: Dict[str, Any], template_dir: Optional[Path] = None) -> bool:
    """
    Generate memory-bank/ directory with documentation.

    Args:
        project_info: Project information dictionary
        template_dir: Optional custom template directory

    Returns:
        True if successful, False otherwise
    """
    cwd = Path.cwd()

    # Determine template directory
    if template_dir is None:
        # Try to find templates in project-init-boilerplate
        skill_dir = Path(__file__).parent.parent
        template_dir = skill_dir / "templates" / "generic" / "memory-bank"

    if not template_dir.exists():
        print(f"错误: 模板目录不存在: {template_dir}")
        return False

    # Create memory-bank directory
    memory_bank_dir = cwd / "memory-bank"
    memory_bank_dir.mkdir(exist_ok=True)

    # Prepare context for template rendering
    context = prepare_context(project_info)

    # Generate documents
    docs_to_generate = [
        "prd.md",
        "tech-stack.md",
        "implementation-plan.md",
        "progress.md",
        "architecture.md"
    ]

    # Create prompts subdirectory
    prompts_dir = memory_bank_dir / "prompts"
    prompts_dir.mkdir(exist_ok=True)

    # Generate prompt templates
    prompt_docs = [
        "initial.md",
        "implementation.md",
        "debug.md"
    ]

    success = True

    # Generate main documents
    for doc_name in docs_to_generate:
        template_path = template_dir / doc_name
        if not template_path.exists():
            print(f"警告: 模板文件不存在: {template_path}")
            continue

        output_path = memory_bank_dir / doc_name

        try:
            content = render_template(template_path, context)
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✓ 生成: {output_path}")
        except Exception as e:
            print(f"✗ 生成失败: {output_path} - {e}")
            success = False

    # Generate prompt documents
    prompts_template_dir = template_dir / "prompts"
    if prompts_template_dir.exists():
        for doc_name in prompt_docs:
            template_path = prompts_template_dir / f"{doc_name}.template"
            if not template_path.exists():
                print(f"警告: 模板文件不存在: {template_path}")
                continue

            output_path = prompts_dir / doc_name

            try:
                content = render_template(template_path, context)
                with open(output_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"✓ 生成: {output_path}")
            except Exception as e:
                print(f"✗ 生成失败: {output_path} - {e}")
                success = False

    return success


def prepare_context(project_info: Dict[str, Any]) -> Dict[str, Any]:
    """
    Prepare context for template rendering.

    Args:
        project_info: Project information dictionary

    Returns:
        Context dictionary for template rendering
    """
    from datetime import datetime

    context = {
        "project_name": project_info.get("name", "未命名项目"),
        "project_type": project_info.get("type", "generic"),
        "project_description": project_info.get("description", "待添加项目描述"),
        "one_line_goal": project_info.get("goal", "待定义项目目标"),
        "primary_language": project_info.get("language", "unknown"),
        "version": project_info.get("version", "0.1.0"),
        "current_branch": project_info.get("branch", "main"),
        "repo_url": project_info.get("repo_url", "#"),
        "current_date": datetime.now().strftime("%Y-%m-%d"),
        "tech_stack": project_info.get("frameworks", []),
        "build_tools": project_info.get("build_tools", []),
        "npm_scripts": project_info.get("scripts", []),
        "mcp_servers": project_info.get("mcp_servers", []),
        "mcp_count": len(project_info.get("mcp_servers", [])),
        "code_standards": project_info.get("code_standards", []),
        "tree_structure": project_info.get("tree_structure", "待生成"),
    }

    # Add empty lists for optional fields
    optional_fields = [
        "features", "non_goals", "use_cases", "milestones",
        "success_metrics", "target_users", "dependencies",
        "dev_dependencies", "principles", "layers", "components",
        "entities", "architecture_decisions", "security_measures",
        "extension_points", "environments", "monitoring_metrics",
        "api_keys", "references", "phases", "next_steps",
        "technical_debt", "risks", "recent_completions",
        "in_progress", "version_history", "next_week_plan",
        "blockers", "team_updates", "metrics", "recent_commits",
        "today_progress", "expected_outcomes", "architecture_diagram",
        "data_model_diagram", "deployment_diagram", "permission_model",
        "data_model", "performance_targets", "optimization_strategies",
        "tech_choices", "log_level", "log_storage", "log_analysis",
        "linter", "formatter", "style_guide", "branch_strategy",
        "commit_convention", "unit_test_framework",
        "integration_test_framework", "e2e_test_framework",
        "architecture_type", "design_patterns", "has_custom_architecture",
        "core_concepts"
    ]

    for field in optional_fields:
        if field not in context:
            context[field] = []

    return context


def main():
    """Main entry point."""
    # Import project type detection
    sys.path.insert(0, str(Path(__file__).parent))
    from detect_project_type import get_project_info

    # Get project information
    project_info = get_project_info()

    # Generate memory bank
    success = generate_memory_bank(project_info)

    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
