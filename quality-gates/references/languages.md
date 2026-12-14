# 语言与覆盖率

主流程见 `SKILL.md`。只在某个语言进门失败、或覆盖率异常时读这里。

## 构建入口

| 语言 | 最近的入口 |
|---|---|
| Clojure | `deps.edn` |
| Java | `pom.xml`（Maven 多模块逐模块） |
| Go | `go.mod` |
| TypeScript / JavaScript | `package.json`（pnpm workspace 由工具展开） |
| Rust | `Cargo.toml`（workspace 由工具展开） |
| Python | 没有统一构建入口；按项目里的 pytest/unittest 配置走 |
| Swift | `Package.swift` |

crapper 还识别 JavaScript（`.js`、`.jsx`、`.mjs`、`.cjs`）；dryer、mutator 不处理 JavaScript，TypeScript 只到 `.ts`、`.tsx`、`.mts`、`.cts`。其他源码不进门，记“未进门”。

## 覆盖率

crapper 为了覆盖率会跑测试。各语言实际用的命令：

| 语言 | 覆盖率 |
|---|---|
| Clojure | `clj -M:cov --lcov`，再读 Cloverage 的 form 计数或 LCOV |
| Java | Maven JaCoCo instruction coverage，每个 `pom.xml` 模块各一次 |
| Go | `go test ./... -coverprofile=...` |
| TypeScript | `npm run coverage`、Vitest 自带 LCOV，或 c8 包住 `npm test` |
| Rust | `cargo llvm-cov`，或 `cargo tarpaulin` |
| Python | coverage.py 的 LCOV，经 pytest 或 unittest |
| Swift | `swift test --enable-code-coverage` 后读 llvm-cov JSON；或 `xcodebuild test` + `xcrun xccov view --report --json` |

- `--coverage-command <cmd>` 可以整套换掉上面的命令；`--use-existing-coverage` 读磁盘上已有报告，不重跑测试。
- mutator 的覆盖率来源与 crapper 相同；也支持 `--use-existing-coverage` / `--reuse-coverage`。
- dryer 只做重复检测，不需要覆盖率，也没有 `--use-existing-coverage`。

## 常见失败

- **所有函数覆盖率都是 0%**：先看覆盖率命令是否根本没跑起来，不要当成“代码没测”。Python 常见 `python3` 或 `coverage` 缺失；TypeScript 常见没有 `coverage` 脚本；Java 常见 JaCoCo 报告没生成。
- **测试红**：crapper 的覆盖率会失败；先修测试（另一个任务），或按 SKILL.md 第 7 节跑部分门。
- **多模块 / workspace**：从仓库根跑，让工具自己展开；按子项目切会把同一批源码测两遍。
- **测试路径**：工具默认跳过 `test`、`spec`、`vendor`、`node_modules`、`target` 等；crapper 在你显式点名测试路径时会包含它，mutator 始终跳过测试路径。
- **变异测试太慢**：先 `mutator --scan` 看规模，或先给单个文件；有快照后才增量。
