/**
 * 只为本地预览/截图用的静态服务器（不参与发布产物）。
 *
 * 用法：node verify/serve.mjs [端口]
 *   http://127.0.0.1:8099/verify/mock-host.html
 *   http://127.0.0.1:8099/verify/mock-host.html?pop=insert   ← 自动点开「插入模板」浮层
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const port = Number(process.argv[2] || 8099)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1')
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'verify/mock-host.html'
  const file = path.join(root, rel)
  if (!file.startsWith(root)) {
    res.writeHead(403).end('forbidden')
    return
  }
  try {
    const buf = await readFile(file)
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' })
    res.end(buf)
  } catch {
    res.writeHead(404).end('not found: ' + rel)
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`preview server ready: http://127.0.0.1:${port}/verify/mock-host.html`)
})
