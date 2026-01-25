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
│  │  [复制指令]  [粘贴解析结果]  [保存配置]         │          │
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
│  > [User copies result back to GUI]                          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Key Patterns

### Pattern 1: Single-Step Command Generation

**Use case**: Simple one-shot commands that don't require parsing results back.

**Flow**: Configure → Generate Command → Copy → Paste → Execute

**Example**:
```typescript
// Generate command
const command = `cd "${projectPath}" && 分析项目类型`;

// User copies and pastes to Claude Code
```

### Pattern 2: Multi-Step with Result Parsing

**Use case**: When you need Claude Code's analysis result to proceed.

**Flow**: Generate Command → Copy → Paste → Execute → **Copy Result** → Paste to GUI → Parse → Next Step

**Example implementation**:
```typescript
// Step 1: Generate command
const command = `cd "${path}" && 分析项目类型，返回 JSON: {"type": "...", "framework": "..."}`;

// Step 2: User pastes result back
const [userInput, setUserInput] = useState("");

// Step 3: Parse result
function parseOutput(output: string): ProjectAnalysis | null {
  // Try JSON first
  const jsonMatch = output.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  // Fallback: extract from text
  // ... parsing logic
}

// Step 4: Use parsed result for next step
const handleParse = () => {
  const parsed = parseOutput(userInput);
  if (parsed) {
    setProjectAnalysis(parsed);
    setStep("configure");
  }
};
```

### Pattern 3: Result-Driven Workflow

**Use case**: Complex workflows where each step depends on previous results.

**Architecture**:
```
┌─────────────────────────────────────────────────────────────┐
│  Step 1: Generate Analyze Command                           │
│  └─ User executes → pastes result → GUI parses              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 2: Show Analysis + Select Options                     │
│  └─ User selects skills/configs                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 3: Generate Final Command                             │
│  └─ Include all selected options → User copies             │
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

### Frontend-First Design

**Key insight**: You don't need backend logic for command generation. The GUI can generate command strings directly.

**Benefits**:
- Simpler architecture (no backend IPC needed)
- Faster iteration (just update frontend code)
- Easier debugging (can test command generation in browser console)
- Universal (works with any framework or even vanilla HTML/JS)

**Implementation**:
```typescript
// Pure function - no backend needed
export function generateAnalyzeCommand(targetPath: string): string {
  return `cd "${targetPath}" && 分析项目类型、框架和主要依赖，返回 JSON 格式`;
}

export function generateInitPrompt(config: InitConfig, analysis: ProjectAnalysis): string {
  let prompt = `请帮我初始化目标项目：\n\n`;
  prompt += `cd "${config.targetPath}"\n\n`;
  prompt += `【项目信息】\n`;
  prompt += `- 项目类型：${analysis.projectType}\n`;
  prompt += `- 编程语言：${analysis.language}\n`;
  // ... build prompt
  return prompt;
}
```

### Result Parsing Strategies

When users paste Claude Code output back to GUI, use flexible parsing:

```typescript
function parseOutput(output: string): ParsedResult | null {
  // Strategy 1: Try JSON first
  try {
    const jsonMatch = output.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}

  // Strategy 2: Extract key-value pairs from text
  const result: Record<string, string> = {};
  for (const line of output.split("\n")) {
    if (line.includes("：") || line.includes(":")) {
      const [key, value] = line.split(/:|：/);
      result[key.trim()] = value?.trim() || "";
    }
  }

  // Strategy 3: Fallback to default
  return Object.keys(result).length > 0 ? result : null;
}
```

## Implementation Guide

### Step 1: Define Configuration Types

**TypeScript Types** (all you need for frontend-first design):
```typescript
export interface UserConfig {
  targetPath: string;
  mcpMode: "full" | "minimal" | "custom";
  envMode: "auto" | "with" | "without";
  installSkills: boolean;
  initMemory: boolean;
  selectedSkills?: string[];
}

export interface ProjectAnalysis {
  path: string;
  projectType: string;
  language: string;
  framework?: string;
  dependencies: string[];
}
```

### Step 2: Implement Command Generators

**Pure functions in `services/`**:
```typescript
// services/commandGenerator.ts

export function generateAnalyzeCommand(targetPath: string): string {
  return `cd "${targetPath}" && 分析项目类型、框架和主要依赖，返回 JSON 格式`;
}

