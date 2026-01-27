import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { copyToClipboard } from "@/services/init";
import {
  Copy,
  CheckCircle2,
  Terminal,
  ExternalLink,
} from "lucide-react";

interface GenerateStepProps {
  prompt: string;
  onEdit: (prompt: string) => void;
  onBack: () => void;
}

export function GenerateStep({ prompt, onEdit, onBack }: GenerateStepProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>生成的 Claude Code 指令</CardTitle>
          <CardDescription>
            复制此指令到 Claude Code 终端执行
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Instructions */}
          <Alert variant="info">
            <div className="space-y-2 text-sm">
              <p className="font-medium">使用步骤：</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>点击下方"复制到剪贴板"按钮</li>
                <li>打开 Claude Code 终端（或使用 IDE 集成）</li>
                <li>粘贴指令（Ctrl+V）并执行</li>
                <li>观察 Claude Code 的执行过程</li>
              </ol>
            </div>
          </Alert>

          {/* Prompt Display */}
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => onEdit(e.target.value)}
              rows={15}
              className="w-full p-4 font-mono text-sm bg-muted border rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="生成的指令将显示在这里..."
            />
            <Button
              onClick={handleCopy}
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1" />
                  复制
                </>
              )}
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <Button onClick={handleCopy} variant="default" className="col-span-2">
              <Copy className="w-4 h-4 mr-2" />
              复制到剪贴板
            </Button>
            <Button
              onClick={() => window.open("https://docs.anthropic.com/claude-code", "_blank")}
              variant="outline"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              查看文档
            </Button>
          </div>

          {/* Alternative Method */}
          <div className="p-4 bg-muted/50 rounded-lg border">
            <p className="text-sm font-medium mb-2 flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              或者使用 IDE 集成
            </p>
            <p className="text-xs text-muted-foreground">
              如果你在 VS Code / Cursor 中使用 Claude Code 扩展，可以直接打开集成终端并粘贴指令。
            </p>
          </div>

          {/* Navigation */}
          <div className="flex gap-2">
            <Button onClick={onBack} variant="outline">
              返回修改配置
            </Button>
            <Button
              onClick={() => {
                // Reset to welcome
                window.location.reload();
              }}
              variant="outline"
              className="ml-auto"
            >
              初始化另一个项目
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
