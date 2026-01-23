# 实施提示词模板

> 用于开发执行阶段，让 AI 按计划实施功能

---

## 提示词内容

```
阅读 /memory-bank 所有文档，然后：
1. 确认是否完全理解项目目标
2. 执行 implementation-plan.md 中的第 1 步
3. 在我验证测试通过前，不要开始第 2 步

验证通过后：
1. 打开 progress.md 记录你做了什么
2. 把新的架构洞察添加到 architecture.md

要求：
- 接口先行，实现后补
- 一次只改一个模块
- 代码完成后提供测试方法
```

---

## 使用场景

### 场景 1：实现第一个功能

```bash
# 初始化完成后
say "阅读 /memory-bank 所有文档，然后执行第 1 步"
```

**AI 响应**：
```
已阅读 memory-bank/ 所有文档：

**项目目标**：创建待办事项应用
**技术栈**：React + Vite + LocalStorage
**当前阶段**：第 1 步 - 创建基础组件结构

执行第 1 步：

1. 创建 TodoList.jsx
   - 位置：src/components/TodoList.jsx
   - 功能：渲染待办列表
   - 接口：props.todos (array)

2. 创建 TodoItem.jsx
   - 位置：src/components/TodoItem.jsx
   - 功能：渲染单个待办项
   - 接口：props.todo (object), props.onToggle (function)

3. 创建 AddTodo.jsx
   - 位置：src/components/AddTodo.jsx
   - 功能：添加新待办
   - 接口：props.onAdd (function)

代码已完成。请验证：
1. 运行 npm run dev
2. 检查组件是否正确渲染
3. 确认没有控制台错误

验证通过后，我将：
- 更新 progress.md
- 更新 architecture.md
- 开始第 2 步
```

### 场景 2：继续实施

```bash
# 验证通过后
say "验证通过，继续第 2 步"
```

**AI 响应**：
```
收到！验证通过，开始第 2 步。

更新 progress.md：
```markdown
## 第 1 步：基础组件结构 ✅
- 创建 TodoList.jsx
- 创建 TodoItem.jsx
- 创建 AddTodo.jsx
- 验证通过
```

更新 architecture.md：
```markdown
## 组件架构
```
App
├── TodoList
│   └── TodoItem[]
└── AddTodo
```

执行第 2 步：实现状态管理

创建 useTodos hook：
- 位置：src/hooks/useTodos.js
- 功能：管理待办状态
- 接口：返回 { todos, addTodo, toggleTodo }
...
```

---

## 模板参数

### 修改实施步数

```
执行 implementation-plan.md 中的第 N 步
```

### 添加验证要求

```
验证要求：
1. 所有测试通过
2. 无 TypeScript 错误
3. 代码符合 ESLint 规范
4. 手动测试功能正常
```

### 添加性能要求

```
性能要求：
- 组件渲染时间 < 16ms
- 首屏加载 < 1s
- 交互响应 < 100ms
```

---

## 常见工作流

### 标准实施流程

```
1. 读取 memory-bank/
   ↓
2. 确认理解项目目标
   ↓
3. 执行第 N 步
   ↓
4. 等待用户验证
   ↓
5. 更新 progress.md
   ↓
6. 更新 architecture.md
   ↓
7. 继续第 N+1 步
```

### 验证失败处理

```
如果验证失败：
1. 描述问题
2. 分析原因
3. 提供修复方案
4. 重新实施
```

### 代码审查

```
实施完成后，询问：
1. 代码是否需要重构？
2. 是否有更好的实现方式？
3. 是否需要添加测试？
```

---

## 自动更新内容

### progress.md 格式

```markdown
# 进度记录

## 第 1 步：[步骤名称] ✅
- 完成内容
- 遇到的问题
- 解决方案

## 第 2 步：[步骤名称] 🚧
- 进行中
```

### architecture.md 格式

```markdown
# 架构文档

## 组件架构
```
[组件树图]
```

## 数据流
```
[数据流图]
```

## 技术决策
- [决策 1]
- [决策 2]
```

---

## 高级用法

### 模块化实施

```
只修改 [特定模块]，其他模块保持不变。
确保不破坏现有功能。
```

### 接口先行

```
先创建接口定义（TypeScript 类型或 JSDoc），
然后实现具体逻辑。
```

### 测试驱动

```
先编写测试用例，
然后实现功能直到测试通过。
```

---

**版本**: 1.0.0
**最后更新**: 2026-01-23
