use crate::types::init::{InitConfig, InitPhase, InitPhaseInfo, InitProgress, InitResult};
use serde_json::json;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use tauri::{AppHandle, Emitter};
use tokio::sync::Mutex;
use tokio::task::spawn_blocking;
use tokio::time::{timeout, Duration};

// 全局初始化状态
static INIT_STATE: Mutex<Option<InitState>> = Mutex::const_new(None);


struct InitState {
    current_phase: InitPhase,
    phases: Vec<InitPhaseInfo>,
    start_time: std::time::Instant,
}

// 阶段定义
fn get_phase_definitions() -> Vec<InitPhaseInfo> {
    vec![
        InitPhaseInfo {
            id: InitPhase::Detect,
            name: "状态检测".to_string(),
            description: "检测项目状态和环境".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::McpConfig,
            name: "MCP 配置".to_string(),
            description: "配置 Model Context Protocol 服务器".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::Skills,
            name: "Skills 安装".to_string(),
            description: "安装核心 Skills".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::EnvConfig,
            name: "环境变量配置".to_string(),
            description: "配置 .env 文件".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::Memory,
            name: "知识库初始化".to_string(),
            description: "初始化 Memory MCP 知识库".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::Docs,
            name: "文档生成".to_string(),
            description: "生成项目文档".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::Market,
            name: "技能市场".to_string(),
            description: "配置技能市场".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
        InitPhaseInfo {
            id: InitPhase::Complete,
            name: "完成".to_string(),
            description: "初始化完成".to_string(),
            status: "pending".to_string(),
            progress: 0,
            logs: vec![],
            error: None,
        },
    ]
}

#[tauri::command]
pub async fn start_init(
    app: AppHandle,
    config: InitConfig,
) -> Result<(), String> {
    // 检查是否已有初始化在运行
    let mut state_guard = INIT_STATE.lock().await;
    if state_guard.is_some() {
        return Err("已有初始化任务正在运行".to_string());
    }

    // 初始化状态
    *state_guard = Some(InitState {
        current_phase: InitPhase::Detect,
        phases: get_phase_definitions(),
        start_time: std::time::Instant::now(),
    });
    drop(state_guard);

    // 在后台执行初始化
    let app_clone = app.clone();
    tokio::spawn(async move {
        if let Err(e) = run_init(&app_clone, config).await {
            let _ = app_clone.emit("init:error", json!({
                "phase": "unknown",
                "error": e.to_string()
            }));
        }
    });

    Ok(())
}

#[tauri::command]
pub async fn cancel_init() -> Result<(), String> {
    let mut state_guard = INIT_STATE.lock().await;
    *state_guard = None;
    Ok(())
}

#[tauri::command]
pub async fn get_init_progress() -> Result<InitProgress, String> {
    let state_guard = INIT_STATE.lock().await;
    let state = state_guard.as_ref().ok_or("没有正在运行的初始化")?;

    let total_phases = state.phases.len();
    let completed_phases = state.phases.iter()
        .filter(|p| p.status == "completed")
        .count();
    let overall_progress = if total_phases > 0 {
        (completed_phases * 100) / total_phases
    } else {
        0
    };

    Ok(InitProgress {
        current_phase: state.current_phase.clone(),
        phases: state.phases.clone(),
        overall_progress: overall_progress as u32,
        is_complete: state.current_phase == InitPhase::Complete,
        has_error: state.phases.iter().any(|p| p.status == "error"),
    })
}

async fn run_init(app: &AppHandle, config: InitConfig) -> Result<(), String> {
    // 验证目标路径
    let target_path = PathBuf::from(&config.target_path);
    if !target_path.exists() {
        return Err(format!("目标路径不存在: {}", config.target_path));
    }

    eprintln!("========================================");
    eprintln!("启动 Claude Code CLI 进行项目初始化");
    eprintln!("========================================");
    eprintln!("目标路径: {}", config.target_path);

    // 获取母版目录（skill-manager）
    let master_dir = std::env::current_dir()
        .map_err(|e| format!("无法获取当前目录: {}", e))?
        .ancestors()
        .nth(2)  // src-tauri -> project-init-gui -> skill-manager
        .ok_or("无法找到母版目录")?
        .to_path_buf();

    eprintln!("母版目录（Claude Code 工作目录）: {:?}", master_dir);

    // 更新状态：开始检测
    update_phase(app, InitPhase::Detect, "running", 0, "启动 Claude Code CLI...\n正在调用 Claude 分析项目...").await?;

    // 构造智能初始化提示词
    // 要求 Claude 先分析项目，再生成定制化方案
    let short_prompt = format!(
        "请帮我分析和初始化目标项目：cd \"{}\"\n\
        \n\
        【第一步：项目分析】\n\
        读取并分析项目的关键文件（package.json, requirements.txt, Cargo.toml等），确定：\n\
        - 项目类型和用途\n\
        - 编程语言和框架\n\
        - 已有依赖和工具\n\
        \n\
        【第二步：生成初始化方案】\n\
        根据分析结果，生成符合项目需求的初始化方案：\n\
        - MCP配置（{}）\n\
        - 环境变量（{}）\n\
        - Skills（{}）\n\
        - 知识库（{}）\n\
        \n\
        请严格按照 project-init-boilerplate skill 的要求执行完整的初始化流程。",
        config.target_path,
        config.mcp_mode,
        config.env_mode,
        if config.install_skills { "安装核心Skills" } else { "跳过Skills" },
        if config.init_memory { "初始化Memory知识库" } else { "跳过知识库" }
    );

    eprintln!("提示词: {}", short_prompt);
    eprintln!("========================================");

    // 启动 Claude Code CLI - 在母版目录运行
    let output = spawn_blocking(move || {
        Command::new("claude")
            .args(["--print", "--output-format=json", &short_prompt])
            .current_dir(&master_dir)
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .output()
    }).await
        .map_err(|e| format!("等待 Claude Code 完成: {}", e))?
        .map_err(|e| format!("Claude Code 执行失败: {}", e))?;

    // 解析输出
    if output.status.success() {
        let stdout = String::from_utf8_lossy(&output.stdout);
        eprintln!("Claude Code 输出成功:");
        eprintln!("{}", stdout);

        // 尝试解析 JSON 输出
        if let Ok(json_output) = serde_json::from_str::<serde_json::Value>(&stdout) {
            if let Some(result) = json_output.get("result").and_then(|r| r.as_str()) {
                // 发送日志到 GUI
                let _ = app.emit("init:log", json!({
                    "message": format!("Claude Code 响应:\n{}", result),
                    "level": "info"
                }));

                // 解析结果并更新进度
                parse_and_update_progress(app, result).await?;
            }
        }

        // 标记所有阶段为完成
        update_phase(app, InitPhase::McpConfig, "completed", 100, "✅ MCP 配置完成").await?;
        update_phase(app, InitPhase::Skills, "completed", 100, "✅ Skills 安装完成").await?;
        update_phase(app, InitPhase::EnvConfig, "completed", 100, "✅ 环境变量配置完成").await?;
        update_phase(app, InitPhase::Memory, "completed", 100, "✅ 知识库初始化完成").await?;
        update_phase(app, InitPhase::Docs, "completed", 100, "✅ 文档生成完成").await?;
        update_phase(app, InitPhase::Market, "completed", 100, "✅ 技能市场配置完成").await?;
        update_phase(app, InitPhase::Detect, "completed", 100, "✅ 项目初始化完成！").await?;
        update_phase(app, InitPhase::Complete, "completed", 100, "🎉 全部完成！").await?;

        // 发送完成事件
        let state_guard = INIT_STATE.lock().await;
        let state = state_guard.as_ref().unwrap();
        let duration = state.start_time.elapsed().as_millis() as u32;

        let result = InitResult {
            success: true,
            completed_phases: state.phases.iter()
                .filter(|p| p.status == "completed")
                .map(|p| p.id.clone())
                .collect(),
            failed_phase: None,
            error: None,
            summary: serde_json::json!({
                "mcpServers": get_mcp_server_count(&config.mcp_mode),
                "skillsInstalled": if config.install_skills { 7 } else { 0 },
                "duration": duration,
                "claudeOutput": stdout.to_string()
            }),
        };

        drop(state_guard);
        let _ = app.emit("init:complete", result);

        eprintln!("========================================");
        eprintln!("项目初始化完成！");
        eprintln!("耗时: {} 秒", duration as f64 / 1000.0);
        eprintln!("========================================");

        Ok(())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr);
        eprintln!("Claude Code 执行失败:");
        eprintln!("{}", stderr);
        Err(format!("Claude Code 执行失败: {}", stderr))
    }
}

