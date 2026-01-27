import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FolderOpen,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface ProjectStepProps {
  targetPath: string;
  onPathChange: (path: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ProjectStep({ targetPath, onPathChange, onNext, onBack }: ProjectStepProps) {
  const selectProjectPath = async () => {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        directory: true,
        multiple: false,
        title: "选择目标项目目录",
      });
      if (selected && typeof selected === "string") {
        onPathChange(selected);
      }
    } catch (err) {
      console.error("Failed to open directory dialog:", err);
    }
  };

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
            <Button onClick={selectProjectPath} variant="outline" className="w-full">
              <FolderOpen className="w-4 h-4 mr-2" />
              {targetPath || "选择项目目录"}
            </Button>
            {targetPath && (
              <p className="text-sm text-muted-foreground mt-2">
                已选择: {targetPath}
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <Button onClick={onBack} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              上一步
            </Button>
            <Button
              onClick={onNext}
              disabled={!targetPath}
              className="flex-1"
            >
              下一步：分析项目
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
