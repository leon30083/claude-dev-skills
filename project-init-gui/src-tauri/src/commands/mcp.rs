use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::process::Command;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MCPServer {
    #[serde(rename = "type")]
    pub type_: Option<String>,
    pub command: Option<String>,
    pub args: Option<Vec<String>>,
    pub env: Option<HashMap<String, String>>,
    pub url: Option<String>,
    pub headers: Option<HashMap<String, String>>,
    #[serde(default)]
    pub disabled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MCPConfig {
    pub mcpServers: HashMap<String, MCPServer>,
    #[serde(rename = "notes")]
    pub notes: Option<Notes>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Notes {
    pub project: Option<String>,
    pub description: Option<String>,
    #[serde(rename = "installed_date")]
    pub installed_date: Option<String>,
    #[serde(rename = "mcp_servers_count")]
    pub mcp_servers_count: Option<usize>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MCPInfo {
    pub name: String,
    pub config: MCPServer,
    pub enabled: bool,
    pub status: String,
    pub description: String,
}

#[tauri::command]
pub async fn mcp_list() -> Result<Vec<MCPInfo>, String> {
    // Try to get the list from claude CLI
    let output = Command::new("claude")
        .args(&["mcp", "list"])
        .output();

    match output {
        Ok(output) => {
            if output.status.success() {
                // Parse the output to get MCP info
                // For now, return an empty list with a note
                Ok(vec![])
            } else {
                // claude CLI might not be available, return empty list
                Ok(vec![])
            }
        }
        Err(_) => {
            // claude CLI not found, return empty list
            Ok(vec![])
        }
    }
}

#[tauri::command]
pub async fn mcp_config_get() -> Result<MCPConfig, String> {
    // Get the current project root (parent of skill-manager)
    let project_root = get_project_root()?;
    let config_path = project_root.join(".claude").join("mcp_config.json");

    if !config_path.exists() {
        // Return empty config
        return Ok(MCPConfig {
            mcpServers: HashMap::new(),
            notes: None,
        });
    }

    let content = fs::read_to_string(&config_path)
        .map_err(|e| format!("Failed to read config: {}", e))?;

    let config: MCPConfig = serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse config: {}", e))?;

    Ok(config)
}

#[tauri::command]
pub async fn mcp_config_set(config: MCPConfig) -> Result<(), String> {
    let project_root = get_project_root()?;
    let claude_dir = project_root.join(".claude");

    // Create .claude directory if it doesn't exist
    fs::create_dir_all(&claude_dir)
        .map_err(|e| format!("Failed to create .claude directory: {}", e))?;

    let config_path = claude_dir.join("mcp_config.json");

    let content = serde_json::to_string_pretty(&config)
        .map_err(|e| format!("Failed to serialize config: {}", e))?;

    fs::write(&config_path, content)
        .map_err(|e| format!("Failed to write config: {}", e))?;

    Ok(())
}

#[tauri::command]
pub async fn mcp_validate() -> Result<ValidationResult, String> {
    let project_root = get_project_root()?;
    let config_path = project_root.join(".claude").join("mcp_config.json");

    if !config_path.exists() {
        return Ok(ValidationResult {
            valid: false,
            message: "MCP config does not exist".to_string(),
        });
    }

    // Try to parse the config
    let content = fs::read_to_string(&config_path)
        .map_err(|e| format!("Failed to read config: {}", e))?;

    let _config: MCPConfig = serde_json::from_str(&content)
        .map_err(|e| format!("Invalid JSON: {}", e))?;

    // Try to run claude mcp list
    let output = Command::new("claude")
        .args(&["mcp", "list"])
        .output();

    match output {
        Ok(output) => {
            if output.status.success() {
                Ok(ValidationResult {
                    valid: true,
                    message: "Configuration is valid and MCP servers are accessible".to_string(),
                })
            } else {
                Ok(ValidationResult {
                    valid: false,
                    message: format!("MCP servers error: {}", String::from_utf8_lossy(&output.stderr)),
                })
            }
        }
        Err(e) => {
            Ok(ValidationResult {
                valid: false,
                message: format!("Claude CLI not found: {}", e),
            })
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValidationResult {
    pub valid: bool,
    pub message: String,
}

fn get_project_root() -> Result<PathBuf, String> {
    // Get the current working directory
    let current_dir = std::env::current_dir()
        .map_err(|e| format!("Failed to get current directory: {}", e))?;

    // For now, use the current directory as the project root
    // In a real app, you might want to search for .git or other markers
    Ok(current_dir)
}
