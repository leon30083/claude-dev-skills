# Tauri Best Practices

This document provides best practices for building Claude Code GUI applications using Tauri.

## Core Principles

### 1. Security

**Always validate user input:**
```rust
#[tauri::command]
pub fn generate_command(config: UserConfig) -> Result<String, String> {
    // Validate target path exists
    if !std::path::Path::new(&config.target_path).exists() {
        return Err("Target path does not exist".to_string());
    }

    // Validate MCP mode
    if !["full", "minimal", "custom"].contains(&config.mcp_mode.as_str()) {
        return Err("Invalid MCP mode".to_string());
    }

    Ok(generate_claude_prompt(&config))
}
```

**Never execute shell commands directly from user input:**
```rust
// BAD - command injection vulnerability
let output = Command::new("sh")
    .arg("-c")
    .arg(format!("cd {}", user_input))
    .output()?;

// GOOD - use proper argument handling
let output = Command::new("cd")
    .arg(user_input)
    .output()?;
```

### 2. Error Handling

**Use descriptive error messages:**
```rust
#[tauri::command]
pub fn save_config(config: UserConfig) -> Result<(), String> {
    let config_dir = dirs::config_dir()
        .ok_or_else(|| "Cannot find system config directory".to_string())?;

    fs::create_dir_all(&config_dir)
        .map_err(|e| format!("Failed to create config directory: {}", e))?;

    // ...
}
```

**Propagate errors properly:**
```rust
// Use ? operator to propagate errors
let json = serde_json::to_string_pretty(&config)
    .map_err(|e| format!("Serialization failed: {}", e))?;
```

### 3. Async Operations

**Use Tokio for async I/O:**
```rust
#[tauri::command]
async fn fetch_skills_market() -> Result<Vec<Skill>, String> {
    let client = reqwest::Client::new();
    let response = client
        .get("https://skills.sh/api/skills")
        .send()
        .await
        .map_err(|e| format!("Request failed: {}", e))?;

    let skills: Vec<Skill> = response
        .json()
        .await
        .map_err(|e| format!("Parse failed: {}", e))?;

    Ok(skills)
}
```

### 4. State Management

**Use Tauri's state management:**
```rust
// Define app state
struct AppState {
    config: Arc<Mutex<UserConfig>>,
}

// Initialize in main()
fn main() {
    tauri::Builder::default()
        .manage(AppState {
            config: Arc::new(Mutex::new(UserConfig::default())),
        })
        .invoke_handler(tauri::generate_handler![
            get_config,
            update_config
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

// Use in command
#[tauri::command]
fn get_config(state: tauri::State<AppState>) -> UserConfig {
    state.config.lock().unwrap().clone()
}
```

## Performance

### 1. Minimize Bridge Calls

**Batch operations when possible:**
```rust
// BAD - multiple bridge calls
#[tauri::command]
fn get_mcp_servers() -> Vec<String> { /* ... */ }
#[tauri::command]
fn get_env_vars() -> Vec<String> { /* ... */ }
#[tauri::command]
fn get_skills() -> Vec<String> { /* ... */ }

// GOOD - single bridge call
#[tauri::command]
fn get_all_config() -> AllConfig {
    AllConfig {
        mcp_servers: get_mcp_servers(),
        env_vars: get_env_vars(),
        skills: get_skills(),
    }
}
```

### 2. Use Efficient Serialization

**Prevent large data transfers:**
```rust
// BAD - send entire file contents
#[tauri::command]
fn read_file(path: String) -> String {
    fs::read_to_string(path).unwrap()
}

// GOOD - send only what's needed
#[tauri::command]
fn read_file_metadata(path: String) -> FileMetadata {
    let metadata = fs::metadata(path).unwrap();
    FileMetadata {
        size: metadata.len(),
        modified: metadata.modified().unwrap(),
        // ...
    }
}
```

## Cross-Platform Compatibility

### 1. Path Handling

**Use appropriate path separators:**
```rust
fn format_path_for_prompt(path: &str) -> String {
    #[cfg(target_os = "windows")]
    {
        path.replace('\\', "/")  // Claude prefers Unix style
    }
    #[cfg(not(target_os = "windows"))]
    {
        path.to_string()
    }
}
```

### 2. Configuration Directories

**Use platform-specific config directories:**
```rust
use dirs;

let config_dir = dirs::config_dir()
    .expect("Cannot find config directory");

// Windows: C:\Users\<user>\AppData\Roaming
// macOS: ~/Library/Application Support
// Linux: ~/.config
```

### 3. Clipboard Operations

**Use platform-appropriate clipboard API:**
```rust
#[tauri::command]
fn copy_to_clipboard(text: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        // Use Windows clipboard API
        use clipboard_win::{formats, set_clipboard};
        set_clipboard(formats::Unicode, text)
            .map_err(|e| format!("Clipboard error: {}", e))?;
    }
    #[cfg(target_os = "macos")]
    {
        // Use macOS clipboard API
        // ...
    }
    #[cfg(target_os = "linux")]
    {
        // Use X11/Wayland clipboard API
        // ...
    }
    Ok(())
}
```

## Testing

### 1. Unit Tests

**Test command logic separately:**
```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_generate_prompt() {
        let config = UserConfig {
            target_path: "/test/path".to_string(),
            mcp_mode: "full".to_string(),
            // ...
        };

        let prompt = generate_claude_prompt(&config);
        assert!(prompt.contains("/test/path"));
        assert!(prompt.contains("full"));
    }
}
```

### 2. Integration Tests

**Test frontend-backend integration:**
```typescript
// tests/commands.test.ts
import { invoke } from '@tauri-apps/api/core';

test('generate_command returns valid prompt', async () => {
  const config = {
    targetPath: '/test/path',
    mcpMode: 'full'
  };

  const prompt = await invoke('generate_command', { config });
  expect(prompt).toContain('/test/path');
  expect(prompt).toContain('full');
});
```

## Resources

- **Tauri Documentation**: https://tauri.app/
- **Tauri Book**: https://tauri.app/v1/guides/
- **Rust Best Practices**: https://rust-lang.github.io/rust-clippy/master/
