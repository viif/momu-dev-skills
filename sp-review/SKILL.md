---
name: sp-review
description: 完成任务、实现重要功能后，或在合并前验证成果是否符合需求时使用。
disable-model-invocation: true
---

# 请求代码评审

派一个代码评审子代理，在问题级联之前把它们抓住。评审者拿到的是为评估精心组织的上下文——绝不是你这次会话的历史。

**核心原则：** 尽早评审，经常评审。

## 何时请求评审

**必须：**
- 子代理驱动的开发中，每个任务完成后
- 完成重要功能后
- 合并到 main 前

**可选但有价值：**
- 卡住时（换个新鲜视角）
- 重构前（建立基线）
- 修完复杂 bug 后

## 如何请求

**1. 取 git SHA：**
```bash
BASE_SHA=$(git rev-parse HEAD~1)  # 或：git merge-base origin/main HEAD
HEAD_SHA=$(git rev-parse HEAD)
```

**2. 派代码评审子代理：**

派一个 `general-purpose` 子代理，填写 [code-reviewer.md](code-reviewer.md) 里的模板。

**占位符：**
- `{DESCRIPTION}`——所建内容的简述
- `{PLAN_OR_REQUIREMENTS}`——它应该做什么
- `{BASE_SHA}`——起始 commit
- `{HEAD_SHA}`——结束 commit

**3. 按反馈行动：**
- Critical 问题立即修
- Important 问题在继续之前修完
- Minor 问题记下来，稍后处理
- 评审者有错就用技术理由驳回

## 示例

```
[刚完成任务 2：添加验证函数]

你：我先请求代码评审，再往下做。

BASE_SHA=$(git log --oneline | grep "任务 1" | head -1 | cut -d' ' -f1)
HEAD_SHA=$(git rev-parse HEAD)

[派代码评审子代理]
  DESCRIPTION: 新增 verifyIndex() 与 repairIndex()，覆盖 4 类问题
  PLAN_OR_REQUIREMENTS: 任务 2，来自 openspec/changes/<change>/tasks.md
  BASE_SHA: a7981ec
  HEAD_SHA: 3df7661

[子代理返回]：
  优点：架构清晰，测试都是真实的
  问题：
    Important: 缺少进度提示
    Minor: 报告间隔用了魔法数字（100）
  评估：可以继续

你：[修好进度提示]
[继续任务 3]
```

## 常见借口

| 借口 | 现实 |
|--------|---------|
| 「我不派评审者，自己把 diff 看一遍就行」 | 你是协调者——在内联会话里评审 diff，会烧掉你继续推进工作所需的上下文窗口。派一个评审子代理：diff 和评估都待在它的上下文里，只有发现回到你这里。 |
| 「评审者得拿到我整段会话历史，才能理解这次改动」 | 交给它精心组织的上下文，绝不交会话历史。这样评审者盯的是工作产物，而不是你的思考过程。 |

## 危险信号

**绝不：**
- 因为「很简单」就跳过评审
- 忽略 Critical 问题
- 带着没修的 Important 问题往下走
- 跟站得住的技术反馈争辩

**如果评审者错了：**
- 用技术理由驳回
- 拿出代码和能证明它跑得通的测试
- 要求澄清

模板见：[code-reviewer.md](code-reviewer.md)
