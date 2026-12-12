# momu-dev-skills

一套面向 Claude Code 的定制开发 skill 包：覆盖需求澄清、规格、计划、TDD、调试、验证、
评审、架构问答与质量门。12 个 skill 默认关闭模型自动触发，只在手敲命令时运行；
完整链路按 OpenSpec 工作流设计。

## 安装

需要 Claude Code 2.1+ 与 [openspec-cn](https://github.com/studyzy/OpenSpec-cn)。

```bash
git clone https://github.com/viif/momu-dev-skills .claude/skills
cd <项目根> && openspec-cn init --tools claude --scope project --no-animation
```

`.claude/skills` 必须为空，已有内容先移走。`openspec-cn init` 同时生成
`/openspec-*` 技能，并建立项目的 `openspec/` 目录。

`--scope project` 不可省：不给它时 openspec-cn 默认装到本机全局（`~/.claude/skills`、
`~/.agents/skills`），项目里反而看不到。

## 包含的 skill

12 个都关闭了模型自动触发，需要手敲：

| 命令 | 用途 |
|---|---|
| `/sp-brainstorming` | 需求不清时把意图问出来，输出 ADR 草稿 |
| `/sp-writing-plans` | 把方案写成任务清单，写入 `openspec/changes/<change>/tasks.md` |
| `/sp-tdd` | 测试先行：先红后绿 |
| `/sp-debugging` | 四阶段定位根因 |
| `/sp-verify` | 完成前做真实验证 |
| `/sp-review` | 请求代码评审 |
| `/pstack-architect` | 跨边界的改动，先定调用方用法与类型 |
| `/pstack-how` | 先弄清现在的代码怎么工作 |
| `/pstack-why` | 只从提交与 PR 回答"为什么" |
| `/ub-mode` | 把设计原则接到确定性质量门 |
| `/adversarial-review` | 对抗评审 diff 或设计，只留可复现的发现 |
| `/quality-gates` | 跑 CRAP、重复、变异门 |

`openspec-cn init` 另生成可按描述触发的 `openspec-*` 技能：`/openspec-propose`、
`/openspec-apply-change`、`/openspec-archive-change`、`/openspec-explore`、
`/openspec-sync-specs`、`/openspec-update-change`。

## 典型场景

### 新功能，需求还不清楚
1. `/sp-brainstorming`：把意图问清楚，产出 ADR 草稿。
2. `/openspec-propose <change> ...`：把草稿落成规格。
3. `/sp-writing-plans`：拆成任务清单，写入 `openspec/changes/<change>/tasks.md`。

### 实现一个任务
1. `/sp-tdd`：先写测试跑红，再写实现跑绿。
2. 卡住或行为异常：`/sp-debugging` 按四阶段找根因。

### 跨模块或接口改动
1. `/pstack-architect`：先定调用方用法、类型、错误、幂等。
2. `/openspec-propose` 或更新已有 change：把契约变化写进规格。
3. `/sp-tdd` 写契约测试。

### 提交前
1. `/sp-review`：常规评审。
2. `/adversarial-review`：换 fresh context 再攻一次，只留可复现的发现。
3. `/sp-verify`：给出命令、输出与未覆盖项。

### 模块关门
1. `/quality-gates`：跑 CRAP、重复、变异门。
2. `/openspec-archive-change <change>`：归档规格。

### 读陌生代码 / 查设计原因
- `/pstack-how`：先弄清现在怎么工作。
- `/pstack-why`：只从提交与 PR 回答"为什么"。
- `/ub-mode`：把设计原则接到质量门。

## 依赖

| 依赖 | 用途 | 安装 |
|---|---|---|
| Claude Code 2.1+ | 运行 skill | — |
| [openspec-cn](https://github.com/studyzy/OpenSpec-cn) | `/openspec-*` 技能；`/sp-writing-plans` 的落点与交接 | 见仓库 |
| [crapper](https://github.com/unclebob/crapper)、[dryer](https://github.com/unclebob/dryer)、[mutator](https://github.com/unclebob/mutator) | `/quality-gates` | 见各自仓库 |

## 升级

```bash
git -C .claude/skills pull --ff-only
```

## 许可

MIT，见 `LICENSE`；来源、版本与改动摘要见 `NOTICE`。本仓与上游作者无关联，未获背书。
