import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import { getSkillsLeaderboard, getRecommendedSkills, installSkill } from "@/services/skills";
import type { SkillInfo } from "@/types";
import { Trophy, TrendingUp, Download, RefreshCw, Package, ExternalLink, FolderOpen } from "lucide-react";

type Tab = "leaderboard" | "recommended";

export function SkillsMarket() {
  const [tab, setTab] = useState<Tab>("leaderboard");
  const [leaderboard, setLeaderboard] = useState<SkillInfo[]>([]);
  const [recommended, setRecommended] = useState<SkillInfo[]>([]);
  const [projectType, setProjectType] = useState<string>("");
  const [targetPath, setTargetPath] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [installing, setInstalling] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const skills = await getSkillsLeaderboard();
      setLeaderboard(skills);
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setLoading(false);
    }
  };

  const loadRecommended = async () => {
    if (!targetPath) {
      setError("请先选择目标项目目录");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await getRecommendedSkills(targetPath);
      setRecommended(result.skills);
      setProjectType(result.project_type);
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setLoading(false);
    }
  };

  const selectProjectPath = async () => {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        directory: true,
        multiple: false,
        title: "选择目标项目目录",
      });
      if (selected && typeof selected === "string") {
        setTargetPath(selected);
        // 如果在推荐标签页，自动重新加载
        if (tab === "recommended") {
          // 等待状态更新后再加载
          setTimeout(() => {
            // 临时保存路径用于加载
            const tempPath = selected;
            setLoading(true);
            getRecommendedSkills(tempPath).then(result => {
              setRecommended(result.skills);
              setProjectType(result.project_type);
              setLoading(false);
            }).catch(err => {
              setError(err.toString());
              setLoading(false);
            });
          }, 100);
        }
      }
    } catch (err) {
      console.error("Failed to open directory dialog:", err);
    }
  };

  const handleInstall = async (skillName: string) => {
    setInstalling(skillName);
    setError(null);
    setSuccess(null);
    try {
      const result = await installSkill(skillName);
      setSuccess(result);
      // 刷新当前标签页
      if (tab === "leaderboard") {
        await loadLeaderboard();
      } else {
        await loadRecommended();
      }
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setInstalling(null);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Frontend": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "Deployment": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "Development": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "MCP": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "Initialization": return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const renderSkillCard = (skill: SkillInfo, index?: number) => (
    <div
      key={skill.name}
      className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {index !== undefined && (
              <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
            )}
            <h3 className="font-semibold text-lg">{skill.name}</h3>
            <Badge className={getCategoryColor(skill.category)}>
              {skill.category}
            </Badge>
            {skill.installed && (
              <Badge variant="success">已安装</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-3">{skill.description}</p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Download className="w-3 h-3" />
              <span>{skill.installs.toLocaleString()} 安装</span>
            </div>
            <div className="flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              <span>{skill.source}</span>
            </div>
          </div>
        </div>
        <Button
          onClick={() => handleInstall(skill.name)}
          disabled={installing === skill.name || skill.installed}
          size="sm"
        >
          {installing === skill.name ? (
            <>
              <Spinner size="sm" className="mr-2" />
              安装中...
            </>
          ) : skill.installed ? (
            "已安装"
          ) : (
            "安装"
          )}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  技能市场
                </CardTitle>
                <CardDescription className="mt-2">
                  从社区发现和安装 Claude Skills
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={tab === "leaderboard" ? loadLeaderboard : loadRecommended}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                刷新
              </Button>
            </div>
            {/* Target Path Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">目标项目目录</label>
              <div className="flex gap-2">
                <Button
                  onClick={selectProjectPath}
                  variant="outline"
                  className="flex-1"
                >
                  <FolderOpen className="w-4 h-4 mr-2" />
                  {targetPath || "选择项目目录"}
                </Button>
                {targetPath && (
                  <Button
                    onClick={() => setTargetPath("")}
                    variant="outline"
                    size="sm"
                  >
                    清除
                  </Button>
                )}
              </div>
              {targetPath && (
                <p className="text-xs text-muted-foreground">
                  当前选择: {targetPath}
                </p>
              )}
              {!targetPath && tab === "recommended" && (
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  ⚠️ 推荐技能需要先选择目标项目目录
                </p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2">
        <Button
          variant={tab === "leaderboard" ? "default" : "outline"}
          onClick={() => {
            setTab("leaderboard");
            loadLeaderboard();
          }}
        >
          <Trophy className="w-4 h-4 mr-2" />
          排行榜
        </Button>
        <Button
          variant={tab === "recommended" ? "default" : "outline"}
          onClick={() => {
            setTab("recommended");
            loadRecommended();
          }}
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          为你推荐
        </Button>
      </div>

      {/* Content */}
      {tab === "leaderboard" && (
        <Card>
          <CardHeader>
            <CardTitle>热门技能</CardTitle>
            <CardDescription>
              社区中最受欢迎的 Skills
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Spinner size="lg" className="mx-auto mb-4" />
                  <p className="text-muted-foreground">正在加载排行榜...</p>
                </div>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>暂无数据</p>
                <Button onClick={loadLeaderboard} variant="outline" className="mt-4">
                  重新加载
                </Button>
              </div>
            ) : (
              <>
                {leaderboard[0]?.source === "Popular" && (
                  <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      💡 <strong>提示：</strong>Skills.sh API 暂时不可用，当前显示的是推荐技能列表。
                    </p>
                  </div>
                )}
                <div className="space-y-3">
                  {leaderboard.map((skill, index) => renderSkillCard(skill, index))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "recommended" && (
        <Card>
          <CardHeader>
            <CardTitle>推荐技能</CardTitle>
            <CardDescription>
              {projectType ? `基于项目类型 "${projectType}" 的推荐` : "基于项目类型的推荐"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Spinner size="lg" className="mx-auto mb-4" />
                  <p className="text-muted-foreground">正在分析项目...</p>
                </div>
              </div>
            ) : recommended.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>暂无推荐</p>
                <Button onClick={loadRecommended} variant="outline" className="mt-4">
                  重新加载
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recommended.map((skill) => renderSkillCard(skill))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
