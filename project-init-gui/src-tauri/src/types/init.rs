use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum InitPhase {
    #[serde(rename = "detect")]
    Detect,
    #[serde(rename = "mcp_config")]
    McpConfig,
    #[serde(rename = "skills")]
    Skills,
    #[serde(rename = "env_config")]
    EnvConfig,
    #[serde(rename = "memory")]
    Memory,
    #[serde(rename = "docs")]
    Docs,
    #[serde(rename = "market")]
    Market,
    #[serde(rename = "complete")]
    Complete,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InitPhaseInfo {
    pub id: InitPhase,
    pub name: String,
    pub description: String,
    pub status: String,
    pub progress: u32,
    pub logs: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InitProgress {
    pub current_phase: InitPhase,
    pub phases: Vec<InitPhaseInfo>,
    pub overall_progress: u32,
    pub is_complete: bool,
    pub has_error: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InitConfig {
    #[serde(rename = "targetPath")]
    pub target_path: String,
    #[serde(rename = "mcpMode")]
    pub mcp_mode: String,
    #[serde(rename = "mcpCustom", skip_serializing_if = "Option::is_none")]
    pub mcp_custom: Option<Vec<String>>,
    #[serde(rename = "envMode")]
    pub env_mode: String,
    #[serde(rename = "installSkills")]
    pub install_skills: bool,
    #[serde(rename = "initMemory")]
    pub init_memory: bool,
    #[serde(rename = "selectedSkills", skip_serializing_if = "Option::is_none")]
    pub selected_skills: Option<Vec<String>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InitResult {
    pub success: bool,
    #[serde(rename = "completedPhases")]
    pub completed_phases: Vec<InitPhase>,
    #[serde(rename = "failedPhase", skip_serializing_if = "Option::is_none")]
    pub failed_phase: Option<InitPhase>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
    pub summary: serde_json::Value,
}
