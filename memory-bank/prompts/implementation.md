# Skills 管理器 - 实施提示词

这是在实施具体功能或任务时使用的提示词模板。

---

## 标准实施提示词

```
基于 memory-bank/ 和项目规范：

1. 分析涉及的架构层次
2. 确认修改的文件清单
3. 等待确认后开始实施
```

---

## 详细版本

```
# 实施任务: {{ 任务名称 }}

## 任务描述
{{ 任务描述 }}

## 相关文档
- PRD: memory-bank/prd.md
- 架构: memory-bank/architecture.md
- 技术栈: memory-bank/tech-stack.md

## 分析要求

### 1. 架构分析
请分析此任务涉及的架构层次：
- [ ] 配置层 (.claude/)
- [ ] 插件层 (skills/)
- [ ] 知识层 (memory-bank/)
- [ ] 文档层 (docs/)

### 2. 文件影响分析
请列出需要修改的文件：
```
受影响的文件:
- .claude/skills/xxx/SKILL.md
- memory-bank/xxx.md
- ...
```

### 3. 依赖分析
请识别相关的依赖：
- 内部 Skills: ...
- MCP 服务器: ...

## 实施计划
请提供详细的实施步骤：
1. ...
2. ...
3. ...

## 验证计划
如何验证实施结果？
- 手动测试: ...
- 文档检查: ...

## 等待确认
请提供上述分析，等待我确认后再开始编码。
```

---

## Skill 开发提示词

```
# Skill 开发任务

## Skill 名称
{{ skill_name }}

## Skill 功能
{{ skill_description }}

## 开发请求
请：
1. 使用 skill-creator 创建 Skill 模板
2. 实现 SKILL.md
3. 添加必要的脚本
4. 进行安全扫描
5. 等待确认后发布
```

---

## MCP 配置提示词

```
# MCP 配置任务

## 配置目标
{{ config_goal }}

## 当前配置
- 已配置: {{ configured_mcps }}
- 总数: {{ total_mcps }}

## 配置请求
请：
1. 分析需要添加/修改的 MCP
2. 更新 mcp_config.json
3. 更新 .env.example
4. 更新相关文档
5. 验证连接状态
```

---

## 文档更新提示词

```
# 文档更新

## 需要更新的文档
- [ ] memory-bank/prd.md
- [ ] memory-bank/tech-stack.md
- [ ] memory-bank/progress.md
- [ ] CLAUDE.md

## 更新内容
{{ documentation_changes }}

## 请求
请根据代码变更更新相关文档，确保文档与代码保持同步。
```

---

**使用场景**：
- 新功能开发
- Skill 创建
- MCP 配置
- 文档同步

---

**最后更新**: 2026-01-24