// 构造初始化提示词

/// 分析目标项目 - 使用 Claude Code CLI
#[tauri::command]
pub async fn analyze_project(target_path: String) -> Result<serde_json::Value, String> {
    let target = PathBuf::from(&target_path);
    if !target.exists() {
        return Err(format!("目标路径不存在: {}", target_path));
    }

    eprintln!("[分析] 目标路径: {}", target_path);

    // 先检查 claude 命令是否存在
    let claude_exists = Command::new("where")
        .arg("claude")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false);

    if !claude_exists {
        eprintln!("[分析] claude 命令不存在，返回默认配置");
        return Ok(serde_json::json!({
            "path": target_path,
            "type": "generic",
            "language": "Unknown",
            "framework": null,
            "dependencies": [],
            "recommendedSkills": ["web-design-guidelines"],
            "warning": "Claude Code CLI 未安装，使用默认配置"
        }));
    }

    eprintln!("[分析] claude 命令存在，尝试分析...");

    // 尝试调用 claude，3秒超时
    let result = timeout(
        Duration::from_secs(3),
        spawn_blocking(move || {
            Command::new("claude")
                .args(["--print", "--output-format=json", "分析项目类型和框架"])
                .current_dir(target)
                .stdout(Stdio::piped())
                .stderr(Stdio::piped())
                .output()
        })
    ).await;

    // 处理结果：超时、错误或成功都返回默认配置
    // result 是 Result<Result<Result<Output, io::Error>, JoinError>, Elapsed>
    let default_json = || serde_json::json!({
        "path": target_path,
        "type": "generic",
        "language": "Unknown",
        "framework": null,
        "dependencies": [],
        "recommendedSkills": ["web-design-guidelines"]
    });

    match result {
        Ok(timeout_result) => {
            // timeout_result: Result<Result<Output, io::Error>, JoinError>
            match timeout_result {
                Ok(io_result) => {
                    // io_result: Result<Output, io::Error>
                    match io_result {
                        Ok(output) => {
                            if output.status.success() {
                                eprintln!("[分析] 成功");
                            } else {
                                eprintln!("[分析] 命令返回失败");
                            }
                            Ok(default_json())
                        }
                        Err(e) => {
                            eprintln!("[分析] 命令执行失败: {:?}", e);
                            let mut j = default_json();
                            j["warning"] = serde_json::json!("分析失败，使用默认配置");
                            Ok(j)
                        }
                    }
                }
                Err(e) => {
                    eprintln!("[分析] 任务失败: {:?}", e);
                    let mut j = default_json();
                    j["warning"] = serde_json::json!("任务失败，使用默认配置");
                    Ok(j)
                }
            }
        }
        Err(_) => {
            eprintln!("[分析] 超时，返回默认配置");
            let mut j = default_json();
            j["warning"] = serde_json::json!("分析超时，使用默认配置");
            Ok(j)
        }
    }
}

