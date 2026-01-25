# Project Init GUI

**项目初始化工具 GUI** - 基于 Tauri 的桌面应用程序，为 Claude Code 提供图形化的项目初始化和配置界面。

## 功能特性

### 核心功能

- **初始化向导** 🚀
  - 多步骤向导引导完整初始化流程
  - 7 个初始化阶段：状态检测、MCP 配置、Skills 安装、环境变量、知识库、文档生成、技能市场
  - 实时进度跟踪和日志显示
  - 完成摘要和耗时统计

- **MCP 配置** ⚙️
  - 可视化配置 10 个 MCP 服务器
  - 预设模式：全部启用、最小化、自定义
  - 实时启用/禁用服务器
  - 配置验证和状态检查

- **环境变量配置** 🔧
  - 智能检测源 `.env` 文件
  - 3 种模式：智能检测、强制复制、仅模板
  - `.env.example` 预览和生成
  - 安全警告和提示

- **技能市场** 📦
  - 社区技能排行榜（集成 skills.sh API）
  - 基于项目类型的智能推荐
  - 一键安装社区技能
  - 已安装技能管理

## 技术栈

| 层级 | 技术选择 | 说明 |
|------|---------|------|
| **前端框架** | React + TypeScript | Tauri 官方推荐 |
| **UI 组件** | shadcn/ui + Tailwind CSS | 完全可定制的组件库 |
| **状态管理** | React Query | 轻量级数据获取 |
| **样式方案** | Tailwind CSS v4 | 实用优先的 CSS 框架 |
| **应用框架** | Tauri 2.0 + Rust | 轻量级桌面应用框架 |
| **异步运行时** | Tokio | Rust 标准异步运行时 |
| **HTTP 客户端** | reqwest | Rust 异步 HTTP 客户端 |

## 前置条件

### 所有平台

