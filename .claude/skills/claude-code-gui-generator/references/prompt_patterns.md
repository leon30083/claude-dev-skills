# Prompt Design Patterns

This document provides patterns and templates for designing effective Claude Code prompts.

## Prompt Structure Template

### Standard Prompt Structure

```
[Context Setting]
Please help me [task]: cd "/path/to/project"

[Step 1: Preparation]
- Read specific files
- Analyze project structure
- Determine approach

[Step 2: Execution]
- Task 1: details
- Task 2: details
- Task 3: details

[Step 3: Verification]
- Check results
- Validate outputs

[References]
Please strictly follow the [skill-name] skill requirements.
```

## Common Patterns

### Pattern 1: Project Initialization

**Use when**: Setting up a new project with MCP, Skills, environment variables

```
Please help me initialize the target project: cd "{target_path}"

[Step 1: Project Analysis]
Read and analyze key project files:
- package.json (JavaScript/Node.js)
- requirements.txt or pyproject.toml (Python)
- Cargo.toml (Rust)
- go.mod (Go)
- Configuration files (.env.example, config.*, etc.)

Determine:
- Project type (frontend, backend, full-stack)
- Programming language
- Framework/library choices
- Build system

[Step 2: MCP Configuration]
{mcp_mode}:
- full: Install all recommended MCP servers
- minimal: Install only essential MCP servers
- custom: Install selected MCP servers

[Step 3: Environment Variables]
{env_mode}:
- template: Generate .env from .env.example
- copy: Copy from master directory
- skip: Skip environment variable setup

[Step 4: Skills Installation]
{install_skills}

Please strictly follow the project-init-boilerplate skill requirements.
```

### Pattern 2: Code Generation

**Use when**: Generating code based on templates or specifications

```
Please help me generate {feature_name} in the target project: cd "{target_path}"

[Requirements]
- Feature: {feature_description}
- Framework: {framework}
- Language: {language}
- Style: {style_guide}

[Context]
Read existing code in:
- {existing_file_1}
- {existing_file_2}

Maintain consistency with existing patterns and conventions.

[Deliverables]
1. Main implementation: {implementation_path}
2. Tests: {test_path}
3. Documentation: {doc_path}

[Constraints]
- Follow {style_guide}
- Include error handling
- Add type definitions
- Write tests with >80% coverage

Please generate production-ready code.
```

### Pattern 3: Documentation Generation

**Use when**: Creating or updating project documentation

```
Please help me generate documentation for the target project: cd "{target_path}"

[Documentation Type]
{doc_type}:
- README: Project overview and quick start
- API: API reference documentation
- ARCHITECTURE: System architecture documentation
- CONTRIBUTING: Contribution guidelines

[Analysis Required]
Read:
- Source code structure
- Existing documentation
- Configuration files
- Test files

[Output Format]
- Markdown format
- Include code examples
- Add diagrams where appropriate (using Mermaid)
- Include table of contents for long documents

[Sections to Include]
{sections}

Please analyze the codebase and generate comprehensive documentation.
```

### Pattern 4: Debugging Assistance

**Use when**: Investigating and fixing bugs

```
Please help me debug an issue in the target project: cd "{target_path}"

[Issue Description]
{error_message}

[Context]
- When it occurs: {scenario}
- Expected behavior: {expected}
- Actual behavior: {actual}
- Steps to reproduce:
  1. {step_1}
  2. {step_2}
  3. {step_3}

[Investigation]
Read and analyze:
1. Error stack trace
2. Related source code
3. Configuration files
4. Logs (if available)

[Solution Required]
1. Identify root cause
2. Propose fix
3. Explain why the fix works
4. Suggest prevention strategies

Please investigate thoroughly and provide a detailed analysis.
```

### Pattern 5: Refactoring

**Use when**: Improving code structure without changing behavior

