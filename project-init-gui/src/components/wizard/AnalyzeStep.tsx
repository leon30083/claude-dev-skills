import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { copyToClipboard } from "@/services/init";
import type { ProjectAnalysis, SkillInfo } from "@/types";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  CheckCircle2,
  Code,
  Layers,
  Terminal,
  ClipboardPaste,
} from "lucide-react";

interface AnalyzeStepProps {
  targetPath: string;
  onNext: (analysis: ProjectAnalysis, selectedSkills: string[]) => void;
  onBack: () => void;
}

// Generate Claude Code CLI instruction for project analysis
function generateAnalyzeCommand(targetPath: string): string {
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

// Parse Claude Code output to extract analysis
function parseAnalysisOutput(output: string, targetPath: string): ProjectAnalysis | null {
  try {
    // Try to parse as JSON first
    const jsonMatch = output.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        path: parsed.path || targetPath,
        projectType: parsed.projectType || parsed.type || "generic",
        language: parsed.language || "Unknown",
        framework: parsed.framework || undefined,
        dependencies: parsed.dependencies || [],
        recommendedSkills: parsed.recommendedSkills || [], // Use Claude Code's recommendations
        additionalInfo: parsed,
      };
    }
  } catch (e) {
    // Fallback: extract info from text
    const lines = output.split("\n");
    const result: ProjectAnalysis = {
      path: targetPath,
      projectType: "generic",
      language: "Unknown",
      framework: undefined,
      dependencies: [],
      recommendedSkills: [], // Will use fallback recommendations
    };

    for (const line of lines) {
      if (line.toLowerCase().includes("项目类型") || line.toLowerCase().includes("project type")) {
        result.projectType = line.split(/:|：/).pop()?.trim() || "generic";
      }
      if (line.toLowerCase().includes("语言") || line.toLowerCase().includes("language")) {
        result.language = line.split(/:|：/).pop()?.trim() || "Unknown";
      }
      if (line.toLowerCase().includes("框架") || line.toLowerCase().includes("framework")) {
        result.framework = line.split(/:|：/).pop()?.trim();
      }
    }

    return result;
  }
  return null;
}

