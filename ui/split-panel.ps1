# 把 ui/panel.html（自包含 vanilla 面板）拆成 ESM 面板可用的三件：panel.css / panelTemplate.ts / panel.ts
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$src  = Join-Path $root 'panel.html'
$L    = [IO.File]::ReadAllLines($src, [Text.Encoding]::UTF8)
Write-Host ("panel.html lines = " + $L.Count)

$utf8 = New-Object Text.UTF8Encoding $false
function WriteFile([string]$path, [string]$text) { [IO.File]::WriteAllText($path, $text, $utf8) }

# ---------- 1) CSS：行 114..481（组件样式，排除 html/body 变量块，变量由宿主 NeoLex v2 token 继承） ----------
$cssBody = ($L[113..480] -join "`n")
$tune = @"

/* ---- 嵌入宿主页面时的适配：宿主卡片已提供外框，这里避免「卡片套卡片」并约束高度 ---- */
.nr-panel .topbar {
  border: 0;
  border-radius: 0;
  background: transparent;
  padding: 0 0 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid var(--border-hairline);
}
.nr-panel .workbench { height: clamp(520px, 76vh, 880px); }
"@
$css = @"
/* NameRewrite 面板样式 —— 仅在插件 Shadow DOM 内生效；配色变量继承宿主 NeoLex v2 Quiet Workbench Token */
.nr-panel {
  --accent-border: color-mix(in srgb, var(--accent-text) 42%, transparent);
  color: var(--fg-primary);
  font: 13px/1.55 "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI",
    "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
  min-width: 0;
}
"@ + "`n" + $cssBody + "`n" + $tune
WriteFile (Join-Path $root 'src\panel.css') $css
Write-Host ("panel.css written: " + $css.Length + " chars")

# ---------- 2) 模板：行 485..675 ----------
$tpl = ($L[484..674] -join "`n")
$tplTs = "/* 由 panel.html 的 <body> 摘出，运行时注入到 Shadow DOM 容器 */`nexport const PANEL_TEMPLATE: string = " + ($tpl | ConvertTo-Json -Compress) + "`n"
WriteFile (Join-Path $root 'src\panelTemplate.ts') $tplTs
Write-Host ("panelTemplate.ts written: " + $tplTs.Length + " chars, template " + $tpl.Length + " chars")

# ---------- 3) 运行时：行 677..2362 ----------
$js = $L[676..2361]
$js[0] = 'export function mount(root: HTMLElement): () => void {'
$js[$js.Count - 1] = "  return function dispose(): void { /* 卸载由宿主整体移除 shadow root 完成 */ };`n}"
$js = $js -join "`n"

