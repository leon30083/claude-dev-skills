import type {
  InitConfig,
  ProjectAnalysis,
} from "@/types";

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

/**
 * Generate Claude Code CLI instruction for project analysis
 */
export function generateAnalyzeCommand(targetPath: string): string {
  return `cd "${targetPath}" &&

1. 分析项目类型、框架和主要依赖
2. 使用 skills-market-helper skill 获取推荐技能

返回 JSON 格式：
{
  "projectType": "...",
  "language": "...",
  "framework": "...",
  "dependencies": ["dep1", "dep2"],
  "recommendedSkills": [
    {"name": "skill-name", "description": "...", "category": "..."}
  ]
}`;
}

/**
 * Generate Claude Code CLI instruction for skills recommendation
 */
export function generateRecommendSkillsCommand(projectType: string): string {
  return `推荐适合 ${projectType} 项目的 Claude Code Skills，返回 JSON 格式`;
}

/**
 * Generate full initialization prompt for Claude Code
 */
export function generateInitPrompt(
  config: InitConfig,
  projectAnalysis: ProjectAnalysis
): string {
  const targetPath = config.targetPath;
  const selectedSkills = config.selectedSkills || [];

  // Build the prompt
  let prompt = "";

  prompt += `请帮我初始化目标项目：\n\n`;
  prompt += `cd "${targetPath}"\n\n`;

  // Step 1: Project Analysis
  prompt += `【第一步：项目分析】\n`;
  prompt += `项目信息：\n`;
  prompt += `- 项目类型：${projectAnalysis.projectType}\n`;
  prompt += `- 编程语言：${projectAnalysis.language}\n`;
  if (projectAnalysis.framework) {
    prompt += `- 框架：${projectAnalysis.framework}\n`;
  }
  if (projectAnalysis.dependencies.length > 0) {
    prompt += `- 主要依赖：${projectAnalysis.dependencies.join(", ")}\n`;
  }
  prompt += `\n`;

  // Step 2: Skills Installation
  if (selectedSkills.length > 0) {
    prompt += `【推荐技能】\n`;
    prompt += `请在 Phase 7 使用 skills-market-helper skill 安装以下社区技能：\n`;
    selectedSkills.forEach((skill, i) => {
      const desc = projectAnalysis.recommendedSkills?.find(s => s.name === skill)?.description;
      prompt += `${i + 1}. ${skill}${desc ? ` - ${desc}` : ''}\n`;
    });
    prompt += `\n`;
  }

  // Step 3: MCP Configuration
  prompt += `【第三步：MCP 配置】\n`;
  prompt += `配置模式：${config.mcpMode} (`;
  const mcpCount = config.mcpMode === "minimal" ? "3 个核心服务器" : config.mcpMode === "all" ? "10 个服务器" : "自定义";
  prompt += `${mcpCount})\n`;
  prompt += `请配置 .claude/mcp_config.json 文件\n\n`;

  // Step 4: Environment Variables
  prompt += `【第四步：环境变量】\n`;
  prompt += `配置模式：${config.envMode}\n`;
  switch (config.envMode) {
    case "auto":
      prompt += `检测源 .env 并询问是否复制\n`;
      break;
    case "with":
      prompt += `从源复制环境变量\n`;
      break;
    case "without":
      prompt += `仅创建 .env.example 模板\n`;
      break;
  }
  prompt += `\n`;

  // Step 5: Memory Initialization
  prompt += `【第五步：知识库初始化】\n`;
  if (config.initMemory) {
    prompt += `DO 初始化 Memory MCP 知识库\n`;
    prompt += `创建项目实体和相关知识节点\n`;
  } else {
    prompt += `DO NOT 初始化 Memory MCP 知识库\n`;
  }
  prompt += `\n`;

  // Final instruction
  prompt += `请严格按照 project-init-boilerplate v2.6 的要求执行。\n`;
  prompt += `在 Phase 7 中，使用 skills-market-helper skill 安装推荐的技能。\n`;

  return prompt;
}
