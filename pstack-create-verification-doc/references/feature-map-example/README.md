# Notes 应用的验证地图（形状示例）

这是形状示例，命令与路径属于示例应用 Notes；生成时全部换成本仓实测值。本目录是验证的来源：驱动前先读索引，再按功能文件操作。

## 基线前置

- 应用起在 `http://127.0.0.1:4173`，用一个用完即弃的数据目录。
- 设 `NOTES_DATA_DIR=/tmp/notes-verify-$RUN_ID`，两次运行不共享状态。
- 种子数据里有 `Quarterly plan` 与 `Grocery list` 两条笔记。
- 把 `control-notes` 与 `notes` CLI 放上 `PATH`。
- 先跑 `control-notes doctor`，核对 URL、数据目录与构建版本。
- 不驱动不是本次运行起的实例。

## 驱动约定

- 每个配方都从基线状态开始，除非它的前置另有说明。
- 优先 ARIA role 与可访问名，不用 CSS 选择器或 DOM 位置。
- 命令按字面执行，引号与参数不改。
- 浏览器动作走 `control-notes browser`；终端动作走 `control-notes cli -- <命令>`。
- 改过数据就恢复种子数据；cleanup 不删证据。

## 证明与跳过

- 记录用户动作与结果状态，不只是最后一屏。
- UI 证据含 ARIA 快照与带应用标识的截图。
- CLI 证据含命令、stdout、stderr、exit code。
- 改动了数据的证据，还要从另一个只读视角再核对一次存下来的值。
- 每条证据都标功能 id 与入口。
- 走不通的路径要报告尝试过的命令与没满足的前置。
- 不许把跳过的入口说成从另一条路验过。

## 功能文件怎么写

每个功能文件开头一个 H1、一段用户可见行为，然后按固定顺序写四个 H2：`## 子功能（Sub-features）`、`## 用户怎么到达（user POV）`、`## 用 <harness> 驱动（Driving）`、`## 坑（Gotchas）`。

## 功能

- [新建笔记](./create-note.md)：浏览器与 CLI 新建、取消、持久化、清理。
- [搜索笔记](./search.md)：工具栏、键盘、CLI 搜索，命中、空态与清除。