export function AnalyzeStep({ targetPath, onNext, onBack }: AnalyzeStepProps) {
  const [step, setStep] = useState<"command" | "waiting" | "result">("command");
  const command = generateAnalyzeCommand(targetPath);
  const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [manualInput, setManualInput] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleParseOutput = () => {
    const parsed = parseAnalysisOutput(manualInput, targetPath);
    if (parsed) {
      setAnalysis(parsed);
      // Use Claude Code's recommendations if available, otherwise use fallback
      if (parsed.recommendedSkills && parsed.recommendedSkills.length > 0) {
        setSelectedSkills(parsed.recommendedSkills.map((s: SkillInfo) => s.name));
      } else {
        // Fallback to default recommendations based on project type
        const defaults = getFallbackRecommendedSkills(parsed.projectType);
        setSelectedSkills(defaults);
        // Add fallback skills to analysis for display
        parsed.recommendedSkills = defaults.map(name => ({
          name,
          description: getFallbackSkillDescription(name),
          installs: 0,
          source: "Fallback",
          category: "General",
          installed: false,
        }));
      }
      setStep("result");
    }
  };

  const handleSkip = () => {
    const fallbackSkills = ["web-design-guidelines"];
    setAnalysis({
      path: targetPath,
      projectType: "generic",
      language: "Unknown",
      framework: undefined,
      dependencies: [],
      recommendedSkills: fallbackSkills.map(name => ({
        name,
        description: getFallbackSkillDescription(name),
        installs: 0,
        source: "Fallback",
        category: "General",
        installed: false,
      })),
    });
    setSelectedSkills(fallbackSkills);
    setStep("result");
  };

  // Step 1: Show command
  if (step === "command") {
    return (
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-primary" />
              分析项目
            </CardTitle>
            <CardDescription>
              复制指令到 Claude Code 执行，然后粘贴结果
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert variant="info">
              <div className="space-y-2 text-sm">
                <p className="font-medium">步骤：</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>复制下方指令</li>
                  <li>在 Claude Code 终端执行（Ctrl+V）</li>
                  <li>复制 Claude Code 的输出结果</li>
                  <li>粘贴到下方的输入框</li>
                </ol>
              </div>
            </Alert>

            <div className="space-y-3">
              <label className="text-sm font-medium">Claude Code 指令：</label>
              <div className="relative">
                <pre className="w-full p-4 font-mono text-sm bg-muted border rounded-lg">
                  <code>{command}</code>
                </pre>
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
            </div>

            <Button onClick={() => setStep("waiting")} className="w-full">
              <ClipboardPaste className="w-4 h-4 mr-2" />
              我已执行，现在粘贴结果
            </Button>

            <Button onClick={handleSkip} variant="ghost" className="w-full">
              跳过分析，使用默认配置
            </Button>

            <Button onClick={onBack} variant="outline" className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Step 2: Waiting for output
  if (step === "waiting") {
    return (
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>粘贴分析结果</CardTitle>
            <CardDescription>
              粘贴 Claude Code 的输出
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium">
                <ClipboardPaste className="w-4 h-4 inline mr-2" />
                粘贴 Claude Code 输出：
              </label>
              <textarea
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                rows={10}
                className="w-full p-4 font-mono text-sm bg-muted border rounded-lg resize-y"
                placeholder="粘贴 Claude Code 的输出结果，可以是 JSON 或纯文本..."
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={onBack} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回
              </Button>
              <Button
                onClick={handleParseOutput}
                disabled={!manualInput.trim()}
                className="flex-1"
              >
                解析结果
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Step 3: Show result + skill selection
  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>分析结果</CardTitle>
          <CardDescription>
            确认分析结果并选择要安装的 Skills
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Project Info */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">项目信息</h3>
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Code className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">项目类型</p>
                  <p className="font-semibold">{analysis?.projectType}</p>
                </div>
              </div>
              <Badge>{analysis?.projectType}</Badge>
            </div>
            {analysis?.framework && (
              <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                <Layers className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">框架</p>
                  <p className="font-semibold">{analysis.framework}</p>
                </div>
              </div>
            )}
          </div>

          {/* Recommended Skills */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">
              推荐技能 ({selectedSkills.length})
              {analysis?.recommendedSkills && analysis.recommendedSkills.length > 0 && (
                <span className="text-muted-foreground font-normal ml-2">
                  (来自 skills-market-helper)
                </span>
              )}
            </h3>
            <div className="space-y-2">
              {(analysis?.recommendedSkills?.length > 0
                ? analysis.recommendedSkills
                : getFallbackRecommendedSkillsList(analysis?.projectType || "generic")
              ).map((skill) => (
                <button
                  key={skill.name}
                  onClick={() => {
                    setSelectedSkills((prev) =>
                      prev.includes(skill.name)
                        ? prev.filter((s) => s !== skill.name)
                        : [...prev, skill.name]
                    );
                  }}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    selectedSkills.includes(skill.name)
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{skill.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{skill.description}</p>
                      {skill.category && (
                        <Badge variant="outline" className="mt-2 text-xs">
                          {skill.category}
                        </Badge>
                      )}
                    </div>
                    {selectedSkills.includes(skill.name) && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => setStep("command")} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              重新分析
            </Button>
            <Button
              onClick={() => onNext(analysis!, selectedSkills)}
              className="flex-1"
            >
              下一步：配置参数
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Fallback helper functions (used when Claude Code doesn't provide recommendations)
function getFallbackRecommendedSkills(projectType: string): string[] {
  const map: Record<string, string[]> = {
    nextjs: ["vercel-react-best-practices", "web-design-guidelines", "vercel-deploy-claimable"],
    react: ["vercel-react-best-practices", "web-design-guidelines"],
    vue: ["web-design-guidelines"],
    generic: ["web-design-guidelines"],
  };
  return map[projectType] || map.generic;
}

function getFallbackSkillDescription(skillName: string): string {
  const descriptions: Record<string, string> = {
    "vercel-react-best-practices": "React and Next.js performance optimization guidelines from Vercel Engineering",
    "web-design-guidelines": "Review UI code for Web Interface Guidelines compliance",
    "vercel-deploy-claimable": "One-click deploy to Vercel platform",
  };
  return descriptions[skillName] || "Community Skill";
}

function getFallbackRecommendedSkillsList(projectType: string): SkillInfo[] {
  const skills = getFallbackRecommendedSkills(projectType);
  return skills.map((name) => ({
    name,
    description: getFallbackSkillDescription(name),
    installs: 0,
    source: "Fallback",
    category: "General",
    installed: false,
  }));
}
