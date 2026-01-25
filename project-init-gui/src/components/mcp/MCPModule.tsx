import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import { mcpConfigGet, mcpConfigSet, mcpValidate, MCP_SELECTION, MCP_DESCRIPTIONS, getDefaultConfig } from "@/services/mcp";
import type { MCPInfo, MCPConfig } from "@/types";
import { RefreshCw, Settings } from "lucide-react";

export function MCPModule() {
  const [mcps, setMcps] = useState<MCPInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationResult, setValidationResult] = useState<{ valid: boolean; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<MCPConfig | null>(null);

  useEffect(() => {
    loadMCPs();
  }, []);

  const loadMCPs = async () => {
    setLoading(true);
    setError(null);
    try {
      const [configData] = await Promise.all([
        mcpConfigGet(),
      ]);

      setConfig(configData);

      // Convert config to MCPInfo list
      const mcpList: MCPInfo[] = Object.entries(configData.mcpServers).map(([name, serverConfig]) => ({
        name,
        config: serverConfig,
        enabled: !serverConfig.disabled,
        status: "connected" as const, // Default to connected
        description: MCP_DESCRIPTIONS[name] || "",
      }));

      // Add missing available MCPs
      for (const name of MCP_SELECTION.available) {
        if (!mcpList.find(m => m.name === name)) {
          mcpList.push({
            name,
            config: {},
            enabled: false,
            status: "disconnected" as const,
            description: MCP_DESCRIPTIONS[name] || "",
          });
        }
      }

      setMcps(mcpList);
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setLoading(false);
    }
  };

  const toggleMCP = async (name: string) => {
    const newMcps = mcps.map(mcp =>
      mcp.name === name ? { ...mcp, enabled: !mcp.enabled } : mcp
    );
    setMcps(newMcps);
    setValidationResult(null);
  };

  const applyPreset = async (preset: "all" | "minimal" | "custom") => {
    let servers: string[];
    if (preset === "custom") {
      servers = []; // 全部禁用
    } else {
      servers = MCP_SELECTION[preset];
    }
    const newMcps = mcps.map(mcp => ({
      ...mcp,
      enabled: servers.includes(mcp.name),
    }));
    setMcps(newMcps);
    setValidationResult(null);
  };

  const saveConfig = async () => {
    setSaving(true);
    setError(null);
    try {
      const enabledServers = mcps.filter(m => m.enabled).map(m => m.name);
      const newConfig = getDefaultConfig(enabledServers);
      await mcpConfigSet(newConfig);
      setConfig(newConfig);
      setValidationResult({ valid: true, message: "配置保存成功" });
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setSaving(false);
    }
  };

  const validateConfig = async () => {
    setValidating(true);
    setValidationResult(null);
    try {
      const result = await mcpValidate();
      setValidationResult(result);
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Spinner size="lg" className="mx-auto mb-4" />
            <p className="text-muted-foreground">正在加载 MCP 配置...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                MCP 服务器配置
              </CardTitle>
              <CardDescription className="mt-2">
                为 AI 工作区配置模型上下文协议服务器
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={loadMCPs}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Button variant="outline" onClick={() => applyPreset("all")}>
              全部启用 ({MCP_SELECTION.all.length})
            </Button>
            <Button variant="outline" onClick={() => applyPreset("minimal")}>
              最小化 ({MCP_SELECTION.minimal.length})
            </Button>
            <Button variant="outline" onClick={() => applyPreset("custom")}>
              全部禁用
            </Button>
          </div>
          {validationResult && (
            <Alert variant={validationResult.valid ? "success" : "error"}>
              {validationResult.message}
            </Alert>
          )}
          {error && (
            <Alert variant="error">
              {error}
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* MCP List */}
      <Card>
        <CardHeader>
          <CardTitle>可用服务器</CardTitle>
          <CardDescription>
            切换开关以启用或禁用服务器
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mcps.map((mcp) => (
              <div
                key={mcp.name}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold">{mcp.name}</h3>
                    <Badge variant={mcp.enabled ? "success" : "outline"}>
                      {mcp.enabled ? "已启用" : "已禁用"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{mcp.description}</p>
                  <div className="flex gap-2 mt-2">
                    {mcp.config.command && (
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {mcp.config.command} {mcp.config.args?.join(" ")}
                      </code>
                    )}
                    {mcp.config.url && (
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {mcp.config.type?.toUpperCase()}: {mcp.config.url}
                      </code>
                    )}
                  </div>
                </div>
                <Switch
                  checked={mcp.enabled}
                  onCheckedChange={() => toggleMCP(mcp.name)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Button onClick={saveConfig} disabled={saving}>
              {saving ? <Spinner size="sm" className="mr-2" /> : null}
              {saving ? "保存中..." : "保存配置"}
            </Button>
            <Button variant="outline" onClick={validateConfig} disabled={validating}>
              {validating ? <Spinner size="sm" className="mr-2" /> : null}
              {validating ? "验证中..." : "验证"}
            </Button>
          </div>
          {config && (
            <div className="mt-4 text-sm text-muted-foreground">
              已配置 {Object.keys(config.mcpServers).length} 个服务器
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
