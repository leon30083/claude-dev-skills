#!/usr/bin/env python3
"""
Project Type Detection Script

Detects the type of project based on the presence of specific configuration files
and dependency declarations.
"""

import os
import sys
import json
from pathlib import Path
from typing import Dict, Any, Optional, List


def detect_project_type() -> Dict[str, Any]:
    """
    Detect the project type by analyzing configuration files.

    Returns:
        Dict containing project type information
    """
    project_info = {
        "type": "generic",
        "language": "unknown",
        "frameworks": [],
        "build_tools": [],
        "package_manager": None,
        "config_files": []
    }

    # Get current directory
    cwd = Path.cwd()

    # Check for package.json (Node.js projects)
    package_json = cwd / "package.json"
    if package_json.exists():
        project_info["config_files"].append("package.json")
        project_info["language"] = "javascript"

        try:
            with open(package_json, 'r', encoding='utf-8') as f:
                package_data = json.load(f)

            deps = package_data.get("dependencies", {})
            dev_deps = package_data.get("devDependencies", {})
            all_deps = {**deps, **dev_deps}

            # Detect project type based on dependencies
            if "electron" in all_deps or "electron" in deps:
                project_info["type"] = "electron-app"
                project_info["frameworks"].append({
                    "name": "Electron",
                    "version": all_deps.get("electron", ""),
                    "purpose": "桌面应用框架"
                })
            elif "next" in all_deps:
                project_info["type"] = "nextjs-app"
                project_info["frameworks"].append({
                    "name": "Next.js",
                    "version": all_deps.get("next", ""),
                    "purpose": "React 全栈框架"
                })
            elif "react" in all_deps or "react-dom" in all_deps:
                project_info["type"] = "react-app"
                project_info["frameworks"].append({
                    "name": "React",
                    "version": all_deps.get("react", ""),
                    "purpose": "前端 UI 框架"
                })
            elif "vue" in all_deps:
                project_info["type"] = "vue-app"
                project_info["frameworks"].append({
                    "name": "Vue",
                    "version": all_deps.get("vue", ""),
                    "purpose": "前端 UI 框架"
                })
            elif "svelte" in all_deps:
                project_info["type"] = "svelte-app"
                project_info["frameworks"].append({
                    "name": "Svelte",
                    "version": all_deps.get("svelte", ""),
                    "purpose": "前端 UI 框架"
                })
            elif "angular" in all_deps or "@angular/core" in all_deps:
                project_info["type"] = "angular-app"
                project_info["frameworks"].append({
                    "name": "Angular",
                    "version": all_deps.get("@angular/core", ""),
                    "purpose": "前端 UI 框架"
                })
            elif "express" in all_deps:
                project_info["type"] = "express-service"
                project_info["frameworks"].append({
                    "name": "Express",
                    "version": all_deps.get("express", ""),
                    "purpose": "Web 应用框架"
                })
            elif "fastify" in all_deps:
                project_info["type"] = "fastify-service"
                project_info["frameworks"].append({
                    "name": "Fastify",
                    "version": all_deps.get("fastify", ""),
                    "purpose": "Web 应用框架"
                })
            else:
                project_info["type"] = "nodejs-package"

            # Detect build tools
            if "vite" in all_deps:
                project_info["build_tools"].append({
                    "name": "Vite",
                    "version": all_deps.get("vite", ""),
                    "purpose": "构建工具"
                })
            if "webpack" in all_deps:
                project_info["build_tools"].append({
                    "name": "Webpack",
                    "version": all_deps.get("webpack", ""),
                    "purpose": "模块打包工具"
                })
            if "typescript" in all_deps:
                project_info["language"] = "typescript"
                project_info["frameworks"].append({
                    "name": "TypeScript",
                    "version": all_deps.get("typescript", ""),
                    "purpose": "类型系统"
                })

            # Detect package manager
            if (cwd / "yarn.lock").exists():
                project_info["package_manager"] = "yarn"
            elif (cwd / "pnpm-lock.yaml").exists():
                project_info["package_manager"] = "pnpm"
            else:
                project_info["package_manager"] = "npm"

        except json.JSONDecodeError:
            pass

    # Check for go.mod (Go projects)
    go_mod = cwd / "go.mod"
    if go_mod.exists():
        project_info["type"] = "go-service"
        project_info["language"] = "go"
        project_info["config_files"].append("go.mod")
        project_info["package_manager"] = "go"

    # Check for pyproject.toml (Python projects)
    pyproject_toml = cwd / "pyproject.toml"
    requirements_txt = cwd / "requirements.txt"
    setup_py = cwd / "setup.py"

    if pyproject_toml.exists() or requirements_txt.exists() or setup_py.exists():
        project_info["type"] = "python-package"
        project_info["language"] = "python"
        project_info["package_manager"] = "pip"

        if pyproject_toml.exists():
            project_info["config_files"].append("pyproject.toml")
        if requirements_txt.exists():
            project_info["config_files"].append("requirements.txt")
        if setup_py.exists():
            project_info["config_files"].append("setup.py")

    # Check for Cargo.toml (Rust projects)
    cargo_toml = cwd / "Cargo.toml"
    if cargo_toml.exists():
        project_info["type"] = "rust-cli"
        project_info["language"] = "rust"
        project_info["config_files"].append("Cargo.toml")
        project_info["package_manager"] = "cargo"

    # Check for pom.xml (Maven/Java projects)
    pom_xml = cwd / "pom.xml"
    if pom_xml.exists():
        project_info["type"] = "java-service"
        project_info["language"] = "java"
        project_info["config_files"].append("pom.xml")
        project_info["package_manager"] = "maven"

    # Check for build.gradle (Gradle/Java/Kotlin projects)
    build_gradle = cwd / "build.gradle"
    build_gradle_kts = cwd / "build.gradle.kts"
    if build_gradle.exists() or build_gradle_kts.exists():
        project_info["type"] = "gradle-project"
        project_info["language"] = "kotlin" if build_gradle_kts.exists() else "java"
        project_info["config_files"].append("build.gradle" + (".kts" if build_gradle_kts.exists() else ""))
        project_info["package_manager"] = "gradle"

    # Check for Gemfile (Ruby projects)
    gemfile = cwd / "Gemfile"
    if gemfile.exists():
        project_info["type"] = "ruby-project"
        project_info["language"] = "ruby"
        project_info["config_files"].append("Gemfile")
        project_info["package_manager"] = "bundler"

    # Check for composer.json (PHP projects)
    composer_json = cwd / "composer.json"
    if composer_json.exists():
        project_info["type"] = "php-project"
        project_info["language"] = "php"
        project_info["config_files"].append("composer.json")
        project_info["package_manager"] = "composer"

    return project_info


def get_project_info() -> Dict[str, Any]:
    """
    Get comprehensive project information.

    Returns:
        Dict containing all project information
    """
    project_info = detect_project_type()

    # Add additional metadata
    cwd = Path.cwd()
    project_info["path"] = str(cwd)
    project_info["name"] = cwd.name

    # Try to get git info
    git_dir = cwd / ".git"
    if git_dir.exists():
        try:
            import subprocess
            result = subprocess.run(
                ["git", "branch", "--show-current"],
                cwd=cwd,
                capture_output=True,
                text=True
            )
            if result.returncode == 0:
                project_info["branch"] = result.stdout.strip()

            result = subprocess.run(
                ["git", "remote", "get-url", "origin"],
                cwd=cwd,
                capture_output=True,
                text=True
            )
            if result.returncode == 0:
                project_info["repo_url"] = result.stdout.strip()
        except Exception:
            pass

    return project_info


def main():
    """Main entry point."""
    project_info = get_project_info()

    # Print as JSON for easy parsing
    print(json.dumps(project_info, indent=2, ensure_ascii=False))

    return 0


if __name__ == "__main__":
    sys.exit(main())
