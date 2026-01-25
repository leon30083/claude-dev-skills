import { useState } from "react";
import type { InitConfig, ProjectAnalysis } from "@/types";
import { generateInitPrompt } from "@/services/init";
import { WelcomeStep } from "./WelcomeStep";
import { ProjectStep } from "./ProjectStep";
import { AnalyzeStep } from "./AnalyzeStep";
import { ConfigureStep } from "./ConfigureStep";
import { GenerateStep } from "./GenerateStep";

type WizardStep = "welcome" | "project" | "analyze" | "configure" | "generate";

export function InitWizard() {
  const [step, setStep] = useState<WizardStep>("welcome");
  const [targetPath, setTargetPath] = useState("");
  const [projectAnalysis, setProjectAnalysis] = useState<ProjectAnalysis | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [config, setConfig] = useState<InitConfig>({
    targetPath: "",
    mcpMode: "minimal",
    envMode: "auto",
    installSkills: true,
    initMemory: true,
    selectedSkills: [],
  });
  const [generatedPrompt, setGeneratedPrompt] = useState("");

  const updateConfig = (updates: Partial<InitConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  };

  const handleWelcomeNext = () => {
    setStep("project");
  };

  const handleProjectNext = () => {
    setConfig({ ...config, targetPath });
    setStep("analyze");
  };

  const handleAnalyzeNext = (analysis: ProjectAnalysis, skills: string[]) => {
    setProjectAnalysis(analysis);
    setSelectedSkills(skills);
    updateConfig({ selectedSkills: skills });
    setStep("configure");
  };

  const handleConfigureNext = () => {
    if (!projectAnalysis) return;

    const prompt = generateInitPrompt(config, projectAnalysis);
    setGeneratedPrompt(prompt);
    setStep("generate");
  };

  // Render current step
  if (step === "welcome") {
    return <WelcomeStep onNext={handleWelcomeNext} />;
  }

  if (step === "project") {
    return (
      <ProjectStep
        targetPath={targetPath}
        onPathChange={setTargetPath}
        onNext={handleProjectNext}
        onBack={() => setStep("welcome")}
      />
    );
  }

  if (step === "analyze") {
    return (
      <AnalyzeStep
        targetPath={targetPath}
        onNext={handleAnalyzeNext}
        onBack={() => setStep("project")}
      />
    );
  }

  if (step === "configure") {
    return (
      <ConfigureStep
        projectAnalysis={projectAnalysis!}
        selectedSkills={selectedSkills}
        config={config}
        onChange={updateConfig}
        onNext={handleConfigureNext}
        onBack={() => setStep("analyze")}
      />
    );
  }

  if (step === "generate") {
    return (
      <GenerateStep
        prompt={generatedPrompt}
        onEdit={setGeneratedPrompt}
        onBack={() => setStep("configure")}
      />
    );
  }

  return null;
}
