# momu-dev-skills

一套 AI 开发 skill 合集，修改整理自 [OpenSpec](https://github.com/studyzy/OpenSpec-cn)、[superpowers](https://github.com/obra/superpowers)、[pstack](https://github.com/cursor/plugins/tree/main/pstack)、[ub-mode](https://github.com/unclebob/ub-mode)，详细来源、版本与改动摘要见 [NOTICE](./NOTICE)。

- 覆盖开发全流程：需求澄清、规格定义、任务拆解、测试先行、代码实现、评审与质量门禁、变更归档。
- 遵循 AI 开发最佳实践原则：规格驱动（SDD）、测试驱动（TDD）、确定性质量门禁等。

## 用法示例

### 架构设计与最小端到端路径实现

完成系统总体架构设计，并先实现一条最小端到端路径，涉及的模块均采用最简实现，用于验证总体架构、模块接口和端到端链路。

**确定方案与规划**

1. 输入 `/openspec-explore <想要先明确的范围或问题>`（可选；先把范围和取舍想清楚）。
2. 输入 `/sp-brainstorming <要讨论的方案>`（可选；写架构决策记录 ADR）。
3. 输入 `/pstack-architect <模块或功能>`（先出两种模块设计：类型、签名、模块边界；对比后选一种再写代码）。
4. 输入 `/openspec-propose 只把最小端到端路径实现写进本次规格与任务，涉及模块采用最简实现；其余模块先用占位实现，不写进本次规格。`
5. 任务较多时，调用 `/sp-writing-plans`（可选；把 `tasks.md` 重写成逐步计划，每步带测试命令）。

**实现与验收**

在新会话开始时，各调用一次 `/sp-tdd`、`/ub-mode`（每个任务先写失败测试；实现按先跑通、再改对、最后整理）。

1. 输入 `/openspec-apply-change 按 tasks.md 逐条实现并勾选；每个任务测试通过并保留输出后提交。`
2. 输入 `/sp-verify 验证这次改动；保留命令输出，失败就停。`
3. 项目能在本地启动后，调用 `/pstack-create-verification-doc`（生成 `docs/verification/verify-<app>/` 并跑通一个功能）。
   - 如果它改动了应用代码或配置，下一轮输入 `/sp-verify 验证刚才的代码改动。`
4. 调用 `/openspec-archive-change`（归档最小端到端路径的变更，再进入单模块开发）。

### 单模块开发

在上述最小端到端路径实现的基础上，逐个替换或实现单个模块。

**读代码与设计**

1. 替换已有模块时，输入 `/pstack-how <此模块现在如何运作、如何与其他模块交互>`。
2. 接口或模块边界要变时，输入 `/pstack-architect <模块或功能>`（先出两种设计，对比后选一种）。

**规划**

1. 输入 `/openspec-propose <要构建或修改的内容>；每条需求配一个验收场景。`
2. 任务较多时，调用 `/sp-writing-plans`（可选；把 `tasks.md` 重写成逐步计划，每步带测试命令）。

**实现与提交**

在新会话开始时，各调用一次 `/sp-tdd`、`/ub-mode`（每个任务先写失败测试；实现按先跑通、再改对、最后整理）。

1. 每个任务输入 `/openspec-apply-change 按 tasks.md 实现并勾选下一个任务；测试通过并保留输出后提交，完成后先停下。`
2. 提交后输入 `/sp-review 评审刚提交的任务。` 评审通过后，回到第 1 条继续下一个任务；全部任务完成后进入下一步。
3. 调用 `/pstack-no-comments`（删掉本轮新增的解释性注释和临时绕过写法）。
   - 如果它改了代码，下一轮输入 `重跑测试并提交`。

**评审与验证**

1. 整模块完成后，输入 `/sp-review 评审已提交的整模块改动`。
2. 输入 `/adversarial-review 对本次改动做反向审查；只保留能用命令复现、且能确认由本次改动引入的问题；设计问题单独列出。`
3. 输入 `/sp-verify 验证这次改动；保留命令输出，失败就停。`

**质量检查与维护**

1. 调用 `/quality-gates`（运行复杂度、重复代码和变异测试三项质量门禁检查；只报告结果，不改代码）。
   - 有门禁不通过时，二选一：
     - 修：下一轮输入 `/ub-mode 按质量门的要求完成修复`；修完再调用 `/quality-gates` 复查。
     - 豁免：由人决定，写进报告。
2. 没有验证文档时，先调用 `/pstack-create-verification-doc`；有文档时，调用 `/pstack-maintain-verification-doc`（按文档把全部功能实际跑一遍并核对文档）。

**归档与推送**

1. 调用 `/openspec-archive-change`（归档变更）。
2. 归档后：若前面还没调用过，先调用 `/ub-mode`；再输入 `提交并推送到主线`。

### 读代码与决策追溯

1. 输入 `/pstack-how <要弄清的问题>`（弄清现有实现怎么工作）。
2. 输入 `/pstack-why <要查的决策问题>`（从提交记录、PR 等记录里找依据）。

### 缺陷修复或小改动

1. 修复或改动会改变规格时，输入 `/openspec-update-change <要修订的变更与改动>`（可选；修订已有变更的规格与任务）。
2. 按情况选一条：
   - 是 bug：输入 `/sp-debugging <现象或失败输出>`（先复现问题，再查到根因；修复前先写能复现问题的失败测试，再改到通过）。
   - 只是小改动：输入 `/sp-tdd <要做的小改动>`（先写会失败的测试，再改到通过）。
3. 调用 `/pstack-no-comments`（删掉本轮新增的解释性注释和临时绕过写法）。
   - 如果它改了代码，下一轮输入 `重跑测试`。
4. 输入 `/sp-verify 验证本次改动；保留命令输出，失败就停。`（缺陷修复时，在消息里补上“保留修复前后的输出”。）
5. 调用 `/ub-mode`（提交并推送到主线）。

## 依赖

- `openspec-cn`：OpenSpec 技能；`/sp-writing-plans` 的落点与交接，见 [OpenSpec-cn](https://github.com/studyzy/OpenSpec-cn)。
- `crapper`、`dryer`、`mutator`：`/quality-gates`，见 [crapper](https://github.com/unclebob/crapper)、[dryer](https://github.com/unclebob/dryer)、[mutator](https://github.com/unclebob/mutator)。

## 安装

```bash
# Claude Code
git clone https://github.com/viif/momu-dev-skills .claude/skills
cd <项目根> && openspec-cn init --tools claude --scope project --no-animation  # 将同时写入 .agents/skills

# 其他 agent
git clone https://github.com/viif/momu-dev-skills .agents/skills
cd <项目根> && openspec-cn init --tools agents --scope project --no-animation
```

装了 superpowers 或 pstack 插件的，在项目 `.claude/settings.json` 里禁用：

```json
{
  "enabledPlugins": {
    "superpowers@claude-plugins-official": false,
    "pstack@cursor-plugins": false
  }
}
```

重开会话后生效。

## 升级

```bash
git -C <skills 目录> pull --ff-only      # .claude/skills 或 .agents/skills
openspec-cn update                      # 更新 openspec-* 生成物
```

重开会话后生效。

## 许可

MIT
