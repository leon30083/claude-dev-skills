# Project Init GUI - 架构文档

## 核心调用架构

### 🎯 设计原则

**GUI 的职责**：
- 收集用户配置（目标路径、MCP 模式、环境变量模式等）
- 启动 Claude Code CLI
- 实时显示执行进度
- 展示最终结果

**Claude Code CLI 的职责**：
- 接收初始化请求
- 加载 project-init-boilerplate skill
- AI 执行初始化任务
- 返回执行结果

### 📊 完整调用流程

```
┌─────────────────────────────────────────────────────────────┐
│                    GUI (Tauri + React)                      │
│                                                              │
│  1. 用户选择目标项目路径: E:\User\GitHub\CLIProxyAPI        │
│  2. 用户选择 MCP 模式: minimal                              │
│  3. 用户选择环境变量模式: auto                               │
│  4. 点击"开始初始化"                                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│              Rust Backend (init.rs)                         │
│                                                              │
│  构造提示词:                                                 │
│  "帮我初始化项目。                                           │
│   配置：                                                     │
│   - MCP 模式：minimal                                        │
│   - 环境变量模式：auto                                       │
│   - 安装核心 Skills：是                                      │
│   - 初始化知识库：是                                         │
│   请按照 project-init-boilerplate skill 的要求执行初始化。"   │
│                                                              │
│  启动 Claude Code CLI:                                       │
│  cd <target-path>                                            │
│  claude --print --output-format=json "<prompt>"             │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│              Claude Code CLI Process                         │
│                                                              │
│  工作目录: E:\User\GitHub\CLIProxyAPI                       │
│  命令: claude --print --output-format=json                  │
│  输入: 初始化提示词                                           │
│                                                              │
│  内部流程:                                                   │
│  1. 接收提示词 "帮我初始化项目..."                           │
│  2. 检测触发短语 → 加载 project-init-boilerplate skill       │
│  3. AI 按照 SKILL.md 的指示执行：                            │
│     - 检测项目状态                                           │
│     - 配置 MCP 服务器                                        │
│     - 安装核心 Skills                                        │
│     - 配置环境变量                                           │
│     - 初始化知识库                                           │
│     - 生成文档                                               │
│  4. 返回 JSON 格式的结果                                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│              Rust Backend (解析输出)                         │
│                                                              │
│  接收 Claude Code 的 JSON 输出：                             │
│  {                                                          │
│    "type": "result",                                        │
│    "result": "初始化完成！\n已配置 3 个 MCP 服务器...",        │
│    "duration_ms": 15000,                                    │
│    ...                                                       │
│  }                                                          │
│                                                              │
│  解析 result 字段：                                          │
│  - 查找关键词推断进度（MCP/Skill/ENV/Memory/Docs）           │
│  - 发送进度更新事件到 GUI                                    │
│  - 标记阶段为完成                                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                    GUI (显示进度)                            │
│                                                              │
│  监听事件:                                                   │
│  - init:progress → 更新进度条和阶段状态                      │
│  - init:log → 显示 Claude Code 的输出                        │
│  - init:complete → 显示完成摘要                              │
│  - init:error → 显示错误信息                                 │
└─────────────────────────────────────────────────────────────┘
```

### 🔑 关键代码

#### 1. 构造提示词 (init.rs:249-270)

```rust
fn build_init_prompt(config: &InitConfig) -> String {
    let mut prompt = format!(
        "帮我初始化项目。\n\n配置：\n- MCP 模式：{}\n- 环境变量模式：{}",
        config.mcp_mode, config.env_mode
    );

    if config.install_skills {
        prompt.push_str("\n- 安装核心 Skills：是");
    }

    if config.init_memory {
        prompt.push_str("\n- 初始化知识库：是");
    }

    prompt.push_str("\n\n请按照 project-init-boilerplate skill 的要求执行初始化。");

    prompt
}
```

#### 2. 启动 Claude Code CLI (init.rs:181-192)

