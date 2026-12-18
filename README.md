# NameRewrite · 整理重命名改写器

[![ci](https://github.com/Ansgwrt/NameRewrite/actions/workflows/ci.yml/badge.svg)](https://github.com/Ansgwrt/NameRewrite/actions/workflows/ci.yml)
[![release](https://github.com/Ansgwrt/NameRewrite/actions/workflows/release.yml/badge.svg)](https://github.com/Ansgwrt/NameRewrite/actions/workflows/release.yml)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

MoviePilot-Neo-Go 插件。在整理（transfer）落盘**之前**，通过 `transfer.rename` 同步 Hook 链式改写目标文件名 —— 只动文件名末段，不动目录结构、不动扩展名、不动季集编号格式。

承接旧 Python 版 SmartRename 的自定义替换表能力：逐条字面/正则替换、条件生效、宿主变量插值、带只读预演。

- 插件 ID：`NameRewrite`
- 最低核心版本：`1.0.0`
- 运行形态：`runtime: binary`（纯 Go，`CGO_ENABLED=0` 静态编译）
- 面板：`mount_protocol: mount`（官方/已验证信任级走 Shadow DOM）+ `iframe_entry`（社区信任级走 `bridge.js` 沙箱 iframe）

## 它解决什么问题

自动识别把文件名拆成 `标题 / 年份 / 季集 / 分辨率 / 编码 / 压制组` 之后，模板渲染出的名字往往还带着你不想留的痕迹，或者缺少你想补的标记：

```
葬送的芙莉莲 S01E01 1080p.ADE.mkv      → 葬送的芙莉莲 S01E01 1080p.x265.ADE.mkv
葬送的芙莉莲 S01E01 1080p.x265.ADE.mkv → 葬送的芙莉莲 S01E01 1080p.x265.2Audio.ADE.mkv   （仅当源名含 2Audio）
朱音落语 S01E05.mkv                    → 落语朱音 S01E05.mkv
```

## 规则语法

一行一条规则，`原始片段 => 替换片段`。

```
# 井号开头是注释

===== 编码补齐 =====
1080p.ADE => 1080p.x265.ADE
2160p.HDR@DoVi.BiVerse@ADWeb => 2160p.HDR.DoVi.ATV@BiVerse@ADWeb

===== 音轨标记（只看源名） =====
(1080p|2160p)\.(ADE|7³ACG) => ${1}.x265.2Audio.${2} @@ src:2Audio && !dst:2Audio

===== 番剧名归一 =====
朱音落语 => 落语朱音
```

### 分组

`===== 标题 =====`（三个及以上 `=` `-` `*` `~` `_` 包住标题）只作阅读分组，不影响执行顺序。规则严格按文件里的先后顺序串行生效。

### 字面 vs 正则

pattern 里出现正则元字符 `( ) [ ] { } | * + ? ^ $` 或 `\` 时按 **Go RE2 正则**处理，替换文本可用 `${1}` `$1` 引用捕获组；否则按**字面字符串**处理。

```
1080P => （空）                        # 字面：把 1080P 整段删掉
^(.*?)\.简繁内封(.*)$ => ${1}.简繁日内封${2}
```

空替换即「删除该片段」。

### 条件生效 `@@`

```
pattern => replacement @@ src:2Audio
pattern => replacement @@ dst:Remux
pattern => replacement @@ src:2Audio && !dst:2Audio
pattern => replacement @@ src:^\[ADE\]          # 条件本身也支持正则
```

- `src:` 只看**源文件名**（识别前的原始名）
- `dst:` 只看**当前目标名**（已被前序规则改过的结果）
- `!` 取反，`&&` 组合（全部成立才生效）
- 写成 `@@ !dst:2Audio` 时不带前缀 = 同时看 src 与 dst

配合 `!dst:...` 就得到幂等规则 —— 重复整理同一批文件不会叠成 `2Audio.2Audio`。

### 宿主变量 `{{key}}`

replacement 里可以插入宿主识别出的上下文，单次展开（变量值里就算写了 `{{...}}` 也不会二次展开）：

```
1080p.ADE => 1080p.{{videoCodec}}.ADE
{{title}} => {{title}}.{{year}}
```

| 变量 | 含义 | | 变量 | 含义 |
|---|---|---|---|---|
| `{{org_string}}` | 原始文件名字符串 | | `{{season}}` | 季 |
| `{{wordRewrittenName}}` | 识别词改写后的名字 | | `{{episode}}` | 集 |
| `{{title}}` | 标题 | | `{{customization}}` | 自定义词 |
| `{{en_title}}` | 英文标题 | | `{{releaseGroup}}` | 压制组 |
| `{{original_title}}` | 原始标题 | | `{{videoFormat}}` | 分辨率 |
| `{{original_name}}` | 原始名 | | `{{videoCodec}}` | 视频编码 |
| `{{year}}` | 年份 | | `{{audioCodec}}` | 音频编码 |
| `{{category}}` | 分类 | | `{{resourceType}}` | 资源类型 |
| `{{tmdbid}}` | TMDB ID | | `{{edition}}` | 版本 |
| `{{imdbid}}` | IMDb ID | | `{{source}}` | 来源站 |
| `{{doubanid}}` | 豆瓣 ID | | `{{name}}` / `{{en_name}}` | 名称 |
| | | | `{{fileExt}}` | 扩展名 |

未知变量**原样保留**，不会静默吞掉文本；面板预演会列出未解析的变量名。

### 只作用于末段

规则只作用在模板渲染出的**文件名主体**上（不含目录、不含扩展名），所以 `S01E01`、`Season 1` 这类结构不会被打断。`apply_to_companions` 打开时，同目录下的伴生字幕会套用同一批规则。

## 安装

### 从插件源安装（推荐）

主程序支持去中心化插件源。在「插件 → 插件源 → 添加」里填：

```
https://raw.githubusercontent.com/Ansgwrt/NameRewrite/main/registry.json
```

名称随便填（例如 `NameRewrite`）。之后刷新插件市场，就能看到「整理重命名改写器」，点安装会自动挑当前平台/架构的包。

备选地址（`raw.githubusercontent.com` 访问不稳时用）：

```
https://cdn.jsdelivr.net/gh/Ansgwrt/NameRewrite@main/registry.json
```

> 填 `https://github.com/Ansgwrt/NameRewrite` 或 `.../blob/main/registry.json` 拿到的是 HTML 页面，主程序会报
> `解析插件源 registry.json 失败: invalid character '<' looking for beginning of value` —— 必须是返回**纯 JSON** 的地址。

`artifacts` 里登记了 `linux/amd64`、`linux/arm64`、`darwin/arm64` 三个平台的包与 sha256；主程序下载后校验 sha256，再按 ELF/Mach-O 头核对架构。安装包顶层是 `NameRewrite/` 一层目录，主程序的安全解压会自动展平。

### 下载安装包手动安装

从 [Releases](https://github.com/Ansgwrt/NameRewrite/releases/latest) 下载对应平台的包：

| 平台 | 文件 |
|---|---|
| Linux x86_64（群晖/威联通/软路由/NUC） | `NameRewrite-<ver>-linux-amd64.zip` |
| Linux ARM64（树莓派 4/5、ARM NAS） | `NameRewrite-<ver>-linux-arm64.zip` |
| macOS Apple Silicon（本地跑主程序） | `NameRewrite-<ver>-darwin-arm64.zip` |
| Windows x86_64 | `NameRewrite-<ver>-windows-amd64.zip`（含 `.exe`） |

```bash
# 1) 解到插件目录（包内顶层就是 NameRewrite/）
cd /path/to/moviepilot/config/plugins
unzip NameRewrite-1.1.1-linux-amd64.zip
chmod +x NameRewrite/namerewrite

# 2) 重启主程序（改 manifest 或资产后必须重启才会重读）
docker restart moviepilot-neo
```

每个 release 附带 `checksums.txt`，装之前可以核一下：

```bash
sha256sum -c checksums.txt --ignore-missing
```

侧边栏会出现「重命名改写」入口（`section: organize`）。

### 信任级

插件默认以 `community` 信任级加载：面板走 `<iframe sandbox="allow-scripts allow-forms">` + 宿主注入的 `/api/v1/plugin/bridge.js` 桥（`ctx.fetch` 自动带 Bearer token 并限域到本插件代理前缀）。

主程序把内置白名单之外的插件判成 `community` 是设计如此。想升到 `official`（面板改走 Shadow DOM，无 iframe 隔一层）需要主程序侧写入信任级记录 —— 那是核心配置，插件自己改不了，也不该改。**两种信任级功能完全一致**，区别只在挂载方式。

## 面板

左侧行号 + 语法高亮 + 三视图（`code` / `preview` / `split`）：

- 顶栏：开关、规则总数/启用数/命中数、脏标、新增、保存
- 工具栏：搜索（高亮 + 上下跳）、大纲、片段插入、诊断、沙箱预演、视图切换
- 片段栏：替换 / 正则 / 条件 / 组合条件 / 宿主变量 五组模板，`${1}`~`${9}` 是正则捕获组
- 预览：底部可折叠的只读预演，输入一个源文件名立刻看到改写结果，未解析变量会标出来

快捷键：`⌘/Ctrl + S` 保存，`⌘/Ctrl + F` 搜索。

## HTTP 接口

插件通过 `http_proxy` 暴露（宿主侧 `/api/v1/plugin/proxy/NameRewrite/*`）：

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/config` | 读配置：`{enabled, media_types, categories, apply_to_companions, rules[]}` |
| `POST` | `/config` | 写配置 |
| `GET` | `/stats` | `{enabled, rules_total, rules_active, hit_count, apply_to_companion}` |
| `POST` | `/preview` | 只读预演：`{rel_path, source_name, media_type, category, vars?}` |

`/preview` 返回 `updated`、`updated_str`、`matches[]`、`vars_known[]`、`unresolved_vars[]`、`error`。

## 从源码构建

```bash
# 后端（Linux 插件二进制）
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w" -o namerewrite .

# 面板
cd ui && npm install && npm run build     # 产出 dist/index.mjs + dist/style.css
```

`ui/dist/` 已随仓库提交 —— 插件运行时就吃这两个文件，不构建也能装。

Windows 上一键：

```powershell
pwsh ./scripts/build.ps1            # 交叉编译 linux/amd64 + 构建面板 + 打包 release/
```

`scripts/build.ps1 -Host` 只编本机平台，方便本地调试。

## 目录

```
main.go                     插件入口（pluginsdk.Serve）
plugin.go                   Manifest + transfer.rename Hook + http_proxy 路由
internal/rewrite/
  rewrite.go                规则解析、编译、改写主流程
  when.go                   @@ 条件（src/dst/取反/组合）
  vars.go                   {{变量}} 展开
  probe.go                  /preview 预演
  *_test.go                 规则/条件/变量测试
sdk/pluginsdk/              宿主 Plugin SDK（v1.0.4，随仓库固定）
ui/
  index.html                社区信任级的 iframe 薄壳（加载 bridge.js）
  src/{index.tsx,panel.ts}  mount 入口与面板运行时
  src/panel.css             面板样式（全部落在 .nr-panel 作用域内）
  dist/                     构建产物
presets/                    旧版 SmartRename 迁移过来的规则表
verify/main.go              离线规则验证器
```

`sdk/pluginsdk` 是从 [MoviePilot-Neo-Go](https://github.com/4Nest/moviepilot-neo-go) `pkg/pluginsdk` 同步的**固定副本**（上游该目录是独立子模块且未单独发 tag，无法作为依赖引用）。升级方式见 `sdk/pluginsdk/VENDORED.md`。

## 许可

MIT，见 [LICENSE](LICENSE)。
