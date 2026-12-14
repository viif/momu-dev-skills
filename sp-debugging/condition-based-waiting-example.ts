// 基于条件的等待工具的完整实现
// 来源：Lace 测试基础设施改进（2025-10-03）
// 背景：通过替换固定超时，修好 15 个不稳定的测试

import type { ThreadManager } from '~/threads/thread-manager';
import type { LaceEvent, LaceEventType } from '~/threads/types';

/**
 * 等待 thread 中出现特定类型的事件
 *
 * @param threadManager - 要查询的 thread manager
 * @param threadId - 要检查事件的 thread
 * @param eventType - 要等待的事件类型
 * @param timeoutMs - 最长等待时间（默认 5000ms）
 * @returns 解析为第一个匹配事件的 Promise
 *
 * 示例：
 *   await waitForEvent(threadManager, agentThreadId, 'TOOL_RESULT');
 */
export function waitForEvent(
  threadManager: ThreadManager,
  threadId: string,
  eventType: LaceEventType,
  timeoutMs = 5000
): Promise<LaceEvent> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      const events = threadManager.getEvents(threadId);
      const event = events.find((e) => e.type === eventType);

      if (event) {
        resolve(event);
      } else if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`等待 ${eventType} 事件超时（${timeoutMs}ms）`));
      } else {
        setTimeout(check, 10); // 每 10ms 轮询一次，兼顾效率
      }
    };

    check();
  });
}

/**
 * 等待特定类型的事件达到指定数量
 *
 * @param threadManager - 要查询的 thread manager
 * @param threadId - 要检查事件的 thread
 * @param eventType - 要等待的事件类型
 * @param count - 要等待的事件数量
 * @param timeoutMs - 最长等待时间（默认 5000ms）
 * @returns 数量达到后解析为所有匹配事件的 Promise
 *
 * 示例：
 *   // 等 2 个 AGENT_MESSAGE 事件（首次响应 + 续写）
 *   await waitForEventCount(threadManager, agentThreadId, 'AGENT_MESSAGE', 2);
 */
export function waitForEventCount(
  threadManager: ThreadManager,
  threadId: string,
  eventType: LaceEventType,
  count: number,
  timeoutMs = 5000
): Promise<LaceEvent[]> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      const events = threadManager.getEvents(threadId);
      const matchingEvents = events.filter((e) => e.type === eventType);

      if (matchingEvents.length >= count) {
        resolve(matchingEvents);
      } else if (Date.now() - startTime > timeoutMs) {
        reject(
          new Error(
            `等待 ${count} 个 ${eventType} 事件超时（${timeoutMs}ms，实际收到 ${matchingEvents.length} 个）`
          )
        );
      } else {
        setTimeout(check, 10);
      }
    };

    check();
  });
}

/**
 * 等待匹配自定义判定函数的事件
 * 需要在事件数据上做判断、而不只看类型时很有用
 *
 * @param threadManager - 要查询的 thread manager
 * @param threadId - 要检查事件的 thread
 * @param predicate - 事件匹配时返回 true 的函数
 * @param description - 用于错误提示的人类可读描述
 * @param timeoutMs - 最长等待时间（默认 5000ms）
 * @returns 解析为第一个匹配事件的 Promise
 *
 * 示例：
 *   // 等指定 ID 的 TOOL_RESULT
 *   await waitForEventMatch(
 *     threadManager,
 *     agentThreadId,
 *     (e) => e.type === 'TOOL_RESULT' && e.data.id === 'call_123',
 *     'TOOL_RESULT with id=call_123'
 *   );
 */
export function waitForEventMatch(
  threadManager: ThreadManager,
  threadId: string,
  predicate: (event: LaceEvent) => boolean,
  description: string,
  timeoutMs = 5000
): Promise<LaceEvent> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      const events = threadManager.getEvents(threadId);
      const event = events.find(predicate);

      if (event) {
        resolve(event);
      } else if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`等待 ${description} 超时（${timeoutMs}ms）`));
      } else {
        setTimeout(check, 10);
      }
    };

    check();
  });
}

// 一次真实调试会话里的用法示例：
//
// 改前（不稳定）：
// ---------------
// const messagePromise = agent.sendMessage('Execute tools');
// await new Promise(r => setTimeout(r, 300)); // 指望工具在 300ms 内启动
// agent.abort();
// await messagePromise;
// await new Promise(r => setTimeout(r, 50));  // 指望结果在 50ms 内到达
// expect(toolResults.length).toBe(2);         // 随机失败
//
// 改后（可靠）：
// ----------------
// const messagePromise = agent.sendMessage('Execute tools');
// await waitForEventCount(threadManager, threadId, 'TOOL_CALL', 2); // 等工具启动
// agent.abort();
// await messagePromise;
// await waitForEventCount(threadManager, threadId, 'TOOL_RESULT', 2); // 等结果
// expect(toolResults.length).toBe(2); // 始终成功
//
// 结果：通过率 60% → 100%，执行快 40%
