# TDD vs Vibe Coding 方法论对比

> 两种 AI 辅助开发方法论的深度对比和使用指南

## 📖 概述

本文档对比两种主流的 AI 辅助开发方法论：

1. **TDD（测试驱动开发）** - 先写测试，后写代码
2. **Vibe Coding（AI 结对编程）** - 规划驱动，文档即上下文

---

## 🎯 核心理念对比

| 维度 | TDD | Vibe Coding |
|------|-----|-------------|
| **核心原则** | 测试先行 | 规划先行 |
| **开发顺序** | 红→绿→重构 | 需求→文档→实现 |
| **验证方式** | 自动化测试 | 人工验证 + AI 对话 |
| **文档作用** | 代码注释 | 上下文来源 |
| **迭代速度** | 较慢（需要写测试） | 较快（直接实现） |
| **代码质量** | 高（测试覆盖） | 中高（依赖 AI 能力） |
| **适用场景** | API/后端 | UI/前端 |

---

## 🔄 TDD 工作流详解

### 三步循环

```
1. 🔴 RED（红）
   └─> 写一个失败的测试

2. 🟢 GREEN（绿）
   └─> 写最少的代码让测试通过

3. ♻️ REFACTOR（重构）
   └─> 优化代码，保持测试通过
```

### 完整示例

```typescript
// 1️⃣ RED: 先写测试
test('用户登录应该返回 token', () => {
  const result = login('user@example.com', 'password123');
  expect(result).toHaveProperty('token');
});

// 2️⃣ GREEN: 写最少代码
function login(email, password) {
  return { token: 'fake-token' }; // 最简实现
}

// 3️⃣ REFACTOR: 优化实现
function login(email, password) {
  const user = authenticate(email, password);
  return generateToken(user);
}
```

### TDD 的优势

✅ **质量保证**：测试覆盖率高，Bug 少
✅ **设计驱动**：强制思考 API 设计
✅ **重构安全**：有测试保护，重构无风险
✅ **文档价值**：测试即文档

### TDD 的挑战

⚠️ **学习曲线**：需要练习和经验
⚠️ **前期投入**：需要先写测试
⚠️ **UI 测试困难**：前端组件测试成本高
⚠️ **过度测试**：容易测试实现细节

---

## 🌊 Vibe Coding 工作流详解

### 三要素

1. **规划驱动** - 先结构，后代码
2. **上下文固定** - 文档即上下文
3. **AI 结对执行** - 凡是 AI 能做的，就不要人工做

### 核心原则

```
道（核心原则）:
- 凡是 AI 能做的，就不要人工做
- 先结构，后代码
- 奥卡姆剃刀：如无必要，勿增代码

法（工作方法）:
- 一句话目标 + 非目标
- 能抄不写（Glue Coding）
- 文档即上下文

术（具体技巧）:
- 明确边界：能改什么，不能改什么
- Debug 只给：预期 vs 实际
- 代码一多就切会话
```

### 完整示例

```markdown
# 1️⃣ 需求文档 (memory-bank/requirements.md)

## 用户登录功能
**目标**：用户可以使用邮箱和密码登录
**非目标**：不包含社交登录、找回密码

## 接口设计
```
POST /api/auth/login
Request: { email, password }
Response: { token, user }
```

## 实施步骤
1. 创建认证服务
2. 实现登录接口
3. 添加错误处理
```

```typescript
// 2️⃣ 直接实现（不需要测试）
async function login(email: string, password: string) {
  // 1. 查找用户
  const user = await db.users.findUnique({ where: { email } });

  // 2. 验证密码
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) throw new UnauthorizedError();

  // 3. 生成 token
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET);

  // 4. 返回结果
  return { token, user: sanitize(user) };
}
```

### Vibe Coding 的优势

✅ **快速迭代**：直接实现，反馈快
✅ **文档驱动**：文档即上下文，易于理解
✅ **灵活应变**：不需要预先设计测试
✅ **适合探索**：适合不确定需求的情况

