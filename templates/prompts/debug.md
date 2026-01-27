# 调试提示词模板

> 用于调试阶段，让 AI 快速定位和修复问题

---

## 提示词内容

```
### 预期行为
[描述期望的结果]

### 实际行为
[描述实际发生的情况]

### 最小复现
[提供最小可复现的代码或步骤]

注意：只提供预期 vs 实际，不要自己分析原因。
```

---

## 核心原则

### 只给事实，不给分析

❌ **错误示例**：
```
我觉得是 useState 的问题，可能是状态更新不对
```

✅ **正确示例**：
```
### 预期行为
点击按钮后，计数应该增加 1

### 实际行为
点击按钮后，计数保持不变

### 最小复现
```jsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```
控制台无错误
```

### 预期 vs 实际

| 维度 | 预期 | 实际 |
|:---|:---|:---|
| 功能 | 点击后计数增加 | 点击后计数不变 |
| 控制台 | 无错误 | 无错误 |
| 网络 | 请求成功 | 请求发送但无响应 |

---

## 使用场景

### 场景 1：功能不工作

```bash
say "### 预期行为
点击保存按钮后，数据应该保存到 LocalStorage

### 实际行为
点击保存按钮后，刷新页面数据丢失

### 最小复现
1. 打开应用
2. 添加待办事项
3. 点击保存
4. 刷新页面
5. 待办事项消失"
```

**AI 响应**：
```
根据预期 vs 实际，问题定位：

可能原因：
1. saveTodos 函数未调用
2. LocalStorage 写入失败
3. 刷新时未读取 LocalStorage

检查代码：
```javascript
// 确认是否调用了 localStorage.setItem
localStorage.setItem('todos', JSON.stringify(todos));
```

调试步骤：
1. 添加 console.log 确认函数调用
2. 检查浏览器 DevTools Application 标签
3. 验证 LocalStorage 是否有数据

修复方案：
[提供具体代码]
```

### 场景 2：样式问题

```bash
say "### 预期行为
按钮应该居中显示，蓝色背景

### 实际行为
按钮靠左显示，灰色背景

### 最小复现
```jsx
<button className='btn-primary'>保存</button>

/* CSS */
.btn-primary {
  background: blue;
  text-align: center;
}
```"
```

**AI 响应**：
```
问题分析：

预期：蓝色背景 + 居中
实际：灰色背景 + 靠左

可能原因：
1. CSS 类名冲突
2. 样式被覆盖
3. text-align 对 button 无效

检查：
1. 浏览器 DevTools 检查计算样式
2. 确认类名是否正确应用
3. 检查是否有其他样式覆盖

修复：
```css
.btn-primary {
  background-color: blue !important;
  display: flex;
  justify-content: center;
  align-items: center;
}
```
```

### 场景 3：性能问题

```bash
say "### 预期行为
列表应该流畅滚动，无卡顿

### 实际行为
滚动时明显卡顿，CPU 占用高

### 最小复现
```jsx
function TodoList({ todos }) {
  return (
    <div>
      {todos.map(todo => (
        <div key={todo.id}>
          <ExpensiveComponent data={todo} />
        </div>
      ))}
    </div>
  );
}
```
todos 数量：1000+
```

**AI 响应**：
```
性能问题定位：

预期：流畅滚动
实际：卡顿，高 CPU 占用

原因分析：
1. 渲染 1000+ 组件
2. ExpensiveComponent 计算量大
3. 无虚拟化优化

解决方案：
1. 使用虚拟滚动（react-window）
2. React.memo 优化 ExpensiveComponent
3. useMemo 缓存计算结果

示例代码：
```jsx
import { FixedSizeList } from 'react-window';

function TodoList({ todos }) {
  return (
    <FixedSizeList
      height={600}
      itemCount={todos.length}
      itemSize={50}
    >
      {({ index, style }) => (
        <div style={style}>
          <TodoItem todo={todos[index]} />
        </div>
      )}
    </FixedSizeList>
  );
}
```
```

---

## 模板变体

### 网络请求调试

```
### 预期行为
API 请求返回 200，数据正确

### 实际行为
API 请求返回 404

### 最小复现
```javascript
fetch('/api/todos')
  .then(res => res.json())
  .then(data => console.log(data))
```

Network 标签显示：
Request URL: http://localhost:3000/api/todos
Status Code: 404 Not Found
```

### TypeScript 错误

```
### 预期行为
代码无 TypeScript 错误

### 实际行为
TypeScript 报错：Property 'foo' does not exist

### 最小复现
```typescript
interface Todo {
  id: number;
  text: string;
}

const todo: Todo = { id: 1, text: 'Buy milk' };
console.log(todo.foo); // Error
```

TypeScript 版本：5.8.2
```

### 状态管理问题

```
### 预期行为
更新状态后，UI 应该重新渲染

### 实际行为
状态更新了，但 UI 未刷新

### 最小复现
```jsx
function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setCount(count + 1);
    console.log(count); // 仍是旧值
  };
  return <button onClick={handleClick}>{count}</button>;
}
```
```

---

## 高级技巧

### 提供环境信息

```
环境：
- OS: macOS 14.0
- Node: v20.0.0
- React: 18.2.0
- Browser: Chrome 120
```

### 提供错误堆栈

```
控制台错误：
```
TypeError: Cannot read property 'map' of undefined
  at TodoList (TodoList.jsx:10:15)
  at render
```
```

### 提供截图/录屏

```
UI 截图：
[描述截图内容]

录屏：
[提供录屏链接或描述操作流程]
```

---

## 调试流程

### 1. 清晰描述问题

```
用"预期 vs 实际"格式描述
不要主观分析原因
```

### 2. 提供最小复现

```
删除不相关的代码
只保留核心逻辑
确保可以独立运行
```

### 3. 等待 AI 分析

```
不要自己猜测原因
让 AI 定位问题
遵循 AI 的调试步骤
```

### 4. 验证修复

```
应用修复方案
测试是否解决
反馈结果
```

---

## 常见错误模式

### 异步时序问题

```
### 预期
先加载数据，再渲染列表

### 实际
列表先渲染为空，数据后加载

### 复现代码
```jsx
useEffect(() => {
  fetchTodos().then(data => setTodos(data));
}, []);

return <TodoList todos={todos} />;
```
```

### 内存泄漏

```
### 预期
组件卸载后无副作用

### 实际
控制台警告：Can't perform a React state update on an unmounted component

### 复现代码
```jsx
useEffect(() => {
  const timer = setInterval(() => {
    setCount(count + 1);
  }, 1000);
  // 忘记清理
}, []);
```
```

### 闭包陷阱

```
### 预期
点击按钮显示当前计数

### 实际
点击按钮总是显示 0

### 复现代码
```jsx
function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const handler = () => console.log(count);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []); // 依赖数组为空
}
```
```

---

**版本**: 1.0.0
**最后更新**: 2026-01-23