```rust
let output = spawn_blocking(move || {
    Command::new("claude")
        .arg("--print")                              // 非交互模式
        .arg("--output-format")
        .arg("json")                                 // JSON 输出
        .current_dir(&target_path)                   // 设置工作目录为目标项目
        .arg(&prompt)                               // 传入提示词
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output()
}).await
    .map_err(|e| format!("等待 Claude Code 完成: {}", e))?
    .map_err(|e| format!("Claude Code 执行失败: {}", e))?;
```

#### 3. 解析输出并更新进度 (init.rs:273-305)

```rust
async fn parse_and_update_progress(app: &AppHandle, output: &str) -> Result<(), String> {
    let lines: Vec<&str> = output.lines().collect();

    for line in lines {
        let line_lower = line.to_lowercase();

        // 根据关键词推断当前阶段
        if line_lower.contains("mcp") || line_lower.contains("配置") {
            update_phase(app, InitPhase::McpConfig, "running", 20, line).await?;
        } else if line_lower.contains("skill") || line_lower.contains("安装") {
            update_phase(app, InitPhase::Skills, "running", 40, line).await?;
        }
        // ... 更多阶段判断
    }

    Ok(())
}
```

### 🎨 GUI 事件监听

前端监听 Rust 后端发送的事件：

```typescript
// 监听进度更新
listenInitProgress((progress) => {
  setProgress(progress);
});

// 监听日志
listenInitLogs((log) => {
  console.log(`[${log.phase}] ${log.message}`);
});

// 监听完成
listenInitComplete((result) => {
  setStep(result.success ? "complete" : "error");
  setResult(result);
});

// 监听错误
listenInitError((error) => {
  setError(error.error);
  setStep("error");
});
```

### ⚙️ 配置参数

| 参数 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `targetPath` | string | 目标项目路径 | `E:\User\GitHub\CLIProxyAPI` |
| `mcpMode` | string | MCP 服务器模式 | `minimal`, `all`, `custom` |
| `envMode` | string | 环境变量模式 | `auto`, `with`, `without` |
| `installSkills` | boolean | 是否安装 Skills | `true`, `false` |
| `initMemory` | boolean | 是否初始化知识库 | `true`, `false` |

### 📝 Claude Code 输出示例

```json
{
  "type": "result",
  "subtype": "success",
  "is_error": false,
  "duration_ms": 15000,
  "duration_api_ms": 12000,
  "num_turns": 5,
  "result": "初始化完成！\n\n✅ 已配置 3 个 MCP 服务器\n✅ 已安装 7 个核心 Skills\n✅ 已创建 .env.example\n✅ 已初始化 Memory MCP 知识库\n✅ 已生成项目文档",
  "session_id": "abc123...",
  "total_cost_usd": 0.05
}
```

### 🚀 优势

1. **真正的 AI 驱动初始化**
   - 不是固定脚本，而是 AI 根据情况灵活执行
   - project-init-boilerplate skill 的完整能力
   - 可以处理各种边缘情况

2. **用户可控**
   - GUI 提供友好的配置界面
   - 用户可以看到每一步的进度
   - 可以随时取消

3. **可追溯**
   - 保存 Claude Code 的完整输出
   - 可以查看每一步的执行日志
   - 便于调试和问题定位

### ⚠️ 注意事项

1. **Claude Code 必须已安装**
   - 用户需要先安装: `npm install -g @anthropic-ai/claude-code`
   - 需要登录: `claude auth login`

2. **目标项目路径必须存在**
   - GUI 会验证路径是否存在
   - 如果不存在会提示错误

3. **网络连接**
   - Claude Code 需要连接 Anthropic API
   - 需要 API key 配置

### 🔍 调试

查看 Rust 后端输出的日志：
```bash
# 在 GUI 启动的终端中可以看到
正在启动 Claude Code CLI...
目标路径: E:\User\GitHub\CLIProxyAPI
提示词: 帮我初始化项目...
Claude Code 输出: {...}
```

### 📊 性能考虑

- Claude Code 执行时间：通常 10-30 秒
- 主要耗时：
  - API 调用：5-15 秒
  - 文件操作：2-5 秒
  - Skills 安装：3-10 秒

---

**最后更新**: 2026-01-25
**版本**: v0.3.0 - Claude Code CLI 集成版本
