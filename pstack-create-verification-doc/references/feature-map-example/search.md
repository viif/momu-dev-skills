# 搜索笔记

搜索让用户按标题或正文找笔记，打开命中项，并区分「没有命中」与「搜索不可用」。

## 子功能（Sub-features）

- `search-open` 从每个支持的浏览器入口打开搜索。
- `search-match` 返回标题与正文命中，不改笔记数据。
- `search-open-result` 在笔记编辑器里打开一条结果。
- `search-empty` 对无命中的查询给出完整空态。
- `search-clear` 清除查询并恢复最近笔记视图。
- `search-cli` 从终端返回同一批命中笔记。

## 用户怎么到达（user POV）

- 在浏览器工具栏点 `Search`。
- 焦点不在可编辑区域时按 `/`。
- 在终端运行 `notes search <query>`。

## 用 control-notes 驱动（Driving）

Preconditions:

- Notes 在 `http://127.0.0.1:4173` 健康。
- 一次性数据目录里有 `Quarterly plan`，正文是 `Draft budget`。
- `control-notes doctor` 报出预期 URL 与数据目录。

- **工具栏入口。** 点 `Search` 按钮。运行 `control-notes browser click --role button --name "Search"`。出现名为 `Search notes` 的对话框，焦点在搜索框。
- **键盘入口。** 关掉对话框，聚焦页面，按 `/`。运行 `control-notes browser press --key "/"`。同一个对话框出现，页面没有插入斜杠。
- **标题命中。** 输入 `quarterly`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "quarterly"`。`Search results` 列表含 `Quarterly plan`，不含 `Grocery list`。
- **正文命中。** 查询换成 `budget`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "budget"`。`Quarterly plan` 仍在结果里，并带正文命中片段。
- **打开结果。** 点 `Quarterly plan`。运行 `control-notes browser click --role link --name "Quarterly plan"`。对话框关闭，编辑器标题是 `Quarterly plan`。
- **空态。** 重开搜索，输入 `volcano`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "volcano"`。搜索结束后出现名为 `No matching notes` 的状态。
- **清除查询。** 点 `Clear search`。运行 `control-notes browser click --role button --name "Clear search"`。搜索框为空，`Recent notes` 区域替换结果列表。
- **CLI 命中。** 从终端搜索。运行 `control-notes cli -- notes search "quarterly" --format json`。exit code `0`，stdout 含一个对象，标题是 `Quarterly plan`。
- **CLI 未命中。** 搜索不存在的值。运行 `control-notes cli -- notes search "volcano" --format json`。exit code `0`，stdout 是 `[]`。
- **证据。** 留下结果列表的状态。运行 `control-notes browser snapshot --aria --path runs/<run-id>/search/results.aria.txt` 与 `control-notes browser screenshot --path runs/<run-id>/search/results.png`。两个产物都能看出 Notes、查询与 `Quarterly plan`。

## 坑（Gotchas）

- 编辑器或搜索框有焦点时按 `/` 会输入字符，不会打开搜索。
- 结果更新有短暂防抖；等结果列表或空态出现，不要固定等待几秒。
- 默认不包含已归档笔记，除非用户打开 `Include archived`。
- CLI 默认输出给人看的格式；要稳定断言就用 `--format json`。
- 打开结果会改变浏览器状态；验证另一个查询前先重开搜索。
