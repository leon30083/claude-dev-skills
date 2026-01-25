---
name: Skill Evolution Manager
description: 专门用于在对话结束时，根据用户反馈和对话内容总结优化并迭代现有 Skills 的核心工具。它通过吸取对话中的"精华"（如成功的解决方案、失败的教训、特定的代码规范）来持续演进 Skills 库。
license: MIT
---

# Skill Evolution Manager

这是整个 AI 技能系统的"进化中枢"。它不仅负责优化单个 Skill，还负责跨 Skill 的经验复盘和沉淀。

## 核心职责

1. **复盘诊断 (Session Review)**：在对话结束时，分析所有被调用的 Skill 的表现。
2. **经验提取 (Experience Extraction)**：将非结构化的用户反馈转化为结构化的 JSON 数据（`evolution.json`）。
3. **智能缝合 (Smart Stitching)**：将沉淀的经验自动写入 `SKILL.md`，确保持久化且不被版本更新覆盖。

## 使用场景

**Trigger**:
- `/evolve`
- "复盘一下刚才的对话"
- "我觉得刚才那个工具不太好用，记录一下"
- "把这个经验保存到 Skill 里"

## 工作流 (The Evolution Workflow)

### 1. 经验复盘 (Review & Extract)
当用户触发复盘时，Agent 必须执行：
1. **扫描上下文**：找出用户不满意的点（报错、风格不对、参数错误）或满意的点（特定 Prompt 效果好）。
2. **定位 Skill**：确定是哪个 Skill 需要进化（例如 `yt-dlp` 或 `baoyu-comic`）。
3. **生成 JSON**：在内存中构建如下 JSON 结构：
   ```json
   {
     "preferences": ["用户希望下载默认静音"],
     "fixes": ["Windows 下 ffmpeg 路径需转义"],
     "custom_prompts": "在执行前总是先打印预估耗时"
   }
   ```

### 2. 经验持久化 (Persist)
Agent 调用 `scripts/merge_evolution.py`，将上述 JSON 增量写入目标 Skill 的 `evolution.json` 文件中。
- **命令**: `python scripts/merge_evolution.py <skill_path> <json_string>`

### 3. 文档缝合 (Stitch)
Agent 调用 `scripts/smart_stitch.py`，将 `evolution.json` 的内容转化为 Markdown 并追加到 `SKILL.md` 末尾。
- **命令**: `python scripts/smart_stitch.py <skill_path>`

### 4. 跨版本对齐 (Align)
当 `skill-manager` 更新了某个 Skill 后，Agent 应主动运行 `smart_stitch.py`，将之前保存的经验"重新缝合"到新版文档中。

## 核心脚本

- `scripts/merge_evolution.py`: **增量合并工具**。负责读取旧 JSON，去重合并新 List，保存。
- `scripts/smart_stitch.py`: **文档生成工具**。负责读取 JSON，在 `SKILL.md` 末尾生成或更新 `## User-Learned Best Practices & Constraints` 章节。
- `scripts/align_all.py`: **全量对齐工具**。一键遍历所有 Skill 文件夹，将存在的 `evolution.json` 经验重新缝合回对应的 `SKILL.md`。常用于 `skill-manager` 批量更新后的经验还原。

## 最佳实践

- **不要直接修改 SKILL.md 的正文**：除非是明显的拼写错误。所有的经验修正应通过 `evolution.json` 通道进行，这样可以保证在 Skill 升级时经验不丢失。
- **多 Skill 协同**：如果一次对话涉及多个 Skill，请依次为每个 Skill 执行上述流程。

---

## User-Learned Best Practices & Constraints

> 本章节记录从实际使用中提取的经验教训，持续进化中。

### Git 策略：大文件预防与排除

**核心理念**：预防优于补救。在项目初始化阶段就建立正确的 .gitignore 策略。

#### 项目初始化 Git 配置工作流

在 `project-init-boilerplate` skill 执行时，应自动完成以下步骤：

```
1. 检测项目类型
   ├─ Node.js/TypeScript (package.json)
   ├─ Rust/Tauri (Cargo.toml)
   ├─ Python (requirements.txt, pyproject.toml)
   ├─ Go (go.mod)
   └─ Java/Gradle (build.gradle)

2. 生成对应的 .gitignore 模板（见下方模板）

3. 检查已追踪文件
   └─ 运行 git ls-files | grep -E 'node_modules/|target/|dist/'
   └─ 如发现违规文件，运行 git rm --cached 移除

4. 提交 .gitignore
   └─ 作为 Phase 2（配置同步）的一部分
```

