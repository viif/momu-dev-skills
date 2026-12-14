---
name: sp-tdd
description: 实现任何功能或修复 bug 时使用，在编写实现代码之前。
disable-model-invocation: true
---

# 测试驱动开发（TDD）

## 概述

先写测试。看它失败。写最少的代码让它通过。

**核心原则：** 没有亲眼看到测试失败，就不知道它测的是不是对的东西。

**违反规则的字面意思，就是违反规则的精神。**

## 何时使用

**始终：**
- 新功能
- 修复 bug
- 重构
- 行为变更

**例外（先问你的人类伙伴）：**
- 一次性原型
- 生成的代码
- 配置文件

想着「就这一次，跳过 TDD」？停下来。那是自我合理化。

## 铁律

```
没有先失败的测试，就不写生产代码
```

先写了代码再写测试？删掉它。从头来过。

**没有例外：**
- 不要把它留作「参考」
- 不要在写测试时「改编」它
- 不要看它
- 删掉就是删掉

从测试出发，重新实现。句号。

## 红-绿-重构

```dot
digraph tdd_cycle {
    rankdir=LR;
    red [label="红灯\n写一个失败的测试", shape=box, style=filled, fillcolor="#ffcccc"];
    verify_red [label="确认失败\n原因正确", shape=diamond];
    green [label="绿灯\n最少代码", shape=box, style=filled, fillcolor="#ccffcc"];
    verify_green [label="验证通过\n全部通过", shape=diamond];
    refactor [label="重构\n清理代码", shape=box, style=filled, fillcolor="#ccccff"];
    next [label="下一个", shape=ellipse];

    red -> verify_red;
    verify_red -> green [label="是"];
    verify_red -> red [label="失败的\n原因不对"];
    green -> verify_green;
    verify_green -> refactor [label="是"];
    verify_green -> green [label="否"];
    refactor -> verify_green [label="保持\n通过"];
    verify_green -> next;
    next -> red;
}
```

### 红灯：编写失败的测试

写一个最小的测试，展示期望行为。

<Good>
```typescript
test('retries failed operations 3 times', async () => {
  let attempts = 0;
  const operation = () => {
    attempts++;
    if (attempts < 3) throw new Error('fail');
    return 'success';
  };

  const result = await retryOperation(operation);

  expect(result).toBe('success');
  expect(attempts).toBe(3);
});
```
名称清晰，测试真实行为，只测一件事
</Good>

<Bad>
```typescript
test('retry works', async () => {
  const mock = jest.fn()
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce('success');
  await retryOperation(mock);
  expect(mock).toHaveBeenCalledTimes(3);
});
```
名称含糊，测试的是 mock 而非代码
</Bad>

**要求：**
- 一个行为
- 清晰的名称
- 使用真实代码（非必要不用 mock）

### 验证红灯：看它失败

**必须执行。绝不跳过。**

```bash
npm test path/to/test.test.ts
```

确认：
- 测试失败（而不是报错）
- 失败信息符合预期
- 失败原因是功能缺失（不是拼写错误）

**测试通过了？** 你在测已有的行为。改测试。

**测试报错了？** 修错误，重跑，直到它按预期失败。

### 绿灯：最少的代码

写最简单的代码让测试通过。

<Good>
```typescript
async function retryOperation<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === 2) throw e;
    }
  }
  throw new Error('unreachable');
}
```
刚好够通过
</Good>

<Bad>
```typescript
async function retryOperation<T>(
  fn: () => Promise<T>,
  options?: {
    maxRetries?: number;
    backoff?: 'linear' | 'exponential';
    onRetry?: (attempt: number) => void;
  }
): Promise<T> {
  // YAGNI
}
```
过度设计
</Bad>

不要加功能、不要重构其他代码、不要超出测试去做「改进」。

### 验证绿灯：看它通过

**必须执行。**

```bash
npm test path/to/test.test.ts
```

确认：
- 测试通过
- 其他测试仍然通过
- 输出干净（没有错误、警告）

**测试失败了？** 改代码，不改测试。

**其他测试失败了？** 现在就修。

**「其他测试」指的是项目的整个测试套件，不只是你那个文件。** 你写的那个测试跑绿了，不等于测试套件是绿的。在宣布改动完成之前，运行项目的测试命令（裸跑 `pytest`、`npm test`、`cargo test`——仓库用什么就用什么），哪怕你的任务只点名了一个测试文件。任务里的范围说明限定的是交付物，不是你的验证。那次运行暴露出的每一个失败——包括不是你造成的——都要点名写进报告；看着一个红色测试滚过去却不提，就是靠遗漏伪造报告。

### 重构：清理代码

只在通过之后：
- 去掉重复
- 改进命名
- 抽出辅助函数

保持测试通过。不要加行为。

### 重复

为下一个功能写下一条失败的测试。

## 好的测试

