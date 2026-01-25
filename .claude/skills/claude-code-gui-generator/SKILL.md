---
name: claude-code-gui-generator
description: Guide for creating graphical interfaces for Claude Code CLI tools using the "config collection + command generation + manual paste execution" pattern. Use this skill when building GUIs that lower the barrier to entry for Claude Code commands, standardize workflows, or provide user-friendly configuration interfaces for complex CLI operations.
---

# Claude Code GUI Generator

## Overview

This skill documents a standard pattern for creating graphical interfaces for Claude Code CLI tools: **config collection + command generation + manual paste execution**. This pattern lowers the barrier to entry for complex CLI workflows while maintaining reliability and user control.

## When to Use This Pattern

Use this pattern when:
- Building tools that configure complex Claude Code CLI operations
- Creating user-friendly interfaces for multi-step workflows
- Standardizing repetitive tasks that involve multiple parameters
- Developing tools for users unfamiliar with command-line interfaces
- Building configuration interfaces for MCP, Skills, or other Claude Code features

**Examples of ideal use cases:**
- Project initialization tools (MCP config, environment variables, Skills installation)
- Code generators with multiple configuration options
- Documentation generators with template selection
- Test runners with configurable test suites
- Deployment tools with environment-specific parameters

## Core Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     GUI Frontend                          │
│                                                              │
│  ┌─────────────┐  ┌───────────┐  ┌────────────────┐           │
│  │  用户操作   │→│ 配置收集  │→│  指令生成    │           │
│  └─────────────┘  └───────────┘  └───────┬────────┘           │
│                                       │                        │
│  ┌─────────────┐  ┌───────────┐      │                        │
│  │  参数验证   │  │  实时预览  │←─────┘                        │
│  └─────────────┘  └───────────┘                              │
│                                                              │
│  ┌──────────────────────────────────────────────────┐          │
│  │  [复制指令]  [查看文档]  [保存配置]               │          │
│  └──────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ User manually copies and pastes
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Claude Code Terminal                     │
│                                                              │
│  $ claude                                                   │
│  > [User pastes command]                                     │
│                                                              │
│  [Claude Code executes task...]                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Key Concepts

### The "Manual Paste" Design

**Why require manual paste instead of auto-execution?**
- ✅ **User control**: Users review commands before execution
- ✅ **Reliability**: Commands go to the correct terminal
- ✅ **Flexibility**: Users can modify commands before pasting
- ✅ **Debugging**: Commands are visible and traceable
- ✅ **Compatibility**: Avoid terminal emulation issues

### Master Directory Strategy

**Problem**: Claude Code needs access to Skills, MCP configs, and knowledge base resources.

**Solution**: Run Claude Code in a master directory (containing Skills) and operate on target projects via `cd` commands in the prompt.

**Implementation**:
```rust
// Get master directory (skill-manager)
let master_dir = std::env::current_dir()?
    .ancestors().nth(2)?  // src-tauri → project-init-gui → skill-manager
    .to_path_buf();
```

**Prompt Design**:
```rust
let prompt = format!(
    "Please help me process the target project: cd \"{}\"\n\
    \n\
    [Task Details]\n\
    {}\
    \n\
    Please strictly follow the requirements of the {} skill.",
    target_path,     // Target project path
    task_details,    // Specific task description
    skill_name       // Skill to use
);
```

**Key Points**:
- Claude runs in master directory (can access Skills)
- Operates on target project via `cd` command in prompt
- No need to duplicate resources in each project

## Implementation Guide

### Phase 1: Define Configuration Types

**Rust Backend Types**:
```rust
#[derive(Serialize, Deserialize, Clone)]
pub struct UserConfig {
    /// Target project path
    pub target_path: String,

    /// MCP configuration mode
    pub mcp_mode: String,  // "full", "minimal", "custom"

    /// Environment variable mode
    pub env_mode: String,  // "template", "copy", "skip"

    /// Whether to install Skills
    pub install_skills: bool,

    /// Skill name to use
    pub skill_name: String,

    /// Additional options
    pub options: HashMap<String, serde_json::Value>,
}
```

**TypeScript Frontend Types**:
```typescript
export interface UserConfig {
  targetPath: string;
  mcpMode: "full" | "minimal" | "custom";
  envMode: "template" | "copy" | "skip";
  installSkills: boolean;
  skillName: string;
  options?: Record<string, any>;
}
```

