use crate::types::init::InitConfig;
use crate::commands::skills::{skills_market_recommend, SkillInfo};
use std::path::PathBuf;
use std::process::Command;
use std::fs;
use tokio::task::spawn_blocking;
use tokio::time::{timeout, Duration};

/// Analyze target project and recommend skills
/// Returns project analysis + recommended skills from skills.sh API
#[tauri::command]
pub async fn analyze_and_recommend(target_path: String) -> Result<serde_json::Value, String> {
    let target = PathBuf::from(&target_path);
    if !target.exists() {
        return Err(format!("目标路径不存在: {}", target_path));
    }

    eprintln!("[分析] 目标路径: {}", target_path);

    // Step 1: Detect project type
    let project_info = detect_project_type_local(&target_path).await?;
    eprintln!("[分析] 项目类型: {:?}", project_info);

    // Step 2: Get recommended skills from skills.sh API
    let recommended = match skills_market_recommend(target_path.clone()).await {
        Ok(recommended_skills) => {
            eprintln!("[分析] 从 API 获取到 {} 个推荐技能", recommended_skills.skills.len());
            recommended_skills.skills
        }
        Err(e) => {
            eprintln!("[分析] API 获取失败: {}, 使用本地推荐", e);
            get_fallback_recommended_skills(&project_info.project_type)
        }
    };

    // Step 3: Try to call Claude Code CLI for additional analysis (3 second timeout)
    let claude_analysis = timeout(
        Duration::from_secs(3),
        spawn_blocking(move || {
            Command::new("claude")
                .args(["--print", "--output-format=json", "分析项目类型和框架"])
                .current_dir(target)
                .stdout(std::process::Stdio::piped())
                .stderr(std::process::Stdio::piped())
                .output()
        })
    ).await;

    let mut additional_info = serde_json::Map::new();
    if let Ok(Ok(Ok(output))) = claude_analysis {
        if output.status.success() {
            let stdout = String::from_utf8_lossy(&output.stdout);
            if let Ok(json_val) = serde_json::from_str::<serde_json::Value>(&stdout) {
                additional_info = json_val.as_object().cloned().unwrap_or_default();
            }
        }
    }

    // Build response
    let response = serde_json::json!({
        "path": target_path,
        "projectType": project_info.project_type,
        "language": project_info.language,
        "framework": project_info.framework,
        "dependencies": project_info.dependencies,
        "recommendedSkills": recommended,
        "additionalInfo": additional_info
    });

    eprintln!("[分析] 分析完成: {} 个推荐技能", recommended.len());
    Ok(response)
}

/// Detect project type locally (without Claude Code CLI)
async fn detect_project_type_local(path: &str) -> Result<ProjectTypeInfo, String> {
    let target = PathBuf::from(path);

    // Check for package.json
    let package_json = target.join("package.json");
    if package_json.exists() {
        let content = fs::read_to_string(&package_json)
            .map_err(|e| format!("Failed to read package.json: {}", e))?;

        let json: serde_json::Value = serde_json::from_str(&content)
            .map_err(|_| "Failed to parse package.json".to_string())?;

        // Get dependencies
        let deps = json.get("dependencies")
            .and_then(|d| d.as_object())
            .or_else(|| json.get("devDependencies").and_then(|d| d.as_object()));

        let dependencies: Vec<String> = deps
            .map(|d| d.keys().cloned().collect())
            .unwrap_or_default();

        // Check for specific frameworks
        if let Some(deps) = deps {
            if deps.contains_key("next") {
                return Ok(ProjectTypeInfo {
                    project_type: "nextjs-app".to_string(),
                    framework: Some("Next.js".to_string()),
                    language: Some("TypeScript".to_string()),
                    dependencies,
                });
            } else if deps.contains_key("react") {
                return Ok(ProjectTypeInfo {
                    project_type: "react-app".to_string(),
                    framework: Some("React".to_string()),
                    language: Some("TypeScript".to_string()),
                    dependencies,
                });
            } else if deps.contains_key("vue") {
                return Ok(ProjectTypeInfo {
                    project_type: "vue-app".to_string(),
                    framework: Some("Vue".to_string()),
                    language: Some("TypeScript".to_string()),
                    dependencies,
                });
            } else if deps.contains_key("electron") {
                return Ok(ProjectTypeInfo {
                    project_type: "electron-app".to_string(),
                    framework: Some("Electron".to_string()),
                    language: Some("TypeScript".to_string()),
                    dependencies,
                });
            }
        }

        return Ok(ProjectTypeInfo {
            project_type: "nodejs-app".to_string(),
            framework: Some("Node.js".to_string()),
            language: Some("JavaScript".to_string()),
            dependencies,
        });
    }

    // Check for go.mod
    if target.join("go.mod").exists() {
        return Ok(ProjectTypeInfo {
            project_type: "go-service".to_string(),
            framework: Some("Go".to_string()),
            language: Some("Go".to_string()),
            dependencies: vec![],
        });
    }

    // Check for pyproject.toml
    if target.join("pyproject.toml").exists() || target.join("requirements.txt").exists() {
        return Ok(ProjectTypeInfo {
            project_type: "python-package".to_string(),
            framework: Some("Python".to_string()),
            language: Some("Python".to_string()),
            dependencies: vec![],
        });
    }

    // Check for Cargo.toml
    if target.join("Cargo.toml").exists() {
        return Ok(ProjectTypeInfo {
            project_type: "rust-cli".to_string(),
            framework: Some("Rust".to_string()),
            language: Some("Rust".to_string()),
            dependencies: vec![],
        });
    }

    // Default
    Ok(ProjectTypeInfo {
        project_type: "generic".to_string(),
        framework: None,
        language: None,
        dependencies: vec![],
    })
}

