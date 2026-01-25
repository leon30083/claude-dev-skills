import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type {
  InitConfig,
  InitProgress,
  InitResult,
  InitPhaseInfo,
  InitPhase,
} from "@/types";

// 初始化阶段信息定义
export const INIT_PHASES: Record<InitPhase, InitPhaseInfo> = {
  detect: {
    id: "detect",
    name: "状态检测",
    description: "检测项目状态和环境",
    status: "pending",
    progress: 0,
    logs: [],
  },
  mcp_config: {
    id: "mcp_config",
    name: "MCP 配置",
    description: "配置 Model Context Protocol 服务器",
    status: "pending",
    progress: 0,
    logs: [],
  },
  skills: {
    id: "skills",
    name: "Skills 安装",
    description: "安装核心 Skills",
    status: "pending",
    progress: 0,
    logs: [],
  },
  env_config: {
    id: "env_config",
    name: "环境变量配置",
    description: "配置 .env 文件",
    status: "pending",
    progress: 0,
    logs: [],
  },
  memory: {
    id: "memory",
    name: "知识库初始化",
    description: "初始化 Memory MCP 知识库",
    status: "pending",
    progress: 0,
    logs: [],
  },
  docs: {
    id: "docs",
    name: "文档生成",
    description: "生成项目文档",
    status: "pending",
    progress: 0,
    logs: [],
  },
  market: {
    id: "market",
    name: "技能市场",
    description: "配置技能市场",
    status: "pending",
    progress: 0,
    logs: [],
  },
  complete: {
    id: "complete",
    name: "完成",
    description: "初始化完成",
    status: "pending",
    progress: 0,
    logs: [],
  },
};

/**
 * 开始初始化项目
 */
export async function startInit(config: InitConfig): Promise<void> {
  await invoke("start_init", { config });
}

/**
 * 取消初始化
 */
export async function cancelInit(): Promise<void> {
  await invoke("cancel_init");
}

/**
 * 获取当前初始化进度
 */
export async function getInitProgress(): Promise<InitProgress> {
  return await invoke("get_init_progress");
}

/**
 * 监听初始化进度更新
 */
export function listenInitProgress(
  callback: (progress: InitProgress) => void
): Promise<() => void> {
  const unlisten = listen<InitProgress>("init:progress", (event) => {
    callback(event.payload);
  });
  return unlisten;
}

/**
 * 监听初始化日志
 */
export function listenInitLogs(
  callback: (log: { phase: InitPhase; message: string; level: string }) => void
): Promise<() => void> {
  const unlisten = listen("init:log", (event) => {
    callback(event.payload as any);
  });
  return unlisten;
}

/**
 * 监听初始化完成
 */
export function listenInitComplete(
  callback: (result: InitResult) => void
): Promise<() => void> {
  const unlisten = listen<InitResult>("init:complete", (event) => {
    callback(event.payload);
  });
  return unlisten;
}

/**
 * 监听初始化错误
 */
export function listenInitError(
  callback: (error: { phase: InitPhase; error: string }) => void
): Promise<() => void> {
  const unlisten = listen("init:error", (event) => {
    callback(event.payload as any);
  });
  return unlisten;
}

/**
 * 分析目标项目
 */
export async function analyzeProject(targetPath: string): Promise<any> {
  return await invoke("analyze_project", { targetPath });
}

/**
 * 获取手动初始化命令
 */
export async function getManualInitCommand(
  targetPath: string,
  config: InitConfig
): Promise<string> {
  return await invoke("get_manual_init_command", { targetPath, config });
}

/**
 * 在终端中打开目标目录
 * @deprecated 请使用 openInNewTerminal 代替
 */
export async function openInTerminal(targetPath: string): Promise<void> {
  if (process.platform === "win32") {
    // Windows: 使用 cmd 打开目录
    await invoke("plugin:shell|open", {
      path: targetPath,
    });
  } else if (process.platform === "darwin") {
    // macOS: 使用 Terminal
    await invoke("plugin:shell|execute", {
      cmd: "open",
      args: ["-a", "Terminal", targetPath],
    });
  } else {
    // Linux: 使用 gnome-terminal 或 xterm
    await invoke("plugin:shell|execute", {
      cmd: "gnome-terminal",
      args: ["--working-directory", targetPath],
    });
  }
}

/**
 * 在新终端窗口中打开并运行 Claude Code 初始化命令
 * Claude Code 将在母版目录（skill-manager）运行，而不是目标目录
 */
export async function openInNewTerminal(
  targetPath: string,
  config: InitConfig
): Promise<string> {
  return await invoke("open_in_new_terminal", { targetPath, config });
}

/**
 * 将初始化指令发送到当前活动的终端窗口
 * 使用前提：已经打开终端并进入 Claude Code 交互模式
 */
export async function sendInitCommandToTerminal(
  targetPath: string,
  config: InitConfig
): Promise<void> {
  return await invoke("send_init_command_to_terminal", { targetPath, config });
}
