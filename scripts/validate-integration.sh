#!/bin/bash
# scripts/validate-integration.sh
# 集成验证脚本

echo "=========================================="
echo "验证 everything-claude-code 集成"
echo "=========================================="

ERRORS=0

# 检查目录
echo "📁 检查目录结构..."
for dir in .claude/agents .claude/commands .claude/rules .claude/hooks .claude/contexts; do
  if [ -d "$dir" ]; then
    echo "  ✅ $dir"
  else
    echo "  ❌ $dir 缺失"
    ERRORS=$((ERRORS + 1))
  fi
done

# 检查关键文件
echo "📄 检查关键文件..."
for file in \
  .claude/agents/planner.md \
  .claude/commands/plan.md \
  .claude/rules/coding-style.md \
  .claude/hooks/hooks.json \
  .claude/contexts/dev.md
do
  if [ -f "$file" ]; then
    echo "  ✅ $file"
  else
    echo "  ❌ $file 缺失"
    ERRORS=$((ERRORS + 1))
  fi
done

# 检查 skills
echo "🎯 检查 skills..."
for skill in \
  .claude/skills/coding-standards \
  .claude/skills/tdd-workflow \
  .claude/skills/security-review
do
  if [ -d "$skill" ] && [ -f "$skill/SKILL.md" ]; then
    echo "  ✅ $(basename $skill)"
  else
    echo "  ❌ $(basename $skill) 缺失或不完整"
    ERRORS=$((ERRORS + 1))
  fi
done

# 检查 MCP 配置
echo "⚙️  检查 MCP 配置..."
if grep -q "firecrawl" .claude/mcp_config.json; then
  echo "  ✅ firecrawl 已添加"
else
  echo "  ⚠️  firecrawl 未添加（可选）"
fi

# 检查文档
echo "📚 检查文档..."
for doc in \
  docs/EVERYTHING_GUIDE.md \
  docs/TDD_VIBE_CODING.md \
  docs/AGENTS_COMMANDS.md \
  docs/HOOKS_GUIDE.md
do
  if [ -f "$doc" ]; then
    echo "  ✅ $(basename $doc)"
  else
    echo "  ⚠️  $(basename $doc) 缺失（可选）"
  fi
done

echo "=========================================="
if [ $ERRORS -eq 0 ]; then
  echo "✅ 验证通过！"
  exit 0
else
  echo "❌ 发现 $ERRORS 个问题"
  exit 1
fi
