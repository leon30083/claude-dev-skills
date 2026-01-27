#!/bin/bash
# skills-market.sh - Skills Marketplace Integration (v2.5)
#
# ⚠️ DEPRECATION NOTICE:
# 推荐使用 skills-market-helper skill 替代：
#
#   触发："检查技能市场" 或 "推荐 React 技能"
#
# 新 skill 提供：
# - 更好的错误处理
# - 跨平台兼容性
# - JSON 输出便于解析
# - 与 Claude Code 工作流集成
#
# 本脚本将继续工作，但不推荐用于新工作流。
#
# --- 原始说明 ---
#
# Integrates with skills.sh API to discover and install community skills.
# Features:
# - Fetch skills leaderboard from skills.sh
# - Recommend skills based on project type
# - Install skills using add-skill CLI
# - Display trending and popular skills
#
# Usage:
#   ./skills-market.sh <target-path> [action]
#
# Actions:
#   leaderboard  - Show top skills from skills.sh
#   recommend    - Recommend skills based on project type
#   install      - Install a specific skill
#   trending     - Show recently updated skills
#
# Examples:
#   ./skills-market.sh /path/to/project leaderboard
#   ./skills-market.sh /path/to/project recommend
#   ./skills-market.sh /path/to/project install vercel-react-best-practices

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Arguments
TARGET_PATH="${1:-.}"
ACTION="${2:-leaderboard}"

# API endpoints (corrected based on skills.sh API)
SKILLS_API="https://skills.sh/api/skills"
LEADERBOARD_URL="https://skills.sh"

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_skill() {
    echo -e "${CYAN}[SKILL]${NC} $1"
}

# Fetch skills leaderboard from skills.sh API
get_leaderboard() {
    print_info "Fetching skills leaderboard from skills.sh..."

    # Create temp file
    local tmp_file=$(mktemp)

    # Fetch with timeout
    if command -v curl &> /dev/null; then
        curl -s --max-time 10 "$SKILLS_API" -o "$tmp_file" 2>/dev/null || {
            print_error "Failed to fetch skills from skills.sh"
            rm -f "$tmp_file"
            return 1
        }
    elif command -v wget &> /dev/null; then
        wget -q -O "$tmp_file" --timeout=10 "$SKILLS_API" 2>/dev/null || {
            print_error "Failed to fetch skills from skills.sh"
            rm -f "$tmp_file"
            return 1
        }
    else
        print_error "Neither curl nor wget is available"
        rm -f "$tmp_file"
        return 1
    fi

    # Check if file has content
    if [ ! -s "$tmp_file" ]; then
        print_error "Empty response from skills.sh API"
        rm -f "$tmp_file"
        return 1
    fi

    # Parse and display
    if command -v jq &> /dev/null; then
        # Use jq for pretty printing
        local skills=$(jq -r '.skills[]? | "\(.name // "unknown"),\(.installs // 0),\(.topSource // "N/A")"' "$tmp_file" 2>/dev/null || echo "")

        if [ -z "$skills" ]; then
            print_warning "No skills found or API response format changed"
            cat "$tmp_file" | head -20
        else
            echo ""
            echo "=========================================="
            echo "  Skills.sh Leaderboard"
            echo "=========================================="
            echo ""
            printf "%-40s %-12s %-30s\n" "Skill Name" "Installs" "Source"
            printf "%-40s %-12s %-30s\n" "-----------------------------------" "--------" "------------------------------"

            echo "$skills" | while IFS=',' read -r name installs source; do
                printf "%-40s %-12s %-30s\n" "$name" "$installs" "$source"
            done
            echo ""
        fi
    else
        # Fallback: Use sed/awk to parse JSON (simple but works)
        print_warning "jq not found, using built-in parser"
        echo ""
        echo "=========================================="
        echo "  Skills.sh Leaderboard (Top 10)"
        echo "=========================================="
        echo ""
        printf "%-40s %-12s %-30s\n" "Skill Name" "Installs" "Source"
        printf "%-40s %-12s %-30s\n" "-----------------------------------" "--------" "------------------------------"

        # Parse JSON using sed (simple approach for specific format)
        grep -o '"name":"[^"]*"' "$tmp_file" | sed 's/"name":"//' | sed 's/"$//' | head -10 | while read -r name; do
            # Find installs for this skill
            local installs=$(grep -o '"'"$name"'[^}]*"installs":[0-9]*' "$tmp_file" | grep -o '"installs":[0-9]*' | head -1 | sed 's/"installs"://' || echo "0")
            # Find source for this skill
            local source=$(grep -o '"'"$name"'[^}]*"topSource":"[^"]*"' "$tmp_file" | grep -o '"topSource":"[^"]*"' | head -1 | sed 's/"topSource":"//' | sed 's/"$//' || echo "N/A")
            printf "%-40s %-12s %-30s\n" "$name" "$installs" "$source"
        done
        echo ""
        echo "💡 Tip: Install jq for better formatting:"
        echo "   - Windows (Git Bash): pacman -S jq"
        echo "   - macOS: brew install jq"
        echo "   - Linux: sudo apt-get install jq"
        echo ""
    fi

    rm -f "$tmp_file"
    print_success "Leaderboard fetched successfully!"
}