### Phase 2: Implement Command Generator

**Rust Implementation**:
```rust
pub fn generate_claude_prompt(config: &UserConfig) -> String {
    let base_prompt = match config.skill_name.as_str() {
        "project-init-boilerplate" => generate_init_prompt(config),
        "skill-creator" => generate_skill_creator_prompt(config),
        _ => generate_generic_prompt(config),
    };

    // Add master directory note
    format!(
        "{}\n\n[Note] Run Claude Code in the master directory containing Skills,\n\
        and operate on the target project via the cd command in the prompt.",
        base_prompt
    )
}

fn generate_init_prompt(config: &UserConfig) -> String {
    format!(
        "Please help me initialize the target project: cd \"{}\"\n\
        \n\
        [Project Analysis]\n\
        1. Read package.json, requirements.txt, Cargo.toml, etc.\n\
        2. Determine project type, language, framework\n\
        \n\
        [Initialization Tasks]\n\
        - MCP configuration: {}\n\
        - Environment variables: {}\n\
        - Skills: {}\n\
        \n\
        Please strictly follow the project-init-boilerplate skill requirements.",
        config.target_path,
        config.mcp_mode,
        config.env_mode,
        if config.install_skills { "Install core Skills" } else { "Skip" }
    )
}
```

**TypeScript Implementation**:
```typescript
export function generatePrompt(config: UserConfig): string {
  switch (config.skillName) {
    case "project-init-boilerplate":
      return generateInitPrompt(config);
    case "skill-creator":
      return generateSkillCreatorPrompt(config);
    default:
      return generateGenericPrompt(config);
  }
}

function generateInitPrompt(config: UserConfig): string {
  return `Please help me initialize the target project: cd "${config.targetPath}"

[Project Analysis]
1. Read package.json, requirements.txt, Cargo.toml, etc.
2. Determine project type, language, framework

[Initialization Tasks]
- MCP configuration: ${config.mcpMode}
- Environment variables: ${config.envMode}
- Skills: ${config.installSkills ? "Install core Skills" : "Skip"}

Please strictly follow the project-init-boilerplate skill requirements.`;
}
```

### Phase 3: Implement Tauri Commands

```rust
#[tauri::command]
pub fn generate_command(config: UserConfig) -> Result<String, String> {
    let prompt = generate_claude_prompt(&config);
    Ok(prompt)
}

#[tauri::command]
pub fn copy_to_clipboard(text: String) -> Result<(), String> {
    // Use Tauri API or system clipboard
    Ok(())
}

#[tauri::command]
pub fn save_config(config: UserConfig) -> Result<(), String> {
    // Save config to local file for future use
    let config_dir = dirs::config_dir()
        .ok_or("Cannot get config directory")?
        .join("your-app-name");

    fs::create_dir_all(&config_dir)
        .map_err(|e| format!("Failed to create config directory: {}", e))?;

    let config_file = config_dir.join("last-config.json");
    let json = serde_json::to_string_pretty(&config)
        .map_err(|e| format!("Failed to serialize config: {}", e))?;

    fs::write(&config_file, json)
        .map_err(|e| format!("Failed to write config: {}", e))?;

    Ok(())
}
```

### Phase 4: Implement React Component

```tsx
import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

export function PromptGenerator() {
  const [config, setConfig] = useState<UserConfig>({
    targetPath: "",
    mcpMode: "full",
    envMode: "template",
    installSkills: true,
    skillName: "project-init-boilerplate"
  });

  const [prompt, setPrompt] = useState<string>("");
  const [copied, setCopied] = useState(false);

  // Real-time prompt generation
  useEffect(() => {
    invoke<string>("generate_command", { config })
      .then(setPrompt)
      .catch(console.error);
  }, [config]);

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await invoke("copy_to_clipboard", { text: prompt });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  // Save config
  const handleSave = async () => {
    try {
      await invoke("save_config", { config });
      alert("Configuration saved!");
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  return (
    <div className="generator">
      <h2>Configuration Parameters</h2>

      <ConfigForm value={config} onChange={setConfig} />

      <h2>Generated Command</h2>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={15}
        placeholder="View and edit the generated command here..."
      />

      <div className="actions">
        <button onClick={handleCopy}>
          {copied ? "✓ Copied" : "Copy Command"}
        </button>
        <button onClick={handleSave}>Save Configuration</button>
      </div>

      <div className="instructions">
        <h3>Usage Instructions</h3>
        <ol>
          <li>Configure the parameters above</li>
          <li>Click "Copy Command"</li>
          <li>Open Claude Code terminal</li>
          <li>Paste command (Ctrl+V / Cmd+V)</li>
          <li>Wait for Claude Code to complete execution</li>
        </ol>
      </div>
    </div>
  );
}
```

