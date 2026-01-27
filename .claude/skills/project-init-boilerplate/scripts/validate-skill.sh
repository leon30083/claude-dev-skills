#!/bin/bash
# validate-skill.sh - Skill Format Validator (v2.5)
#
# Validates a skill directory against the agent-skills specification.
# Checks for required files, proper structure, and common issues.
#
# Usage:
#   ./validate-skill.sh <skill-path>
#
# Examples:
#   ./validate-skill.sh .claude/skills/my-skill
#   ./validate-skill.sh /path/to/skill
#
# Checks:
#   - Required files (SKILL.md)
#   - Frontmatter fields (name, description)
#   - File sizes and line counts
#   - Security issues (sensitive data exposure)
#   - Best practices compliance

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Arguments
SKILL_PATH="${1:-.}"

# Counters
ERRORS=0
WARNINGS=0
CHECKS=0

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
    WARNINGS=$((WARNINGS + 1))
}

print_error() {
    echo -e "${RED}[FAIL]${NC} $1"
    ERRORS=$((ERRORS + 1))
}

print_check() {
    echo -e "${CYAN}[CHECK]${NC} $1"
    CHECKS=$((CHECKS + 1))
}

# Sanitize path
sanitize_path() {
    local path="$1"

    # Resolve to absolute path
    path=$(realpath "$path" 2>/dev/null || echo "$path")

    # Basic validation
    if [[ "$path" =~ \.\. ]]; then
        echo ""
    else
        echo "$path"
    fi
}

# Check required file
check_required_file() {
    local file_path="$1"
    local file_name="$2"

    print_check "Checking required file: $file_name"

    if [ -f "$file_path" ]; then
        print_success "$file_name exists"
        return 0
    else
        print_error "$file_name not found (required)"
        return 1
    fi
}

# Check frontmatter field
check_frontmatter_field() {
    local file_path="$1"
    local field_name="$2"
    local required="$3"

    print_check "Checking frontmatter field: $field_name"

    if grep -q "^${field_name}:" "$file_path"; then
        print_success "$field_name present"
        return 0
    else
        if [ "$required" = "required" ]; then
            print_error "$field_name missing (required)"
            return 1
        else
            print_warning "$field_name missing (recommended)"
            return 0
        fi
    fi
}

# Check file size
check_file_size() {
    local file_path="$1"
    local max_size_kb="$2"
    local file_name="$3"

    print_check "Checking $file_name size"

    if [ ! -f "$file_path" ]; then
        print_warning "$file_name not found, skipping size check"
        return 0
    fi

    local size_kb=$(du -k "$file_path" | cut -f1)

    if [ "$size_kb" -le "$max_size_kb" ]; then
        print_success "$file_name size: ${size_kb}KB (limit: ${max_size_kb}KB)"
        return 0
    else
        print_warning "$file_name size: ${size_kb}KB (exceeds ${max_size_kb}KB limit)"
        return 0
    fi
}

# Check line count
check_line_count() {
    local file_path="$1"
    local max_lines="$2"
    local file_name="$3"

    print_check "Checking $file_name line count"

    if [ ! -f "$file_path" ]; then
        print_warning "$file_name not found, skipping line count check"
        return 0
    fi

    local lines=$(wc -l < "$file_path" 2>/dev/null || echo 0)

    if [ "$lines" -le "$max_lines" ]; then
        print_success "$file_name lines: $lines (limit: $max_lines)"
        return 0
    else
        print_warning "$file_name lines: $lines (exceeds $max_lines limit)"
        return 0
    fi
}

# Check for sensitive data
check_sensitive_data() {
    local file_path="$1"
    local file_name="$2"

    print_check "Checking $file_name for sensitive data"

    local found=false

    # Common API key patterns
    local patterns=(
        "ghp_[A-Za-z0-9]{36}"           # GitHub PAT
        "gho_[A-Za-z0-9]{36}"           # GitHub OAuth
        "ghu_[A-Za-z0-9]{36}"           # GitHub User
        "ghs_[A-Za-z0-9]{36}"           # GitHub Server
        "ghr_[A-Za-z0-9]{36}"           # GitHub Refresh
        "sk-[a-zA-Z0-9]{48}"            # OpenAI API key
        "xoxb-[0-9]{10,13}-[0-9]{10,13}-[a-zA-Z0-9]{24}"  # Slack bot token
        "AKIA[0-9A-Z]{16}"              # AWS access key
        "[0-9a-f]{32}"                 # Potential API key (32 hex)
    )

    for pattern in "${patterns[@]}"; do
        if grep -qiE "$pattern" "$file_path" 2>/dev/null; then
            print_warning "$file_name may contain sensitive data (matches pattern: ${pattern:0:20}...)"
            found=true
        fi
    done

    if [ "$found" = false ]; then
        print_success "$file_name - no sensitive data detected"
    fi

    return 0
}

