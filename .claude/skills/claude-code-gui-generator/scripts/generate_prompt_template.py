#!/usr/bin/env python3
"""
Prompt Template Generator

Generates Claude Code prompt templates from user configuration.

Usage:
    python generate_prompt_template.py --config config.json --template init

Examples:
    # Generate project initialization prompt
    python generate_prompt_template.py --config config.json --template init

    # Generate custom skill prompt
    python generate_prompt_template.py --config config.json --template custom --skill-name my-skill
"""

import json
import sys
from pathlib import Path


def generate_init_prompt(config):
    """Generate project initialization prompt."""
    return f"""Please help me initialize the target project: cd "{config.get('target_path', '.')}"

[Step 1: Project Analysis]
Read and analyze key project files to determine project type, language, and framework:
- package.json (JavaScript/Node.js)
- requirements.txt or pyproject.toml (Python)
- Cargo.toml (Rust)
- go.mod (Go)
- Configuration files (.env.example, config.*, etc.)

[Step 2: Environment Configuration]
- MCP configuration mode: {config.get('mcp_mode', 'full')}
- Environment variable mode: {config.get('env_mode', 'template')}

[Step 3: Skills Installation]
{config.get('install_skills', True) and 'Install core Skills' or 'Skip Skills installation'}

[Step 4: Additional Tasks]
{config.get('additional_tasks', 'No additional tasks specified.')}

Please strictly follow the project-init-boilerplate skill requirements for complete workflow.
"""


def generate_skill_creator_prompt(config):
    """Generate skill creation prompt."""
    skill_name = config.get('skill_name', 'new-skill')
    return f"""Please help me create a new skill: {skill_name}

[Step 1: Skill Structure]
Create skill directory structure following skill-creator guidelines:
- SKILL.md (required)
- scripts/ (optional)
- references/ (optional)
- assets/ (optional)

[Step 2: Skill Definition]
- Skill name: {skill_name}
- Description: {config.get('description', 'TODO: Add description')}
- Trigger phrases: {config.get('trigger_phrases', 'TODO: Add trigger phrases')}

[Step 3: Implementation]
{config.get('include_scripts', False) and 'Add scripts/ directory with executable scripts' or 'Skip scripts/ directory'}
{config.get('include_references', False) and 'Add references/ directory with documentation' or 'Skip references/ directory'}
{config.get('include_assets', False) and 'Add assets/ directory with templates/resources' or 'Skip assets/ directory'}

Please strictly follow the skill-creator skill requirements.
"""


def generate_generic_prompt(config):
    """Generate generic prompt."""
    return f"""Please help me process the target project: cd "{config.get('target_path', '.')}"

[Configuration]
{json.dumps(config, indent=2)}

Please execute the task according to the {config.get('skill_name', 'generic')} skill requirements.
"""


def main():
    """Main entry point."""
    if len(sys.argv) < 2:
        print("Usage: generate_prompt_template.py --config <config.json> --template <init|skill-creator|generic>")
        sys.exit(1)

    # Parse arguments (simplified)
    config_path = "config.json"
    template_type = "init"

    for i, arg in enumerate(sys.argv):
        if arg == "--config" and i + 1 < len(sys.argv):
            config_path = sys.argv[i + 1]
        elif arg == "--template" and i + 1 < len(sys.argv):
            template_type = sys.argv[i + 1]

    # Load config
    config_file = Path(config_path)
    if not config_file.exists():
        print(f"Error: Config file not found: {config_path}")
        sys.exit(1)

    with open(config_file, 'r', encoding='utf-8') as f:
        config = json.load(f)

    # Generate prompt based on template type
    if template_type == "init":
        prompt = generate_init_prompt(config)
    elif template_type == "skill-creator":
        prompt = generate_skill_creator_prompt(config)
    elif template_type == "generic":
        prompt = generate_generic_prompt(config)
    else:
        print(f"Error: Unknown template type: {template_type}")
        sys.exit(1)

    # Output prompt
    print(prompt)


if __name__ == "__main__":
    main()
