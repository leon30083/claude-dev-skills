---
name: skills-market-helper
description: "技能市场助手。搜索、推荐和安装社区 Claude Code Skills（12,000+ 技能库）。触发短语：'检查技能市场', '推荐 React 技能', '安装 vercel-react-best-practices'"
---

# Skills Market Helper v1.0

智能技能市场助手 - 帮助发现和安装社区 Claude Code Skills。

## 功能

1. **获取排行榜**：从 skills.sh API 获取热门技能
2. **智能推荐**：基于项目类型推荐相关技能
3. **安装技能**：使用 npx add-skill 安装

## 触发短语

- "检查技能市场"
- "推荐 [Next.js/React/Vue] 技能"
- "安装 [skill-name] 技能"
- "显示技能排行榜"
- "skills market leaderboard"

## 使用示例

```
用户：推荐 Next.js 项目的技能
AI：[调用 skills-market-helper]
     推荐以下技能：
     1. vercel-react-best-practices - React 性能优化
     2. web-design-guidelines - UI/UX 审查
     3. vercel-deploy-claimable - 一键部署
```

## 项目类型映射

| 项目类型 | 推荐技能 |
|---------|---------|
| Next.js | vercel-react-best-practices, web-design-guidelines, vercel-deploy-claimable |
| React | vercel-react-best-practices, web-design-guidelines |
| Vue | web-design-guidelines |
| Go/Python/通用 | web-design-guidelines |

## 工作流程

### 1. 获取排行榜

```bash
# 调用 scripts/fetch_market.py
python scripts/fetch_market.py
```

### 2. 获取推荐

```bash
# 调用 scripts/recommend.py
python scripts/recommend.py <project-type>
```

### 3. 安装技能

```bash
# 调用 scripts/install.py
python scripts/install.py <skill-name>
```

## 错误处理

- API 不可用时使用后备列表
- 网络错误时显示友好提示
- 安装失败时提供手动指令

## 版本历史

- **v1.0** (2026-01-27): 初始版本
  - 技能排行榜获取
  - 基于项目类型的智能推荐
  - 一键安装功能

## References

- `scripts/fetch_market.py` - API 调用脚本
- `scripts/recommend.py` - 推荐逻辑
- `scripts/install.py` - 安装脚本

---

**最后更新**: 2026-01-27
**版本**: v1.0
