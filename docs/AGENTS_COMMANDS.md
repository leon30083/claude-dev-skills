# Agents 和 Commands 详解

> everything-claude-code 集成的 agents 和 commands 完整参考

## 📖 概述

本文档提供所有 agents 和 commands 的详细说明、参数和使用示例。

---

## 🤖 Agents 完整列表

### 1. planner（规划专家）

**文件**：`.claude/agents/planner.md`

**描述**：复杂功能和重构的规划专家

**工具**：Read, Grep, Glob

**模型**：Opus

**使用方式**：
```bash
/plan 添加用户认证功能
```

**规划流程**：
1. 需求分析 - 理解功能请求
2. 架构审查 - 分析现有代码库
3. 依赖识别 - 找出依赖关系
4. 风险评估 - 识别潜在问题
5. 创建计划 - 分步骤实施计划

**输出示例**：
```
## 实施计划：用户认证功能

### 阶段 1：数据库
- 创建 users 表
- 添加索引
- 创建迁移

### 阶段 2：认证服务
- 实现登录逻辑
- JWT token 生成
- 密码哈希

### 阶段 3：API 端点
- POST /api/auth/login
- POST /api/auth/register
- POST /api/auth/logout

**风险评估**：中等
**等待确认**：是否继续？
```

---

### 2. architect（架构设计师）

**文件**：`.claude/agents/architect.md`

**描述**：系统架构设计专家

**使用方式**：
```bash
/orchestrate architect + planner
```

**专长**：
- 技术栈选择
- 系统设计
- 模块划分
- 接口设计

**适用场景**：
- 大型功能重构
- 技术栈迁移
- 微服务架构设计

---

### 3. code-reviewer（代码审查员）

**文件**：`.claude/agents/code-reviewer.md`

**描述**：代码质量和安全审查

**使用方式**：
```bash
/code-review 审查最近的 PR
/code-review 审查 src/auth/login.ts
```

**审查项**：
- 代码质量
- 安全漏洞
- 性能问题
- 最佳实践
- 测试覆盖

**输出示例**：
```
## 代码审查：src/auth/login.ts

### ✅ 优点
- 使用 bcrypt 哈希密码
- 正确的错误处理

### ⚠️  需要改进
- 缺少输入验证
- 未限制登录尝试次数
- 缺少日志记录

### 🔒 安全问题
- 建议添加速率限制
- 考虑添加 MFA

### 📊 测试覆盖
- 当前：30%
- 建议：80%+
```

---

### 4. tdd-guide（TDD 指导专家）

**文件**：`.claude/agents/tdd-guide.md`

**描述**：测试驱动开发指导

**使用方式**：
```bash
/tdd 实现用户登录
```

**TDD 流程**：
1. 写一个失败的测试
2. 写最少的代码让测试通过
3. 重构代码
4. 重复

**特点**：
- 强制测试先行
- 小步前进
- 持续重构

---

### 5. security-reviewer（安全审查员）

**文件**：`.claude/agents/security-reviewer.md`

**描述**：安全漏洞分析专家

**使用方式**：
```bash
/security-review 审查认证模块
```

**检查项**：
- OWASP Top 10
- 认证/授权
- 数据加密
- 输入验证
- 输出编码
- 日志记录

---

### 6. build-error-resolver（构建错误排查员）

**文件**：`.claude/agents/build-error-resolver.md`

**描述**：构建失败诊断和修复

**使用方式**：
```bash
/build-fix
```

**能力**：
- 解析构建错误
- 识别根本原因
- 提供修复方案
- 验证修复

---

### 7. database-reviewer（数据库审查员）

**文件**：`.claude/agents/database-reviewer.md`

**描述**：SQL 优化和架构审查

**使用方式**：
```bash
/database-review 审查查询性能
```

**检查项**：
- 查询性能
- 索引使用
- 表设计
- 数据完整性
- 迁移脚本

---

### 8. refactor-cleaner（重构清理员）

**文件**：`.claude/agents/refactor-cleaner.md`

**描述**：代码重构和死代码清理

**使用方式**：
```bash
/refactor-clean 清理 src/utils/
```

**能力**：
- 识别死代码
- 提取重复代码
- 优化复杂度
- 改进可读性

