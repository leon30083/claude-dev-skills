---
name: claude-code-gui-generator
description: Guide for creating standalone HTML tools for Claude Code CLI using the "config collection + command generation + manual paste execution" pattern. Use this skill when building browser-based tools that lower the barrier to entry for Claude Code commands, standardize workflows, or provide user-friendly configuration interfaces for complex CLI operations. Single-file, zero-dependency, runs directly in browser.
---

# Claude Code Standalone HTML Tool Generator

## Overview

This skill documents a standard pattern for creating standalone HTML tools for Claude Code CLI: **config collection + command generation + manual paste execution**. This pattern lowers the barrier to entry for complex CLI workflows while maintaining reliability and user control, with zero build dependencies.

## Why Standalone HTML?

### Advantages

- **Single file** - All HTML, CSS, and JavaScript in one file
- **Zero dependencies** - No npm install, no build process, no framework lock-in
- **Browser-based** - Runs in any modern browser, no installation required
- **Easy distribution** - Share via GitHub, email, or USB
- **Simple to modify** - Edit in any text editor, changes take effect immediately
- **Universal** - Works on Windows, macOS, Linux

### When to Use This Pattern

Use this pattern when:
- Building tools that configure complex Claude Code CLI operations
- Creating user-friendly interfaces for multi-step workflows
- Standardizing repetitive tasks that involve multiple parameters
- Developing tools for users unfamiliar with command-line interfaces
- Building configuration interfaces for MCP, Skills, or other Claude Code features
- **Rapid prototyping** - Get a working tool in minutes, not hours

**Examples of ideal use cases:**
- Project initialization tools (MCP config, environment variables, Skills installation)
- Code generators with multiple configuration options
- Documentation generators with template selection
- Test runners with configurable test suites
- Deployment tools with environment-specific parameters

## Core Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              Standalone HTML (index.html)                   │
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
│  > [User copies result back to HTML]                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Key Patterns

### Pattern 1: Single-Step Command Generation

**Use case**: Simple one-shot commands that don't require parsing results back.

**Flow**: Configure → Generate Command → Copy → Paste → Execute

**Example**:
```javascript
// Generate command
const command = `cd "${projectPath}" && 分析项目类型`;

// Display in textarea for user to copy
document.getElementById('output').value = command;
```

### Pattern 2: Multi-Step with Result Parsing

**Use case**: When you need Claude Code's analysis result to proceed.

**Flow**: Generate Command → Copy → Paste → Execute → **Copy Result** → Paste to HTML → Parse → Next Step

**Example implementation**:
```javascript
// Step 1: Generate command
const command = `cd "${path}" && 分析项目类型，返回 JSON: {"type": "...", "framework": "..."}`;

// Step 2: User pastes result back
const userInput = document.getElementById('userInput').value;

// Step 3: Parse result
function parseOutput(output) {
  // Try JSON first
  const jsonMatch = output.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  // Fallback: extract from text
  // ... parsing logic
  return null;
}

// Step 4: Use parsed result for next step
const parsed = parseOutput(userInput);
if (parsed) {
  projectAnalysis = parsed;
  goToStep('configure');
}
```

### Pattern 3: Result-Driven Workflow

**Use case**: Complex workflows where each step depends on previous results.

**Architecture**:
```
┌─────────────────────────────────────────────────────────────┐
│  Step 1: Generate Analyze Command                           │
│  └─ User executes → pastes result → HTML parses             │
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
- ✅ **Compatibility**: Works in any browser without special permissions

### Single-File Architecture

**Key insight**: You don't need build tools or frameworks. Modern JavaScript is powerful enough.

**Benefits**:
- Instant development - just edit and reload
- No dependencies to break or update
- Easy to understand - all code in one place
- Universal deployment - host anywhere or use locally
- Future-proof - no framework churn

**Implementation**:
```javascript
// Pure function - no build step needed
function generateAnalyzeCommand(targetPath) {
  return `cd "${targetPath}" && 分析项目类型、框架和主要依赖，返回 JSON 格式`;
}

