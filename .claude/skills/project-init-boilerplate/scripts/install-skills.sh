#!/bin/bash
# install-skills.sh - Install core Skills to new project
#
# This script copies essential Skills from the current project to a target project.
# These Skills provide AI-assisted development capabilities.
#
# Usage:
#   ./install-skills.sh <target-project-path>
#
# Example:
#   ./install-skills.sh /path/to/new-project

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_SKILLS_DIR="$(dirname "$SCRIPT_DIR")"

# Target project path
TARGET_PATH="${1:-.}"
TARGET_SKILLS_DIR="$TARGET_PATH/.claude/skills"

# Core Skills to install (in order of priority)
CORE_SKILLS=(
    "project-init-boilerplate"  # Project initialization (highest priority)
    "vibe-coding-cn"           # AI pairing methodology
    "skill-creator"            # Create custom skills
)

# Optional Skills (project-specific)
OPTIONAL_SKILLS=(
    "glm-mcp-helper"           # GLM MCP configuration
    "skill-manager"            # Skill lifecycle management
    "skill-evolution-manager"  # Skill evolution tracking
    "github-to-skills"         # GitHub repo to skill converter
)

# Function to print colored output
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

# Function to copy a skill
copy_skill() {
    local skill_name=$1
    local source_dir="$SOURCE_SKILLS_DIR/$skill_name"
    local target_dir="$TARGET_SKILLS_DIR/$skill_name"

    if [ ! -d "$source_dir" ]; then
        print_warning "Source skill not found: $skill_name"
        return 1
    fi

    # Create target directory
    mkdir -p "$target_dir"

    # Copy skill files
    print_info "Installing: $skill_name"
    cp -r "$source_dir"/* "$target_dir/"

    # Verify SKILL.md exists
    if [ ! -f "$target_dir/SKILL.md" ]; then
        print_error "SKILL.md not found in $skill_name"
        return 1
    fi

    print_success "Installed: $skill_name"
    return 0
}

# Function to show skill summary
show_skill_summary() {
    local skill_name=$1
    local skill_file="$SOURCE_SKILLS_DIR/$skill_name/SKILL.md"

    if [ ! -f "$skill_file" ]; then
        return
    fi

    # Extract description from frontmatter
    local description=$(grep -A 1 "^description:" "$skill_file" | tail -1 | sed 's/description: //; s/"//g')

    echo "  - $skill_name: $description"
}

# Main installation function
main() {
    echo "=========================================="
    echo "  Core Skills Installation"
    echo "=========================================="
    echo ""

    # Check if target path exists
    if [ ! -d "$TARGET_PATH" ]; then
        print_error "Target path does not exist: $TARGET_PATH"
        exit 1
    fi

    # Create .claude/skills directory
    mkdir -p "$TARGET_SKILLS_DIR"

    print_info "Installing Core Skills..."
    echo ""

    # Install core skills
    for skill in "${CORE_SKILLS[@]}"; do
        copy_skill "$skill"
    done

    echo ""
    print_info "Core Skills installation complete!"
    echo ""

    # Show optional skills
    print_info "Optional Skills available:"
    echo ""
    for skill in "${OPTIONAL_SKILLS[@]}"; do
        if [ -d "$SOURCE_SKILLS_DIR/$skill" ]; then
            show_skill_summary "$skill"
        fi
    done

    echo ""
    print_info "To install optional skills, run:"
    echo "  $0 $TARGET_PATH optional"
    echo ""

    # If "optional" argument is provided, install optional skills too
    if [ "$2" = "optional" ]; then
        print_info "Installing Optional Skills..."
        echo ""
        for skill in "${OPTIONAL_SKILLS[@]}"; do
            if [ -d "$SOURCE_SKILLS_DIR/$skill" ]; then
                copy_skill "$skill"
            fi
        done
    fi

    # Summary
    echo ""
    echo "=========================================="
    print_success "Skills Installation Complete!"
    echo "=========================================="
    echo ""
    echo "Installed Skills:"
    echo ""

    # List all installed skills
    local installed_count=0
    for skill_dir in "$TARGET_SKILLS_DIR"/*; do
        if [ -d "$skill_dir" ]; then
            local skill_name=$(basename "$skill_dir")
            local skill_file="$skill_dir/SKILL.md"

            if [ -f "$skill_file" ]; then
                installed_count=$((installed_count + 1))

                # Extract description
                local desc=$(grep "^description:" "$skill_file" | sed 's/description: //; s/"//g')
                echo "  [$installed_count] $skill_name"
                if [ -n "$desc" ]; then
                    echo "      $desc"
                fi
            fi
        fi
    done

    echo ""
    print_info "Total: $installed_count Skills installed to $TARGET_SKILLS_DIR"
    echo ""

    # Verification
    print_info "Verifying installation..."
    local all_good=true
    for skill in "${CORE_SKILLS[@]}"; do
        if [ -f "$TARGET_SKILLS_DIR/$skill/SKILL.md" ]; then
            print_success "✓ $skill"
        else
            print_error "✗ $skill (missing)"
            all_good=false
        fi
    done

    if [ "$all_good" = true ]; then
        echo ""
        print_success "All Core Skills verified!"
        echo ""
        print_info "You can now use these Skills in your project:"
        echo "  - project-init-boilerplate: Trigger with '帮我初始化项目'"
        echo "  - vibe-coding-cn: Trigger with 'vibe coding'"
        echo "  - skill-creator: Trigger with '创建一个新 skill'"
        echo ""
    else
        echo ""
        print_error "Some Skills failed to install. Please check the errors above."
        exit 1
    fi
}

# Run main function
main "$@"
