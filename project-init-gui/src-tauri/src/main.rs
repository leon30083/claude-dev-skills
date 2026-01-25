// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod types;

use commands::{env, init, mcp, skills};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            // MCP commands
            mcp::mcp_list,
            mcp::mcp_config_get,
            mcp::mcp_config_set,
            mcp::mcp_validate,
            // Env commands
            env::env_detect,
            env::env_copy,
            env::env_create_example,
            // Skills commands
            skills::skills_market_leaderboard,
            skills::skills_market_recommend,
            skills::skills_install,
            skills::skills_list,
            skills::skills_uninstall,
            // Init commands
            init::start_init,
            init::cancel_init,
            init::get_init_progress,
            init::analyze_project,
            init::get_manual_init_command,
            init::open_in_new_terminal,
            init::send_init_command_to_terminal,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn main() {
    run()
}