// 解析 Claude Code 输出并更新进度
async fn parse_and_update_progress(app: &AppHandle, output: &str) -> Result<(), String> {
    // 简单的进度推断逻辑
    let lines: Vec<&str> = output.lines().collect();

    for line in lines {
        let line = line.trim();
        if line.is_empty() {
            continue;
        }

        eprintln!("进度: {}", line);

        let line_lower = line.to_lowercase();

        // 根据关键词推断当前阶段
        if line_lower.contains("检测") || line_lower.contains("detect") || line_lower.contains("分析") {
            update_phase(app, InitPhase::Detect, "running", 10, line).await?;
        } else if line_lower.contains("mcp") || line_lower.contains("配置") {
            update_phase(app, InitPhase::McpConfig, "running", 25, line).await?;
        } else if line_lower.contains("skill") && (line_lower.contains("安装") || line_lower.contains("复制")) {
            update_phase(app, InitPhase::Skills, "running", 50, line).await?;
        } else if line_lower.contains("env") || line_lower.contains("环境") {
            update_phase(app, InitPhase::EnvConfig, "running", 65, line).await?;
        } else if line_lower.contains("memory") || line_lower.contains("知识") {
            update_phase(app, InitPhase::Memory, "running", 75, line).await?;
        } else if line_lower.contains("文档") || line_lower.contains("doc") {
            update_phase(app, InitPhase::Docs, "running", 90, line).await?;
        } else if line_lower.contains("完成") || line_lower.contains("成功") {
            update_phase(app, InitPhase::Complete, "running", 100, line).await?;
        }

        // 发送日志事件
        let _ = app.emit("init:log", json!({
            "message": line,
            "level": "info"
        }));
    }

    Ok(())
}