export function generateInitPrompt(config: UserConfig, analysis: ProjectAnalysis): string {
  const selectedSkills = config.selectedSkills || [];

  let prompt = "";
  prompt += `请帮我初始化目标项目：\n\n`;
  prompt += `cd "${config.targetPath}"\n\n`;

  // Step 1: Project Analysis
  prompt += `【第一步：项目分析】\n`;
  prompt += `项目信息：\n`;
  prompt += `- 项目类型：${analysis.projectType}\n`;
  prompt += `- 编程语言：${analysis.language}\n`;
  if (analysis.framework) {
    prompt += `- 框架：${analysis.framework}\n`;
  }
  prompt += `\n`;

  // Step 2: Skills Installation
  if (selectedSkills.length > 0) {
    prompt += `【第二步：Skills 安装】\n`;
    prompt += `从技能市场安装以下技能：\n`;
    selectedSkills.forEach((skill, i) => {
      prompt += `${i + 1}. ${skill}\n`;
    });
    prompt += `\n`;
  }

  // Step 3: MCP Configuration
  prompt += `【第三步：MCP 配置】\n`;
  prompt += `配置模式：${config.mcpMode}\n`;
  prompt += `\n`;

  // Final instruction
  prompt += `请严格按照 project-init-boilerplate skill 的要求执行。\n`;

  return prompt;
}
```

### Step 3: Implement Wizard Components

**Component structure**:
```
InitWizard/
├── InitWizard.tsx (orchestrator)
├── WelcomeStep.tsx
├── ProjectStep.tsx
├── AnalyzeStep.tsx (multi-step: command → paste → result)
├── ConfigureStep.tsx
└── GenerateStep.tsx
```

**AnalyzeStep component (multi-step pattern)**:
```typescript
export function AnalyzeStep({ targetPath, onNext, onBack }: Props) {
  const [step, setStep] = useState<"command" | "waiting" | "result">("command");
  const [userInput, setUserInput] = useState("");
  const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);

  const command = generateAnalyzeCommand(targetPath);

  // Step 1: Show command
  if (step === "command") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>分析项目</CardTitle>
          <CardDescription>复制指令到 Claude Code 执行，然后粘贴结果</CardDescription>
        </CardHeader>
        <CardContent>
          <pre>{command}</pre>
          <Button onClick={() => setStep("waiting")}>
            我已执行，现在粘贴结果
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Step 2: Paste result
  if (step === "waiting") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>粘贴分析结果</CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            rows={10}
            placeholder="粘贴 Claude Code 的输出..."
          />
          <Button
            onClick={() => {
              const parsed = parseOutput(userInput);
              if (parsed) {
                setAnalysis(parsed);
                setStep("result");
              }
            }}
            disabled={!userInput.trim()}
          >
            解析结果
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Step 3: Show result + proceed
  return (
    <Card>
      <CardHeader>
        <CardTitle>分析结果</CardTitle>
      </CardHeader>
      <CardContent>
        <p>项目类型: {analysis?.projectType}</p>
        <Button onClick={() => onNext(analysis!, [])}>
          下一步
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Step 4: Minimal Backend (Optional)

**For Tauri apps, you may only need**:
```rust
#[tauri::command]
pub fn copy_to_clipboard(text: String) -> Result<(), String> {
    // Use Tauri clipboard API
    Ok(())
}

#[tauri::command]
pub fn save_config(config: UserConfig) -> Result<(), String> {
    // Save to local file
    Ok(())
}

#[tauri::command]
pub fn load_config() -> Result<UserConfig, String> {
    // Load from local file
    Ok(default_config)
}
```

**Register commands**:
```rust
invoke_handler(tauri::generate_handler![
    copy_to_clipboard,
    save_config,
    load_config,
])
```

## Command Design Best Practices

### DO ✓

- Use numbered steps with Chinese labels (【第一步】, 【第二步】...)
- Specify files to read explicitly
- Inject user configuration as parameters
- Provide complete context and expectations
- Reference specific skill names
- Request JSON output for easy parsing

### DON'T ✗

- Use vague natural language
- Hardcode paths and parameters
- Assume Claude knows project structure
- Use overly complex nested logic

**Example - Good Prompt**:
```
请帮我初始化目标项目：

cd "/path/to/project"

【第一步：项目分析】
项目信息：
- 项目类型：react-app
- 编程语言：TypeScript
- 框架：React

【第二步：Skills 安装】
从技能市场安装以下技能：
1. vercel-react-best-practices
2. web-design-guidelines

【第三步：MCP 配置】
配置模式：minimal (3 个核心服务器)

请严格按照 project-init-boilerplate skill 的要求执行。
```

**Example - Bad Prompt**:
```
Help me set up this project. Install the MCP stuff and configure the environment.
```

## Common Patterns

### Pattern: Result Parsing

**When**: User needs to paste Claude Code output back to GUI

**Implementation**:
```typescript
// Flexible parsing - try JSON, then key-value, then defaults
function parseOutput(output: string): ParsedResult | null {
  // 1. Try JSON
  const jsonMatch = output.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {}
  }

  // 2. Extract key-value pairs
  const result: Record<string, string> = {};
  for (const line of output.split("\n")) {
    const match = line.match(/(\w+)[:：]\s*(.+)/);
    if (match) {
      result[match[1]] = match[2];
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}
```

### Pattern: Progressive Disclosure

**When**: Complex workflows that feel overwhelming all at once

**Implementation**:
```typescript
// Show only what's needed for current step
if (step === "analyze") {
  return <AnalyzeStep onNext={(result) => {
    setAnalysis(result);
    setStep("configure");
  }} />;
}

if (step === "configure") {
  return <ConfigureStep analysis={analysis} onNext={() => {
    setStep("generate");
  }} />;
}
```

### Pattern: Real-time Preview

**When**: Users need to see how config affects output

**Implementation**:
```typescript
const [config, setConfig] = useState(defaultConfig);
const prompt = generatePrompt(config, analysis);

return (
  <>
    <ConfigForm value={config} onChange={setConfig} />
    <pre>{prompt}</pre>
  </>
);
```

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
cd "/path/to/project" && [command]
```
Claude Code will switch directory first, then execute operations.

### Q3: How to handle different OS path formats?

**A**: Claude Code handles both formats correctly. Use standard format:
```typescript
const command = `cd "${targetPath}" && analyze`;
```

### Q4: How to debug generated commands?

**A**:
1. View generated command in GUI (editable textarea)
2. Copy to text editor for inspection
3. Manually test in Claude Code
4. Adjust template based on results

### Q5: Which frontend frameworks are supported?

**A**: Any framework works:
- **React** - Example code uses React
- **Vue** - Similar component structure
- **Svelte** - Simpler component model
- **Vanilla HTML/JS** - Use vanilla JavaScript

The key is the command generation logic; the frontend framework is just a presentation layer.

### Q6: Do I need backend code?

**A**: For most cases, no! Frontend can generate command strings directly.

**Backend is only needed for**:
- Saving/loading config to disk
- Copy to clipboard (or use navigator.clipboard)
- File system access

### Q7: How to handle parsing errors?

**A**: Provide fallback and user override:
```typescript
const parsed = parseOutput(userInput);
if (parsed) {
  setAnalysis(parsed);
} else {
  // Show error and offer manual input or skip option
  setShowParseError(true);
}
```

## Anti-Patterns to Avoid

### ❌ Don't: Auto-execute commands

```typescript
// BAD - Executing commands in GUI
const execute = async () => {
  const result = await invoke("execute_command", { command });
  // Loses user control and visibility
};
```

### ❌ Don't: Complex backend state management

```rust
// BAD - Complex state in backend
static INIT_STATE: Mutex<Option<InitState>> = Mutex::const_new(None);

// Better: Keep state in frontend
```

### ❌ Don't: Hard-coded prompt templates in backend

```rust
// BAD - Template in Rust
let prompt = format!("...", config);

// Better: Generate in frontend where it's easier to iterate
```

## Quick Reference

### Frontend-First Architecture

```
┌─────────────────────────────────────────────┐
│  Frontend (React/Vue/etc.)                  │
│  ├─ Config collection                       │
│  ├─ Command generation (pure functions)     │
│  ├─ Result parsing (pure functions)         │
│  └─ UI components                           │
└─────────────────────────────────────────────┘
                    │
                    │ (optional: save config, clipboard)
                    ▼
┌─────────────────────────────────────────────┐
│  Backend (Optional - Tauri/Electron)        │
│  ├─ Save/load config                        │
│  ├─ File system access                      │
│  └─ Clipboard operations                    │
└─────────────────────────────────────────────┘
```

### Component Structure

```
Wizard (orchestrator)
├── WelcomeStep
├── ProjectStep (file/directory selection)
├── AnalyzeStep (generate → paste → parse)
├── ConfigureStep (multi-option selection)
└── GenerateStep (show final command)
```

### Data Flow

```
User Input → Config State → Command Generator → Display → Copy
                                                          ↓
                                                    Claude Code
                                                          ↓
                                                    Result Output → Copy → Paste → Parse → Next Step
```

## Resources

### assets/

**Template files:**
- `assets/react_template/` - React + Tauri boilerplate
- `assets/config_schema.json` - Configuration validation schema

### scripts/

**Example: Template generator script**
- `scripts/generate_prompt_template.py` - Generate prompt templates from config

### references/

**Detailed documentation:**
- `references/tauri_best_practices.md` - Tauri development guidelines
- `references/prompt_patterns.md` - Prompt design patterns
- `references/ui_components.md` - UI component recommendations