### Vibe Coding 的挑战

⚠️ **质量风险**：缺少测试，容易出 Bug
⚠️ **重构风险**：没有测试保护，重构不安全
⚠️ **依赖 AI**：质量依赖 AI 能力
⚠️ **维护困难**：后续维护可能困难

---

## 📊 详细对比表

| 维度 | TDD | Vibe Coding | 胜者 |
|------|-----|-------------|------|
| **开发速度** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Vibe |
| **代码质量** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | TDD |
| **测试覆盖** | ⭐⭐⭐⭐⭐ | ⭐⭐ | TDD |
| **重构安全** | ⭐⭐⭐⭐⭐ | ⭐⭐ | TDD |
| **学习曲线** | ⭐⭐ | ⭐⭐⭐⭐ | Vibe |
| **API 开发** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | TDD |
| **UI 开发** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Vibe |
| **探索性开发** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Vibe |
| **团队协作** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 平手 |
| **长期维护** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | TDD |

---

## 🎯 如何选择方法论

### 决策树

```
开始
  │
  ├─ 项目类型？
  │   ├─ API/后端
  │   │   └─> 推荐 TDD
  │   │
  │   ├─ UI/前端
  │   │   └─> 推荐 Vibe Coding
  │   │
  │   └─ 全栈
  │       └─> 两者结合
  │
  ├─ 需求明确度？
  │   ├─ 需求明确
  │   │   └─> 可以使用 TDD
  │   │
  │   └─ 需求模糊
  │       └─> 先用 Vibe 探索，后加 TDD
  │
  └─ 团队能力？
      ├─ 团队熟悉 TDD
      │   └─> 使用 TDD
      │
      └─ 团队新手
          └─> 先用 Vibe，逐步引入 TDD
```

### 推荐场景

#### TDD 最适合

✅ **REST API 开发**
- 接口明确，易于测试
- 业务逻辑复杂，需要测试保护

✅ **金融/安全相关**
- 不能有 Bug
- 需要全面测试

✅ **长期维护的项目**
- 重构频繁
- 需要测试保护

#### Vibe Coding 最适合

✅ **前端 UI 开发**
- 视觉反馈重要
- 测试成本高

✅ **快速原型/MVP**
- 需要快速验证
- 需求可能变化

✅ **探索性项目**
- 需求不明确
- 需要快速迭代

#### 两者结合

**全栈项目**：
- 后端使用 TDD
- 前端使用 Vibe Coding

**项目演进**：
1. **探索阶段**：Vibe Coding（快速验证）
2. **稳定阶段**：引入 TDD（保证质量）

---

## 🔄 两者结合的最佳实践

### "Vibe-to-TDD" 工作流

```
1️⃣ 探索阶段（Vibe）
   - 快速实现功能
   - 验证需求
   - 积累经验

2️⃣ 稳定阶段（TDD）
   - 添加自动化测试
   - 重构优化
   - 建立测试保护网

3️⃣ 维护阶段（TDD）
   - 新功能用 TDD
   - 保持测试覆盖
   - 安全重构
```

### 示例：用户登录功能

#### 阶段 1：Vibe 探索

```markdown
# memory-bank/login-exploration.md

## 目标
实现基本的用户登录功能

## 接口尝试
POST /api/auth/login
Request: { email, password }
Response: { token, user }

## 实现思路
1. 查找用户
2. 验证密码
3. 生成 token
4. 返回结果
```

```typescript
// 直接实现（无测试）
async function login(email, password) {
  const user = await findUser(email);
  if (!user) throw new Error('User not found');

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) throw new Error('Invalid password');

  const token = jwt.sign({ userId: user.id }, JWT_SECRET);
  return { token, user };
}
```

#### 阶段 2：添加 TDD

