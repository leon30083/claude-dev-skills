import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { InitConfig, ProjectAnalysis } from "@/types";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Settings,
  FileText,
  Database,
  Package,
} from "lucide-react";

interface ConfigureStepProps {
  projectAnalysis: ProjectAnalysis;
  selectedSkills: string[];
  config: InitConfig;
  onChange: (updates: Partial<InitConfig>) => void;
  onNext: () => void;
  onBack: () => void;
}

const MCP_MODES = [
  { value: "minimal" as const, label: "最小化", desc: "3 个核心服务器" },
  { value: "all" as const, label: "全部", desc: "10 个服务器" },
  { value: "custom" as const, label: "自定义", desc: "手动选择" },
];

const ENV_MODES = [
  { value: "auto" as const, label: "智能检测", desc: "检测源 .env 并询问" },
  { value: "with" as const, label: "强制复制", desc: "从源复制" },
  { value: "without" as const, label: "仅模板", desc: "只创建 .env.example" },
];

export function ConfigureStep({
  projectAnalysis,
  selectedSkills,
  config,
  onChange,
  onNext,
  onBack,
}: ConfigureStepProps) {
  const mcpCount = config.mcpMode === "minimal" ? 3 : config.mcpMode === "all" ? 10 : 0;

  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>配置参数</CardTitle>
          <CardDescription>
            配置 MCP、环境变量和知识库选项
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Selected Skills Summary */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">已选技能</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {selectedSkills.length} 个技能
              {selectedSkills.length > 0 && (
                <span className="ml-2 text-xs">
                  ({selectedSkills.slice(0, 3).join(", ")}
                  {selectedSkills.length > 3 ? "..." : ""})
                </span>
              )}
            </p>
          </div>

          {/* MCP Mode Selection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">MCP 服务器配置</h3>
            </div>
            {MCP_MODES.map((mode) => (
              <button
                key={mode.value}
                onClick={() => onChange({ mcpMode: mode.value })}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  config.mcpMode === mode.value
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border hover:bg-accent/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{mode.label}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{mode.desc}</p>
                  </div>
                  {config.mcpMode === mode.value && (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Environment Mode Selection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">环境变量配置</h3>
            </div>
            {ENV_MODES.map((mode) => (
              <button
                key={mode.value}
                onClick={() => onChange({ envMode: mode.value })}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  config.envMode === mode.value
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border hover:bg-accent/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{mode.label}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{mode.desc}</p>
                  </div>
                  {config.envMode === mode.value && (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Memory Toggle */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">知识库初始化</h3>
            </div>
            <button
              onClick={() => onChange({ initMemory: !config.initMemory })}
              className={`w-full text-left p-4 rounded-lg border transition-all ${
                config.initMemory
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border hover:bg-accent/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">Memory MCP 知识库</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {config.initMemory
                      ? "初始化知识库，存储项目实体和关系"
                      : "跳过知识库初始化"}
                  </p>
                </div>
                {config.initMemory && (
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                )}
              </div>
            </button>
          </div>

          {/* Summary Box */}
          <div className="p-4 bg-muted/50 rounded-lg border">
            <h3 className="font-semibold text-sm mb-3">配置摘要</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">项目类型:</span>
                <Badge>{projectAnalysis.projectType}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">技能数量:</span>
                <span className="font-medium">{selectedSkills.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">MCP 模式:</span>
                <Badge>{config.mcpMode}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">服务器数:</span>
                <span className="font-medium">{mcpCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">环境变量:</span>
                <Badge>{config.envMode}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">知识库:</span>
                <Badge variant={config.initMemory ? "success" : "outline"}>
                  {config.initMemory ? "是" : "否"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-2">
            <Button onClick={onBack} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              上一步
            </Button>
            <Button onClick={onNext} className="flex-1">
              生成指令
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