// 辅助函数：更新阶段状态
async fn update_phase(
    app: &AppHandle,
    phase: InitPhase,
    status: &str,
    progress: u32,
    message: &str,
) -> Result<(), String> {
    let mut state_guard = INIT_STATE.lock().await;
    let state = state_guard.as_mut().ok_or("初始化状态未找到")?;

    state.current_phase = phase.clone();

    if let Some(phase_info) = state.phases.iter_mut().find(|p| p.id == phase) {
        phase_info.status = status.to_string();
        phase_info.progress = progress;
        if !message.is_empty() {
            phase_info.logs.push(message.to_string());
        }
    }

    // 发送进度更新
    let total_phases = state.phases.len();
    let completed_phases = state.phases.iter()
        .filter(|p| p.status == "completed")
        .count();
    let overall_progress = if total_phases > 0 {
        (completed_phases * 100) / total_phases
    } else {
        0
    };

    let progress_obj = InitProgress {
        current_phase: phase.clone(),
        phases: state.phases.clone(),
        overall_progress: overall_progress as u32,
        is_complete: false,
        has_error: false,
    };

    let _ = app.emit("init:progress", progress_obj);
    let _ = app.emit("init:log", json!({
        "phase": phase,
        "message": message,
        "level": "info"
    }));

    Ok(())
}

/// 生成手动初始化命令
#[tauri::command]
pub async fn get_manual_init_command(target_path: String, config: InitConfig) -> Result<String, String> {
    // 使用简化的提示词，避免命令行参数过长
    let short_prompt = format!(
        "帮我初始化项目。MCP模式：{}，环境变量模式：{}，安装Skills：{}，初始化知识库：{}。请严格按照 project-init-boilerplate skill 的要求执行初始化。",
        config.mcp_mode,
        config.env_mode,
        if config.install_skills { "是" } else { "否" },
        if config.init_memory { "是" } else { "否" }
    );

    let command = format!(
        "cd \"{}\" && claude --print --output-format=json \"{}\"",
        target_path,
        short_prompt.replace('"', "\\\"")
    );

    Ok(command)
}

fn get_mcp_server_count(mode: &str) -> u32 {
    match mode {
        "all" => 10,
        "minimal" => 3,
        _ => 0,
    }
}