```typescript
// 先写测试
describe('login', () => {
  it('should return token for valid credentials', async () => {
    const result = await login('user@example.com', 'password');
    expect(result.token).toBeDefined();
  });

  it('should throw for invalid user', async () => {
    await expect(
      login('unknown@example.com', 'password')
    ).rejects.toThrow('User not found');
  });

  it('should throw for invalid password', async () => {
    await expect(
      login('user@example.com', 'wrong')
    ).rejects.toThrow('Invalid password');
  });
});
```

#### 阶段 3：重构和优化

```typescript
// 基于测试优化实现
async function login(email: string, password: string) {
  // 1. 输入验证
  if (!email || !password) {
    throw new ValidationError('Email and password required');
  }

  // 2. 查找用户
  const user = await userService.findByEmail(email);
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  // 3. 验证密码
  const isValid = await passwordService.verify(password, user.passwordHash);
  if (!isValid) {
    await auditLog.logFailedLogin(email);
    throw new UnauthorizedError('Invalid credentials');
  }

  // 4. 生成 token
  const token = tokenService.generate({ userId: user.id });

  // 5. 更新最后登录
  await userService.updateLastLogin(user.id);

  // 6. 返回结果
  return {
    token,
    user: userSerializer.toPublic(user)
  };
}
```

---

## 💡 实用技巧

### TDD 技巧

1. **小步前进**
   - 一次只写一个测试
   - 一次只写最少的代码

2. **测试行为，不是实现**
   ```typescript
   // ✅ 好的测试
   test('用户登录成功后返回 token', () => {
     const result = await login(email, password);
     expect(result.token).toBeDefined();
   });

   // ❌ 不好的测试（测试实现细节）
   test('login 函数调用了 bcrypt.compare', () => {
     await login(email, password);
     expect(bcrypt.compare).toHaveBeenCalled();
   });
   ```

3. **使用测试金字塔**
   - 单元测试：70%
   - 集成测试：20%
   - E2E 测试：10%

### Vibe Coding 技巧

1. **文档是核心**
   - 需求文档：`memory-bank/requirements.md`
   - 技术文档：`memory-bank/tech-stack.md`
   - 进度文档：`memory-bank/progress.md`

2. **明确边界**
   ```markdown
   ## 本次会话范围
   - ✅ 实现登录接口
   - ✅ 添加基本验证
   - ❌ 不包含社交登录
   - ❌ 不包含密码找回
   ```

3. **代码一多就切会话**
   - 超过 100 行代码：新会话
   - 超过 1 小时：新会话
   - 超过 3 个文件：新会话

---

## 🛠️ 工具支持

### TDD 工具

项目已集成：
- `/tdd` - TDD 工作流命令
- `/test-coverage` - 测试覆盖率检查
- `tdd-guide` - TDD 指导 agent

推荐工具：
- Jest / Vitest - 测试框架
- Testing Library - 组件测试
- Playwright - E2E 测试
- MSW - API Mocking

### Vibe Coding 工具

项目已集成：
- `/plan` - 规划命令
- `/verify` - 验证循环
- `/checkpoint` - 保存状态
- `planner` - 规划 agent

推荐工具：
- Memory MCP - 知识库管理
- `memory-bank/` - 文档目录
- CLAUDE.md - 项目规范

---

## 📚 相关资源

- [everything-claude-code GitHub](https://github.com/affaan-m/everything-claude-code)
- [TDD 最佳实践](https://github.com/goldbergyoni/javascript-best-practices)
- [Vibe Coding 方法论](../.claude/skills/vibe-coding-cn/SKILL.md)
- [EVERYTHING_GUIDE.md](EVERYTHING_GUIDE.md)

---

## 🎯 总结

**没有银弹**：TDD 和 Vibe Coding 各有优势，关键是选择适合项目的。

| 建议 | 场景 |
|------|------|
| **TDD 优先** | API/后端、安全相关、长期维护 |
| **Vibe 优先** | UI/前端、快速原型、探索性开发 |
| **两者结合** | 全栈项目、大型项目、团队协作 |

最重要的是：**保持一致性**。一旦选择了方法论，就在整个项目中坚持使用。

---

**最后更新**: 2026-01-27
**版本**: 0.4.0
