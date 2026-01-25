import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import {
  startInit,
  cancelInit,
  listenInitProgress,
  listenInitLogs,
  listenInitComplete,
  listenInitError,
  analyzeProject,
  getManualInitCommand,
  openInTerminal,
  openInNewTerminal,
  sendInitCommandToTerminal,
  INIT_PHASES,
} from "@/services/init";
import type { InitConfig, InitProgress, InitResult, InitPhase } from "@/types";
import {
  FolderOpen,
  ArrowRight,
  ArrowLeft,
  Play,
  X,
  CheckCircle2,
  XCircle,
  Settings,
  FileText,
  Package,
  Database,
  FileCode,
  ShoppingCart,
  Code,
  Layers,
  Terminal,
  Copy,
  Send,
} from "lucide-react";

type WizardStep =
  | "welcome"
  | "project"
  | "analysis"
  | "mcp"
  | "env"
  | "confirm"
  | "running"
  | "complete"
  | "error";

interface ProjectAnalysis {
  path: string;
  type: string;
  language: string;
  framework: string | null;
  packageManager: string | null;
  dependencies: string[];
  recommendedSkills: string[];
}

const PHASE_ICONS: Record<InitPhase, React.ReactNode> = {
  detect: <Settings className="w-5 h-5" />,
  mcp_config: <Settings className="w-5 h-5" />,
  skills: <Package className="w-5 h-5" />,
  env_config: <FileText className="w-5 h-5" />,
  memory: <Database className="w-5 h-5" />,
  docs: <FileCode className="w-5 h-5" />,
  market: <ShoppingCart className="w-5 h-5" />,
  complete: <CheckCircle2 className="w-5 h-5" />,
};

