# Skills Market Helper

技能市场助手 - 帮助发现和安装社区 Claude Code Skills。

## 功能

- 📊 获取技能排行榜（12,000+ 技能库）
- 🎯 基于项目类型的智能推荐
- 📦 一键安装社区技能

## 触发短语

- "检查技能市场"
- "推荐 Next.js 技能"
- "安装 web-design-guidelines"

## 脚本说明

### fetch_market.py

从 skills.sh API 获取技能排行榜。

```bash
python scripts/fetch_market.py [--limit N]
```

**输出示例**：
```json
[
  {
    "name": "vercel-react-best-practices",
    "description": "React 性能优化",
    "installs": 50000,
    "topSource": "vercel-labs/agent-skills"
  }
]
```

### recommend.py

基于项目类型推荐技能。

```bash
python scripts/recommend.py <project-type>
```

**项目类型**：`nextjs-app`, `react-app`, `vue-app`, `generic`

**输出示例**：
```json
[
  {
    "name": "vercel-react-best-practices",
    "description": "React 和 Next.js 性能优化指南",
    "category": "Frontend",
    "trigger": "Review performance"
  }
]
```

### install.py

使用 npx add-skill 安装技能。

```bash
python scripts/install.py <skill-name>
```

**输出示例**：
```json
{
  "success": true,
  "skill": "web-design-guidelines",
  "message": "成功安装 web-design-guidelines"
}
```

## 推荐技能映射

| 项目类型 | 推荐技能 |
|---------|---------|
| Next.js | vercel-react-best-practices, web-design-guidelines, vercel-deploy-claimable |
| React | vercel-react-best-practices, web-design-guidelines |
| Vue | web-design-guidelines |
| Go/Python | web-design-guidelines |
| 通用 | web-design-guidelines |

## 错误处理

- API 不可用时使用后备列表
- 网络错误时显示友好提示
- 安装失败时提供手动指令

## 版本

v1.0 - 2026-01-27