#### 各类型项目的 .gitignore 模板

**Node.js / Tauri / React 项目**
```gitignore
# 依赖
node_modules/

# 构建产物
dist/
build/
out/

# Tauri 特定
src-tauri/target/
*.pdb
*.rlib
*.rmeta
*.dylib

# 日志
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# 环境变量
.env
.env.local
.env.*.local
```

**Rust 项目**
```gitignore
# 构建产物
/target/
**/*.rs.bk
*.pdb
*.rlib
*.rmeta
*.dylib
*.so

# Cargo
Cargo.lock

# IDE
.idea/
.vscode/
```

**Python 项目**
```gitignore
# 字节码
__pycache__/
*.py[cod]
*$py.class
*.so

# 虚拟环境
venv/
env/
ENV/
.venv/

# 分发 / 构建
/build/
/dist/
*.egg-info/
.eggs/
```

#### 推送前检查清单

在执行 `git push` 之前，必须运行以下检查：

```bash
# 1. 检查是否有依赖目录被追踪（应该返回空）
git ls-files | grep -E 'node_modules/|target/|dist/|venv/|__pycache__'

# 2. 检查是否有大文件（>10MB）
find . -type f -size +10M -not -path "./.git/*" -not -path "./node_modules/*"

# 3. 检查是否有敏感文件
git ls-files | grep -E '\.env$|\.key$|\.pem$|secret'

# 4. 检查即将推送的提交
git log origin/main..HEAD --stat
```

#### 与 project-init-boilerplate 的集成

**Phase 2: 配置同步** 应包含：

```python
# 伪代码示例
def generate_gitignore(project_type, target_path):
    template = GITIGNORE_TEMPLATES[project_type]
    gitignore_path = os.path.join(target_path, '.gitignore')

    # 如果已存在，追加而非覆盖
    if os.path.exists(gitignore_path):
        with open(gitignore_path, 'a') as f:
            f.write(f"\n# {project_type} specific\n")
            f.write(template)
    else:
        with open(gitignore_path, 'w') as f:
            f.write(template)

    # 检查并移除已追踪的违规文件
    check_and_remove_tracked_files(target_path)
```

#### 检查并移除已追踪文件的工具函数

```python
def check_and_remove_tracked_files(target_path):
    """检查并移除不应该被追踪的文件"""
    os.chdir(target_path)

    # 常见的不应追踪的模式
    patterns = [
        'node_modules/',
        'target/',
        'dist/',
        '__pycache__/',
        '*.pyc',
        '*.pdb',
        '*.rlib'
    ]

    for pattern in patterns:
        # 查找被追踪的文件
        result = run_command(f"git ls-files | grep -E '{pattern}'")
        if result.strip():
            print(f"⚠️  发现不应追踪的文件: {pattern}")
            # 从 Git 索引中移除（保留本地文件）
            run_command(f"git rm -r --cached --ignore-unmatch '{pattern}'")
```

#### 经验案例：2026-01-25 Tauri 项目初始化

**场景**：初始化 `project-init-gui` (Tauri + React 项目)

**问题**：
- `src-tauri/target/` 目录被意外追踪
- 包含 100MB+ 的 .pdb 和 .rlib 文件
- 导致推送失败

**根本原因**：
- 项目初始化时没有生成 .gitignore
- 或者 .gitignore 没有包含 Tauri 特定规则

**正确流程（应采用）**：
1. 检测到 `Cargo.toml` → 识别为 Tauri/Rust 项目
2. 生成包含以下规则的 .gitignore：
   ```gitignore
   src-tauri/target/
   *.pdb
   *.rlib
   *.rmeta
   ```
3. 在添加任何文件到 Git 之前，先提交 .gitignore
4. 运行 `git ls-files` 验证没有违规文件

**经验总结**：
- ✅ .gitignore 生成必须在 `git add` 之前完成
- ✅ 每种项目类型都有特定的忽略规则
- ✅ 验证步骤（git ls-files）必不可少
- ❌ 不要假设用户会手动配置 .gitignore

---

## User-Learned Best Practices & Constraints

> 本章节记录从实际使用中提取的经验教训，持续进化中。

### Git 问题处理原则