export function InitWizard() {
  const [step, setStep] = useState<WizardStep>("welcome");
  const [config, setConfig] = useState<InitConfig>({
    targetPath: "",
    mcpMode: "minimal",
    envMode: "auto",
    installSkills: true,
    initMemory: true,
  });
  const [projectAnalysis, setProjectAnalysis] = useState<ProjectAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [manualCommand, setManualCommand] = useState<string>("");
  const [progress, setProgress] = useState<InitProgress | null>(null);
  const [result, setResult] = useState<InitResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 使用 ref 防止重复点击（同步状态）
  const analyzingRef = useRef(false);

  // 监听初始化事件
  useEffect(() => {
    let unlisteners: (() => void)[] = [];
    let isMounted = true;

    const setupListeners = async () => {
      const [unlistenProgress, unlistenLogs, unlistenComplete, unlistenError] =
        await Promise.all([
          listenInitProgress((p) => setProgress(p)),
          listenInitLogs((log) => {
            console.log(`[${log.phase}] ${log.level}: ${log.message}`);
          }),
          listenInitComplete((r) => {
            setResult(r);
            setStep(r.success ? "complete" : "error");
          }),
          listenInitError((e) => {
            setError(e.error);
            setStep("error");
          }),
        ]);

      // 只在组件仍然挂载时存储 unlisten 函数
      if (isMounted) {
        unlisteners = [unlistenProgress, unlistenLogs, unlistenComplete, unlistenError];
      } else {
        // 如果组件已经卸载，立即清理
        unlistenProgress();
        unlistenLogs();
        unlistenComplete();
        unlistenError();
      }
    };

    setupListeners();

    return () => {
      isMounted = false;
      // 清理已存储的 unlisten 函数
      unlisteners.forEach(u => u());
    };
  }, []);

  const selectProjectPath = async () => {
    try {
      // 使用 Tauri 的文件选择对话框
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        directory: true,
        multiple: false,
        title: "选择目标项目目录",
      });
      if (selected && typeof selected === "string") {
        setConfig({ ...config, targetPath: selected });
      }
    } catch (err) {
      console.error("Failed to open directory dialog:", err);
    }
  };

  const startInitialization = async () => {
    setLoading(true);
    setError(null);
    setStep("running");

    // 初始化进度
    setProgress({
      currentPhase: "detect",
      phases: Object.values(INIT_PHASES),
      overallProgress: 0,
      isComplete: false,
      hasError: false,
    });

    try {
      await startInit(config);
    } catch (err: any) {
      setError(err.toString());
      setStep("error");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await cancelInit();
      setStep("welcome");
      setProgress(null);
      setResult(null);
      setError(null);
    } catch (err: any) {
      console.error("Failed to cancel:", err);
    }
  };

  const canProceed = () => {
    switch (step) {
      case "project":
        return config.targetPath.length > 0;
      case "confirm":
        return config.targetPath.length > 0;
      default:
        return true;
    }
  };

  const nextStep = async () => {
    const steps: WizardStep[] = ["welcome", "project", "analysis", "mcp", "env", "confirm", "running"];

    // 如果在项目选择步骤，先分析项目
    if (step === "project" && config.targetPath) {
      if (analyzingRef.current || projectAnalysis) {
        return;
      }

      analyzingRef.current = true;
      setAnalyzing(true);
      setError(null);

      try {
        const analysis = await analyzeProject(config.targetPath);
        setProjectAnalysis(analysis);
        const command = await getManualInitCommand(config.targetPath, config);
        setManualCommand(command);
        analyzingRef.current = false;
        setAnalyzing(false);
        setStep("analysis");
        return;
      } catch (err: any) {
        setError(err.toString());
        analyzingRef.current = false;
        setAnalyzing(false);
        return;
      }
    }

    // 其他步骤的正常导航
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const handleOpenTerminal = async () => {
    try {
      // 使用新函数，会在母版目录（skill-manager）打开新终端窗口
      const masterDir = await openInNewTerminal(config.targetPath, config);
      console.log("已在母版目录打开终端:", masterDir);
    } catch (err: any) {
      console.error("Failed to open terminal:", err);
      setError(err.toString());
    }
  };

  const handleSendCommand = async () => {
    try {
      // 将初始化指令自动发送到指定的终端窗口
      const command = await sendInitCommandToTerminal(config.targetPath, config);
      console.log("已发送指令到终端:", command);
      // 显示成功提示
      alert("初始化指令已自动发送到终端窗口！\n\n如果指令没有自动执行，请按 Ctrl+V 手动粘贴。");
    } catch (err: any) {
      console.error("Failed to send command:", err);
      setError(err.toString());
    }
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(manualCommand);
      // 可以添加一个提示
      alert("命令已复制到剪贴板");
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const prevStep = () => {
    const steps: WizardStep[] = ["welcome", "project", "analysis", "mcp", "env", "confirm"];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  // 渲染欢迎页面
  if (step === "welcome") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">欢迎使用项目初始化工具</CardTitle>
            <CardDescription className="text-base mt-2">
              这个向导将引导你完成项目的完整初始化流程
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-semibold">初始化包括以下步骤：</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  检测项目状态
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  配置 MCP 服务器
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  安装核心 Skills
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  配置环境变量
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  初始化知识库
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  生成项目文档
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  配置技能市场
                </li>
              </ul>
            </div>
            <Button onClick={() => setStep("project")} className="w-full" size="lg">
              开始初始化
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染项目路径选择
  if (step === "project") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>选择目标项目</CardTitle>
            <CardDescription>
              选择要初始化的项目目录
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Button onClick={selectProjectPath} variant="outline" className="w-full" disabled={analyzing}>
                <FolderOpen className="w-4 h-4 mr-2" />
                {config.targetPath || "选择项目目录"}
              </Button>
              {config.targetPath && (
                <p className="text-sm text-muted-foreground mt-2">
                  已选择: {config.targetPath}
                </p>
              )}
              {analyzing && (
                <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 mt-2">
                  <Spinner size="sm" />
                  <span>正在调用 Claude Code CLI 分析项目，请稍候...</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button onClick={prevStep} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                上一步
              </Button>
              <Button
                onClick={nextStep}
                disabled={!canProceed() || analyzing}
                className="flex-1"
              >
                {analyzing ? <Spinner size="sm" className="mr-2" /> : null}
                {analyzing ? "分析中..." : "下一步"}
                {!analyzing && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
              {analyzing && (
                <Button
                  onClick={() => {
                    // 强制跳过分析
                    analyzingRef.current = false;
                    setAnalyzing(false);
                    setError("分析已跳过，使用默认配置");
                    // 设置一个默认的分析结果
                    setProjectAnalysis({
                      path: config.targetPath,
                      type: "generic",
                      language: "Unknown",
                      framework: null,
                      packageManager: null,
                      dependencies: [],
                      recommendedSkills: ["web-design-guidelines"],
                    });
                    setStep("analysis");
                  }}
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground"
                >
                  跳过
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染项目分析结果
  if (step === "analysis") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>项目分析结果</CardTitle>
            <CardDescription>
              目标项目的详细分析
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {analyzing ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Spinner size="lg" className="mx-auto mb-4" />
                  <p className="text-muted-foreground">正在分析项目...</p>
                </div>
              </div>
            ) : projectAnalysis ? (
              <div className="space-y-4">
                {/* 项目类型 */}
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Code className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">项目类型</p>
                      <p className="font-semibold">
                        {projectAnalysis.type === "generic" ? "通用项目（空项目）" : projectAnalysis.language}
                      </p>
                    </div>
                  </div>
                  <Badge variant={projectAnalysis.type === "generic" ? "outline" : "default"}>
                    {projectAnalysis.type}
                  </Badge>
                </div>

                {/* 空项目提示 */}
                {projectAnalysis.type === "generic" && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg">
                    <p className="text-sm text-amber-800 dark:text-amber-200 mb-2">
                      💡 <strong>这是空项目或无法识别的项目类型</strong>
                    </p>
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      初始化将创建基础的 AI 辅助开发环境，包括 MCP 服务器配置、核心 Skills 安装等。
                    </p>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-2">
                      👇 点击下方"下一步"按钮继续配置
                    </p>
                  </div>
                )}

                {/* 框架 */}
                {projectAnalysis.framework && (
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Layers className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">框架</p>
                        <p className="font-semibold">{projectAnalysis.framework}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 依赖数量 */}
                {projectAnalysis.dependencies.length > 0 && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">检测到的依赖（前 10 个）</p>
                    <div className="flex flex-wrap gap-2">
                      {projectAnalysis.dependencies.slice(0, 10).map((dep, idx) => (
                        <Badge key={idx} variant="outline">{dep}</Badge>
                      ))}
                      {projectAnalysis.dependencies.length > 10 && (
                        <Badge variant="secondary">+{projectAnalysis.dependencies.length - 10} 更多</Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* 推荐技能 */}
                {projectAnalysis.recommendedSkills.length > 0 && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                      💡 基于项目类型推荐的技能
                    </p>
                    <div className="space-y-1">
                      {projectAnalysis.recommendedSkills.map((skill, idx) => (
                        <p key={idx} className="text-sm text-blue-800 dark:text-blue-200">
                          • {skill}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Alert variant="error">
                分析失败，请返回上一步重试
              </Alert>
            )}

            {/* 手动启动选项 */}
            {projectAnalysis && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <p className="text-sm font-medium mb-3">
                  💻 手动启动 Claude Code CLI
                </p>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={handleOpenTerminal}
                      variant="outline"
                      className="w-full"
                    >
                      <Terminal className="w-4 h-4 mr-2" />
                      打开终端
                    </Button>
                    <Button
                      onClick={handleSendCommand}
                      variant="default"
                      className="w-full"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      发送指令
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    步骤：1. 点击"打开终端" → 2. 等待 Claude Code 启动 → 3. 点击"发送指令"（自动发送到终端窗口）
                  </p>
                  {manualCommand && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">
                        或复制以下命令手动执行：
                      </p>
                      <div className="relative">
                        <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto font-mono">
                          <code>{manualCommand}</code>
                        </pre>
                        <Button
                          onClick={handleCopyCommand}
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={prevStep} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                上一步
              </Button>
              <Button onClick={nextStep} className="flex-1" disabled={analyzing} size="lg">
                下一步：配置 MCP 服务器
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染 MCP 配置
  if (step === "mcp") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>MCP 服务器配置</CardTitle>
            <CardDescription>
              选择要启用的 MCP 服务器
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              {[
                { value: "minimal", label: "最小化", desc: "3 个核心服务器" },
                { value: "all", label: "全部", desc: "10 个服务器" },
                { value: "custom", label: "自定义", desc: "手动选择" },
              ].map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => setConfig({ ...config, mcpMode: mode.value as any })}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    config.mcpMode === mode.value
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{mode.label}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{mode.desc}</p>
                    </div>
                    {config.mcpMode === mode.value && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={prevStep} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                上一步
              </Button>
              <Button onClick={nextStep} className="flex-1">
                下一步
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染环境变量配置
  if (step === "env") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>环境变量配置</CardTitle>
            <CardDescription>
              选择环境变量处理方式
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              {[
                { value: "auto", label: "智能检测", desc: "检测源 .env 并询问" },
                { value: "with", label: "强制复制", desc: "从源复制" },
                { value: "without", label: "仅模板", desc: "只创建 .env.example" },
              ].map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => setConfig({ ...config, envMode: mode.value as any })}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    config.envMode === mode.value
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{mode.label}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{mode.desc}</p>
                    </div>
                    {config.envMode === mode.value && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={prevStep} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                上一步
              </Button>
              <Button onClick={nextStep} className="flex-1">
                下一步
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染确认页面
  if (step === "confirm") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>确认配置</CardTitle>
            <CardDescription>
              请确认以下配置信息
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">目标项目:</span>
                <span className="font-mono">{config.targetPath}</span>
              </div>
              <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">MCP 模式:</span>
                <Badge>{config.mcpMode}</Badge>
              </div>
              <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">环境变量模式:</span>
                <Badge>{config.envMode}</Badge>
              </div>
              <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">安装 Skills:</span>
                <Badge variant={config.installSkills ? "success" : "outline"}>
                  {config.installSkills ? "是" : "否"}
                </Badge>
              </div>
              <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">初始化知识库:</span>
                <Badge variant={config.initMemory ? "success" : "outline"}>
                  {config.initMemory ? "是" : "否"}
                </Badge>
              </div>
            </div>

            {/* 手动启动选项 */}
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm font-medium mb-3">
                💡 或手动启动 Claude Code CLI
              </p>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={handleOpenTerminal}
                    variant="outline"
                    className="w-full"
                  >
                    <Terminal className="w-4 h-4 mr-2" />
                    打开终端
                  </Button>
                  <Button
                    onClick={handleSendCommand}
                    variant="default"
                    className="w-full"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    发送指令
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  步骤：1. 点击"打开终端" → 2. 等待 Claude Code 启动 → 3. 点击"发送指令"
                </p>
                {manualCommand && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      复制命令后在终端中执行：
                    </p>
                    <div className="relative">
                      <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto font-mono max-h-32">
                        <code>{manualCommand}</code>
                      </pre>
                      <Button
                        onClick={handleCopyCommand}
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={prevStep} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回修改
              </Button>
              <Button
                onClick={startInitialization}
                disabled={loading}
                className="flex-1"
                size="lg"
              >
                {loading ? <Spinner size="sm" className="mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                自动开始初始化
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染运行中页面
  if (step === "running") {
    return (
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>正在初始化...</CardTitle>
                <CardDescription>
                  总体进度: {progress?.overallProgress || 0}%
                </CardDescription>
              </div>
              <Button onClick={handleCancel} variant="outline" size="sm">
                <X className="w-4 h-4 mr-2" />
                取消
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 进度条 */}
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress?.overallProgress || 0}%` }}
              />
            </div>

            {/* 阶段列表 */}
            <div className="space-y-2">
              {progress?.phases.map((phase) => (
                <div
                  key={phase.id}
                  className={`p-3 rounded-lg border transition-all ${
                    phase.status === "running"
                      ? "border-primary bg-primary/5"
                      : phase.status === "completed"
                      ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950"
                      : phase.status === "error"
                      ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950"
                      : "border-border bg-muted/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={phase.status === "running" ? "text-primary" : ""}>
                      {PHASE_ICONS[phase.id]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm">{phase.name}</h4>
                        <Badge
                          variant={
                            phase.status === "completed"
                              ? "success"
                              : phase.status === "error"
                              ? "error"
                              : phase.status === "running"
                              ? "default"
                              : "outline"
                          }
                        >
                          {phase.status === "running" && <Spinner size="sm" className="mr-1" />}
                          {phase.status === "completed" && "完成"}
                          {phase.status === "error" && "错误"}
                          {phase.status === "pending" && "等待中"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{phase.description}</p>
                      {phase.logs.length > 0 && (
                        <div className="mt-2 text-xs font-mono bg-black/5 dark:bg-white/5 p-2 rounded max-h-20 overflow-y-auto">
                          {phase.logs[phase.logs.length - 1]}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染完成页面
  if (step === "complete") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl">初始化完成！</CardTitle>
            <CardDescription>
              项目已成功初始化
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {result && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                  <span>已配置 MCP 服务器:</span>
                  <span className="font-semibold">{result.summary.mcpServers}</span>
                </div>
                <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                  <span>已安装 Skills:</span>
                  <span className="font-semibold">{result.summary.skillsInstalled}</span>
                </div>
                <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                  <span>创建文件:</span>
                  <span className="font-semibold">{result.summary.filesCreated.length}</span>
                </div>
                <div className="flex justify-between p-3 bg-muted/50 rounded-lg">
                  <span>耗时:</span>
                  <span className="font-semibold">{(result.summary.duration / 1000).toFixed(2)} 秒</span>
                </div>
              </div>
            )}
            <Button onClick={() => setStep("welcome")} className="w-full">
              初始化另一个项目
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 渲染错误页面
  if (step === "error") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle className="text-2xl">初始化失败</CardTitle>
            <CardDescription>
              遇到错误，请检查以下信息
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert variant="error">
              {error || "未知错误"}
            </Alert>
            {progress && (
              <div className="text-sm text-muted-foreground">
                已完成阶段: {progress.phases.filter((p) => p.status === "completed").length} / {progress.phases.length}
              </div>
            )}
            <div className="flex gap-2">
              <Button onClick={prevStep} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回修改
              </Button>
              <Button onClick={() => setStep("welcome")} variant="outline">
                返回首页
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