# 3.1 DOM 查询收敛到 root（Shadow DOM 内 document.getElementById 拿不到）
$js = $js.Replace("function `$(id) { return document.getElementById(id); }", "function `$(id) { return root.querySelector('#' + id); }")
$js = $js.Replace(
  "        function `$(id) { return root.querySelector('#' + id); }",
  "        function `$(id) { return root.querySelector('#' + id); }

        // Shadow DOM 内 document.activeElement 被边界遮蔽（只返回宿主元素），焦点判定必须走本 shadow root
        function activeInScope() {
          var node = root.getRootNode ? root.getRootNode() : null;
          if (node && node.activeElement) return node.activeElement;
          return document.activeElement;
        }")
$js = $js.Replace("var box = document.getElementById('toastBox');", "var box = root.querySelector('#toastBox');")
$js = $js.Replace('Array.prototype.forEach.call(document.querySelectorAll(', 'Array.prototype.forEach.call(root.querySelectorAll(')
$js = $js.Replace("document.querySelectorAll('.pop').forEach(", "root.querySelectorAll('.pop').forEach(")
$js = $js.Replace('ro.observe(document.body);', 'ro.observe(root);')
$js = $js.Replace('document.documentElement.scrollHeight', 'root.scrollHeight')
$js = $js.Replace("document.documentElement.dataset.theme = d.theme === 'light' ? 'light' : 'dark';", "root.dataset.theme = d.theme === 'light' ? 'light' : 'dark';")
$js = $js.Replace("document.documentElement.dataset.theme = 'dark';", "if (!root.dataset.theme) root.dataset.theme = 'dark';")

# 3.2 同源（official/verified 走 Shadow DOM）与沙箱 iframe（community）双运行模式
$sameOrigin = @'
  // official / verified 由宿主挂进 Shadow DOM（同源），community 才在 sandbox iframe 里靠 postMessage 桥
  var SAME_ORIGIN = (function () {
    try { return window.parent === window; } catch (_) { return true; }
  })();

'@
$js = $js.Replace("  var seq = 0;", $sameOrigin + "  var seq = 0;")

$oldApi = @'
        function api(method, path, body) {
          return bridge('fetch', {
            path: path,
            method: method,
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
          }).then(function (res) {
            var data = null;
            try {
              data = res.body ? JSON.parse(res.body) : null;
            } catch (_) {
              data = null;
            }
            if (!res.ok) {
              throw new Error((data && (data.message || data.detail)) || 'HTTP ' + res.status);
            }
            return data;
          });
        }
'@
$newApi = @'
        function parsePayload(res, raw) {
          var data = null;
          try {
            data = raw ? JSON.parse(raw) : null;
          } catch (_) {
            data = null;
          }
          if (!res.ok) {
            throw new Error((data && (data.message || data.detail)) || 'HTTP ' + res.status);
          }
          return data;
        }

        function api(method, path, body) {
          if (SAME_ORIGIN) {
            var opts = {
              method: method,
              credentials: 'same-origin',
              headers: { Accept: 'application/json' },
            };
            if (body !== undefined) {
              opts.headers['Content-Type'] = 'application/json';
              opts.body = JSON.stringify(body);
            }
            return fetch(path, opts).then(function (res) {
              return res.text().then(function (raw) {
                return parsePayload(res, raw);
              });
            });
          }
          return bridge('fetch', {
            path: path,
            method: method,
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
          }).then(function (res) {
            return parsePayload(res, res.body);
          });
        }
'@
if (-not $js.Contains($oldApi)) { throw 'api() 原文未匹配' }
$js = $js.Replace($oldApi, $newApi)

# 3.3 iframe 专用逻辑在同源下直接跳过
$oldResize = @'
        function reportHeight() {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(function () {
            parent.postMessage(
              { channel: CHANNEL, version: BRIDGE_VERSION, type: 'resize', height: root.scrollHeight },
              '*',
            );
          }, 40);
        }
'@
$newResize = @'
        function reportHeight() {
          if (SAME_ORIGIN) return;
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(function () {
            parent.postMessage(
              { channel: CHANNEL, version: BRIDGE_VERSION, type: 'resize', height: root.scrollHeight },
              '*',
            );
          }, 40);
        }
'@
if (-not $js.Contains($oldResize)) { throw 'reportHeight() 原文未匹配' }
$js = $js.Replace($oldResize, $newResize)

$js = $js.Replace(
  "        parent.postMessage({ channel: CHANNEL, version: BRIDGE_VERSION, type: 'ready' }, '*');",
  "        if (!SAME_ORIGIN) parent.postMessage({ channel: CHANNEL, version: BRIDGE_VERSION, type: 'ready' }, '*');")

# 3.4 ⌘S 只在本面板有焦点时生效，避免抢占宿主快捷键
$js = $js.Replace("if (!a || document.activeElement !== a) return;", "if (!a || activeInScope() !== a) return;")
$js = $js.Replace(
  "          document.addEventListener('keydown', function (e) {",
  "          document.addEventListener('keydown', function (e) {
            if (!root.contains(activeInScope())) return;")

$header = @'
// @ts-nocheck
/* NameRewrite 规则工作台运行时（由 ui/panel.html 内联脚本移植）
 * - 宿主 official/verified：挂进 Shadow DOM，走同源 fetch
 * - 宿主 community：sandbox iframe，走 mp-plugin-bridge postMessage 桥
 */
'@
$js = $header + "`n" + $js + "`n"
WriteFile (Join-Path $root 'src\panel.ts') $js
Write-Host ("panel.ts written: " + $js.Length + " chars")
Write-Host 'done'
