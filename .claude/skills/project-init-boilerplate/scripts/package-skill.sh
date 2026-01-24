#!/bin/bash
# package-skill.sh - Skill Packaging Tool (v2.5)
#
# Packages a skill directory into a .zip file for distribution.
# Follows the agent-skills specification for skill structure.
#
# Usage:
#   ./package-skill.sh <skill-name> [output-dir]
#
# Examples:
#   ./package-skill.sh my-skill
#   ./package-skill.sh my-skill /path/to/output
#
# Output:
#   Creates <skill-name>.zip in the current directory or specified output directory

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Arguments
SKILL_NAME="${1:-}"
OUTPUT_DIR="${2:-.}"

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Find skills root directory by searching upward
# The skills root should contain multiple skill directories with SKILL.md files
find_skills_root() {
    local current_dir="$SCRIPT_DIR"
    local max_depth=5
    local depth=0

    while [ $depth -lt $max_depth ]; do
        # Check if current directory contains multiple subdirectories with SKILL.md
        local skill_count=0
        for dir in "$current_dir"/*/; do
            if [ -f "${dir}SKILL.md" ]; then
                skill_count=$((skill_count + 1))
            fi
        done

        # If we found at least 2 skills, this is likely the skills root
        if [ $skill_count -ge 2 ]; then
            echo "$current_dir"
            return 0
        fi

        # Move up one directory
        current_dir="$(dirname "$current_dir")"
        depth=$((depth + 1))
    done

    # Fallback: try common locations
    if [ -d "$SCRIPT_DIR/../../../.claude/skills" ]; then
        echo "$SCRIPT_DIR/../../../.claude/skills"
        return 0
    fi

    # Last resort: use script's parent directory
    echo "$(dirname "$SCRIPT_DIR")"
    return 0
}

SOURCE_SKILLS_DIR="$(find_skills_root)"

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

# Sanitize skill name
sanitize_name() {
    local name="$1"

    # Remove path separators and dangerous characters
    name=$(echo "$name" | sed 's/[\/\\:\0]//g')
    # Remove leading dots and whitespace (note: \. for literal dot)
    name=$(echo "$name" | sed 's/^[\.[:space:]]*//')
    # Remove trailing dots and whitespace
    name=$(echo "$name" | sed 's/[\.[:space:]]*$//')

    # Limit length
    if [ ${#name} -gt 255 ]; then
        name=${name:0:255}
    fi

    # Default if empty
    if [ -z "$name" ]; then
        echo "unnamed-skill"
    else
        echo "$name"
    fi
}

# Validate skill directory
validate_skill() {
    local skill_dir="$1"

    print_info "Validating skill..."

    # Check if directory exists
    if [ ! -d "$skill_dir" ]; then
        print_error "Skill directory not found: $skill_dir"
        return 1
    fi

    # Check for SKILL.md (required)
    if [ ! -f "$skill_dir/SKILL.md" ]; then
        print_error "SKILL.md not found (required)"
        return 1
    fi

    # Check for name in frontmatter
    if ! grep -q "^name:" "$skill_dir/SKILL.md"; then
        print_error "SKILL.md missing 'name:' field in frontmatter"
        return 1
    fi

    # Check for description
    if ! grep -q "^description:" "$skill_dir/SKILL.md"; then
        print_warning "SKILL.md missing 'description:' field (recommended)"
    fi

    print_success "Skill validation passed"
    return 0
}

# Get skill size
get_skill_size() {
    local skill_dir="$1"
    du -sh "$skill_dir" 2>/dev/null | cut -f1 || echo "unknown"
}

# Package skill
package_skill() {
    local skill_name="$1"
    local skill_dir="$SOURCE_SKILLS_DIR/$skill_name"
    local output_zip="$OUTPUT_DIR/${skill_name}.zip"

    # Sanitize name
    skill_name=$(sanitize_name "$skill_name")
    skill_dir="$SOURCE_SKILLS_DIR/$skill_name"

    print_info "Packaging skill: $skill_name"
    print_info "Source: $skill_dir"
    print_info "Output: $output_zip"
    echo ""

    # Validate skill
    if ! validate_skill "$skill_dir"; then
        exit 1
    fi

    echo ""

    # Show skill info
    print_info "Skill Information:"
    echo "  Name: $skill_name"
    echo "  Size: $(get_skill_size "$skill_dir")"
    echo ""

    # Check if zip command is available
    if ! command -v zip &> /dev/null; then
        print_error "zip command not found"
        echo ""
        echo "Installation:"
        echo "  - macOS: brew install zip"
        echo "  - Ubuntu: sudo apt-get install zip"
        echo "  - Windows: Included with Git Bash"
        exit 1
    fi

    # Create output directory
    mkdir -p "$OUTPUT_DIR"

    # Remove existing zip if present
    if [ -f "$output_zip" ]; then
        print_warning "Removing existing package: $output_zip"
        rm -f "$output_zip"
    fi

    # Create zip archive
    print_info "Creating package..."

    # Change to skill directory for relative paths
    local original_dir=$(pwd)
    cd "$skill_dir"

    # Create zip, excluding common non-distributable files
    zip -r "$output_zip" . \
        -x "*.git*" \
        -x "node_modules/*" \
        -x "*.log" \
        -x ".DS_Store" \
        -x "Thumbs.db" \
        -x "*.swp" \
        -x "*~" \
        -x ".env" \
        -x ".env.local" \
        -q \
        2>/dev/null || {
        cd "$original_dir"
        print_error "Failed to create package"
        exit 1
    }

    cd "$original_dir"

    # Verify package
    if [ ! -f "$output_zip" ]; then
        print_error "Package creation failed"
        exit 1
    fi

    # Get package size
    local package_size=$(du -h "$output_zip" 2>/dev/null | cut -f1 || echo "unknown")

    echo ""
    print_success "Package created successfully!"
    echo ""
    echo "=========================================="
    print_success "Packaging Complete!"
    echo "=========================================="
    echo ""
    echo "Output:"
    echo "  File: $output_zip"
    echo "  Size: $package_size"
    echo ""

    # Show package contents preview
    print_info "Package contents:"
    if command -v unzip &> /dev/null; then
        unzip -l "$output_zip" | head -20
        echo "  ..."
    else
        print_warning "unzip not available, cannot show contents"
    fi

    echo ""
    print_info "Distribution:"
    echo "  1. Upload the .zip to your repository"
    echo "  2. Reference in SKILL.md: package: <url-to-zip>"
    echo "  3. Or submit to skills.sh marketplace"
    echo ""
}

# List all available skills
list_skills() {
    print_info "Available skills in $SOURCE_SKILLS_DIR:"
    echo ""

    local count=0
    for skill_dir in "$SOURCE_SKILLS_DIR"/*; do
        if [ -d "$skill_dir" ]; then
            local skill_name=$(basename "$skill_dir")

            if [ -f "$skill_dir/SKILL.md" ]; then
                count=$((count + 1))

                # Extract description
                local desc=$(grep "^description:" "$skill_dir/SKILL.md" | sed 's/description: //; s/"//g')

                printf "  [%2d] %-30s" "$count" "$skill_name"
                if [ -n "$desc" ]; then
                    echo " - $desc"
                else
                    echo ""
                fi
            fi
        fi
    done

    echo ""
    print_info "Total: $count packageable skills"
    echo ""
}

# Main function
main() {
    echo "=========================================="
    echo "  Skill Packaging Tool (v2.5)"
    echo "=========================================="
    echo ""

    # If no skill name, list available
    if [ -z "$SKILL_NAME" ]; then
        list_skills
        echo "Usage:"
        echo "  $0 <skill-name> [output-dir]"
        echo ""
        echo "Examples:"
        echo "  $0 my-skill"
        echo "  $0 my-skill /path/to/output"
        exit 0
    fi

    # Package the skill
    package_skill "$SKILL_NAME"
}

main "$@"
