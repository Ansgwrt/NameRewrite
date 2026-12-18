# sdk/pluginsdk —— 上游 SDK 固定副本

上游 MoviePilot-Neo-Go 的 `pkg/pluginsdk` 目录**自带 go.mod**（独立子模块），但仓库只为仓库根打了 `v1.0.0` ~ `v1.0.4` 这类 tag，没有打过 `pkg/pluginsdk/v*`，因此无法用 `require github.com/4Nest/moviepilot-neo-go/pkg/pluginsdk v1.0.4` 引用 —— 会解析成不存在的 `v0.0.0`。

所以这里放一份固定副本，让本仓库 `git clone` 后即可 `go build`，不需要联网拉上游 module。

## 副本信息

| 项 | 值 |
|---|---|
| 上游仓库 | https://github.com/4Nest/moviepilot-neo-go |
| 上游 tag | `v1.0.4`（commit `e69335882646ca9f3b8b51f0ebb47b0776cf0303`） |
| 同步时间 | 2026-12-18 |
| 唯一外部依赖 | `gopkg.in/yaml.v3 v3.0.1` |

## 自动同步

`.github/workflows/sync-sdk.yml` 每周一 03:00 UTC 跑一次（也可手动触发）：

1. 取上游最新 `v*` tag 的 commit
2. 与本文件里记录的 commit 比对，一致就跳过
3. 不一致时 rsync 覆盖本目录
4. 跑 `go build` / `go vet` / `go test`（含 `contract/` 契约测试）
5. **全过** → 自动开 PR，等人合并
6. **有任何一项失败** → 不开 PR，改开 issue，附完整错误日志

第 5、6 步分开是故意的：SDK 变了但契约测试红，说明需要人工适配代码，这种 PR 进来只会是红的噪音。

## 契约测试挡什么

编译期只能抓到「字段被删/改名」。下面这些变化编译完全通过、运行时静默失效，全靠 `contract/contract_test.go` 拦：

| 变化 | 后果 | 测试 |
|---|---|---|
| `TransferRenameRequest` 的 JSON tag 改名 | Hook 收到空结构体，改写静默不生效 | `TestTransferRenameRequestWireFormat` |
| `TransferRenameResponse` 的 tag 改名 | 宿主读不到 `updated`/`updated_str`，改写被丢弃 | `TestTransferRenameResponseWireFormat` |
| `HookTransferRename` / `MountProtocol*` 常量字符串漂移 | 路由与挂载判定错位 | `TestHookAndProtocolConstants` |
| `UISpec` 去掉 `IframeEntry` | `ui.iframe_entry` 被静默忽略，社区级面板打不开 | `TestUISpecHasIframeEntry` |
| manifest 校验加严 / 路径护栏变化 | 插件装不上，或安全边界悄悄变松 | `TestManifestPassesUpstreamValidation`、`TestIframeEntryPathGuard` |
| `UISpec` 新增/改名字段 | 我们写的 `ui.*` 键被 yaml 静默丢弃 | `TestManifestDeclaresOnlySupportedUI` |

## 手动升级

```bash
git clone --depth 1 --branch v1.0.4 https://github.com/4Nest/moviepilot-neo-go.git /tmp/mpng
rsync -a --delete \
  --exclude 'go.mod' --exclude 'go.sum' --exclude '*_test.go' --exclude 'VENDORED.md' \
  /tmp/mpng/pkg/pluginsdk/ sdk/pluginsdk/
go build ./... && go vet ./... && go test ./...
```

注意：

- 上游 `pkg/pluginsdk/go.mod` / `go.sum` **不要**复制进来，本仓库用根 go.mod 统一管理。
- 上游 `*_test.go` 不复制（依赖上游内部夹具）。
- `VENDORED.md` 必须排除，否则 `--delete` 会把这个文件删掉。
- 副本唯一的改动：**SDK 内部对上游 module 路径的绝对 import 要改成本仓库路径**。上游 `pkg/pluginsdk` 自带 go.mod，像 `pkg/pluginsdk/conformance/conformance.go` 里写的是 `github.com/4Nest/moviepilot-neo-go/pkg/pluginsdk`，原样复制到本仓库后找不到该 module，直接编译失败。同步脚本用 sed 统一替换：

```bash
sed -i 's#github.com/4Nest/moviepilot-neo-go/pkg/pluginsdk#github.com/Ansgwrt/NameRewrite/sdk/pluginsdk#g' \
  $(grep -rl 'github.com/4Nest/moviepilot-neo-go/pkg/pluginsdk' sdk/pluginsdk --include='*.go')
```

## 一致性验收（conformance）

上游 `conformance` 包不只是静态检查 —— `conformance.Run(ctx, pluginDir, opts)` 会：

1. 校验 manifest + 核心版本兼容
2. 检查二进制、`ui.esm_entry`、`ui.esm_css` 真实存在
3. **启动伪宿主 UDS + 真拉起插件进程**
4. 验 `/_internal/health` 握手、错误 token 401、`/_internal/init`、`/_internal/ui-schema`
5. 关闭 stdin，要求 ≤1s 内退出（父进程看护语义）

CI 的 `conformance` job 就跑这个（`cmd/conformance-check`）。它挡的是编译期根本看不见的东西：

| 变化 | conformance 会炸吗 |
|---|---|
| 握手响应字段改名 | 会 |
| socket / token 环境变量名变动 | 会（进程起不来或 401 不过） |
| `ui-schema` 接口路径或形状变化 | 会 |
| stdin EOF 退出语义变成挂死 | 会（超时） |
| manifest 字段校验加严 | 会 |

`conformance` 靠 `/tmp` 建临时目录，所以 Windows 上只能 `-skip-process` 跑静态部分。

