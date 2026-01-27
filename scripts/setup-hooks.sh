#!/bin/bash
# scripts/setup-hooks.sh
# Hooks 配置脚本

set -e

echo "=========================================="
echo "配置 Hooks 自动化"
echo "=========================================="

# 1. 检查 hooks.json
if [ ! -f ".claude/hooks/hooks.json" ]; then
  echo "❌ hooks.json 不存在，请先运行 install-everything.sh"
  exit 1
fi

# 2. 修改文档限制 hook
echo "📝 更新文档限制 hook..."
# 文档限制 hook 已在 install-everything.sh 中修改

# 3. 安装 Node.js 依赖（如果需要）
if [ -f ".claude/hooks/scripts/package.json" ]; then
  echo "📦 安装 Node.js 依赖..."
  cd .claude/hooks/scripts
  npm install
  cd ../../../..
fi

# 4. 测试 hooks
echo "🧪 测试 hooks..."
node .claude/hooks/scripts/session-start.js

echo "✅ Hooks 配置完成"