## Command Design Best Practices

### DO ✓

- Use numbered steps (【Step 1】, 【Step 2】...)
- Specify files to read explicitly
- Inject user configuration as parameters
- Provide complete context and expectations
- Reference specific skill names

### DON'T ✗

- Use vague natural language
- Hardcode paths and parameters
- Assume Claude knows project structure
- Use overly complex nested logic

**Example - Good Prompt**:
```
Please help me initialize the target project: cd "/path/to/project"

[Step 1: Project Analysis]
Read and analyze key project files:
- package.json (JavaScript/Node.js)
- requirements.txt or pyproject.toml (Python)
- Cargo.toml (Rust)
- go.mod (Go)
- Configuration files (.env.example, config.*, etc.)

[Step 2: Task Execution]
Based on analysis and user configuration, execute:
- MCP configuration: full
- Environment variables: template
- Skills installation: true

Please strictly follow the project-init-boilerplate skill requirements.
```

**Example - Bad Prompt**:
```
Help me set up this project. Install the MCP stuff and configure the environment.
```

## User Workflow

Standard user journey:

1. Open GUI application
2. Select/configure target project
3. Select MCP configuration mode
4. Select environment variable mode
5. Choose whether to install Skills
6. Review generated command (editable)
7. Click "Copy Command"
8. Open Claude Code terminal
9. Paste command (Ctrl+V / Cmd+V)
10. Claude Code executes task
11. Review execution results

## Applicability Criteria

### Use This Pattern When ✓

- Multi-step configuration (many parameters, complex logic)
- Users unfamiliar with command-line (lower barrier)
- Need standardized workflows (avoid human error)
- Need to save/load configuration templates (improve efficiency)
- Long command execution time (not instant feedback)

### Don't Use This Pattern When ✗

- Simple single-command operations (CLI is faster)
- Millisecond-level response needed (manual paste too slow)
- Need batch automation (use scripts instead)
- Users are experienced developers (may prefer CLI)

## Common Issues and Solutions

### Q1: Why not let GUI execute commands directly?

**A**: Manual paste is more reliable:
- Users verify command content (control)
- Ensures command goes to correct terminal (no wrong destination)
- Users can modify before pasting (flexibility)
- Avoids GUI terminal compatibility issues

### Q2: How to ensure commands execute in the correct directory?

**A**: Use the `cd` command in the prompt:
```
Please help me process the target project: cd "/path/to/project"
```
Claude Code will switch directory first, then execute operations.

### Q3: How to handle different OS path formats?

**A**: Format paths when generating commands:
```rust
fn format_path_for_prompt(path: &str) -> String {
    // Windows path handling
    #[cfg(target_os = "windows")]
    {
        path.replace('\\', "/")  // Claude prefers Unix style
    }
    // Unix paths unchanged
    #[cfg(not(target_os = "windows"))]
    {
        path.to_string()
    }
}
```

### Q4: How to debug generated commands?

**A**:
1. View generated command in GUI
2. Copy to text editor for inspection
3. Manually test in Claude Code
4. Adjust template based on results

### Q5: Which frontend frameworks are supported?

**A**: Theoretically any framework:
- **React** - Example code uses React
- **Vue** - Similar component structure
- **Svelte** - Simpler component model
- **Vanilla HTML/JS** - Use vanilla JavaScript

The key is the command generation logic; the frontend framework is just a presentation layer.

## Resources

### scripts/

**Example: Template generator script**
- `scripts/generate_prompt_template.py` - Generate prompt templates from config

### references/

**Detailed documentation:**
- `references/tauri_best_practices.md` - Tauri development guidelines
- `references/prompt_patterns.md` - Prompt design patterns
- `references/ui_components.md` - UI component recommendations

### assets/

**Template files:**
- `assets/react_template/` - React + Tauri boilerplate
- `assets/config_schema.json` - Configuration validation schema
