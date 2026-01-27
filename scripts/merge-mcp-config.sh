#!/bin/bash
# scripts/merge-mcp-config.sh
# MCP 配置合并脚本

set -e

BACKUP_FILE=".claude/mcp_config.json.backup.$(date +%Y%m%d_%H%M%S)"

# 备份现有配置
echo "📦 备份现有配置到 $BACKUP_FILE"
cp .claude/mcp_config.json "$BACKUP_FILE"

# 使用 jq 合并配置（如果可用）
if command -v jq &> /dev/null; then
  echo "🔧 使用 jq 合并配置..."
  jq -s '.[0].mcpServers * .[1].mcpServers | {mcpServers: .}' \
    .claude/mcp_config.json \
    everything/mcp-configs/mcp-servers.json \
    > .claude/mcp_config.json.merged
  mv .claude/mcp_config.json.merged .claude/mcp_config.json
else
  echo "⚠️  jq 未安装，请手动合并 MCP 配置"
  echo "📂 配置文件："
  echo "   - 现有: .claude/mcp_config.json"
  echo "   - 新增: everything/mcp-configs/mcp-servers.json"
fi

echo "✅ MCP 配置合并完成"