# Recommend skills based on project type
recommend_skills() {
    local project_type=$(detect_project_type)

    print_info "Detected project type: $project_type"
    echo ""

    case "$project_type" in
        nextjs*)
            print_skill "Recommended Skills for Next.js:"
            echo ""
            echo "  1. vercel-react-best-practices"
            echo "     - Vercel React/Next.js performance optimization"
            echo "     - Trigger: 'Review performance', 'Optimize bundle'"
            echo ""
            echo "  2. web-design-guidelines"
            echo "     - Web interface best practices review"
            echo "     - Trigger: 'Review my UI', 'Check accessibility'"
            echo ""
            echo "  3. vercel-deploy-claimable"
            echo "     - One-click deploy to Vercel"
            echo "     - Trigger: 'Deploy my app', 'Push to production'"
            ;;

        react*)
            print_skill "Recommended Skills for React:"
            echo ""
            echo "  1. vercel-react-best-practices"
            echo "     - React performance optimization guide"
            echo "     - Trigger: 'Review performance'"
            echo ""
            echo "  2. web-design-guidelines"
            echo "     - UI/UX best practices"
            echo "     - Trigger: 'Review my UI'"
            ;;

        vue*)
            print_skill "Recommended Skills for Vue:"
            echo ""
            echo "  1. web-design-guidelines"
            echo "     - UI/UX best practices (framework-agnostic)"
            echo "     - Trigger: 'Review my UI'"
            ;;

        go-service*)
            print_skill "Recommended Skills for Go Services:"
            echo ""
            echo "  1. web-design-guidelines"
            echo "     - API design best practices"
            echo ""
            echo "  2. Frontend-specific skills (if building frontend)"
            ;;

        generic*)
            print_skill "Recommended Skills for General Projects:"
            echo ""
            echo "  1. web-design-guidelines"
            echo "     - Universal web best practices"
            echo "     - Trigger: 'Review my UI'"
            echo ""
            echo "  2. frontend-design"
            echo "     - General frontend guidelines"
            ;;

        *)
            print_skill "Recommended Skills:"
            echo ""
            echo "  1. web-design-guidelines"
            echo "     - Universal web best practices"
            echo ""
            echo "  2. git-workflow"
            echo "     - Git workflow best practices"
            ;;
    esac

    echo ""
    print_info "To install a skill, run:"
    echo "  npx add-skill vercel-labs/agent-skills --skill <skill-name> -g -y"
    echo ""
}

# Detect project type
detect_project_type() {
    local target="$TARGET_PATH"

    # Check for package.json
    if [ -f "$target/package.json" ]; then
        if command -v jq &> /dev/null; then
            local deps=$(jq -r '.dependencies // {} | keys | join(" ")' "$target/package.json" 2>/dev/null || echo "")

            if echo "$deps" | grep -q "next"; then
                echo "nextjs-app"
            elif echo "$deps" | grep -q "react"; then
                echo "react-app"
            elif echo "$deps" | grep -q "vue"; then
                echo "vue-app"
            elif echo "$deps" | grep -q "electron"; then
                echo "electron-app"
            else
                echo "nodejs-app"
            fi
        else
            echo "nodejs-app"
        fi

    # Check for go.mod
    elif [ -f "$target/go.mod" ]; then
        echo "go-service"

    # Check for pyproject.toml
    elif [ -f "$target/pyproject.toml" ]; then
        echo "python-package"

    # Check for Cargo.toml
    elif [ -f "$target/Cargo.toml" ]; then
        echo "rust-cli"

    else
        echo "generic"
    fi
}

# Install a specific skill using add-skill
install_skill() {
    local skill_name=$1

    if [ -z "$skill_name" ]; then
        print_error "Skill name required"
        echo "Usage: $0 <target-path> install <skill-name>"
        exit 1
    fi

    print_info "Installing skill: $skill_name"

    # Check if npx is available
    if ! command -v npx &> /dev/null; then
        print_error "npx not found. Please install Node.js and npm."
        exit 1
    fi

    # Install using add-skill
    print_info "Using add-skill CLI to install..."

    if npx add-skill "vercel-labs/agent-skills" --skill "$skill_name" -a claude-code -g -y 2>/dev/null; then
        print_success "Skill installed: $skill_name"
    else
        print_error "Failed to install skill: $skill_name"
        print_info "You can try manually:"
        echo "  npx add-skill vercel-labs/agent-skills --skill $skill_name -g -y"
        return 1
    fi
}

# Show trending (note: no /api/trending endpoint exists)
show_trending() {
    print_warning "Trending endpoint not available via API"
    print_info "Visit $LEADERBOARD_URL for trending skills"
    echo ""
    print_info "Showing top skills by installs instead:"
    echo ""
    get_leaderboard
}

# Main function
main() {
    echo "=========================================="
    echo "  Skills Marketplace Integration (v2.5)"
    echo "=========================================="
    echo ""

    # Check target path
    if [ ! -d "$TARGET_PATH" ]; then
        print_error "Target path does not exist: $TARGET_PATH"
        exit 1
    fi

    case "$ACTION" in
        leaderboard)
            get_leaderboard
            ;;

        recommend)
            recommend_skills
            ;;

        install)
            install_skill "${3:-}"
            ;;

        trending)
            show_trending
            ;;

        *)
            print_error "Unknown action: $ACTION"
            echo ""
            echo "Available actions:"
            echo "  leaderboard  - Show top skills from skills.sh"
            echo "  recommend    - Recommend skills based on project type"
            echo "  install      - Install a specific skill"
            echo "  trending     - Show trending skills"
            exit 1
            ;;
    esac

    echo ""
    print_success "Done!"
    echo ""
}

main "$@"
