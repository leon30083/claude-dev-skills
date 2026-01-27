#!/bin/bash
# scripts/install-everything.sh
# everything-claude-code 集成安装脚本

set -e

echo "=========================================="
echo "everything-claude-code 集成安装"
echo "=========================================="

# 1. 检测现有配置
if [ -d ".claude/agents" ]; then
  echo "⚠️  检测到已存在的 agents 目录，将进行备份"
  mv .claude/agents .claude/agents.backup.$(date +%Y%m%d_%H%M%S)
fi

# 2. 创建目录结构
echo "📁 创建目录结构..."
mkdir -p .claude/agents
mkdir -p .claude/commands
mkdir -p .claude/rules
mkdir -p .claude/hooks/scripts
mkdir -p .claude/contexts

# 3. 复制组件
echo "📋 复制 agents..."
cp everything/agents/*.md .claude/agents/

echo "📋 复制 commands..."
cp everything/commands/*.md .claude/commands/

echo "📋 复制 rules..."
cp everything/rules/*.md .claude/rules/

echo "📋 复制 skills..."
cp -r everything/skills/* .claude/skills/

echo "📋 复制 contexts..."
cp everything/contexts/*.md .claude/contexts/

echo "📋 复制 hooks..."
cp everything/hooks/hooks.json .claude/hooks/
mkdir -p .claude/hooks/scripts
cp -r everything/scripts/hooks/* .claude/hooks/scripts/

# 4. 合并 MCP 配置
echo "⚙️  合并 MCP 配置..."
./scripts/merge-mcp-config.sh

# 5. 更新 .env.example
echo "📝 更新环境变量模板..."
if ! grep -q "FIRECRAWL_API_KEY" .env.example; then
  echo "FIRECRAWL_API_KEY=your_firecrawl_key_here" >> .env.example
fi

if ! grep -q "SUPABASE_PROJECT_REF" .env.example; then
  echo "SUPABASE_PROJECT_REF=your_supabase_project_ref" >> .env.example
fi

if ! grep -q "VERCEL_TOKEN" .env.example; then
  echo "VERCEL_TOKEN=your_vercel_token_here" >> .env.example
fi

if ! grep -q "RAILWAY_TOKEN" .env.example; then
  echo "RAILWAY_TOKEN=your_railway_token_here" >> .env.example
fi

# 6. 验证安装
echo "🔍 验证安装..."
if [ -f ".claude/agents/planner.md" ] && \
   [ -f ".claude/commands/plan.md" ] && \
   [ -f ".claude/hooks/hooks.json" ]; then
  echo "✅ 安装成功！"
else
  echo "❌ 安装失败，请检查文件"
  exit 1
fi

echo "=========================================="
echo "📚 使用指南"
echo "=========================================="
echo "Agents: 使用 /orchestrate 或直接调用特定 agent"
echo "Commands: 使用 /plan, /tdd, /code-review 等"
echo "文档: 查看 docs/EVERYTHING_GUIDE.md"
echo "=========================================="
