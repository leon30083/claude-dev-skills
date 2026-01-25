import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FolderOpen,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface WelcomeStepProps {
  onNext: () => void;
}

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">欢迎使用项目初始化工具</CardTitle>
          <CardDescription className="text-base mt-2">
            生成定制的 Claude Code 初始化指令
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Features */}
          <div className="space-y-3">
            <h3 className="font-semibold">工具特性：</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                AI 驱动的项目分析（检测框架和依赖）
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                智能技能推荐（基于项目类型）
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                灵活的 MCP 和环境变量配置
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                生成结构化指令（手动粘贴执行）
              </li>
            </ul>
          </div>

          {/* New Flow */}
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <h3 className="font-semibold text-sm mb-2">新工作流程：</h3>
            <ol className="space-y-1 text-xs text-muted-foreground">
              <li>1. 选择目标项目目录</li>
              <li>2. 查看分析结果和推荐技能</li>
              <li>3. 配置 MCP、环境变量和知识库</li>
              <li>4. 生成指令并复制到 Claude Code</li>
            </ol>
          </div>

          {/* CTA */}
          <Button onClick={onNext} className="w-full" size="lg">
            <FolderOpen className="w-4 h-4 mr-2" />
            开始初始化
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          {/* Note */}
          <p className="text-xs text-center text-muted-foreground">
            此工具生成指令，需要在 Claude Code 终端手动执行
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