---

### 9. doc-updater（文档更新员）

**文件**：`.claude/agents/doc-updater.md`

**描述**：文档同步更新

**使用方式**：
```bash
/update-docs 更新 API 文档
```

**能力**：
- 从代码生成文档
- 同步变更
- 保持一致性

---

### 10. e2e-runner（E2E 测试员）

**文件**：`.claude/agents/e2e-runner.md`

**描述**：端到端测试生成和执行

**使用方式**：
```bash
/e2e 用户注册流程
```

**能力**：
- 生成 E2E 测试
- 使用 Playwright
- 验证用户流程

---

### 11. go-build-resolver（Go 构建解析员）

**文件**：`.claude/agents/go-build-resolver.md`

**描述**：Go 语言构建错误修复

**使用方式**：
```bash
/go-build 修复构建错误
```

**能力**：
- 解析 Go 错误
- 修复依赖问题
- 解决版本冲突

---

### 12. go-reviewer（Go 审查员）

**文件**：`.claude/agents/go-reviewer.md`

**描述**：Go 代码惯用法检查

**使用方式**：
```bash
/go-review 审查 Go 代码
```

**检查项**：
- Go 惯用法
- 错误处理
- 并发安全
- 性能优化

---

## 📋 Commands 完整列表

### 核心命令

#### /plan - 功能规划

**文件**：`.claude/commands/plan.md`

**用法**：
```bash
/plan [功能描述]
```

**示例**：
```bash
/plan 添加实时通知功能
/plan 重构认证模块
```

**作用**：调用 planner agent 创建实施计划

**输出**：
- 需求重述
- 实施阶段
- 依赖关系
- 风险评估
- 等待确认

---

#### /tdd - TDD 工作流

**文件**：`.claude/commands/tdd.md`

**用法**：
```bash
/tdd [功能描述]
```

**示例**：
```bash
/tdd 实现用户登录
/tdd 添加购物车功能
```

**作用**：使用 TDD 流程实现功能

**流程**：
1. 写测试（红）
2. 写实现（绿）
3. 重构（重构）

---

#### /code-review - 代码审查

**文件**：`.claude/commands/code-review.md`

**用法**：
```bash
/code-review [目标]
```

**示例**：
```bash
/code-review 审查最近的 PR
/code-review 审查 src/auth/
/code-review 审查 commit abc123
```

**作用**：执行全面的代码审查

**检查项**：
- 代码质量
- 安全性
- 性能
- 测试覆盖
- 文档完整性

---

#### /verify - 验证循环

**文件**：`.claude/commands/verify.md`

**用法**：
```bash
/verify
```

**作用**：运行完整的验证循环

**验证步骤**：
1. 运行测试
2. 检查类型
3. 运行 linter
4. 构建项目
5. 生成报告

---

#### /learn - 提取模式

**文件**：`.claude/commands/learn.md`

**用法**：
```bash
/learn
```

**作用**：从当前会话中提取和学习模式

**学习内容**：
- 成功的模式
- 失败的教训
- 最佳实践
- 常见陷阱

**输出**：保存到知识库或 skill

---

#### /refactor-clean - 重构清理

**文件**：`.claude/commands/refactor-clean.md`

**用法**：
```bash
/refactor-clean [目录]
```

**示例**：
```bash
/refactor-clean 清理 src/utils/
/refactor-clean 清理整个项目
```

**作用**：重构和清理代码

**清理项**：
- 死代码
- 重复代码
- 未使用的导入
- 复杂函数

---

#### /checkpoint - 保存状态

**文件**：`.claude/commands/checkpoint.md`

**用法**：
```bash
/checkpoint
```

**作用**：保存当前项目状态

**保存内容**：
- 当前进度
- 待办事项
- 已知问题
- 上下文信息

---

#### /eval - 评估会话

**文件**：`.claude/commands/eval.md`

**用法**：
```bash
/eval
```

**作用**：评估当前会话质量

**评估指标**：
- 任务完成度
- 代码质量
- 测试覆盖
- 文档完整性
- 用户体验

---

#### /orchestrate - 编排代理

**文件**：`.claude/commands/orchestrate.md`

**用法**：
```bash
/orchestrate [代理组合]
```

