import { invoke } from "@tauri-apps/api/core";
import type { EnvInfo, EnvMode, CopyEnvResult } from "@/types";

export async function envDetect(targetPath: string): Promise<EnvInfo> {
  try {
    const result = await invoke<EnvInfo>("env_detect", { targetPath });
    return result;
  } catch (error) {
    console.error("Failed to detect environment:", error);
    throw error;
  }
}

export async function envCopy(targetPath: string, mode: EnvMode): Promise<CopyEnvResult> {
  try {
    const result = await invoke<CopyEnvResult>("env_copy", { targetPath, mode });
    return result;
  } catch (error) {
    console.error("Failed to copy .env:", error);
    throw error;
  }
}

export async function envCreateExample(targetPath: string): Promise<string> {
  try {
    const result = await invoke<string>("env_create_example", { targetPath });
    return result;
  } catch (error) {
    console.error("Failed to create .env.example:", error);
    throw error;
  }
}

export function getEnvExampleContent(): string {
  return `# MCP 服务器环境变量
# ⚠️ 警告：不要提交真实的 .env 文件到版本控制
# 请复制此文件为 .env 并填入真实值

# GitHub MCP - GitHub 仓库操作
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 智谱 GLM MCP - 网络搜索、网页读取、仓库搜索
GLM_API_KEY=your_glm_api_key_here

# 智谱视觉 MCP - 图像/视频理解
ZAI_API_KEY=your_zai_api_key_here

# Notion MCP - Notion 文档管理
NOTION_API_KEY=your_notion_integration_token_here
NOTION_DATABASE_ID=your_notion_database_id_here

# 可选配置
# GEMINI_API_KEY=your_gemini_key_here
# OPENAI_API_KEY=your_openai_key_here
`;
}
