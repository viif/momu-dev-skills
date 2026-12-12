---
name: quality-gates
description: 运行 CRAP/重复/变异门；用于模块关门。
disable-model-invocation: true
---
# 质量门

对每个含 `pom.xml`、`package.json`、`pyproject.toml` 的子项目根各跑一遍：

- `crapper --changed`
- `dryer --changed`
- `mutator --changed --max-workers 3`

`mutator` 慢：按改动范围跑，或每周一次全量；要缩小范围就在命令后加路径。