| 品质 | 好 | 差 |
|---------|------|-----|
| **最小** | 只做一件事。名称里有「和」？拆开。 | `test('validates email and domain and whitespace')` |
| **清晰** | 名称描述行为 | `test('test1')` |
| **体现意图** | 演示期望的 API | 掩盖代码该做什么 |

编写或改动任何测试时，读 [writing-good-tests.md](writing-good-tests.md)，了解让测试保持诚实的规则：
- 在写测试之前，先说出会让这个测试失败的那处生产代码改动
- 断言真实行为，绝不断言 mock 行为
- 只在测试里用的代码放进测试工具，不要放进生产类
- 在 mock 一个依赖之前，先弄清它的副作用

## 常见借口

| 借口 | 现实 |
|--------|---------|
| 「太简单，不用测」 | 简单的代码也会坏。写测试只要 30 秒。 |
| 「我之后再补测试」 | 后补的测试会立刻通过——而立刻通过什么都证明不了。它可能测错了对象、测的是实现而不是行为，也可能漏掉你忘掉的边界情况。你从未看它失败过，所以从未证明它能抓住那个 bug。测试先行，强制制造那次失败。 |
| 「后补测试也能达到同样目标（重精神不重仪式）」 | 后补的测试回答的是「这段代码做了什么」；先行的测试回答的是「它应该做什么」。后补的测试被你已写好的代码带偏——你验证的是你记得的情况，而不是你本该发现的情况。有覆盖率，却没有测试有效的证明。 |
| 「我已经手动测过了」 | 手动测试是临时的：没有覆盖记录，代码一变就没法重跑，压力下容易漏掉情况。「我试的时候是好的」≠ 全面。自动化测试每次都按同样的方式跑。 |
| 「删掉 X 小时的工作太浪费」 | 沉没成本谬误——那些时间无论如何都已经花掉了。真正的选择是：用 TDD 重写（高信心）对比留着它、之后再补测试（低信心，很可能有 bug）。留着你无法信任的代码才是浪费。 |
| 「留作参考，先写测试」 | 你会去改编它。那就是后补测试。删掉就是删掉。 |
| 「得先探索一下」 | 可以。探索完就扔掉，从 TDD 开始。 |
| 「测试难写 = 设计不清楚」 | 听测试的。难测 = 难用。 |
| 「TDD 会拖慢我」 | TDD 本身就是务实之路：在 commit 之前抓住 bug，防止回归，让你敢重构。「务实」的捷径意味着到生产环境里调试——更慢，不是更快。 |
| 「手动测更快」 | 手动测证明不了边界情况。每次改动你都得重测一遍。 |
| 「现有代码没有测试」 | 你正在改进它。为现有代码补测试。 |

## 危险信号——停下来，从头开始

- 先写代码后写测试
- 实现之后才写测试
- 测试立刻通过
- 说不清测试为什么失败
- 「之后」再补测试
- 用「就这一次」自我合理化
- 「我已经手动测过了」
- 「后补测试也能达到同样目的」
- 「关键是精神，不是仪式」
- 「留作参考」或「改编现有代码」
- 「已经花了 X 小时，删掉太浪费」
- 「TDD 太教条，我这是务实」
- 「这次不一样，因为……」

**以上都意味着：删除代码。从 TDD 从头开始。**

## 示例：bug 修复

**bug：** 空 email 被接受

**红灯**
```typescript
test('rejects empty email', async () => {
  const result = await submitForm({ email: '' });
  expect(result.error).toBe('Email required');
});
```

**验证红灯**
```bash
$ npm test
FAIL: expected 'Email required', got undefined
```

**绿灯**
```typescript
function submitForm(data: FormData) {
  if (!data.email?.trim()) {
    return { error: 'Email required' };
  }
  // ...
}
```

**验证绿灯**
```bash
$ npm test
PASS
```

**重构**
如果多个字段都需要，抽出校验逻辑。

## 验证清单

在标记工作完成之前：

- [ ] 每个新函数/方法都有测试
- [ ] 实现之前看过每个测试失败
- [ ] 每个测试都因预期原因失败（功能缺失，而不是拼写错误）
- [ ] 写最少的代码让每个测试通过
- [ ] 所有测试通过
- [ ] 输出干净（没有错误、警告）
- [ ] 测试用真实代码（非必要不用 mock）
- [ ] 覆盖边界情况与错误

有勾不上的？你跳过了 TDD。重来。

## 卡住时

| 问题 | 解法 |
|---------|----------|
| 不知道怎么写测试 | 写出期望的 API。先写断言。问你的人类伙伴。 |
| 测试太复杂 | 设计太复杂。简化接口。 |
| 什么都得 mock | 代码耦合太重。用依赖注入。 |
| 测试搭建太大 | 抽出辅助函数。还是复杂？简化设计。 |

## 与调试结合

发现 bug？写一个能复现它的失败测试。走 TDD 循环。测试证明修复有效，并防止回归。

没有测试，绝不修 bug。

## 最终规则

```
生产代码 → 测试已存在且先失败
否则 → 不是 TDD
```

没有你的人类伙伴的许可，不得有例外。