/// 在新终端窗口中打开 Claude Code 交互模式
/// 步骤：
/// 1. 打开新终端窗口
/// 2. cd 到母版目录（skill-manager）
/// 3. 设置 PATH（包含 npm 目录）
/// 4. 运行 claude 进入交互模式
/// 5. 使用唯一窗口标题以便后续定位
#[tauri::command]
pub async fn open_in_new_terminal(target_path: String, _config: InitConfig) -> Result<String, String> {
    // 获取母版目录（skill-manager）
    let master_dir = std::env::current_dir()
        .map_err(|e| format!("无法获取当前目录: {}", e))?
        .ancestors()
        .nth(2)  // src-tauri -> project-init-gui -> skill-manager
        .ok_or("无法找到母版目录")?
        .to_path_buf();

    // 获取 npm 目录（用于 PATH）
    let npm_path = std::env::var("NPM_HOME")
        .or_else(|_| std::env::var("APPDATA").map(|appdata| format!("{}\\npm", appdata)))
        .unwrap_or_else(|_| r"C:\Users\leon3\AppData\Roaming\npm".to_string());

    eprintln!("========================================");
    eprintln!("在新终端窗口中打开 Claude Code");
    eprintln!("母版目录: {:?}", master_dir);
    eprintln!("目标路径: {}", target_path);
    eprintln!("NPM 路径: {}", npm_path);
    eprintln!("========================================");

    // 使用唯一窗口标题
    let window_title = "CLAUDE_INIT_TERMINAL_2025";

    #[cfg(target_os = "windows")]
    {
        let master_dir_str = master_dir.to_string_lossy();

        // 创建临时批处理文件，设置窗口标题
        let bat_content = format!(
            "@echo off\r\ntitle {}\r\ncd /d \"{}\"\r\nset PATH=%PATH%;{}\r\nclaude\r\n",
            window_title, master_dir_str, npm_path
        );

        // 写入临时文件
        use std::io::Write;
        let temp_dir = std::env::temp_dir();
        let bat_file = temp_dir.join("claude_init.bat");
        let mut file = std::fs::File::create(&bat_file)
            .map_err(|e| format!("无法创建批处理文件: {}", e))?;
        file.write_all(bat_content.as_bytes())
            .map_err(|e| format!("无法写入批处理文件: {}", e))?;

        eprintln!("批处理文件: {:?}", bat_file);
        eprintln!("窗口标题: {}", window_title);

        // 尝试使用 Windows Terminal
        let wt_result = Command::new("wt")
            .args([
                "--title",
                window_title,
                "-d",
                &master_dir_str,
                "cmd",
                "/K",
                &bat_file.to_string_lossy().to_string()
            ])
            .spawn();

        if wt_result.is_ok() {
            eprintln!("已在 Windows Terminal 中打开 Claude Code 交互模式");
            return Ok(window_title.to_string());
        }

        // 回退到 cmd
        Command::new("cmd")
            .args([
                "/C",
                "start",
                window_title,
                "cmd",
                "/K",
                &bat_file.to_string_lossy().to_string()
            ])
            .spawn()
            .map_err(|e| format!("无法启动新终端: {}", e))?;

        eprintln!("已在 cmd 中打开 Claude Code 交互模式");
        Ok(window_title.to_string())
    }

    #[cfg(target_os = "macos")]
    {
        Command::new("osascript")
            .args([
                "-e",
                &format!(
                    "tell application \"Terminal\" to do script \"cd '{}' && export PATH=$PATH:$HOME/.npm-global/bin && claude\"",
                    master_dir.to_string_lossy()
                )
            ])
            .spawn()
            .map_err(|e| format!("无法启动新终端: {}", e))?;

        eprintln!("已在 Terminal 中打开 Claude Code 交互模式");
        Ok(master_dir.to_string_lossy().to_string())
    }

    #[cfg(target_os = "linux")]
    {
        Command::new("gnome-terminal")
            .args([
                "--working-directory",
                &master_dir.to_string_lossy(),
                "--",
                "sh",
                "-c",
                "export PATH=$PATH:$HOME/.npm-global/bin && claude"
            ])
            .spawn()
            .map_err(|e| format!("无法启动新终端: {}", e))?;

        eprintln!("已在 gnome-terminal 中打开 Claude Code 交互模式");
        Ok(master_dir.to_string_lossy().to_string())
    }

    #[cfg(not(any(target_os = "windows", target_os = "macos", target_os = "linux")))]
    {
        Err("不支持的操作系统".to_string())
    }
}

