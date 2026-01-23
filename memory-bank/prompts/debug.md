# Skills 管理器 - 调试提示词

这是在遇到问题或错误时使用的提示词模板。

---

## 标准调试提示词

```
# 调试请求

## 预期行为
{{ expected_behavior }}

## 实际行为
{{ actual_behavior }}

## 复现步骤
1. {{ step_1 }}
2. {{ step_2 }}
3. {{ step_3 }}

## 错误信息
```
{{ error_message }}
```

## 环境信息
- 操作系统: Windows
- 版本: 0.2.0
- 分支: main

请帮助诊断问题并提供解决方案。
```

---

## Skill 调试提示词

```
# Skill 调试

## Skill 名称
{{ skill_name }}

## 问题描述
{{ problem_description }}

## 错误日志
```
{{ error_log }}
```

## 调试请求
请分析：
1. Skill 定义问题（SKILL.md）
2. 脚本执行问题
3. MCP 连接问题
4. 提供修复建议
```

---

## MCP 连接调试

```
# MCP 连接调试

## 连接失败的 MCP
{{ mcp_name }}

## 错误信息
```
{{ connection_error }}
```

## 配置检查
- mcp_config.json: {{ config_status }}
- 环境变量: {{ env_status }}
- Docker 状态: {{ docker_status }}

## 诊断请求
请分析：
1. 连接失败原因
2. 配置问题
3. 提供解决方案
```

---

## 初始化流程调试

```
# 初始化流程调试

## 失败的阶段
{{ phase_name }}

## 错误信息
```
{{ init_error }}
```

## 项目信息
- 项目类型: {{ project_type }}
- 项目路径: {{ project_path }}

## 诊断请求
请分析：
1. 项目类型检测问题
2. 模板渲染问题
3. 文件生成问题
4. 提供修复方案
```

---

## 脚本执行调试

```
# 脚本执行调试

## 脚本名称
{{ script_name }}

## 错误信息
```
{{ script_error }}
```

## 执行环境
- Python 版本: {{ python_version }}
- 工作目录: {{ working_dir }}

## 调试请求
请分析：
1. 脚本语法问题
2. 依赖问题
3. 路径问题
4. 提供修复建议
```

---

**调试原则**：
1. 清晰描述预期 vs 实际
2. 提供完整的错误信息
3. 包含相关配置和日志
4. 说明环境信息

---

**最后更新**: 2026-01-24
