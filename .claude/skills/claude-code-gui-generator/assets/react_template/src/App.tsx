import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

interface UserConfig {
  targetPath: string;
  mcpMode: "full" | "minimal" | "custom";
  envMode: "template" | "copy" | "skip";
  installSkills: boolean;
  skillName: string;
}

function App() {
  const [config, setConfig] = useState<UserConfig>({
    targetPath: "",
    mcpMode: "full",
    envMode: "template",
    installSkills: true,
    skillName: "project-init-boilerplate"
  });

  const [prompt, setPrompt] = useState<string>("");
  const [copied, setCopied] = useState(false);

  // Generate prompt on config change
  useEffect(() => {
    invoke<string>("generate_command", { config })
      .then(setPrompt)
      .catch(console.error);
  }, [config]);

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await invoke("copy_to_clipboard", { text: prompt });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  return (
    <div className="container">
      <h1>Claude Code GUI Generator</h1>

      <div className="grid">
        <div className="config-section">
          <h2>Configuration</h2>

          <div className="form-group">
            <label htmlFor="targetPath">Target Project Path</label>
            <input
              id="targetPath"
              type="text"
              value={config.targetPath}
              onChange={(e) => setConfig({ ...config, targetPath: e.target.value })}
              placeholder="/path/to/project"
            />
          </div>

          <div className="form-group">
            <label htmlFor="mcpMode">MCP Configuration Mode</label>
            <select
              id="mcpMode"
              value={config.mcpMode}
              onChange={(e) => setConfig({ ...config, mcpMode: e.target.value as any })}
            >
              <option value="full">Full</option>
              <option value="minimal">Minimal</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="envMode">Environment Variable Mode</label>
            <select
              id="envMode"
              value={config.envMode}
              onChange={(e) => setConfig({ ...config, envMode: e.target.value as any })}
            >
              <option value="template">Template</option>
              <option value="copy">Copy</option>
              <option value="skip">Skip</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={config.installSkills}
                onChange={(e) => setConfig({ ...config, installSkills: e.target.checked })}
              />
              Install Skills
            </label>
          </div>
        </div>

        <div className="preview-section">
          <h2>Generated Command</h2>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={20}
            placeholder="Generated command will appear here..."
            className="font-mono"
          />

          <div className="actions">
            <button onClick={handleCopy}>
              {copied ? "✓ Copied!" : "Copy Command"}
            </button>
          </div>

          <div className="instructions">
            <h3>Usage Instructions</h3>
            <ol>
              <li>Configure the parameters above</li>
              <li>Click "Copy Command"</li>
              <li>Open Claude Code terminal</li>
              <li>Paste command (Ctrl+V / Cmd+V)</li>
              <li>Wait for Claude Code to execute</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
