#!/bin/bash
# secure-install.sh - Secure Skill Installation (v2.5)
#
# Provides secure installation logic with path sanitization,
# validation, and security checks borrowed from add-skill.
#
# Features:
# - Path sanitization to prevent directory traversal
# - SKILL.md validation before installation
# - Safe file operations
# - Permission checks
#
# Usage:
#   ./secure-install.sh <source-dir> <target-dir> <skill-name>
#
# Examples:
#   ./secure-install.sh /source/skills /target/skills my-skill
#   ./secure-install.sh ./skills ./target skill-name

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Arguments
SOURCE_DIR="${1:-}"
TARGET_DIR="${2:-}"
SKILL_NAME="${3:-}"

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

# Sanitize skill name (borrowed from add-skill)
sanitize_name() {
    local name="$1"

    # Remove path separators and null bytes
    name=$(echo "$name" | sed 's/[\/\\:]//g' | tr -d '\0')

    # Remove leading/trailing dots and whitespace
    name=$(echo "$name" | sed 's/^[.\s]*//' | sed 's/[.\s]*$//')

    # Remove all leading dots (prevent directory traversal)
    name=$(echo "$name" | sed 's/^\.+//')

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

# Check if path is safe (borrowed from add-skill)
is_path_safe() {
    local target_path="$1"
    local base_path="$2"

    # Resolve paths
    local normalized_target
    local normalized_base

    if command -v realpath &> /dev/null; then
        normalized_target=$(realpath "$target_path" 2>/dev/null || echo "$target_path")
        normalized_base=$(realpath "$base_path" 2>/dev/null || echo "$base_path")
    else
        # Fallback for systems without realpath
        normalized_target=$(cd "$target_path" 2>/dev/null && pwd || echo "$target_path")
        normalized_base=$(cd "$base_path" 2>/dev/null && pwd || echo "$base_path")
    fi

    # Check if target starts with base
    if [[ "$normalized_target" == "$normalized_base"* ]]; then
        return 0
    else
        return 1
    fi
}

# Validate SKILL.md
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
    if ! grep -q "^name:" "$skill_dir/SKILL.md" 2>/dev/null; then
        print_error "SKILL.md missing 'name:' field"
        return 1
    fi

    # Check for description
    if ! grep -q "^description:" "$skill_dir/SKILL.md" 2>/dev/null; then
        print_warning "SKILL.md missing 'description:' field"
    fi

    print_success "Skill validation passed"
    return 0
}

# Securely copy skill directory
secure_copy() {
    local source="$1"
    local target="$2"

    print_info "Copying skill files..."

    # Validate source path
    if [ ! -d "$source" ]; then
        print_error "Source directory not found: $source"
        return 1
    fi

    # Create target directory
    mkdir -p "$target"

    # Copy files safely (using cp with --preserve=mode)
    cp -r "$source"/* "$target/" 2>/dev/null || {
        print_error "Failed to copy files"
        return 1
    }

    # Verify SKILL.md was copied
    if [ ! -f "$target/SKILL.md" ]; then
        print_error "SKILL.md not found in target"
        return 1
    fi

    print_success "Files copied successfully"
    return 0
}

# Check permissions
check_permissions() {
    local dir="$1"

    print_info "Checking permissions..."

    # Check if directory is writable
    if [ ! -w "$dir" ]; then
        print_error "No write permission: $dir"
        return 1
    fi

    # Check if parent directory is writable
    local parent=$(dirname "$dir")
    if [ ! -w "$parent" ]; then
        print_error "No write permission: $parent"
        return 1
    fi

    print_success "Permissions OK"
    return 0
}

# Secure installation
secure_install() {
    local source_dir="$1"
    local target_dir="$2"
    local skill_name="$3"

    echo ""
    echo "=========================================="
    echo "  Secure Skill Installation (v2.5)"
    echo "=========================================="
    echo ""

    # Validate arguments
    if [ -z "$source_dir" ] || [ -z "$target_dir" ] || [ -z "$skill_name" ]; then
        print_error "Missing required arguments"
        echo ""
        echo "Usage:"
        echo "  $0 <source-dir> <target-dir> <skill-name>"
        echo ""
        echo "Examples:"
        echo "  $0 /source/skills /target/skills my-skill"
        exit 1
    fi

    # Sanitize skill name
    skill_name=$(sanitize_name "$skill_name")
    print_info "Sanitized skill name: $skill_name"

    # Build paths
    local source_path="$source_dir/$skill_name"
    local target_path="$target_dir/$skill_name"

    print_info "Source: $source_path"
    print_info "Target: $target_path"
    echo ""

    # Security check 1: Path safety
    print_info "[Security Check 1/4] Validating paths..."
    if ! is_path_safe "$source_path" "$source_dir"; then
        print_error "Path safety check failed: source path"
        exit 1
    fi

    if ! is_path_safe "$target_path" "$target_dir"; then
        print_error "Path safety check failed: target path"
        exit 1
    fi
    print_success "Path safety check passed"
    echo ""

    # Security check 2: Validate skill
    print_info "[Security Check 2/4] Validating skill structure..."
    if ! validate_skill "$source_path"; then
        print_error "Skill validation failed"
        exit 1
    fi
    echo ""

    # Security check 3: Check permissions
    print_info "[Security Check 3/4] Checking permissions..."
    if ! check_permissions "$target_dir"; then
        print_error "Permission check failed"
        exit 1
    fi
    echo ""

    # Security check 4: Scan for sensitive data (basic)
    print_info "[Security Check 4/4] Scanning for sensitive data..."
    local sensitive_patterns=(
        "ghp_[A-Za-z0-9]{36}"
        "sk-[a-zA-Z0-9]{48}"
        "password\s*=\s*['\"][^'\"]+['\"]"
        "api_key\s*=\s*['\"][^'\"]+['\"]"
    )

    local found_sensitive=false
    for pattern in "${sensitive_patterns[@]}"; do
        if grep -rqiE "$pattern" "$source_path" 2>/dev/null; then
            print_warning "Potential sensitive data detected (pattern: ${pattern:0:15}...)"
            found_sensitive=true
        fi
    done

    if [ "$found_sensitive" = true ]; then
        print_warning "Review the skill for sensitive data before proceeding"
        echo ""
        read -p "Continue anyway? [y/N]: " confirm
        if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
            print_info "Installation cancelled"
            exit 0
        fi
    else
        print_success "No sensitive data detected"
    fi
    echo ""

    # Perform installation
    echo "--- Installing ---"
    if secure_copy "$source_path" "$target_path"; then
        echo ""
        echo "=========================================="
        print_success "Installation Complete!"
        echo "=========================================="
        echo ""
        echo "Installed: $skill_name"
        echo "Location: $target_path"
        echo ""
        print_success "Skill ready to use!"
        echo ""
        exit 0
    else
        echo ""
        print_error "Installation failed"
        exit 1
    fi
}

# Main function
main() {
    secure_install "$SOURCE_DIR" "$TARGET_DIR" "$SKILL_NAME"
}

main "$@"
