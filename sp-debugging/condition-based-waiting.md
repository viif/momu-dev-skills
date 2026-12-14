# 基于条件的等待

## 概述

不稳定的测试常常靠固定延迟去猜时间。这会带来竞态：测试在快机器上过，在负载高或 CI 里就挂。

**核心原则：** 等你真正关心的那个条件，而不是猜它要花多久。

## 何时使用

```dot
digraph when_to_use {
    "测试使用 setTimeout/sleep？" [shape=diamond];
    "在测时序行为？" [shape=diamond];
    "记录为什么需要超时" [shape=box];
    "使用基于条件的等待" [shape=box];

    "测试使用 setTimeout/sleep？" -> "在测时序行为？" [label="是"];
    "在测时序行为？" -> "记录为什么需要超时" [label="是"];
    "在测时序行为？" -> "使用基于条件的等待" [label="否"];
}
```

**使用场景：**
- 测试里有固定延迟（`setTimeout`、`sleep`、`time.sleep()`）
- 测试不稳定（有时过，负载一高就挂）
- 测试并行跑时超时
- 等异步操作完成

**不要用在：**
- 测试真的在验证时序行为（debounce、throttle 的间隔）
- 如果确实要用固定超时，必须写清楚为什么

## 核心模式

```typescript
// ❌ 改前：猜时间
await new Promise(r => setTimeout(r, 50));
const result = getResult();
expect(result).toBeDefined();

// ✅ 改后：等条件
await waitFor(() => getResult() !== undefined);
const result = getResult();
expect(result).toBeDefined();
```

## 速查模式

| 场景 | 模式 |
|----------|---------|
| 等事件 | `waitFor(() => events.find(e => e.type === 'DONE'))` |
| 等状态 | `waitFor(() => machine.state === 'ready')` |
| 等数量 | `waitFor(() => items.length >= 5)` |
| 等文件 | `waitFor(() => fs.existsSync(path))` |
| 复杂条件 | `waitFor(() => obj.ready && obj.value > 10)` |

## 实现

通用轮询函数：
```typescript
async function waitFor<T>(
  condition: () => T | undefined | null | false,
  description: string,
  timeoutMs = 5000
): Promise<T> {
  const startTime = Date.now();

  while (true) {
    const result = condition();
    if (result) return result;

    if (Date.now() - startTime > timeoutMs) {
      throw new Error(`Timeout waiting for ${description} after ${timeoutMs}ms`);
    }

    await new Promise(r => setTimeout(r, 10)); // 每 10ms 轮询一次
  }
}
```

完整实现（含一次真实调试会话里的领域辅助函数 `waitForEvent`、`waitForEventCount`、`waitForEventMatch`）见本目录的 `condition-based-waiting-example.ts`。

## 常见错误

**❌ 轮询太快：** `setTimeout(check, 1)`——白费 CPU
**✅ 改法：** 每 10ms 轮询一次

**❌ 没有超时：** 条件永远不满足就会死循环
**✅ 改法：** 始终带上超时，并给出清楚的错误

**❌ 数据过期：** 循环之前就把状态缓存下来
**✅ 改法：** 在循环里调用 getter 拿新数据

## 什么时候固定超时才是对的

```typescript
// tool 每 100ms tick 一次——需要 2 个 tick 才能验证部分输出
await waitForEvent(manager, 'TOOL_STARTED'); // 先：等条件
await new Promise(r => setTimeout(r, 200));   // 再：等定时行为
// 200ms = 100ms 间隔下的 2 个 tick——有记录、有依据
```

**要求：**
1. 先等触发条件
2. 基于已知时序（不是猜）
3. 用注释说明为什么

## 实际效果

来自一次调试会话（2025-10-03）：
- 修好 3 个文件里的 15 个不稳定测试
- 通过率：60% → 100%
- 执行时间快了 40%
- 不再有竞态
