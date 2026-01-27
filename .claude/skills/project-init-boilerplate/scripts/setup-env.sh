#!/bin/bash
# setup-env.sh - 环境变量配置脚本 (v2.4)
#
# 智能处理 .env 文件：
# - auto: 检测源项目并询问用户（默认）
# - with: 强制复制 .env（如果存在）
# - without: 只创建 .env.example
#
# Usage:
#   ./setup-env.sh <target-path> [mode]
#
# Example:
#   ./setup-env.sh /path/to/project auto      # 询问
#   ./setup-env.sh /path/to/project with      # 强制复制
#   ./setup-env.sh /path/to/project without   # 只创建模板

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Arguments
TARGET_PATH="${1:-.}"
MODE="${2:-auto}"

# Source .env locations (in priority order)
SOURCE_LOCATIONS=(
    "$HOME/.claude/.env"           # 用户全局配置
)

TARGET_ENV="$TARGET_PATH/.env"
TARGET_EXAMPLE="$TARGET_PATH/.env.example"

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

# 查找源 .env 文件
find_source_env() {
    # 1. 检查用户全局配置
    if [ -f "$HOME/.claude/.env" ]; then
        echo "$HOME/.claude/.env"
        return 0
    fi

    # 2. 检查母版仓库（通过脚本位置推断）
    local script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    local master_repo="$(cd "$script_dir/../../../.." && pwd)"
    local master_env="$master_repo/.env"

    if [ -f "$master_env" ]; then
        echo "$master_env"
        return 0
    fi

    return 1
}

# 创建 .env.example
create_example() {
    print_info "Creating .env.example..."

    cat > "$TARGET_EXAMPLE" << 'EOF'
# MCP 服务器环境变量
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
EOF

    print_success ".env.example created"
}

# 复制 .env 文件
copy_env() {
    local source=$1

    # 验证源文件非空
    if [ ! -s "$source" ]; then
        print_warning "Source .env is empty, skipping copy"
        create_example
        return 1
    fi

    # 安全警告
    print_warning "About to copy .env file containing sensitive information"
    print_info "Source: $source"
    print_info "Target: $TARGET_ENV"

    cp "$source" "$TARGET_ENV"
    print_success ".env copied from $source"
}

# 主函数
main() {
    echo "=========================================="
    echo "  Environment Configuration (v2.4)"
    echo "=========================================="
    echo ""

    # 检查目标路径
    if [ ! -d "$TARGET_PATH" ]; then
        print_error "Target path does not exist: $TARGET_PATH"
        exit 1
    fi

    # 始终创建 .env.example
    create_example
    echo ""

    # 模式处理
    case "$MODE" in
        "with")
            # 强制复制模式
            print_info "Mode: FORCE COPY (.env)"
            SOURCE_ENV=$(find_source_env)
            if [ -n "$SOURCE_ENV" ]; then
                copy_env "$SOURCE_ENV"
            else
                print_warning "No source .env found, only .env.example created"
            fi
            ;;

        "without")
            # 只创建模板模式
            print_info "Mode: TEMPLATE ONLY (.env.example only)"
            print_success "Only .env.example created (no .env copied)"
            ;;

        "auto"|*)
            # 智能检测模式（默认）
            print_info "Mode: SMART DETECT"
            SOURCE_ENV=$(find_source_env)

            if [ -n "$SOURCE_ENV" ]; then
                echo ""
                print_info "Found source .env: $SOURCE_ENV"
                echo ""
                echo "Do you want to copy .env to the target project?"
                echo "  [Y] Yes  - Copy .env (convenient for local development)"
                echo "  [N] No   - Only use .env.example (safer)"
                echo ""
                read -p "Your choice [Y/N]: " choice

                if [[ "$choice" =~ ^[Yy]$ ]]; then
                    copy_env "$SOURCE_ENV"
                else
                    print_success "Only .env.example created"
                fi
            else
                print_info "No source .env found"
                print_success "Only .env.example created"
            fi
            ;;
    esac

    echo ""
    echo "=========================================="
    print_success "Environment Configuration Complete!"
    echo "=========================================="
    echo ""

    # 验证和提醒
    echo "Created files:"
    [ -f "$TARGET_EXAMPLE" ] && echo "  ✓ $TARGET_EXAMPLE"
    [ -f "$TARGET_ENV" ] && echo "  ✓ $TARGET_ENV"
    echo ""

    # 安全提醒
    if [ -f "$TARGET_ENV" ]; then
        print_warning "Remember:"
        echo "  - .env contains sensitive information"
        echo "  - DO NOT commit .env to version control"
        echo "  - Ensure .gitignore includes .env"
    else
        print_info "Next steps:"
        echo "  1. Copy .env.example to .env"
        echo "  2. Fill in your actual API keys"
        echo "  3. Or run: cp .env.example .env"
    fi
    echo ""
}

main "$@"
