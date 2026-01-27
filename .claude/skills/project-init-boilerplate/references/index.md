# Project Init Boilerplate - Reference Documentation

This directory contains detailed reference materials for the Project Init Boilerplate Skill.

## Table of Contents

### Core Documentation

| Document | Description | Lines |
|----------|-------------|-------|
| [mcp-servers.md](./mcp-servers.md) | Complete MCP server configuration guide for all 10 servers | ~800 |
| [documentation.md](./documentation.md) | Documentation generation templates and patterns | ~600 |
| [knowledge-base.md](./knowledge-base.md) | Memory MCP knowledge base initialization guide | ~500 |
| [quality-checklist.md](./quality-checklist.md) | Quality gate checklist for validation (v2.2: Skills checks) | ~450 |
| [skills-installation-lesson.md](./skills-installation-lesson.md) | Skills installation feature experience summary (NEW v2.2) | ~200 |
| [skill-authoring.md](./skill-authoring.md) | Skill creation best practices and guidelines | ~300 |

## Quick Navigation

### By Use Case

**I want to...**

- **Configure MCP servers** → [mcp-servers.md](./mcp-servers.md)
- **Generate project documentation** → [documentation.md](./documentation.md)
- **Initialize project knowledge base** → [knowledge-base.md](./knowledge-base.md)
- **Validate initialization quality** → [quality-checklist.md](./quality-checklist.md)
- **Create a new Skill** → [skill-authoring.md](./skill-authoring.md)

### By Project Type

**Frontend Projects**
- [mcp-servers.md](./mcp-servers.md) - Context7, Web Search, Web Reader
- [documentation.md](./documentation.md) - React/Vite/Svelte docs
- [knowledge-base.md](./knowledge-base.md) - Component entities

**Backend Projects**
- [mcp-servers.md](./mcp-servers.md) - GitHub, ZRead
- [documentation.md](./documentation.md) - API docs
- [knowledge-base.md](./knowledge-base.md) - Route/service entities

**Full-Stack Projects**
- All documents applicable

**Desktop Applications (Electron)**
- [mcp-servers.md](./mcp-servers.md) - All servers
- [documentation.md](./documentation.md) - IPC, packaging
- [knowledge-base.md](./knowledge-base.md) - Main/renderer entities

## Document Summaries

### mcp-servers.md

Complete guide for configuring 10 MCP servers:
- **Memory**: Knowledge graph for project architecture
- **GitHub**: Repository, PR, Issue management
- **Context7**: Latest tech documentation queries
- **Chrome DevTools**: UI automation testing
- **Sequential Thinking**: Complex problem analysis
- **Web Search Prime**: Web search with Chinese optimization
- **Web Reader**: Web page content extraction
- **ZRead**: Open source repository reading
- **4.5v Image Analysis**: Advanced image understanding
- **ZAI MCP**: UI-to-code, error diagnosis, diagram understanding

Includes:
- Server installation commands
- Environment variable setup
- Tool reference tables
- Usage scenarios
- Best practices

### documentation.md

Templates and patterns for generating project documentation:
- MCP usage guide template (820 lines)
- MCP best practices template (470 lines)
- Auto dev workflow template (912 lines)
- Technical docs integration with Context7

Includes:
- Markdown templates
- Section structures
- Code examples
- Git commit patterns

### knowledge-base.md

Guide for initializing Memory MCP knowledge base:
- Entity creation patterns
- Relationship definitions
- Observation recording
- Search and retrieval

Includes:
- 5 core entity types
- Relationship patterns
- Initialization workflows
- Maintenance strategies

### quality-checklist.md

Quality gate checklist for validating initialization:
- MCP configuration validation
- Documentation completeness
- Knowledge base integrity
- Environment setup verification
- Git commit standards
- Skill authoring best practices compliance

### skill-authoring.md

Best practices for creating new Skills:
- Privacy and path reference guidelines
- Versioning rules
- Writing style requirements
- Progressive disclosure principles
- Reference file naming conventions
- Token budget management
- Creation workflow checklist

## Related Resources

### External References

- [MCP Specification](https://modelcontextprotocol.io/)
- [Vibe-Coding Philosophy](https://github.com/your-repo/vibe-coding)
- [Claude Code Skills Guide](https://docs.anthropic.com/claude-code/skills)

### Source Project

[project-init](https://github.com/leon30083/project-init) - Skills collection repository.

[Original development](https://github.com/leon30083/Penguin-Magic) - The Penguin-Magic project where this Skill was originally developed and tested.

### Asset Templates

Located in `../assets/`:
- `mcp_config.template.json` - MCP configuration template
- `.env.example` - Environment variable template
- `.cursorrules.template` - Cursor rules template

## Maintenance

These references are maintained alongside the SKILL.md file. When updating the skill, review and update these documents accordingly.

**Last Updated**: 2026-01-24 (v2.2: Added Skills Installation)
