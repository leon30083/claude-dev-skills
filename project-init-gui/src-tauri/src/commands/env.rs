use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnvInfo {
    pub mode: String,
    pub source_env: Option<String>,
    pub target_env: String,
    pub example_env: String,
    pub has_example: bool,
    pub has_env: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CopyEnvResult {
    pub success: bool,
    pub message: String,
    pub files: Files,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Files {
    pub example: Option<String>,
    pub env: Option<String>,
}

#[tauri::command]
pub async fn env_detect(target_path: String) -> Result<EnvInfo, String> {
    let path = PathBuf::from(&target_path);

    // Check if .env.example exists
    let example_path = path.join(".env.example");
    let has_example = example_path.exists();

    // Check if .env exists
    let env_path = path.join(".env");
    let has_env = env_path.exists();

    // Try to find source .env
    let source_env = find_source_env()?;

    Ok(EnvInfo {
        mode: "auto".to_string(),
        source_env,
        target_env: env_path.to_string_lossy().to_string(),
        example_env: example_path.to_string_lossy().to_string(),
        has_example,
        has_env,
    })
}

#[tauri::command]
pub async fn env_copy(target_path: String, mode: String) -> Result<CopyEnvResult, String> {
    let path = PathBuf::from(&target_path);

    // Create .env.example
    let example_path = path.join(".env.example");
    let env_content = get_env_example_content();

    fs::write(&example_path, env_content)
        .map_err(|e| format!("Failed to create .env.example: {}", e))?;

    let mut files = Files {
        example: Some(example_path.to_string_lossy().to_string()),
        env: None,
    };

    // Handle .env based on mode
    match mode.as_str() {
        "without" => {
            // Only create .env.example
            return Ok(CopyEnvResult {
                success: true,
                message: "Created .env.example only (no .env copied)".to_string(),
                files,
            });
        }
        "with" | "auto" | _ => {
            // Try to copy .env
            if let Some(source) = find_source_env()? {
                let env_path = path.join(".env");

                // Check if source is not empty
                if let Ok(content) = fs::read_to_string(&source) {
                    if !content.trim().is_empty() {
                        fs::copy(&source, &env_path)
                            .map_err(|e| format!("Failed to copy .env: {}", e))?;

                        files.env = Some(env_path.to_string_lossy().to_string());

                        return Ok(CopyEnvResult {
                            success: true,
                            message: format!("Created .env.example and copied .env from {}", source),
                            files,
                        });
                    }
                }
            }

            // Source not found or empty
            Ok(CopyEnvResult {
                success: true,
                message: "Created .env.example only (no source .env found or source was empty)".to_string(),
                files,
            })
        }
    }
}

#[tauri::command]
pub async fn env_create_example(target_path: String) -> Result<String, String> {
    let path = PathBuf::from(&target_path);
    let example_path = path.join(".env.example");

    let env_content = get_env_example_content();

    fs::write(&example_path, env_content)
        .map_err(|e| format!("Failed to create .env.example: {}", e))?;

    Ok(example_path.to_string_lossy().to_string())
}

fn find_source_env() -> Result<Option<String>, String> {
    // Check user's global .claude directory
    let home_dir = std::env::var("HOME")
        .or_else(|_| std::env::var("USERPROFILE"))
        .map_err(|_| "Failed to get home directory".to_string())?;

    let global_env = PathBuf::from(home_dir)
        .join(".claude")
        .join(".env");

    if global_env.exists() {
        return Ok(Some(global_env.to_string_lossy().to_string()));
    }

    // Check parent directory's .env (skill-manager repo)
    if let Ok(current_dir) = std::env::current_dir() {
        // Try parent directory first
        if let Some(parent) = current_dir.parent() {
            let parent_env = parent.join(".env");
            if parent_env.exists() {
                return Ok(Some(parent_env.to_string_lossy().to_string()));
            }
        }

        // Also check current directory's .env (in case running from skill-manager root)
        let current_env = current_dir.join(".env");
        if current_env.exists() {
            return Ok(Some(current_env.to_string_lossy().to_string()));
        }
    }

    Ok(None)
}

fn get_env_example_content() -> String {
    r#"# MCP 服务器环境变量
# ⚠️ 警告：不要提交真实的 .env 文件到版本控制
# 请复制此文件为 .env 并填入真实值

# GitHub MCP - GitHub 仓库操作
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 智谱 GLM MCP - 网络搜索、网页读取、仓库搜索
GLM_API_KEY=your_glm_api_key_here

# 智谱视觉 MCP - 图像/视频理解
ZAI_API_KEY=your_zai_api_key_here

# Notion MCP - Notion 文档管理
NOTION_API_KEY=your_notion_integration_token_here
NOTION_DATABASE_ID=your_notion_database_id_here

# 可选配置
# GEMINI_API_KEY=your_gemini_key_here
# OPENAI_API_KEY=your_openai_key_here
"#
.to_string()
}