**示例**：
```bash
/orchestrate 规划 + 实现
/orchestrate 规划 + 实现 + 审查
/orchestrate architect + tdd-guide + code-reviewer
```

**作用**：编排多个 agents 协同工作

**编排流程**：
1. 按顺序调用 agents
2. 传递上下文
3. 整合结果
4. 生成报告

---

### 辅助命令

#### /build-fix - 修复构建错误

**用法**：
```bash
/build-fix
```

**作用**：修复构建错误

---

#### /e2e - E2E 测试

**文件**：`.claude/commands/e2e.md`

**用法**：
```bash
/e2e [用户流程]
```

**示例**：
```bash
/e2e 用户注册流程
/e2e 购物车结账流程
```

**作用**：生成 E2E 测试

---

#### /setup-pm - 配置包管理器

**文件**：`.claude/commands/setup-pm.md`

**用法**：
```bash
/setup-pm
```

**作用**：检测并配置包管理器

**支持的包管理器**：
- npm
- pnpm
- yarn
- bun

---

#### /test-coverage - 测试覆盖率

**用法**：
```bash
/test-coverage
```

**作用**：检查测试覆盖率

**输出**：
- 总体覆盖率
- 文件覆盖率
- 未覆盖的行
- 建议改进

---

#### /update-codemaps - 更新代码映射

**用法**：
```bash
/update-codemaps
```

**作用**：更新代码映射

---

#### /update-docs - 更新文档

**用法**：
```bash
/update-docs [目标]
```

**示例**：
```bash
/update-docs 更新 API 文档
/update-docs 更新 README
```

**作用**：更新项目文档

---

### Go 专用命令

#### /go-build - Go 构建

**文件**：`.claude/commands/go-build.md`

**用法**：
```bash
/go-build
```

**作用**：构建 Go 项目并修复错误

---

#### /go-review - Go 审查

**文件**：`.claude/commands/go-review.md`

**用法**：
```bash
/go-review [文件]
```

**示例**：
```bash
/go-review 审查 main.go
/go-review 审查整个项目
```

**作用**：审查 Go 代码

---

#### /go-test - Go 测试

**文件**：`.claude/commands/go-test.md`

**用法**：
```bash
/go-test
```

**作用**：运行 Go 测试

---

## 🎯 使用场景示例

### 场景 1：实现新功能

```bash
# 1. 规划功能
/plan 添加用户认证功能

# 2. TDD 实现
/tdd 实现登录接口

# 3. 代码审查
/code-review 审查认证代码

# 4. 验证
/verify
```

### 场景 2：修复 Bug

```bash
# 1. 修复构建
/build-fix

# 2. 运行测试
/verify

# 3. 提取学习
/learn
```

### 场景 3：重构代码

```bash
# 1. 清理代码
/refactor-clean 清理 src/utils/

# 2. 审查
/code-review 审查重构

# 3. 保存状态
/checkpoint
```

### 场景 4：全栈开发

```bash
# 1. 编排多个 agents
/orchestrate architect + planner + tdd-guide

# 2. 后端 TDD
/tdd 实现 API

# 3. 前端 Vibe
（直接实现 UI）

# 4. E2E 测试
/e2e 用户注册流程
```

### 场景 5：Go 项目

```bash
# 1. 构建
/go-build

# 2. 测试
/go-test

# 3. 审查
/go-review
```

---

## 💡 最佳实践

### 1. 组合使用 Commands

```bash
# 推荐工作流
/plan → /tdd → /code-review → /verify → /learn
```

### 2. 定期使用 /checkpoint

```bash
# 每完成一个阶段
/checkpoint
```

### 3. 使用 /orchestrate 处理复杂任务

```bash
# 大型功能
/orchestrate planner + architect + tdd-guide + code-reviewer
```

### 4. 定期 /learn

```bash
# 每天结束时
/learn
```

---

## 📚 相关资源

- [EVERYTHING_GUIDE.md](EVERYTHING_GUIDE.md)
- [TDD_VIBE_CODING.md](TDD_VIBE_CODING.md)
- [everything-claude-code GitHub](https://github.com/affaan-m/everything-claude-code)

---

**最后更新**: 2026-01-27
**版本**: 0.4.0