# Check trigger phrases
check_trigger_phrases() {
    local file_path="$1"

    print_check "Checking trigger phrases documentation"

    if grep -qi "trigger" "$file_path" 2>/dev/null; then
        print_success "Trigger phrases documented"
        return 0
    else
        print_warning "Trigger phrases not documented (recommended)"
        return 0
    fi
}

# Validate skill
validate_skill() {
    local skill_path="$1"
    local skill_md="$skill_path/SKILL.md"

    echo ""
    echo "=========================================="
    print_info "Validating Skill: $skill_path"
    echo "=========================================="
    echo ""

    # Check if path exists
    if [ ! -d "$skill_path" ]; then
        print_error "Skill path not found: $skill_path"
        exit 1
    fi

    # 1. Check required file: SKILL.md
    echo "--- Required Files ---"
    check_required_file "$skill_md" "SKILL.md"
    echo ""

    if [ ! -f "$skill_md" ]; then
        print_error "Cannot continue without SKILL.md"
        exit 1
    fi

    # 2. Check frontmatter
    echo "--- Frontmatter ---"
    check_frontmatter_field "$skill_md" "name" "required"
    check_frontmatter_field "$skill_md" "description" "required"
    echo ""

    # 3. Check file size and line count
    echo "--- Content Quality ---"
    check_line_count "$skill_md" 500 "SKILL.md"
    check_file_size "$skill_md" 100 "SKILL.md"
    echo ""

    # 4. Check for sensitive data
    echo "--- Security Checks ---"
    check_sensitive_data "$skill_md" "SKILL.md"

    # Check scripts for sensitive data
    for script in "$skill_path"/scripts/*.sh; do
        if [ -f "$script" ]; then
            local script_name=$(basename "$script")
            check_sensitive_data "$script" "$script_name"
        fi
    done
    echo ""

    # 5. Check documentation quality
    echo "--- Documentation Quality ---"
    check_trigger_phrases "$skill_md"

    # Check for examples section
    if grep -qi "## Examples" "$skill_md" 2>/dev/null; then
        print_success "Examples section present"
    else
        print_warning "Examples section not found (recommended)"
    fi
    echo ""

    # 6. Check directory structure
    echo "--- Directory Structure ---"
    if [ -d "$skill_path/scripts" ]; then
        print_success "scripts/ directory exists"
    else
        print_info "scripts/ directory not found (optional)"
    fi

    if [ -d "$skill_path/references" ]; then
        print_success "references/ directory exists"
    else
        print_info "references/ directory not found (optional)"
    fi

    if [ -d "$skill_path/assets" ]; then
        print_success "assets/ directory exists"
    else
        print_info "assets/ directory not found (optional)"
    fi
    echo ""

    # 7. Check package file
    echo "--- Distribution ---"
    local skill_name=$(basename "$skill_path")
    if [ -f "$skill_path/${skill_name}.zip" ]; then
        print_success "Package file exists: ${skill_name}.zip"
    else
        print_info "Package file not found (optional, use package-skill.sh)"
    fi
    echo ""

    # Summary
    echo "=========================================="
    echo "  Validation Summary"
    echo "=========================================="
    echo ""
    echo "  Checks performed: $CHECKS"
    echo -e "  ${GREEN}Passed${NC}: $((CHECKS - ERRORS - WARNINGS))"
    echo -e "  ${YELLOW}Warnings${NC}: $WARNINGS"
    echo -e "  ${RED}Errors${NC}: $ERRORS"
    echo ""

    if [ $ERRORS -eq 0 ]; then
        print_success "Skill validation passed!"
        return 0
    else
        print_error "Skill validation failed with $ERRORS error(s)"
        return 1
    fi
}

# Main function
main() {
    echo "=========================================="
    echo "  Skill Format Validator (v2.5)"
    echo "=========================================="

    # Validate arguments
    if [ -z "$SKILL_PATH" ]; then
        print_error "Skill path required"
        echo ""
        echo "Usage:"
        echo "  $0 <skill-path>"
        echo ""
        echo "Examples:"
        echo "  $0 .claude/skills/my-skill"
        echo "  $0 /path/to/skill"
        exit 1
    fi

    # Sanitize path
    SKILL_PATH=$(sanitize_path "$SKILL_PATH")

    # Validate
    if validate_skill "$SKILL_PATH"; then
        exit 0
    else
        exit 1
    fi
}

main "$@"
