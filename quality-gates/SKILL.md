---
name: quality-gates
description: 跑 CRAP、重复代码、变异测试三道质量门并判定，覆盖 Clojure、Java、Go、TypeScript、Rust、Python、Swift；只报告，不改代码或门禁配置。改动完成或模块收口前使用。
disable-model-invocation: true
---

# 质量门

三道门是**证据**，不是修复流程。本技能只负责跑、判、留证；不改代码、测试、依赖，也不改阈值、`skip`、屏蔽规则。门红了由人决定怎么处理——把红门改成绿门，等于把证据删掉。

## 1 判定标准

默认门槛固定如下，与 `/ub-mode` 的质量门一节一致：

| 门 | 绿的条件 |
|---|---|
| crapper | 范围内每个函数 CRAP ≤ 10（最差函数超过 10 才红） |
| dryer | 没有相似度 ≥ 0.8 的重复候选（`.metrics/dry.edn` 的 `:candidates` 为空） |
| mutator | 无存活变异体（exit 0，含“没有可跑的位点”） |

- `/quality-gates baseline`：只出数字、不判定，用于和上一版比趋势。
- `$ARGUMENTS` 为空：判定模式；含 `baseline`：基线模式。
- crapper 还识别 JavaScript（`.js`、`.jsx`、`.mjs`、`.cjs`）；dryer 和 mutator 不处理 JavaScript，TypeScript 只到 `.ts`、`.tsx`、`.mts`、`.cts`。
- 各语言的构建入口、覆盖率命令与常见失败见 `references/languages.md`；只在某个语言进门失败或覆盖率异常时读。
- 其他语言的源码不进门，写进报告的“未进门”。
- 阈值不因本次结果调整；要改阈值，是改门禁配置，先问人。

## 2 前提

- `crapper`、`dryer`、`mutator` 在 `PATH`。`mutator` 要求 `crapper` 在它旁边（`../crapper`），命名空间和函数名从那里来；缺了报缺口停住，不要跳过。
- 三者第一次跑会在自己的目录建 `.venv` 装依赖，安装目录要可写；断网或受限 CI 要预装。
- `crapper` 会为覆盖率尝试装依赖；TypeScript、Maven 侧可能改 `package.json`、lockfile 或 `pom.xml`。跑前 `git status --short` 存档；跑后只还原工具这次新加/新改的依赖文件，跑前就有的改动原样保留。分不清哪些是工具改的就停下来问，不要 `git checkout -- .` 或 `git restore .` 一把清；不能接受时用临时副本/容器，或只用 `--no-coverage`。
- 三个工具当前都没有 `--version`。版本从包元数据取（如 `importlib.metadata.version('crapper')`）；commit 从**每个工具自己的源码目录**取（安装根下与工具同名的目录，本机是 `D:\Environment\quality\crapper`、`dryer`、`mutator` 三个 git 仓，不要取共同父目录）。报告写 `<版本>@<commit>`；查不到才写“未知”。
- 缺工具、缺权限、装不上依赖：报缺口停住，不要用“跳过”冒充通过。

## 3 在哪跑、怎么跑

在仓库根跑一遍就够。三个工具都自己走树、按文件识别语言，按最近的 `pom.xml`、`package.json`、`go.mod`、`Cargo.toml`、`deps.edn`、`Package.swift` 找构建入口；Maven 多模块、pnpm workspace、Cargo workspace 由它自己展开。不要按子项目切开，也不要手工拼清单——那样会把同一批源码测两遍。

只改了某个子目录时收窄范围：`--changed` 取 git 的新增与修改；或直接把路径当参数传（文件、目录、路径片段都行）。范围要在报告里写清楚，空范围记“未测”，不判绿。

```bash
crapper --changed --threshold 10
dryer   --changed --threshold 0.8
mutator --changed
```

- `dryer` 当前默认阈值是 0.82；本技能按 ub-mode 的 0.8 显式传 `--threshold 0.8`，别省略。
- `crapper` 为了覆盖率会自己跑一遍测试，`mutator` 也要先跑基线再逐个跑变异体。想省一轮：`crapper` 和 `mutator` 都支持 `--use-existing-coverage`（mutator 也接受 `--reuse-coverage`）复用刚生成的报告；`dryer` 不涉及覆盖率，不需要这个开关。
- `mutator` 首次在某范围跑会执行那里所有已覆盖变异体，很慢：先给单个文件，或先 `mutator --scan` 看规模。有快照后它自动增量，只重跑存活的和改过函数的位点（`--mutate-all` 才重跑全部）。
- 默认 worker 是每核一个；机器忙或 CI 小时加 `--max-workers 2–4`，它只往下压。
- 每轮开始先看一眼 `.metrics/` 里旧文件的时间；跑完确认这次真的重写了，避免拿上一轮的结果当本轮证据。
- 断网、缺依赖按第 2 节处理；测试红按第 7 节处理；不要静默跳过。

## 4 判定

