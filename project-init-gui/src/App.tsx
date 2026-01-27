import { useState } from "react";
import { MCPModule } from "./components/mcp/MCPModule";
import { EnvModule } from "./components/env/EnvModule";
import { InitWizard } from "./components/wizard/InitWizard";
import { SkillsMarket } from "./components/skills/SkillsMarket";
import { cn } from "./lib/utils";

type AppMode = "wizard" | "mcp" | "env" | "skills";

function App() {
  const [mode, setMode] = useState<AppMode>("wizard");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            项目初始化工具
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            图形化项目初始化配置界面
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mx-auto max-w-4xl mb-6">
          <div className="flex justify-center gap-2 p-1 bg-muted rounded-lg flex-wrap">
            <button
              onClick={() => setMode("wizard")}
              className={cn(
                "px-4 py-2 rounded-md font-medium transition-colors",
                mode === "wizard"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              🚀 初始化向导
            </button>
            <button
              onClick={() => setMode("mcp")}
              className={cn(
                "px-4 py-2 rounded-md font-medium transition-colors",
                mode === "mcp"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              ⚙️ MCP 配置
            </button>
            <button
              onClick={() => setMode("env")}
              className={cn(
                "px-4 py-2 rounded-md font-medium transition-colors",
                mode === "env"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              🔧 环境变量
            </button>
            <button
              onClick={() => setMode("skills")}
              className={cn(
                "px-4 py-2 rounded-md font-medium transition-colors",
                mode === "skills"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              📦 技能市场
            </button>
          </div>
        </div>

        {/* Content */}
        <div>
          <div style={{ display: mode === "wizard" ? "block" : "none" }}>
            <InitWizard />
          </div>
          <div style={{ display: mode === "mcp" ? "block" : "none" }}>
            <MCPModule />
          </div>
          <div style={{ display: mode === "env" ? "block" : "none" }}>
            <EnvModule />
          </div>
          <div style={{ display: mode === "skills" ? "block" : "none" }}>
            <SkillsMarket />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