```
Please help me refactor the target project: cd "{target_path}"

[Refactoring Goals]
{goals}:
- Improve readability
- Reduce complexity
- Better performance
- Enhanced maintainability
- Modernize patterns

[Scope]
Files to refactor:
- {file_1}
- {file_2}

Constraints:
- Maintain existing behavior
- All tests must pass
- No breaking API changes
- Preserve backward compatibility

[Approach]
1. Analyze current implementation
2. Identify improvement opportunities
3. Refactor incrementally
4. Test after each change
5. Update documentation

Please refactor while maintaining all existing functionality.
```

## Prompt Quality Checklist

### Before Sending Prompt

- [ ] **Context is clear**: Target path, project type, relevant files
- [ ] **Steps are numbered**: Easy to follow sequential steps
- [ ] **Files are specified**: Explicitly list files to read
- [ ] **Parameters are injected**: User configs included as variables
- [ ] **Skill is referenced**: Specific skill name mentioned
- [ ] **Expectations are set**: Clear output/deliverables described

### After Execution

- [ ] **Results verified**: Output matches expectations
- [ ] **Tests pass**: All tests still passing
- [ ] **Documentation updated**: Docs reflect changes
- [ ] **No regressions**: Existing functionality intact

## Anti-Patterns to Avoid

### Vague Prompts

```
❌ BAD:
"Help me set up this project."

✅ GOOD:
"Please help me initialize the target project: cd \"/path/to/project\"

[Step 1: Project Analysis]
Read package.json, requirements.txt, or Cargo.toml to determine project type.

[Step 2: Configuration]
- MCP mode: full
- Environment variables: template
- Skills: install core skills"
```

### Missing Context

```
❌ BAD:
"Generate a login form."

✅ GOOD:
"Please help me generate a login form for the target project: cd \"/path/to/project\"

[Context]
Read existing form components in src/components/forms/
Use the project's UI library: {ui_library}
Match existing styling patterns

[Requirements]
- Email field with validation
- Password field with show/hide
- Remember me checkbox
- Submit button with loading state
- Error message display"
```

### Hardcoded Values

```
❌ BAD:
"Add MCP server to C:\Users\username\project"

✅ GOOD:
"Please help me add MCP server to the target project: cd \"{target_path}\""
```

## Advanced Techniques

### Conditional Prompts

```
Please help me process the target project: cd "{target_path}"

[Conditional Logic]
{# If package.json exists}
If package.json exists:
  - Detect framework (React, Vue, Next.js, etc.)
  - Configure frontend-specific MCP servers

{# If Cargo.toml exists}
If Cargo.toml exists:
  - Detect Rust workspace configuration
  - Configure Rust-specific tools

[Execution]
Execute appropriate configuration based on detected project type.
```

### Iterative Refinement

```
Please help me with the target project: cd "{target_path}"

[Iteration 1: Analysis]
Analyze current state and identify:
- Problems to solve
- Improvements to make
- Risks to mitigate

Report findings before proceeding to Iteration 2.

[Iteration 2: Implementation]
Implement the agreed-upon changes:
- Change 1: {details}
- Change 2: {details}
- Change 3: {details}

After implementation, wait for verification before Iteration 3.

[Iteration 3: Verification]
Verify:
- All tests pass
- No regressions
- Documentation updated
```

### Error Recovery

```
Please help me process the target project: cd "{target_path}"

[Error Handling]
If an error occurs:
1. Stop execution
2. Report the error with full context:
   - Error message
   - File and line number
   - Stack trace
3. Suggest potential fixes
4. Wait for user confirmation before retrying

[Retry Logic]
On retry:
- Use different approach if first attempt failed
- Document what was tried and why it failed
- Explain the new approach
```

## Resources

- **Claude Prompt Library**: https://docs.anthropic.com/claude/prompt-library
- **Prompt Engineering Guide**: https://www.promptingguide.ai/
- **SKILL.md files**: Refer to existing skills for prompt examples