| 门 | 绿 | 红 | 其他 |
|---|---|---|---|
| crapper | exit 0 | exit 2：最差函数 CRAP 大于阈值 | exit 1：用法错；其他非零：工具/环境错误，修好重跑，别记成质量红 |
| dryer | `:candidates` 为空 | `:candidates` 非空 | exit 0 不代表绿；1 用法错，2 `--format` 不认识 |
| mutator | exit 0：所有执行的变异体都被杀，或没有可跑的位点 | exit 3：有存活变异体；exit 2：基线测试红 | exit 1：用法错 |

- crapper 的阈值是“最差分”口径：`--threshold 10` 在范围内最差函数 CRAP **大于** 10 时 exit 2；等于 10 仍算绿。也就是每个函数 CRAP ≤ 10 才绿。
- crapper 的覆盖率命令失败时，该语言按 0% 覆盖率算，CRAP 会偏高。先确认测试不是红的：测试红就停，把“测试红”写进报告；测试绿但覆盖率工具坏，也停，记“未测/工具故障”。如果所有函数覆盖率都是 0%，先查覆盖率命令是不是根本没跑起来（常见：覆盖率工具或解释器缺失），不要当成“代码没测”。
- dryer 没有门退出码，必须用固定命令判：

  ```bash
  tr -d '\n' < .metrics/dry.edn | grep -Eq ':candidates[[:space:]]*\[[[:space:]]*\]'
  ```

  exit 0 = 空（绿），1 = 有候选（红），2 = 文件缺失/读不了（未测）。这条先把换行去掉再判，避免 `:candidates` 和 `[]` 被拆到两行；`tr` 在 Git Bash/Unix 自带。把命令、exit 和 `:candidates` 原文贴进报告；不要只写“重复率 0.3”。升级 dryer 后先看一眼格式。
- mutator 的 2 和 3 都是门失败，但性质不同：2 是测试不绿，门不成立，修测试是另一个任务；3 才是存活变异体。1 是用法错，不是门红。
- mutator exit 0 且 0 个位点时，在报告里写“无可跑位点”，确认覆盖率报告不是空的；不要当成变异质量绿。

## 5 报告

写到 `.metrics/reports/<YYYY-MM-DD>-<scope>.md`（scope 里的 `/` 换成 `-`），不要覆盖已有文件；同一范围同一天再跑，加 `-2`、`-3`。`.metrics/` 一般已在 `.gitignore`；若没有，报告放 `tmp/`，不要把运行产物提交。要给别人看，把关键段落贴进 PR/提交说明。

模板：

````markdown
# 质量门报告：<scope>（<date>）

## 结论
- 范围：<base..head / 工作区 / 路径>
- 判定：绿 / 红 / 部分（有未测）
- 豁免：<无，或谁批的 / 原因 / 补的期限>
- 一句话：<哪个门红，卡在哪>

## 明细
| 门 | 命令 | 版本 | exit | 关键数字 | 判定 |
|---|---|---|---|---|---|
| crapper | `crapper ...` | <版本>@<commit> | 0 | 最差 CRAP 7.2（`OrderService.java:88`） | 绿 |
| dryer | `dryer ...` | <版本>@<commit> | 0 | `:candidates` 为空 | 绿 |
| mutator | `mutator ...` | <版本>@<commit> | 3 | 存活 2 / 已覆盖 41 | 红 |

## 未进门
- <其他语言、文档、CI、IaC>

## 未测 / 限制
- 覆盖率来源（是否 `--use-existing-coverage`）、worker 数、空 diff、测试红、工具缺失、超时

## 证据
### crapper
```text
<命令原文 + 关键输出尾巴>
```

### dryer
```text
<grep 命令、exit、:candidates 原文>
```

### mutator
```text
<存活变异体清单或摘要>
```
````

表格里没有“范围”列，因为范围写在结论里；逐门一行，不要只写“已通过”。示例行的数字和 `<...>` 都是占位，填的时候换成真实输出。

## 6 红了之后

- 只报告，不动手：不改代码、测试、阈值、`skip`、屏蔽规则；不把 `--threshold` 调低重跑；不用 `--no-coverage` 把红说成绿。
- 豁免由人决定。写进报告：谁批的、为什么这次不修、什么时候补。
- “这次不修”不是绿；报告里仍然记红。

## 7 测试还跑不通时

只想看结构、或基线测试暂时红：

- `crapper --no-coverage`：只算复杂度，覆盖率与 CRAP 记 N/A，也就卡不了阈值；
- `dryer`：照跑；
- `mutator`：基线红时只会 exit 2，别跑。

这种减法不是门绿，报告里写“部分（未测）”，并列出缺的是什么。

## 8 baseline 模式

`/quality-gates baseline` 时：

- `$ARGUMENTS` 含 `baseline`：跑同样三道门，只记数字，不判绿红；
- 报告写到 `.metrics/reports/<YYYY-MM-DD>-<scope>-baseline.md`；
- 下一轮判定报告里引用上一份 baseline 的路径；跨版本、跨范围不直接比，除非在报告里说明差异；
- 参数不认识就停下来列用法，不要猜。
