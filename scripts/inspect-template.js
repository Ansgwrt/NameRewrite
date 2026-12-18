// 提取 panelTemplate.ts 里的 PANEL_TEMPLATE 字符串并打印 workbench 附近结构
const fs = require('fs')
const path = require('path')

const file = path.resolve(__dirname, '../ui/src/panelTemplate.ts')
const src = fs.readFileSync(file, 'utf8')
const m = src.match(/=\s*("(?:[^"\\]|\\.)*")/s)
if (!m) {
  console.error('template literal not found')
  process.exit(1)
}
const html = JSON.parse(m[1])

const i = html.indexOf('class="workbench"')
console.log('workbench index:', i)
const tail = html.slice(i)
console.log('--- workbench 片段末尾 1200 字符 ---')
console.log(tail.slice(-1200))
