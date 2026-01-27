use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::process::Command;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillInfo {
    pub name: String,
    pub description: String,
    pub installs: u32,
    pub source: String,
    pub category: String,
    pub installed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectTypeInfo {
    pub project_type: String,
    pub framework: Option<String>,
    pub language: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecommendedSkills {
    pub project_type: String,
    pub skills: Vec<SkillInfo>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InstalledSkill {
    pub name: String,
    pub description: String,
    pub path: String,
}

/// Get skills leaderboard from skills.sh API
#[tauri::command]
pub async fn skills_market_leaderboard() -> Result<Vec<SkillInfo>, String> {
    // Try to fetch from skills.sh API
    let api_url = "https://skills.sh/api/skills";

    let api_result = match fetch_skills_from_api(api_url).await {
        Ok(skills) if !skills.is_empty() => {
            eprintln!("Successfully fetched {} skills from skills.sh API", skills.len());
            return Ok(skills);
        }
        Ok(_) => {
            eprintln!("API returned empty skills list, using fallback");
            Ok(get_fallback_skills())
        }
        Err(e) => {
            eprintln!("API request failed: {}, using fallback skills", e);
            Ok(get_fallback_skills())
        }
    };

    api_result
}

/// Fetch skills from the API
async fn fetch_skills_from_api(api_url: &str) -> Result<Vec<SkillInfo>, String> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

    let response = client.get(api_url)
        .header("User-Agent", "project-init-gui/0.2.0")
        .send()
        .await
        .map_err(|e| format!("Failed to fetch skills: {}", e))?;

    if !response.status().is_success() {
        let status = response.status();
        let error_text = response.text().await.unwrap_or_else(|_| "Unable to read error".to_string());
        return Err(format!("API returned error {}: {}", status, error_text));
    }

    let json: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse response: {}", e))?;

    let mut skills = Vec::new();

    // Parse skills from API response
    if let Some(skills_array) = json.get("skills").and_then(|s| s.as_array()) {
        for skill in skills_array {
            let name = skill.get("name")
                .and_then(|n| n.as_str())
                .unwrap_or("unknown")
                .to_string();

            let installs = skill.get("installs")
                .and_then(|i| i.as_u64())
                .unwrap_or(0) as u32;

            let source = skill.get("topSource")
                .and_then(|s| s.as_str())
                .unwrap_or("N/A")
                .to_string();

            skills.push(SkillInfo {
                name: name.clone(),
                description: get_skill_description(&name),
                installs,
                source,
                category: get_skill_category(&name),
                installed: check_skill_installed(&name),
            });
        }
    }

    // Sort by installs
    skills.sort_by(|a, b| b.installs.cmp(&a.installs));

    Ok(skills)
}

/// Get fallback skills when API is unavailable
fn get_fallback_skills() -> Vec<SkillInfo> {
    vec![
        SkillInfo {
            name: "vercel-react-best-practices".to_string(),
            description: "React and Next.js performance optimization guidelines from Vercel Engineering".to_string(),
            installs: 50000,
            source: "Popular".to_string(),
            category: "Frontend".to_string(),
            installed: false,
        },
        SkillInfo {
            name: "web-design-guidelines".to_string(),
            description: "Review UI code for Web Interface Guidelines compliance".to_string(),
            installs: 45000,
            source: "Popular".to_string(),
            category: "Frontend".to_string(),
            installed: false,
        },
        SkillInfo {
            name: "vercel-deploy-claimable".to_string(),
            description: "One-click deploy to Vercel platform".to_string(),
            installs: 30000,
            source: "Popular".to_string(),
            category: "Deployment".to_string(),
            installed: false,
        },
        SkillInfo {
            name: "github-to-skills".to_string(),
            description: "Automated factory for converting GitHub repositories into specialized AI skills".to_string(),
            installs: 25000,
            source: "Popular".to_string(),
            category: "Development".to_string(),
            installed: false,
        },
        SkillInfo {
            name: "glm-mcp-helper".to_string(),
            description: "Guide for configuring and using GLM (Zhipu AI) MCP servers".to_string(),
            installs: 20000,
            source: "Popular".to_string(),
            category: "MCP".to_string(),
            installed: false,
        },
    ]
}

/// Get recommended skills based on project type
#[tauri::command]
pub async fn skills_market_recommend(target_path: String) -> Result<RecommendedSkills, String> {
    let project_info = detect_project_type(&target_path).await?;

    let recommended = get_recommended_skills(&project_info.project_type);

    Ok(RecommendedSkills {
        project_type: project_info.project_type,
        skills: recommended,
    })
}

/// Install a skill using npx add-skill
#[tauri::command]
pub async fn skills_install(skill_name: String) -> Result<String, String> {
    // Check if npx is available
    let npx_check = Command::new("npx")
        .arg("--version")
        .output();

    if npx_check.is_err() {
        return Err("npx not found. Please install Node.js and npm.".to_string());
    }

    // Use add-skill to install
    let output = Command::new("npx")
        .args([
            "add-skill",
            "vercel-labs/agent-skills",
            "--skill",
            &skill_name,
            "-a",
            "claude-code",
            "-g",
            "-y"
        ])
        .output()
        .map_err(|e| format!("Failed to execute npx: {}", e))?;

    if output.status.success() {
        Ok(format!("Skill '{}' installed successfully!", skill_name))
    } else {
        let error = String::from_utf8_lossy(&output.stderr);
        Err(format!("Failed to install skill: {}", error))
    }
}

/// List installed skills
#[tauri::command]
pub async fn skills_list(target_path: String) -> Result<Vec<InstalledSkill>, String> {
    let skills_dir = PathBuf::from(&target_path)
        .join(".claude")
        .join("skills");

    if !skills_dir.exists() {
        return Ok(Vec::new());
    }

    let mut skills = Vec::new();

    let entries = fs::read_dir(&skills_dir)
        .map_err(|e| format!("Failed to read skills directory: {}", e))?;

    for entry in entries.flatten() {
        let path = entry.path();

        if path.is_dir() {
            let skill_name = path.file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("unknown")
                .to_string();

            let skill_md = path.join("SKILL.md");
            let description = if skill_md.exists() {
                extract_description_from_skill_md(&skill_md)?
            } else {
                "No description available".to_string()
            };

            skills.push(InstalledSkill {
                name: skill_name,
                description,
                path: path.to_string_lossy().to_string(),
            });
        }
    }

    skills.sort_by(|a, b| a.name.cmp(&b.name));

    Ok(skills)
}

/// Uninstall a skill
#[tauri::command]
pub async fn skills_uninstall(target_path: String, skill_name: String) -> Result<String, String> {
    let skill_dir = PathBuf::from(&target_path)
        .join(".claude")
        .join("skills")
        .join(&skill_name);

    if !skill_dir.exists() {
        return Err(format!("Skill '{}' not found", skill_name));
    }

    fs::remove_dir_all(&skill_dir)
        .map_err(|e| format!("Failed to remove skill directory: {}", e))?;

    Ok(format!("Skill '{}' uninstalled successfully", skill_name))
}

/// Detect project type from path
async fn detect_project_type(path: &str) -> Result<ProjectTypeInfo, String> {
    let target = PathBuf::from(path);

    // Check for package.json
    let package_json = target.join("package.json");
    if package_json.exists() {
        let content = fs::read_to_string(&package_json)
            .map_err(|e| format!("Failed to read package.json: {}", e))?;

        let json: serde_json::Value = serde_json::from_str(&content)
            .map_err(|_| "Failed to parse package.json".to_string())?;

        // Check dependencies
        let deps = json.get("dependencies")
            .and_then(|d| d.as_object())
            .or_else(|| json.get("devDependencies").and_then(|d| d.as_object()));

        if let Some(deps) = deps {
            if deps.contains_key("next") {
                return Ok(ProjectTypeInfo {
                    project_type: "nextjs-app".to_string(),
                    framework: Some("Next.js".to_string()),
                    language: Some("TypeScript".to_string()),
                });
            } else if deps.contains_key("react") {
                return Ok(ProjectTypeInfo {
                    project_type: "react-app".to_string(),
                    framework: Some("React".to_string()),
                    language: Some("TypeScript".to_string()),
                });
            } else if deps.contains_key("vue") {
                return Ok(ProjectTypeInfo {
                    project_type: "vue-app".to_string(),
                    framework: Some("Vue".to_string()),
                    language: Some("TypeScript".to_string()),
                });
            } else if deps.contains_key("electron") {
                return Ok(ProjectTypeInfo {
                    project_type: "electron-app".to_string(),
                    framework: Some("Electron".to_string()),
                    language: Some("TypeScript".to_string()),
                });
            }
        }

        return Ok(ProjectTypeInfo {
            project_type: "nodejs-app".to_string(),
            framework: Some("Node.js".to_string()),
            language: Some("JavaScript".to_string()),
        });
    }

    // Check for go.mod
    if target.join("go.mod").exists() {
        return Ok(ProjectTypeInfo {
            project_type: "go-service".to_string(),
            framework: Some("Go".to_string()),
            language: Some("Go".to_string()),
        });
    }

    // Check for pyproject.toml
    if target.join("pyproject.toml").exists() {
        return Ok(ProjectTypeInfo {
            project_type: "python-package".to_string(),
            framework: Some("Python".to_string()),
            language: Some("Python".to_string()),
        });
    }

    // Check for Cargo.toml
    if target.join("Cargo.toml").exists() {
        return Ok(ProjectTypeInfo {
            project_type: "rust-cli".to_string(),
            framework: Some("Rust".to_string()),
            language: Some("Rust".to_string()),
        });
    }

    // Default
    Ok(ProjectTypeInfo {
        project_type: "generic".to_string(),
        framework: None,
        language: None,
    })
}

/// Get recommended skills for a project type
fn get_recommended_skills(project_type: &str) -> Vec<SkillInfo> {
    let default_skills = vec!["web-design-guidelines"];

    let recommended = match project_type {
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
        "go-service" | "rust-cli" | "python-package" | "electron-app" => vec![
            "web-design-guidelines",
        ],
        _ => default_skills,
    };

    recommended.iter().map(|&name| SkillInfo {
        name: name.to_string(),
        description: get_skill_description(name),
        installs: 0,
        source: "Recommended".to_string(),
        category: get_skill_category(name),
        installed: check_skill_installed(name),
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
        "skill-manager" =>
            "Lifecycle manager for GitHub-based skills".to_string(),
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
        "github-to-skills" | "skill-creator" | "skill-manager" => "Development".to_string(),
        "glm-mcp-helper" => "MCP".to_string(),
        "project-init-boilerplate" => "Initialization".to_string(),
        _ => "General".to_string(),
    }
}

/// Check if a skill is installed in the current project
fn check_skill_installed(_name: &str) -> bool {
    // For now, return false. In a real implementation, we would check
    // the current project's .claude/skills directory
    false
}

/// Extract description from SKILL.md file
fn extract_description_from_skill_md(path: &PathBuf) -> Result<String, String> {
    let content = fs::read_to_string(path)
        .map_err(|e| format!("Failed to read SKILL.md: {}", e))?;

    // Try to extract description from frontmatter
    for line in content.lines() {
        if line.starts_with("description:") {
            let desc = line.replacen("description:", "", 1)
                .replacen("\"", "", 2)
                .trim()
                .to_string();
            if !desc.is_empty() {
                return Ok(desc);
            }
        }
    }

    // Fallback: try to get first line after ---
    let mut in_frontmatter = false;
    for line in content.lines() {
        if line == "---" {
            in_frontmatter = !in_frontmatter;
            continue;
        }
        if !in_frontmatter && !line.trim().is_empty() {
            return Ok(line.trim().to_string());
        }
    }

    Ok("No description".to_string())
}
