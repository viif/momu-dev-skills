---
name: adversarial-review
description: 对 diff 或设计做对抗评审；只有能用命令复现的发现才算数。
disable-model-invocation: true
---
# 对抗评审

1. 用一句话写出 intent。
2. 派 3 个 fresh-context 子代理，各自独立找反例，互相不看结论。
3. 每条发现必须带：命令、实际输出、期望输出。
4. 逐条重跑命令；只保留输出显示失败的。
5. 报告三段：Intent / Findings / Dropped。
6. 不改代码。
