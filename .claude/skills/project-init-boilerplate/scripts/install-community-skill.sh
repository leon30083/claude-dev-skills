#!/bin/bash
# install-community-skill.sh - Install Community Skills (v2.5)
#
# Uses add-skill CLI to install skills from Git repositories.
# Supports both global and project-level installation.
#
# Usage:
#   ./install-community-skill.sh <skill-source> [scope]
#
# Skill sources:
#   GitHub shorthand:    vercel-labs/agent-skills
#   Full URL:            https://github.com/vercel-labs/agent-skills
#   Git URL:             git@github.com:vercel-labs/agent-skills.git
#
# Scope:
#   global   - Install globally (default)
#   project  - Install to current project only
#
# Examples:
#   ./install-community-skill.sh vercel-labs/agent-skills global
#   ./install-community-skill.sh https://github.com/user/skill project
#   ./install-community-skill.sh git@github.com:user/skill.git

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Arguments
SKILL_SOURCE="${1:-}"
SCOPE="${2:-global}"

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

# Check if npx is available
check_npx() {
    if ! command -v npx &> /dev/null; then
        print_error "npx not found. Please install Node.js and npm."
        echo ""
        echo "Installation:"
        echo "  - macOS: brew install node"
        echo "  - Ubuntu: sudo apt-get install nodejs npm"
        echo "  - Windows: Download from https://nodejs.org/"
        exit 1
    fi
}

# Sanitize skill source for security
sanitize_source() {
    local source="$1"

    # Remove dangerous characters
    source=$(echo "$source" | sed 's/[;&|`$()<>]//g')

    # Basic validation
    if [[ "$source" =~ [\;\&\|] ]]; then
        print_error "Invalid characters in skill source"
        exit 1
    fi

    echo "$source"
}

# Install skill using add-skill
install_skill() {
    local source=$1
    local scope=$2

    print_info "Installing skill: $source"
    print_info "Scope: $scope"
    echo ""

    # Check npx availability
    check_npx

    # Build add-skill command
    local cmd="npx add-skill"

    # Add skill source
    cmd="$cmd $source"

    # Add scope flag
    if [ "$scope" = "global" ]; then
        cmd="$cmd -g"
    fi

    # Add non-interactive flag
    cmd="$cmd -y"

    # Add agent (always claude-code for this use case)
    cmd="$cmd -a claude-code"

    print_info "Running: $cmd"
    echo ""

    # Execute
    if eval "$cmd"; then
        echo ""
        print_success "Skill installed successfully!"

        # Show verification info
        echo ""
        echo "=========================================="
        print_success "Installation Complete!"
        echo "=========================================="
        echo ""

        if [ "$scope" = "global" ]; then
            print_info "Skill installed globally"
            echo "  - Location: \$HOME/.claude/skills/"
            echo "  - Available in all projects"
        else
            print_info "Skill installed to project"
            echo "  - Location: .claude/skills/"
            echo "  - Available in this project only"
        fi

        echo ""
        print_info "To verify installation:"
        echo "  ls -la \$HOME/.claude/skills/"

    else
        echo ""
        print_error "Installation failed"
        echo ""
        print_info "Troubleshooting:"
        echo "  1. Check if the skill source is valid"
        echo "  2. Ensure you have network access"
        echo "  3. Try running the command manually:"
        echo "     $cmd"
        exit 1
    fi
}

# Main function
main() {
    echo "=========================================="
    echo "  Community Skill Installer (v2.5)"
    echo "=========================================="
    echo ""

    # Validate arguments
    if [ -z "$SKILL_SOURCE" ]; then
        print_error "Skill source required"
        echo ""
        echo "Usage:"
        echo "  $0 <skill-source> [scope]"
        echo ""
        echo "Skill sources:"
        echo "  GitHub shorthand:    vercel-labs/agent-skills"
        echo "  Full URL:            https://github.com/vercel-labs/agent-skills"
        echo "  Git URL:             git@github.com:vercel-labs/agent-skills.git"
        echo ""
        echo "Scope:"
        echo "  global   - Install globally (default)"
        echo "  project  - Install to current project only"
        echo ""
        echo "Examples:"
        echo "  $0 vercel-labs/agent-skills global"
        echo "  $0 https://github.com/user/skill project"
        exit 1
    fi

    # Sanitize input
    SKILL_SOURCE=$(sanitize_source "$SKILL_SOURCE")

    # Validate scope
    if [ "$SCOPE" != "global" ] && [ "$SCOPE" != "project" ]; then
        print_error "Invalid scope: $SCOPE (must be 'global' or 'project')"
        exit 1
    fi

    # Install
    install_skill "$SKILL_SOURCE" "$SCOPE"
    echo ""
}

main "$@"
