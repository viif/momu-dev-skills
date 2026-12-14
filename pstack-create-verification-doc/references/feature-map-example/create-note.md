# 新建笔记

用户可以从浏览器或 CLI 新建一条带标题的笔记、丢弃未完成的草稿，并从另一个入口重新打开，确认它已保存。

## 子功能（Sub-features）

- `create-open` 从每个浏览器入口打开空白编辑器。
- `create-save` 保存标题与正文。
- `create-cancel` 丢弃未完成的浏览器草稿。
- `create-cli` 从终端创建同形状的笔记。

## 用户怎么到达（user POV）

- 在浏览器工具栏点 `New note`。
- 焦点不在可编辑区域时按 `n`。
- 在终端运行 `notes create --title <title> --body <body>`。

## 用 control-notes 驱动（Driving）

Preconditions:

- Notes 在 `http://127.0.0.1:4173` 健康。
- 没有标题为 `Release checklist` 的笔记。
- `control-notes doctor` 报出预期 URL 与一次性数据目录。

- **打开编辑器。** 点 `New note`。运行 `control-notes browser click --role button --name "New note"`。出现名为 `Note editor` 的表单，焦点在 `Title` 文本框。
- **填内容。** 输入标题与正文。运行 `control-notes browser fill --role textbox --name "Title" --value "Release checklist"` 与 `control-notes browser fill --role textbox --name "Body" --value "Tag and publish"`。`Save note` 按钮变为可用。
- **保存。** 点 `Save note`。运行 `control-notes browser click --role button --name "Save note"`。出现名为 `Note saved` 的状态，标题显示 `Release checklist`。
- **确认持久化。** 回笔记列表并重新打开。运行 `control-notes browser click --role link --name "All notes"` 与 `control-notes browser click --role link --name "Release checklist"`。编辑器显示两个已保存值。
- **取消草稿。** 打开新笔记，输入 `Discard me`，点 `Cancel`。运行 `control-notes browser click --role button --name "New note"`、`control-notes browser fill --role textbox --name "Title" --value "Discard me"` 与 `control-notes browser click --role button --name "Cancel"`。回到笔记列表，且没有 `Discard me` 链接。
- **CLI 入口。** 创建第二条笔记。运行 `control-notes cli -- notes create --title "CLI note" --body "Created from terminal" --format json`。exit code `0`，stdout 含新笔记 id 与标题。
- **证据。** 从 `All notes` 重新打开两条已保存的笔记。运行 `control-notes browser snapshot --aria --path runs/<run-id>/create-note/list.aria.txt` 与 `control-notes browser screenshot --path runs/<run-id>/create-note/list.png`。产物里能看到 `Release checklist` 与 `CLI note`。

## 坑（Gotchas）

- 文本框有焦点时按 `n` 会输入字符，不会打开编辑器。
- 保存时标题首尾的空白会被去掉；断言渲染后的标题，不要断言草稿输入框里的值。
- 只有保存成功的状态提示不算证明；要从列表重新打开。
- 清理测试数据时删掉 `Release checklist` 与 `CLI note`，但保留证据产物。