/// Get fallback recommended skills
fn get_fallback_recommended_skills(project_type: &str) -> Vec<SkillInfo> {
    let skill_names = match project_type {
        "nextjs-app" => vec![
            "vercel-react-best-practices",
            "web-design-guidelines",
            "vercel-deploy-claimable",
        ],
        "react-app" => vec![
            "vercel-react-best-practices",
            "web-design-guidelines",
        ],
        "vue-app" => vec![
            "web-design-guidelines",
        ],
        _ => vec!["web-design-guidelines"],
    };

    skill_names.iter().map(|&name| SkillInfo {
        name: name.to_string(),
        description: get_skill_description(name),
        installs: 0,
        source: "Recommended".to_string(),
        category: get_skill_category(name),
        installed: false,
    }).collect()
}

/// Get skill description
fn get_skill_description(name: &str) -> String {
    match name {
        "vercel-react-best-practices" =>
            "React and Next.js performance optimization guidelines from Vercel Engineering".to_string(),
        "web-design-guidelines" =>
            "Review UI code for Web Interface Guidelines compliance".to_string(),
        "vercel-deploy-claimable" =>
            "One-click deploy to Vercel platform".to_string(),
        "github-to-skills" =>
            "Automated factory for converting GitHub repositories into specialized AI skills".to_string(),
        "glm-mcp-helper" =>
            "Guide for configuring and using GLM (Zhipu AI) MCP servers".to_string(),
        "skill-creator" =>
            "Guide for creating effective skills".to_string(),
        "project-init-boilerplate" =>
            "智能项目初始化 Skill".to_string(),
        _ => format!("{} - Community Skill", name),
    }
}

/// Get skill category
fn get_skill_category(name: &str) -> String {
    match name {
        "vercel-react-best-practices" | "web-design-guidelines" => "Frontend".to_string(),
        "vercel-deploy-claimable" => "Deployment".to_string(),
        "github-to-skills" | "skill-creator" => "Development".to_string(),
        "glm-mcp-helper" => "MCP".to_string(),
        "project-init-boilerplate" => "Initialization".to_string(),
        _ => "General".to_string(),
    }
}