function generateInitPrompt(config, analysis) {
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

When users paste Claude Code output back to HTML, use flexible parsing:

```javascript
function parseOutput(output) {
  // Strategy 1: Try JSON first
  try {
    const jsonMatch = output.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}

  // Strategy 2: Extract key-value pairs from text
  const result = {};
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

### Step 1: HTML Structure

**Basic template**:
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Claude Code Tool</title>
  <style>
    /* All CSS here */
    body { font-family: system-ui; max-width: 900px; margin: 0 auto; padding: 20px; }
    .step { display: none; }
    .step.active { display: block; }
    /* ... more styles */
  </style>
</head>
<body>
  <h1>Claude Code 初始化工具</h1>

  <!-- Step 1: Welcome -->
  <div id="step-welcome" class="step active">
    <h2>欢迎使用</h2>
    <p>这个工具将帮助您初始化项目...</p>
    <button onclick="goToStep('project')">开始</button>
  </div>

  <!-- Step 2: Project Path -->
  <div id="step-project" class="step">
    <h2>项目路径</h2>
    <input type="text" id="projectPath" placeholder="/path/to/project" />
    <button onclick="goToStep('analyze')">下一步</button>
  </div>

  <!-- More steps... -->

  <script>
    // All JavaScript here
    let currentStep = 'welcome';
    let config = { targetPath: '', /* ... */ };

    function goToStep(stepId) {
      document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
      document.getElementById('step-' + stepId).classList.add('active');
      currentStep = stepId;
    }

    // More functions...
  </script>
</body>
</html>
```

### Step 2: State Management

**Simple object-based state**:
```javascript
// Global state object
const state = {
  targetPath: '',
  mcpMode: 'full',
  envMode: 'auto',
  installSkills: true,
  initMemory: true,
  selectedSkills: [],
  projectAnalysis: null
};

// Update helper
function updateConfig(key, value) {
  state[key] = value;
  updatePreview();
}
```

### Step 3: Command Generators

**Pure functions for command generation**:
```javascript
function generateAnalyzeCommand(targetPath) {
  return `cd "${targetPath}" && 分析项目类型、框架和主要依赖，返回 JSON 格式`;
}

function generateInitPrompt(config, analysis) {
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

### Step 4: UI Components

**Step wizard pattern**:
```javascript
function showStep(stepId) {
  // Hide all steps
  document.querySelectorAll('.step').forEach(el => {
    el.classList.remove('active');
  });

  // Show target step
  const targetStep = document.getElementById('step-' + stepId);
  if (targetStep) {
    targetStep.classList.add('active');
  }

  // Update progress indicator
  updateProgress(stepId);
}

// Example: Analyze step with multi-step pattern
function showAnalyzeStep() {
  const stepAnalyze = document.getElementById('step-analyze');

  if (analyzeState === 'command') {
    stepAnalyze.innerHTML = `
      <h2>分析项目</h2>
      <p>复制以下指令到 Claude Code 执行，然后粘贴结果：</p>
      <textarea id="analyzeCommand" readonly>${generateAnalyzeCommand(state.targetPath)}</textarea>
      <button onclick="copyToClipboard('analyzeCommand')">复制指令</button>
      <button onclick="analyzeState = 'waiting'; showAnalyzeStep()">我已执行，粘贴结果</button>
    `;
  } else if (analyzeState === 'waiting') {
    stepAnalyze.innerHTML = `
      <h2>粘贴分析结果</h2>
      <p>将 Claude Code 的输出粘贴到下方：</p>
      <textarea id="analyzeResult" rows="10" placeholder="粘贴输出..."></textarea>
      <button onclick="parseAnalysisResult()">解析结果</button>
    `;
  } else if (analyzeState === 'result') {
    stepAnalyze.innerHTML = `
      <h2>分析结果</h2>
      <pre>${JSON.stringify(state.projectAnalysis, null, 2)}</pre>
      <button onclick="goToStep('configure')">下一步：配置</button>
    `;
  }
}
```

### Step 5: Clipboard and Storage

**Browser APIs (no backend needed)**:
```javascript
// Copy to clipboard
function copyToClipboard(elementId) {
  const textarea = document.getElementById(elementId);
  textarea.select();

  navigator.clipboard.writeText(textarea.value).then(() => {
    showToast('已复制到剪贴板');
  }).catch(err => {
    console.error('复制失败:', err);
    showToast('复制失败，请手动复制');
  });
}

// Save config to localStorage
function saveConfig() {
  localStorage.setItem('claudeToolConfig', JSON.stringify(state));
  showToast('配置已保存');
}

// Load config from localStorage
function loadConfig() {
  const saved = localStorage.getItem('claudeToolConfig');
  if (saved) {
    Object.assign(state, JSON.parse(saved));
    updateUI();
  }
}

// Clear config
function clearConfig() {
  localStorage.removeItem('claudeToolConfig');
  showToast('配置已清除');
}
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
使用标准 MCP 配置

请严格按照 project-init-boilerplate skill 的要求执行。
```

**Example - Bad Prompt**:
```
Help me set up this project. Install the MCP stuff and configure the environment.
```

## Common Patterns

### Pattern: Result Parsing

**When**: User needs to paste Claude Code output back to HTML

**Implementation**:
```javascript
// Flexible parsing - try JSON, then key-value, then defaults
function parseOutput(output) {
  // 1. Try JSON
  const jsonMatch = output.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {}
  }

  // 2. Extract key-value pairs
  const result = {};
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
```javascript
// Show only what's needed for current step
function goToStep(stepId) {
  document.querySelectorAll('.step').forEach(el => {
    el.classList.remove('active');
  });
  document.getElementById('step-' + stepId).classList.add('active');
  updateProgress(stepId);
}
```

### Pattern: Real-time Preview

**When**: Users need to see how config affects output

**Implementation**:
```javascript
function updatePreview() {
  const prompt = generatePrompt(state, state.projectAnalysis);
  document.getElementById('preview').textContent = prompt;
}

// Call whenever config changes
document.querySelectorAll('input, select').forEach(el => {
  el.addEventListener('change', () => {
    updateConfig(el.id, el.value);
  });
});
```

## Common Issues and Solutions

### Q1: Why not use a framework like React?

**A**: Frameworks add complexity:
- Build step (webpack/vite) required
- npm dependencies to manage
- Framework updates to track
- Harder for non-developers to modify

Vanilla JS is sufficient for most tools and keeps things simple.

### Q2: How to ensure commands execute in the correct directory?

**A**: Use the `cd` command in the prompt:
```
cd "/path/to/project" && [command]
```
Claude Code will switch directory first, then execute operations.

### Q3: How to handle different OS path formats?

**A**: Claude Code handles both formats correctly. Use standard format:
```javascript
const command = `cd "${targetPath}" && analyze`;
```

### Q4: How to debug generated commands?

**A**:
1. View generated command in HTML (editable textarea)
2. Copy to text editor for inspection
3. Manually test in Claude Code
4. Adjust template based on results

### Q5: Can I use CSS frameworks?

**A**: Yes, but keep it lightweight:
- **Tailwind CDN** - Full featured but large
- **Simple CSS** - Recommended for most cases
- **Bootstrap CDN** - If you need pre-built components

For single-file tools, custom CSS is usually best.

### Q6: How to handle file uploads/selections?

**A**: Use HTML5 File API:
```javascript
// File input
<input type="file" id="fileInput" />

// Handle selection
document.getElementById('fileInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = (event) => {
    const content = event.target.result;
    // Process file content
  };

  reader.readAsText(file);
});
```

### Q7: How to handle parsing errors?

**A**: Provide fallback and user override:
```javascript
const parsed = parseOutput(userInput);
if (parsed) {
  state.projectAnalysis = parsed;
} else {
  // Show error and offer manual input or skip option
  document.getElementById('parseError').style.display = 'block';
}
```

## Anti-Patterns to Avoid

### ❌ Don't: Over-engineer with frameworks

```javascript
// BAD - React with build step for a simple tool
npm install react react-dom webpack babel
// ...

// BETTER - Plain HTML/JS
function generateCommand() { return ...; }
```

### ❌ Don't: Auto-execute commands

```javascript
// BAD - Executing commands in browser
fetch('/api/execute', { command })
// Loses user control and visibility

// BETTER - Show command for manual copy
textarea.value = command;
button.onclick = () => copyToClipboard();
```

### ❌ Don't: External dependencies for simple tasks

```javascript
// BAD - Importing date library
import moment from 'moment';

// BETTER - Use built-in Date
const now = new Date().toLocaleDateString();
```

## Quick Reference

### File Structure

```
index.html (single file)
├── <html>
│   ├── <head>
│   │   ├── <title>
│   │   └── <style> (all CSS)
│   └── <body>
│       ├── UI elements (steps, forms, buttons)
│       └── <script> (all JavaScript)
│           ├── State management
│           ├── Command generators
│           ├── Event handlers
│           └── Helper functions
```

### Component Structure

```
Wizard (orchestrator)
├── WelcomeStep (intro)
├── ProjectStep (path input)
├── AnalyzeStep (generate → paste → parse)
├── ConfigureStep (multi-option selection)
└── GenerateStep (show final command)
```

### Data Flow

```
User Input → State Object → Command Generator → Display → Copy
                                                          ↓
                                                    Claude Code
                                                          ↓
                                                    Result Output → Copy → Paste → Parse → Next Step
```

## Example: Complete Mini Tool

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>Claude Code Command Generator</title>
  <style>
    body { font-family: system-ui; max-width: 600px; margin: 40px auto; padding: 20px; }
    h1 { color: #333; }
    .form-group { margin: 20px 0; }
    label { display: block; margin-bottom: 8px; font-weight: bold; }
    input, select, textarea {
      width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;
      font-size: 14px; box-sizing: border-box;
    }
    textarea { min-height: 150px; font-family: monospace; }
    button {
      background: #007bff; color: white; border: none; padding: 10px 20px;
      border-radius: 4px; cursor: pointer; font-size: 14px; margin-right: 10px;
    }
    button:hover { background: #0056b3; }
    .preview {
      background: #f5f5f5; padding: 15px; border-radius: 4px; margin-top: 20px;
      white-space: pre-wrap; font-family: monospace; font-size: 12px;
    }
    .hidden { display: none; }
  </style>
</head>
<body>
  <h1>Claude Code Command Generator</h1>

  <div class="form-group">
    <label>项目路径：</label>
    <input type="text" id="projectPath" placeholder="/path/to/project" />
  </div>

  <div class="form-group">
    <label>操作类型：</label>
    <select id="operationType">
      <option value="analyze">分析项目</option>
      <option value="init">初始化项目</option>
      <option value="test">运行测试</option>
    </select>
  </div>

  <button onclick="generateCommand()">生成指令</button>
  <button onclick="copyCommand()" class="hidden" id="copyBtn">复制</button>

  <div class="preview hidden" id="preview"></div>

  <script>
    function generateCommand() {
      const path = document.getElementById('projectPath').value;
      const type = document.getElementById('operationType').value;

      let command = '';

      switch(type) {
        case 'analyze':
          command = `cd "${path}" && 分析项目结构、主要文件和依赖关系`;
          break;
        case 'init':
          command = `cd "${path}" && 按照 project-init-boilerplate skill 初始化项目`;
          break;
        case 'test':
          command = `cd "${path}" && 运行所有测试并报告结果`;
          break;
      }

      document.getElementById('preview').textContent = command;
      document.getElementById('preview').classList.remove('hidden');
      document.getElementById('copyBtn').classList.remove('hidden');
    }

    function copyCommand() {
      const command = document.getElementById('preview').textContent;
      navigator.clipboard.writeText(command).then(() => {
        alert('已复制到剪贴板');
      });
    }
  </script>
</body>
</html>
```

## Resources

### Reference Implementation

**Working example**:
- `project-init-gui/standalone/index.html` - Full-featured project initialization tool
  - Multi-step wizard
  - Result parsing
  - Real-time preview
  - Local storage persistence

### External Resources

- **MDN Web Docs** - https://developer.mozilla.org/ - Browser APIs reference
- **Can I Use** - https://caniuse.com/ - Browser compatibility check
- **Vanilla JS Patterns** - https://vanillajstoolkit.com/ - Common patterns

### Best Practices

- Keep it under 500 lines for maintainability
- Use semantic HTML for accessibility
- Test in multiple browsers (Chrome, Firefox, Safari, Edge)
- Add comments for complex logic
- Use localStorage for config persistence
- Provide clear user feedback (toasts, status messages)