**✅ 简单优先原则**

遇到 Git 问题时，按以下顺序尝试解决方案：

1. **分析阶段**（30秒内完成）
   ```bash
   git status              # 查看当前状态
   git log --oneline -5    # 查看最近提交
   git log --stat <commit> # 查看具体改动了什么
   ```

2. **确定问题类型**
   - 大文件问题？→ 检查是否超过 100MB
   - 历史问题？→ 确定问题在哪个提交
   - 权限问题？→ 检查 remote URL

3. **选择解决方案**（从简到繁）
   - 方案 A: `git reset --soft` + 重新提交（最快）
   - 方案 B: `git revert`（安全）
   - 方案 C: `git rebase -i`（中等复杂度）
   - ❌ 避免使用 `git filter-branch`（除非绝对必要，非常慢）

**❌ 反模式：过度复杂化**

```bash
# 不要这样做
git filter-branch --force --index-filter \
  'git rm -rf --cached project-init-gui/src-tauri/target/' \
  --prune-empty --tag-name-filter cat -- --all
# 耗时：可能超过 10 分钟
# 风险：重写整个历史
```

```bash
# 应该这样做
git reset --soft <problem-commit>
git reset HEAD <problem-files>
git commit -m "fix: remove build artifacts"
# 耗时：几秒钟
# 风险：低（如果还未推送到远程）
```

---

### 项目初始化 .gitignore 规范

**Tauri/Rust 项目必须排除的文件**：

```gitignore
# Tauri
project-init-gui/src-tauri/target/

# Rust build artifacts
*.pdb      # Windows 调试符号文件（可达 100MB+）
*.rlib     # Rust 库文件（可达 50MB+）
*.rmeta    # Rust 元数据文件

# Node.js（如果存在）
node_modules/
dist/
```

**验证命令**（初始化后立即运行）：

```bash
# 检查是否有构建产物被追踪
git ls-files | grep -E '\.pdb$|\.rlib$|\.rmeta$|target/'

# 检查即将提交的大文件
git rev-list --objects --all |
  git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' |
  awk '/^blob/ {print substr($0,6)}' |
  sort -n -k2 | tail -10
```

---

### 推送失败诊断流程

当 GitHub 推送失败时：

```
错误信息：File X is Y MB; this exceeds GitHub's file size limit of 100.00 MB

诊断步骤：
1. 定位问题文件
   git log --all --full-history -- "path/to/large/file"

2. 确定文件是否已推送到远程
   git log origin/main..HEAD -- "path/to/large/file"
   # 如果有输出 → 本地未推送，可以用 reset
   # 如果无输出 → 已推送，需要用 filter-repo

3. 选择解决方案
   未推送：git reset --soft HEAD^ && 重新提交
   已推送：git filter-repo --path path/to/large/file --invert-paths
```

---

### 经验案例：2026-01-25 Git 推送问题

**场景**：推送 `feat/project-init-v2.5-skills-market` 分支失败

**错误信息**：
```
remote: error: File project-init-gui/src-tauri/target/debug/deps/project_init_gui.pdb is 122.10 MB
remote: error: File libwindows-00fd2333694b3b2a.rlib is 112.45 MB
remote: error: GH001: Large files detected
```

**根本原因**：
- `70982b5` 提交包含 `project-init-gui/src-tauri/target/` 目录
- Rust 构建产物（.pdb, .rlib）被意外提交

**错误处理**（❌ 不要这样做）：
1. 使用 `git filter-branch` 尝试清理历史
2. 等待超过 10 分钟仍未完成
3. 用户反馈："从未遇到过这种问题，是不是你的处理方式有错"

**正确处理**（✅ 应该这样做）：
1. 分析：`git log --stat 70982b5` 确认问题提交
2. 确认：文件未推送到远程（`git log origin..HEAD`）
3. 解决：
   ```bash
   git reset --soft fb0cf86  # 回到问题提交之前
   git reset HEAD project-init-gui/src-tauri/target/  # 从暂存区移除
   git commit -m "docs: 更新文档"  # 重新提交
   git push  # 成功
   ```
4. 耗时：约 2 分钟

**经验教训**：
- ✅ 先分析问题再选择工具
- ✅ 优先使用简单的解决方案
- ✅ 当用户质疑方法时，立即重新评估
- ❌ 避免使用耗时超过 5 分钟的 Git 操作