/// Generate Claude Code initialization prompt
/// This is the core new function - generates a structured prompt for Claude Code
#[tauri::command]
pub async fn generate_init_prompt(
    config: InitConfig,
    project_analysis: serde_json::Value,
) -> Result<String, String> {
    let target_path = &config.target_path;

    // Extract project info from analysis
    let project_type = project_analysis.get("projectType")
        .and_then(|v| v.as_str())
        .unwrap_or("generic");

    let language = project_analysis.get("language")
        .and_then(|v| v.as_str())
        .unwrap_or("Unknown");

    let framework = project_analysis.get("framework")
        .and_then(|v| v.as_str());

    let dependencies: Vec<String> = project_analysis.get("dependencies")
        .and_then(|v| v.as_array())
        .map(|arr| arr.iter().filter_map(|v| v.as_str().map(String::from)).collect())
        .unwrap_or_default();

    let _recommended_skills: Vec<String> = project_analysis.get("recommendedSkills")
        .and_then(|v| v.as_array())
        .map(|arr| arr.iter().filter_map(|v| v.as_str().map(String::from)).collect())
        .unwrap_or_default();

    // Extract selected skills from config
    let selected_skills: Vec<String> = config.selected_skills.unwrap_or_default();

    // Build the prompt
    let mut prompt = String::new();

    prompt.push_str("请帮我初始化目标项目：\n\n");
    prompt.push_str(&format!("cd \"{}\"\n\n", target_path));

    // Step 1: Project Analysis
    prompt.push_str("【第一步：项目分析】\n");
    prompt.push_str("读取并分析项目的关键文件，确定：\n");
    prompt.push_str(&format!("- 项目类型：{}\n", project_type));
    prompt.push_str(&format!("- 编程语言：{}\n", language));
    if let Some(fw) = framework {
        prompt.push_str(&format!("- 框架：{}\n", fw));
    }
    if !dependencies.is_empty() {
        prompt.push_str(&format!("- 主要依赖：{}\n", dependencies.join(", ")));
    }
    prompt.push_str("\n");

    // Step 2: Skills Installation
    if !selected_skills.is_empty() {
        prompt.push_str("【第二步：Skills 安装】\n");
        prompt.push_str("从技能市场安装以下技能：\n");
        for (i, skill) in selected_skills.iter().enumerate() {
            prompt.push_str(&format!("{}. {}\n", i + 1, skill));
        }
        prompt.push_str("\n");
    }

    // Step 3: MCP Configuration
    prompt.push_str(&format!("【第三步：MCP 配置】\n"));
    prompt.push_str(&format!("配置模式：{} (", config.mcp_mode));
    let mcp_count = match config.mcp_mode.as_str() {
        "minimal" => "3 个核心服务器",
        "all" => "10 个服务器",
        _ => "自定义",
    };
    prompt.push_str(mcp_count);
    prompt.push_str(")\n");
    prompt.push_str("请配置 .claude/mcp_config.json 文件\n\n");

    // Step 4: Environment Variables
    prompt.push_str(&format!("【第四步：环境变量】\n"));
    prompt.push_str(&format!("配置模式：{}\n", config.env_mode));
    match config.env_mode.as_str() {
        "auto" => prompt.push_str("检测源 .env 并询问是否复制\n"),
        "with" => prompt.push_str("从源复制环境变量\n"),
        "without" => prompt.push_str("仅创建 .env.example 模板\n"),
        _ => {}
    }
    prompt.push_str("\n");

    // Step 5: Memory Initialization
    prompt.push_str("【第五步：知识库初始化】\n");
    if config.init_memory {
        prompt.push_str("DO 初始化 Memory MCP 知识库\n");
        prompt.push_str("创建项目实体和相关知识节点\n");
    } else {
        prompt.push_str("DO NOT 初始化 Memory MCP 知识库\n");
    }
    prompt.push_str("\n");

    // Final instruction
    prompt.push_str("请严格按照 project-init-boilerplate skill 的要求执行完整的初始化流程。\n");

    Ok(prompt)
}

/// Get manual init command (kept for backward compatibility)
#[tauri::command]
pub async fn get_manual_init_command(target_path: String, config: InitConfig) -> Result<String, String> {
    let short_prompt = format!(
        "帮我初始化项目。MCP模式：{}，环境变量模式：{}，安装Skills：{}，初始化知识库：{}。请严格按照 project-init-boilerplate skill 的要求执行初始化。",
        config.mcp_mode,
        config.env_mode,
        if config.selected_skills.as_ref().map_or(false, |s| !s.is_empty()) {
            format!("是 ({})", config.selected_skills.unwrap_or_default().join(", "))
        } else {
            "否".to_string()
        },
        if config.init_memory { "是" } else { "否" }
    );

    let command = format!(
        "cd \"{}\" && claude --print --output-format=json \"{}\"",
        target_path,
        short_prompt.replace('"', "\\\"")
    );

    Ok(command)
}

// Type definitions
#[derive(Debug, Clone)]
struct ProjectTypeInfo {
    project_type: String,
    framework: Option<String>,
    language: Option<String>,
    dependencies: Vec<String>,
}
