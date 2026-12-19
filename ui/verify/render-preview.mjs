/**
 * 静态渲染演示页：把 panelTemplate + dist/style.css 拼成一个可截图的 HTML，
 * 用来在真实浏览器里检查布局（jsdom 没有排版，量不出溢出/对不齐）。
 *
 * 用法：node verify/render-preview.mjs [宽度] [输出目录]
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

const width = Number(process.argv[2] || 1216)
const outDir = process.argv[3] || path.join(root, 'verify/out')
mkdirSync(outDir, { recursive: true })

// panelTemplate.ts: export const PANEL_TEMPLATE: string = "<html ...>"
const ts = readFileSync(path.join(root, 'src/panelTemplate.ts'), 'utf8')
const start = ts.indexOf('"')
const end = ts.lastIndexOf('"')
if (start < 0 || end <= start) throw new Error('panelTemplate.ts 里没找到模板字符串')
const template = JSON.parse(ts.slice(start, end + 1))

const css = readFileSync(path.join(root, 'dist/style.css'), 'utf8')

function page(theme, file) {
  const html = `<!doctype html>
<html lang="zh-CN" data-theme="${theme}">
<head>
<meta charset="utf-8">
<style>${css}</style>
<style>
  html, body { margin: 0; padding: 0; background: #f3f4f7; }
  /* 模拟宿主卡片：整宽 + 内容内边距，iframe 就嵌在这块可用宽度里 */
  .host-card { background: #f3f4f7; padding: 14px 32px 24px; box-sizing: border-box; width: ${width}px; }
  /* 宿主 CommunityIframeMount 的容器：圆角 + 边框 + 白底 + overflow:hidden */
  .host-frame {
    position: relative; width: 100%; min-width: 0; overflow: hidden;
    border-radius: 12px; border: 1px solid rgba(15,23,42,.095); background: #fff;
  }
  .host-frame .body { width: 100%; display: block; }
  /* #nr-root 就是真实环境里被加上 .nr-panel 的那层 */
  .nr-panel { outline: 1px dashed rgba(200,0,0,.28); outline-offset: 0; }
</style>
</head>
<body>
<div class="host-card"><div class="host-frame"><div class="body nr-panel">${template}</div></div></div>
</body>
</html>`
  const p = path.join(outDir, file)
  writeFileSync(p, html, 'utf8')
  console.log('wrote', p, html.length, 'bytes')
}

page('light', 'preview-light.html')
page('dark', 'preview-dark.html')
