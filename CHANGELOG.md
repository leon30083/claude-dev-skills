# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-01-27

### Changed
- **BREAKING**: Removed Tauri desktop GUI (45 files deleted)
- Replaced with standalone HTML tool (single-file, zero-dependency)
- Updated `claude-code-gui-generator` skill to focus on standalone HTML tools
- Removed all references to "minimal" MCP mode - standard MCP configuration only

### Added
- **Standalone HTML Tool**: `project-init-gui/standalone/index.html`
  - Single-file HTML (all CSS/JS embedded)
  - Zero dependencies (no npm install or build tools)
  - Browser-based execution
  - Real-time command generation preview
- New trigger phrases for `project-init-boilerplate`:
  - "使用 HTML 工具初始化"
  - "打开初始化界面"
  - "生成初始化指令"
- Pattern 1a: Using HTML tool (recommended for beginners)

### Removed
- Tauri 2.0 desktop application
  - React components (17 files)
  - Rust commands (8 files)
  - Node.js build dependencies
  - All GUI configuration files (package.json, vite.config.ts, tsconfig.json, etc.)
- TROUBLESHOOTING.md: Entire "GUI 相关问题" chapter (~200 lines)
- MCP_BEST_PRACTICES.md: Entire "GUI Environment" chapter (~135 lines)
- AUTO_DEV_WORKFLOW.md: GUI scenarios and modes, replaced with standalone HTML tool scenarios

### Documentation
- Updated `claude-code-gui-generator/SKILL.md`:
  - From "Tauri desktop app generator" to "Standalone HTML tool generator"
  - Emphasizes "single-file, zero-dependency, browser-based"
  - Complete standalone HTML implementation guide
- Updated `project-init-boilerplate/SKILL.md`:
  - Added new trigger phrases
  - Added Pattern 1a with usage instructions
  - Added reference to standalone/index.html
- Updated `README.md`:
  - Version 0.2.0 → 0.3.0
  - Removed GUI startup instructions
  - Added standalone HTML tool section
  - Updated changelog
- Updated `CLAUDE.md`:
  - Replaced GUI tool with standalone HTML tool
  - Simplified project structure
  - Updated quick start scenarios
  - Added v0.3.0 update log
- Updated `docs/SKILLS_USAGE_GUIDE.md`:
  - Rewrote claude-code-gui-generator section
  - Updated trigger phrase quick reference
- Updated `docs/MCP_BEST_PRACTICES.md`:
  - Deleted GUI Environment chapter
- Updated `docs/AUTO_DEV_WORKFLOW.md`:
  - Replaced GUI scenarios with standalone HTML tool scenario
  - Updated mode 5 to use standalone HTML tool
- Updated `docs/TROUBLESHOOTING.md`:
  - Deleted entire GUI troubleshooting chapter

### Technical Details

**Files Deleted**:
```
project-init-gui/
├── src/ (React frontend - deleted)
│   ├── components/ (17 React components)
│   ├── services/ (3 services)
│   ├── App.tsx, main.tsx, index.css
├── src-tauri/ (Rust backend - deleted)
│   ├── src/commands/ (8 Rust commands)
│   ├── icons/, Cargo.toml, tauri.conf.json
├── package.json, package-lock.json
├── vite.config.ts, tsconfig.json, postcss.config.js
├── index.html (Vite entry)
├── README.md, ARCHITECTURE.md
└── app-icon.png, app-icon.svg
```

**Files Preserved**:
```
project-init-gui/
├── .gitignore
└── standalone/
    └── index.html (single-file HTML tool)
```

### Migration Notes

If you were using the Tauri GUI:

1. **Before** (v0.2.0):
   ```bash
   cd project-init-gui
   npm run tauri:dev
   ```

2. **After** (v0.3.0):
   ```bash
   # Just open in browser
   open project-init-gui/standalone/index.html
   ```

3. No installation or build steps required
4. All functionality preserved in simpler, more portable format

---

## [0.2.0] - 2026-01-25

### Added
- **project-init-gui**: Tauri desktop application
  - 4-stage initialization wizard
  - Skills market integration (skills.sh API)
  - MCP visual configuration interface
  - Environment variable intelligent configuration
  - Real-time configuration summary display
- **claude-code-gui-generator skill**: GUI generator (8th skill)
  - CLI command generation pattern
  - Frontend-first design philosophy
  - Result parsing strategies
  - Multi-step workflow patterns

### Changed
- Changed from automatic execution to command generation
- Manual paste execution pattern (generate → copy → paste → execute)
- Frontend-first architecture (simplified backend, frontend generates command strings)

---

## [0.1.0] - 2026-01-23

### Added
- Initial version
- 3 core Skills
- 10 MCP servers configuration
- Complete documentation system
- Memory MCP knowledge bank initialization
