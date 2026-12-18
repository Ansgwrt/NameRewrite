# sdk/pluginsdk —— 上游 SDK 固定副本

上游 MoviePilot-Neo-Go 的 pkg/pluginsdk 目录**自带 go.mod**（独立子模块），但仓库只为仓库根打了 1.0.0 ~ 1.0.4 这类 tag，没有打过 pkg/pluginsdk/v*，因此无法用 equire github.com/4Nest/moviepilot-neo-go/pkg/pluginsdk v1.0.4 引用 —— 会解析成不存在的 0.0.0。

所以这里放一份固定副本，让本仓库 git clone 后即可 go build，不需要联网拉上游 module。

## 副本信息

| 项 | 值 |
|---|---|
| 上游仓库 | https://github.com/4Nest/moviepilot-neo-go |
| 上游 tag | 1.0.4（commit 69335882646ca9f3b8b51f0ebb47b0776cf0303） |
| 同步时间 | 2026-12-18 |
| 唯一外部依赖 | gopkg.in/yaml.v3 v3.0.1 |

## 升级方式

`ash
git clone --depth 1 --branch v1.0.4 https://github.com/4Nest/moviepilot-neo-go.git /tmp/mpng
rsync -a --delete \
  --exclude 'go.mod' --exclude 'go.sum' --exclude '*_test.go' \
  /tmp/mpng/pkg/pluginsdk/ sdk/pluginsdk/
go build ./...
`

注意：

- 上游 pkg/pluginsdk/go.mod / go.sum **不要**复制进来，本仓库用根 go.mod 统一管理。
- 上游 *_test.go 不复制（依赖上游内部夹具）。
- 副本只改了一处：把原 plugins/namerewrite/... 内部 import 前缀换成 github.com/Ansgwrt/NameRewrite/...。