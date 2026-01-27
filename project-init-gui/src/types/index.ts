// MCP Types
export interface MCPConfig {
  mcpServers: Record<string, MCPServer>;
  notes?: {
    project?: string;
    description?: string;
    installed_date?: string;
    mcp_servers_count?: number;
  };
}

export interface MCPServer {
  type?: "stdio" | "http";
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
  disabled?: boolean;
}

export interface MCPInfo {
  name: string;
  config: MCPServer;
  enabled: boolean;
  status: "connected" | "disconnected" | "error";
  description: string;
}

export interface MCPSelection {
  all: string[];
  minimal: string[];
  available: string[];
}

// Environment Types
export type EnvMode = "auto" | "with" | "without";

export interface EnvInfo {
  mode: EnvMode;
  sourceEnv?: string;
  targetEnv: string;
  exampleEnv: string;
  hasExample: boolean;
  hasEnv: boolean;
}

export interface CopyEnvResult {
  success: boolean;
  message: string;
  files: {
    example?: string;
    env?: string;
  };
}

// Init Types - 初始化相关类型

// 项目分析结果
export interface ProjectAnalysis {
  path: string;
  projectType: string;
  language: string;
  framework?: string;
  dependencies: string[];
  recommendedSkills: SkillInfo[];
  additionalInfo?: Record<string, unknown>;
}

export interface InitConfig {
  // 目标项目路径
  targetPath: string;
  // MCP 配置
  mcpMode: "all" | "minimal" | "custom";
  mcpCustom?: string[];
  // 环境变量配置
  envMode: EnvMode;
  // Skills 配置
  installSkills: boolean;
  // 知识库配置
  initMemory: boolean;
  // 选择的技能
  selectedSkills?: string[];
}

// 初始化阶段定义
export type InitPhase =
  | "detect"        // Phase 1: 状态检测
  | "mcp_config"    // Phase 2: MCP 配置
  | "skills"        // Phase 2.5: Skills 安装
  | "env_config"    // Phase 2.6: 环境变量
  | "memory"        // Phase 3: 知识库初始化
  | "docs"          // Phase 4-5: 文档生成
  | "market"        // Phase 7: 技能市场
  | "complete";     // 完成

export interface InitPhaseInfo {
  id: InitPhase;
  name: string;
  description: string;
  status: "pending" | "running" | "completed" | "error";
  progress: number; // 0-100
  logs: string[];
  error?: string;
}

export interface InitProgress {
  currentPhase: InitPhase;
  phases: InitPhaseInfo[];
  overallProgress: number; // 0-100
  isComplete: boolean;
  hasError: boolean;
}

export interface LogEntry {
  timestamp: number;
  level: "info" | "success" | "warning" | "error";
  phase: InitPhase;
  message: string;
}

export interface ErrorInfo {
  phase: InitPhase;
  error: string;
  details?: string;
}

// 初始化结果
export interface InitResult {
  success: boolean;
  completedPhases: InitPhase[];
  failedPhase?: InitPhase;
  error?: string;
  summary: {
    mcpServers: number;
    skillsInstalled: number;
    filesCreated: string[];
    duration: number; // 毫秒
  };
}

// Skills Market Types - 技能市场类型
export interface SkillInfo {
  name: string;
  description: string;
  installs: number;
  source: string;
  category: string;
  installed: boolean;
}

export interface ProjectTypeInfo {
  project_type: string;
  framework?: string;
  language?: string;
}

export interface RecommendedSkills {
  project_type: string;
  skills: SkillInfo[];
}

export interface InstalledSkill {
  name: string;
  description: string;
  path: string;
}