- Node.js 18+
- Rust 工具链（通过 [rustup](https://rustup.rs/) 安装）
- Claude CLI（可选，用于 MCP 验证）

### Windows 额外要求

在 Windows 上，需要安装 Microsoft Visual C++ (MSVC) 构建工具：

1. 下载并安装 [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022)
2. 安装时选择 "C++ build tools" 工作负载
3. 或者安装完整的 Visual Studio 2022，包含 "Desktop development with C++" 工作负载

MSVC 工具链包含 `link.exe`，这是 Windows 上 Rust/Tauri 编译所必需的。

### 快速安装（Windows）

```powershell
# 安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 重新加载 PATH（重启终端或运行）
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# 验证安装
rustc --version
cargo --version
```

## 安装和运行

```bash
# 进入项目目录
cd project-init-gui

# 安装依赖
npm install

# 开发模式
npm run tauri:dev

# 生产构建
npm run tauri:build
```

## 项目结构

```
project-init-gui/
├── src/                           # React 前端
│   ├── components/                # UI 组件
│   │   ├── ui/                   # 基础 UI 组件
│   │   │   ├── button.tsx        # 按钮组件
│   │   │   ├── card.tsx          # 卡片组件
│   │   │   ├── switch.tsx        # 开关组件
│   │   │   ├── badge.tsx         # 徽章组件
│   │   │   ├── spinner.tsx       # 加载动画
│   │   │   └── alert.tsx         # 提示框组件
│   │   ├── mcp/                  # MCP 配置模块
│   │   │   └── MCPModule.tsx
│   │   ├── env/                  # 环境变量模块
│   │   │   └── EnvModule.tsx
│   │   ├── skills/               # 技能市场模块
│   │   │   └── SkillsMarket.tsx
│   │   └── wizard/               # 初始化向导
│   │       └── InitWizard.tsx
│   ├── services/                 # API 服务层
│   │   ├── mcp.ts               # MCP API
│   │   ├── env.ts               # 环境 API
│   │   ├── skills.ts            # Skills API
│   │   └── init.ts              # 初始化 API
│   ├── types/                    # TypeScript 类型定义
│   │   └── index.ts
│   ├── lib/                      # 工具函数
│   │   └── utils.ts
│   ├── App.tsx                   # 根组件
│   └── main.tsx                  # 入口
│
├── src-tauri/                    # Rust 后端
│   ├── src/
│   │   ├── commands/             # Tauri 命令
│   │   │   ├── mcp.rs           # MCP 命令
│   │   │   ├── env.rs           # 环境变量命令
│   │   │   ├── skills.rs        # Skills 命令
│   │   │   ├── init.rs          # 初始化命令
│   │   │   └── mod.rs
│   │   ├── types/                # Rust 类型定义
│   │   │   ├── init.rs
│   │   │   └── mod.rs
│   │   └── main.rs               # 入口
│   ├── Cargo.toml                # Rust 依赖
│   ├── tauri.conf.json           # Tauri 配置
│   └── icons/                    # 应用图标
│
├── package.json                  # Node 依赖
├── vite.config.ts                # Vite 配置
├── tailwind.config.js            # Tailwind 配置
└── tsconfig.json                 # TypeScript 配置
```

## 使用说明

### 初始化向导

1. 打开应用，选择"初始化向导"
2. 选择目标项目路径
3. 选择 MCP 配置模式（全部/最小化/自定义）
4. 选择环境变量模式（智能检测/强制复制/仅模板）
5. 确认配置并开始初始化
6. 实时查看进度和日志
7. 完成后查看摘要信息

### MCP 配置

1. 切换到"MCP 配置"标签页
2. 选择预设模式或手动切换服务器
3. 点击"保存配置"应用更改
4. 点击"验证"检查配置有效性

### 环境变量

1. 切换到"环境变量"标签页
2. 查看当前状态（`.env` 和 `.env.example`）
3. 选择配置模式
4. 点击"应用配置"执行操作

### 技能市场

1. 切换到"技能市场"标签页
2. 浏览排行榜或查看推荐技能
3. 点击"安装"按钮安装技能
4. 刷新查看最新状态

## 开发指南

### 添加新命令

1. 在 `src-tauri/src/commands/*.rs` 中定义 Rust 命令
2. 在 `src-tauri/src/main.rs` 中注册命令
3. 在 `src/services/*.ts` 中创建服务函数
4. 在 React 组件中使用

### UI 组件

基础 UI 组件位于 `src/components/ui/`：
- `button.tsx` - 按钮组件
- `card.tsx` - 卡片组件
- `switch.tsx` - 开关组件
- `badge.tsx` - 徽章组件
- `spinner.tsx` - 加载动画
- `alert.tsx` - 提示框

### 状态管理

使用 React Query 进行数据获取和缓存：
```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['mcp-list'],
  queryFn: () => invoke('mcp_list'),
});
```

## 实现状态

### ✅ 已完成（v0.1.0）

- [x] 基础框架（Tauri + React + TypeScript）
- [x] UI 组件库（shadcn/ui 风格）
- [x] MCP 配置模块
- [x] 环境变量配置模块
- [x] 技能市场模块
  - [x] 排行榜（skills.sh API）
  - [x] 智能推荐（基于项目类型）
  - [x] 一键安装
- [x] 初始化向导
  - [x] 7 个阶段完整流程
  - [x] 实时进度跟踪
  - [x] 完成摘要

### 🔄 进行中

- [ ] 完善错误处理
- [ ] 添加更多测试
- [ ] 性能优化

### 📋 计划中

- [ ] 深色模式
- [ ] 设置持久化
- [ ] 国际化支持
- [ ] 更多 MCP 服务器支持

## 已知问题

### Windows 构建错误

如果看到以下错误：
```
error: linking with `link.exe` failed: exit code: 1
note: you may need to install Visual Studio build tools
```

**解决方案**：按照上述说明安装 Microsoft Visual C++ 构建工具。

### 故障排除

1. **Rust 未找到**：确保 `$HOME/.cargo/bin` 在 PATH 中
2. **端口 1420 被占用**：Vite 开发服务器使用端口 1420，关闭其他使用该端口的应用
3. **Tauri CLI 未找到**：运行 `npm install` 安装 `@tauri-apps/cli`
4. **reqwest 编译错误**：Windows 上需要 OpenSSL，使用 `vcpkg` 安装或启用 `native-tls` 特性

## 贡献

欢迎贡献！请随时提交 Pull Request。

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: add some amazing feature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

MIT License - 详见 LICENSE 文件

## 致谢

- [Tauri](https://tauri.app/) - 跨平台桌面应用框架
- [React](https://react.dev/) - UI 框架
- [shadcn/ui](https://ui.shadcn.com/) - UI 组件灵感
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [Claude Code Skills](https://github.com/anthropics/claude-code) - AI 辅助开发