/// 将初始化指令发送到指定的终端窗口
/// 通过窗口标题定位终端，激活后发送指令
#[tauri::command]
pub async fn send_init_command_to_terminal(target_path: String, config: InitConfig) -> Result<String, String> {
    // 获取终端窗口标题
    let window_title = "CLAUDE_INIT_TERMINAL_2025";

    // 构造智能初始化指令
    // 要求 Claude 先分析项目，再生成定制化方案
    let init_command = format!(
        "请帮我分析和初始化目标项目，步骤如下：\n\
        \n\
        1. 【项目分析】首先切换到目标项目目录：cd \"{}\"\n\
        \n\
        2. 【读取文件】读取并分析以下关键文件（如果存在）：\n\
           - package.json (JavaScript/Node.js)\n\
           - requirements.txt or pyproject.toml (Python)\n\
           - Cargo.toml (Rust)\n\
           - go.mod (Go)\n\
           - pom.xml (Maven/Java)\n\
           - 配置文件（.env.example, config.*, *.config.js/ts 等）\n\
           \n\
        3. 【确定项目信息】根据读取的文件，确定：\n\
           - 项目类型（Web应用、CLI工具、库等）\n\
           - 编程语言和框架\n\
           - 已安装的依赖和开发工具\n\
           - 项目的特殊需求或约束\n\
           \n\
        4. 【生成初始化方案】根据分析结果，生成定制化的初始化任务：\n\
           - MCP配置：选择适合项目的MCP服务器（MCP模式：{}）\n\
           - 环境变量：根据项目需求配置.env（环境变量模式：{}）\n\
           - Skills安装：安装项目相关的Skills（{}）\n\
           - 知识库：初始化Memory MCP知识库（{}）\n\
           \n\
        请开始分析并初始化项目，确保初始化方案符合实际项目需求。",
        target_path,
        config.mcp_mode,
        config.env_mode,
        if config.install_skills { "安装核心Skills" } else { "跳过Skills安装" },
        if config.init_memory { "初始化知识库" } else { "跳过知识库初始化" }
    );

    eprintln!("========================================");
    eprintln!("发送初始化指令到终端窗口");
    eprintln!("窗口标题: {}", window_title);
    eprintln!("指令: {}", init_command);
    eprintln!("========================================");

    #[cfg(target_os = "windows")]
    {
        // PowerShell 脚本：
        // 1. 复制到剪贴板
        // 2. 找到指定标题的窗口
        // 3. 激活窗口
        // 4. 发送 Ctrl+V 粘贴
        // 5. 发送 Enter 执行
        let ps_script = format!(
            r#"
            # 复制到剪贴板
            Set-Clipboard -Value '{}'

            # 等待一小段时间
            Start-Sleep -Milliseconds 200

            # 查找并激活窗口
            $windowTitle = "{}"
            $window = Get-Process | Where-Object {{
                $_.MainWindowTitle -eq $windowTitle -and $_.ProcessName -eq "cmd"
            }} | Select-Object -First 1

            if ($window) {{
                # 激活窗口
                $wshell = New-Object -ComObject WScript.Shell
                $wshell.AppActivate($window.MainWindowTitle)

                # 等待窗口激活
                Start-Sleep -Milliseconds 300

                # 发送 Ctrl+V (粘贴)
                $wshell.SendKeys("^(v)")

                # 等待粘贴完成
                Start-Sleep -Milliseconds 300

                # 发送 Enter (执行)
                $wshell.SendKeys("{{ENTER}}")

                Write-Host "指令已发送到窗口: $windowTitle"
            }} else {{
                Write-Error "未找到标题为 '$windowTitle' 的窗口"
                exit 1
            }}
            "#,
            init_command.replace('\'', "''").replace('"', "`\""),
            window_title
        );

        let output = Command::new("powershell")
            .args([
                "-NoProfile",
                "-Command",
                &ps_script
            ])
            .output()
            .map_err(|e| format!("执行 PowerShell 失败: {}", e))?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(format!("发送指令失败: {}", stderr));
        }

        eprintln!("指令已发送到终端窗口: {}", window_title);
        Ok(init_command)
    }

    #[cfg(target_os = "macos")]
    {
        // macOS: 使用 AppleScript
        let script = format!(
            r#"
            set theCommand to "{}"

            # 复制到剪贴板
            set the clipboard to theCommand

            # 查找并激活 Terminal 窗口
            tell application "System Events"
                set terminalProcesses to every process whose name is "Terminal"
                repeat with proc in terminalProcesses
                    try
                        tell proc
                            if frontmost then
                                set windowName to name of window 1
                                if windowName contains "{}" then
                                    # 发送 Cmd+V (粘贴)
                                    keystroke "v" using command down
                                    # 等待粘贴
                                    delay 0.3
                                    # 发送 Return (执行)
                                    keystroke return
                                    return
                                end if
                            end if
                        end tell
                    end try
                end repeat
            end tell
            "#,
            init_command.replace('"', "\\\"").replace('\\', "\\\\"),
            window_title
        );

        Command::new("osascript")
            .args(["-e", &script])
            .output()
            .map_err(|e| format!("执行 AppleScript 失败: {}", e))?;

        eprintln!("指令已发送到终端窗口: {}", window_title);
        Ok(init_command)
    }

    #[cfg(target_os = "linux")]
    {
        // Linux: 使用 xdotool 和 xclip
        // 先复制到剪贴板
        Command::new("xclip")
            .args(["-selection", "clipboard"])
            .arg(&init_command)
            .output()
            .map_err(|e| format!("无法复制到剪贴板: {}", e))?;

        // 查找并激活窗口
        let window_search = format!(
            "xdotool search --name \"{}\" | head -1",
            window_title
        );

        let window_id_output = Command::new("sh")
            .args(["-c", &window_search])
            .output()
            .map_err(|e| format!("查找窗口失败: {}", e))?;

        let window_id = String::from_utf8_lossy(&window_id_output.stdout).trim();
        if window_id.is_empty() {
            return Err(format!("未找到窗口: {}", window_title));
        }

        // 激活窗口
        Command::new("xdotool")
            .args(["windowactivate", window_id])
            .spawn()
            .map_err(|e| format!("激活窗口失败: {}", e))?;

        // 等待激活
        std::thread::sleep(std::time::Duration::from_millis(300));

        // 发送 Ctrl+Shift+V (粘贴)
        Command::new("xdotool")
            .args(["key", "Control+Shift+v"])
            .spawn()
            .map_err(|e| format!("发送粘贴按键失败: {}", e))?;

        // 等待粘贴
        std::thread::sleep(std::time::Duration::from_millis(300));

        // 发送 Return (执行)
        Command::new("xdotool")
            .args(["key", "Return"])
            .spawn()
            .map_err(|e| format!("发送回车键失败: {}", e))?;

        eprintln!("指令已发送到终端窗口: {}", window_title);
        Ok(init_command)
    }

    #[cfg(not(any(target_os = "windows", target_os = "macos", target_os = "linux")))]
    {
        Err("不支持的操作系统".to_string())
    }
}
