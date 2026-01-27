# GLM MCP Helper Skill

帮助用户配置和使用智谱GLM的4个MCP服务器。

## 包含的MCP服务器

| MCP Server | 用途 | 类型 |
|------------|------|------|
| ZRead | GitHub仓库搜索、结构分析、代码读取 | Remote HTTP |
| Web Search Prime | 网络搜索和实时信息获取 | Remote HTTP |
| Web Reader | 网页内容提取和结构化数据 | Remote HTTP |
| Visual Understanding | 图像分析和视频理解(GLM-4.6V) | Local (npx) |

## 使用示例

```
用户: "如何配置GLM的联网搜索MCP?"
用户: "帮我排查ZRead MCP连接失败的问题"
用户: "Visual Understanding MCP需要什么环境?"
用户: "Web Search和Web Reader的配额是多少?"
```

## 文件结构

```
glm-mcp-helper/
├── SKILL.md                    # 技能主文件
├── README.md                   # 本文件
└── references/                 # 详细配置文档
    ├── zread-mcp.md           # 开源仓库MCP完整文档
    ├── web-search-mcp.md      # 联网搜索MCP完整文档
    ├── web-reader-mcp.md      # 网页读取MCP完整文档
    └── visual-understanding-mcp.md  # 视觉理解MCP完整文档
```

## 快速配置命令

### Claude Code 一键安装

```bash
# ZRead (GitHub仓库)
claude mcp add -s user -t http zread https://open.bigmodel.cn/api/mcp/zread/mcp --header "Authorization: Bearer YOUR_API_KEY"

# Web Search Prime
claude mcp add -s user -t http web-search-prime https://open.bigmodel.cn/api/mcp/web_search_prime/mcp --header "Authorization: Bearer YOUR_API_KEY"

# Web Reader
claude mcp add -s user -t http web-reader https://open.bigmodel.cn/api/mcp/web_reader/mcp --header "Authorization: Bearer YOUR_API_KEY"

# Visual Understanding (需要 Node.js 18+)
claude mcp add -s user zai-mcp-server --env Z_AI_API_KEY=YOUR_API_KEY -- npx -y "@z_ai/mcp-server"
```

## 配额说明

| 套餐 | Web Search + Web Reader | Visual Understanding |
|------|-------------------------|---------------------|
| Lite | 100次/月 | 5小时prompt池 |
| Pro | 1,000次/月 | 5小时prompt池 |
| Max | 4,000次/月 | 5小时prompt池 |

## 前置条件

1. [智谱开放平台](https://open.bigmodel.cn/usercenter/apikeys) API Key
2. GLM Coding Plan 订阅
3. MCP兼容客户端 (Claude Code, Cline, OpenCode等)
4. Visual Understanding 需要 Node.js 18+

## 常见问题

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 访问令牌无效 | API Key错误或余额不足 | 重新检查API Key |
| 连接超时 | 网络/防火墙问题 | 检查网络连接 |
| 仓库未找到 | 私有仓库或名称错误 | 确认仓库为公开仓库 |

## 原始文档

完整文档来自智谱GLM官方，详见 `references/` 目录。
