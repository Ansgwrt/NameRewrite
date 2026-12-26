/**
 * 面板 DOM 冒烟测试：在 jsdom + Shadow DOM 里真实跑一遍 dist/index.mjs 的 mount()，
 * 验证模板注入、DOM 查询、首屏渲染与保存链路都不抛错。
 */
import { JSDOM } from 'jsdom'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const bundlePath = path.resolve(here, '../dist/index.mjs')
if (!existsSync(bundlePath)) {
  console.error('[FAIL] dist/index.mjs 不存在，请先构建')
  process.exit(1)
}

const dom = new JSDOM(
  '<!doctype html><html class="dark"><head></head><body><div id="host"></div></body></html>',
  { url: 'http://localhost:3333/plugins', pretendToBeVisual: true },
)

const { window } = dom
const { document } = window

// jsdom 缺的能力：ResizeObserver / matchMedia / requestIdleCallback
class RO {
  constructor(cb) { this.cb = cb }
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = RO
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))

globalThis.window = window
globalThis.document = document
try {
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true })
} catch {
  /* Node 22 的 navigator 可能是只读 accessor，面板不依赖它 */
}
globalThis.ResizeObserver = RO
globalThis.HTMLElement = window.HTMLElement
globalThis.Node = window.Node
globalThis.Element = window.Element
globalThis.requestAnimationFrame = window.requestAnimationFrame?.bind(window) ?? (cb => setTimeout(() => cb(Date.now()), 16))
globalThis.cancelAnimationFrame = window.cancelAnimationFrame?.bind(window) ?? clearTimeout

// 假宿主 API
const configData = {
  enabled: true,
  media_types: ['tv', 'movie'],
  categories: [],
  apply_to_companions: true,
  rules: [
    { enabled: true, kind: 'plain', note: '替换', pattern: '1080p.ADE', replacement: '1080p.x265.ADE' },
    { enabled: true, kind: 'plain', note: '替换', pattern: '朱音落语', replacement: '落语朱音' },
    { enabled: false, kind: 'plain', note: '替换', pattern: '1080P', replacement: '' },
    // 字面规则但含正则元字符：面板绝不能自作聪明把它改成 regex
    { enabled: true, kind: 'plain', note: '替换', pattern: '借出去的魔力要用[分期还款]强制收回', replacement: '借出去的魔力要用【分期还款】强制收回' },
    { enabled: true, kind: 'regex', note: '正则替换', pattern: '^(.*)\\.简繁内封(.*)$', replacement: '${1}.简繁日内封${2}' },
    // 正则规则且替换片段带尾随空格：保存时须被丢弃
    { enabled: true, kind: 'regex', note: '正则替换', pattern: '(1080p|2160p)\\.(ADE|7\u00b3ACG)', replacement: '${1}.2Audio.${2}   ' },
  ],
}
const statsData = { enabled: true, apply_to_companion: true, hit_count: 42, rules_active: 5, rules_total: 6 }
const calls = []

// 假后端：POST /config 会把配置存下来，之后 GET /config 返回存下的那份。
// 这样才能真的验证「保存 → 重新打开面板」这一整圈有没有把 kind 写坏。
let servedConfig = configData

function bodyFor(u) {
  if (u.endsWith('/config')) return { success: true, data: servedConfig }
  if (u.endsWith('/stats')) return { success: true, data: statsData }
  if (u.endsWith('/preview')) return { success: true, data: { rel_path: 'x.mkv', rewritten: 'y.mkv', hits: [] } }
  return { success: true, data: {} }
}

// 宿主注入的 PluginMountContext（PLUGIN_SDK_SPEC.md §8.1）：
// 真机上由 createPluginMountContext() 构造后作为 mount() 的第二个参数传入。
const themeListeners = []
const ctx = {
  pluginId: 'NameRewrite',
  trustLevel: 'official',
  proxyBaseUrl: '/api/v1/plugin/proxy/NameRewrite',
  portalRoot: null,
  theme: 'dark',
  onThemeChange(listener) {
    themeListeners.push(listener)
    return () => {
      const i = themeListeners.indexOf(listener)
      if (i >= 0) themeListeners.splice(i, 1)
    }
  },
  fetch: async (path, init = {}) => {
    const u = String(path)
    calls.push({ via: 'ctx', method: init.method || 'GET', url: u, body: init.body })
    // 模拟真后端：保存后配置就变成刚提交的那份
    if ((init.method || 'GET') === 'POST' && u.endsWith('/config') && init.body) {
      try { servedConfig = JSON.parse(String(init.body)) } catch { /* 忽略 */ }
    }
    const body = bodyFor(u)
    return { ok: true, status: 200, text: async () => JSON.stringify(body) }
  },
  signUrl: async p => String(p) + '?sig=stub',
  toast: { success() {}, error() {}, info() {}, warning() {} },
  navigate() {},
}

// 兜底 fetch：若被调用说明没走 ctx.fetch（真机上会漏 Authorization → Not authenticated）
window.fetch = async (url, opts = {}) => {
  const u = String(url)
  calls.push({ via: 'raw-fetch', method: opts.method || 'GET', url: u })
  const body = bodyFor(u)
  return { ok: true, status: 200, text: async () => JSON.stringify(body), json: async () => body }
}
globalThis.fetch = window.fetch

const mod = await import(pathToFileURL(bundlePath).href)
const failures = []
const ok = (name, detail = '') => console.log(`  [ok] ${name}${detail ? ' — ' + detail : ''}`)
const bad = (name, err) => { failures.push(name + ': ' + err); console.log(`  [FAIL] ${name}: ${err}`) }

console.log('== 1. exports ==')
if (typeof mod.mount !== 'function') bad('export mount', 'not a function')
else ok('export mount')
if (typeof mod.unmount !== 'function') bad('export unmount', 'not a function')
else ok('export unmount')

console.log('== 2. shadow mount ==')
const host = document.getElementById('host')
const shadow = host.attachShadow({ mode: 'open' })
const rootEl = document.createElement('div')
rootEl.className = 'mp-plugin-root'
rootEl.dataset.theme = 'dark'
shadow.appendChild(rootEl)

let dispose
try {
  dispose = mod.mount(rootEl, ctx)
  ok('mount() 返回回调', typeof dispose)
} catch (err) {
  bad('mount()', err && err.stack ? err.stack.split('\n')[0] : String(err))
}

console.log('== 3. 模板与样式产物 ==')
const cssPath = path.resolve(here, '../dist/style.css')
if (!existsSync(cssPath)) bad('esm_css 产物', 'dist/style.css 不存在')
else ok('esm_css 产物', `style.css ${readFileSync(cssPath).length} B（由宿主按 manifest.ui.esm_css 注入）`)
if (!rootEl.classList.contains('nr-panel')) bad('nr-panel class', 'missing')
else ok('nr-panel class')

const mustHaveIds = [
  'codeArea', 'gutterViewport', 'backdropInner', 'stage', 'ruleCount', 'ruleEnabledCount',
  'hitCount', 'dirtyTag', 'saveBtn', 'addBtn', 'searchInput', 'previewList', 'previewPane',
  'snippetBody', 'snippetCats', 'toastBox', 'enabledChk', 'wbMain', 'statusStats',
]
const missing = mustHaveIds.filter(id => !rootEl.querySelector('#' + id))
if (missing.length) bad('关键节点', missing.join(','))
else ok('关键节点 19/19')

// 高度拖拽把手：由 panel.ts 在 mount 时动态插到 .workbench 后面，不在模板里
const resizeHandle = rootEl.querySelector('#wbResize')
const workbench = rootEl.querySelector('.workbench')
if (!resizeHandle) bad('高度把手', '#wbResize 未创建')
else if (!workbench || resizeHandle.previousElementSibling !== workbench) {
  bad('高度把手', '未挂在 .workbench 之后')
} else {
  ok('高度把手', `#wbResize 已挂在 .workbench 之后，可 keyboard 微调（tabindex=${resizeHandle.getAttribute('tabindex')}）`)
}

const area = rootEl.querySelector('#codeArea')
if (!area) bad('codeArea', 'null')
else ok('codeArea 存在')

console.log('== 4. 宿主 API 调用 ==')
await new Promise(r => setTimeout(r, 200))
const hitConfig = calls.some(c => c.url === '/config')
if (!hitConfig) bad('GET /config', JSON.stringify(calls.slice(0, 4)))
else ok('GET /config', calls.find(c => c.url === '/config').url)
const hitStats = calls.some(c => c.url === '/stats')
if (!hitStats) bad('GET /stats', 'not called')
else ok('GET /stats')
const viaSdk = calls.filter(c => c.via === 'sdk').length
const viaRaw = calls.filter(c => c.via === 'raw-fetch').length
const viaCtx = calls.filter(c => c.via === 'ctx').length
ok('调用渠道', `ctx.fetch ${viaCtx} 次 / 裸 fetch ${viaRaw} 次`)
if (viaRaw > 0) bad('凭证渠道', `${viaRaw} 次请求绕过 ctx.fetch，真机会漏 Bearer 头 → Not authenticated`)

console.log('== 5. 首屏渲染结果 ==')
if (!area.value) bad('codeArea 已载入规则', '空')
else ok('codeArea 已载入规则', `${area.value.split('\n').length} 行 / ${area.value.length} 字符`)
const ruleCount = rootEl.querySelector('#ruleCount')
ok('ruleCount', ruleCount ? ruleCount.textContent : '(null)')
const ruleEnabledCount = rootEl.querySelector('#ruleEnabledCount')
ok('ruleEnabledCount', ruleEnabledCount ? ruleEnabledCount.textContent : '(null)')
const hitCount = rootEl.querySelector('#hitCount')
ok('hitCount', hitCount ? hitCount.textContent : '(null)')
if (hitCount && hitCount.textContent.trim() !== '42') bad('hitCount 渲染', hitCount.textContent)
const gutter = rootEl.querySelector('#gutterViewport')
ok('行号槽子节点', gutter ? String(gutter.children.length) : '(null)')
const backdrop = rootEl.querySelector('#backdropInner')
ok('高亮层子节点', backdrop ? String(backdrop.children.length) : '(null)')
if (backdrop && backdrop.children.length === 0) bad('语法着色', '高亮层为空')
ok('着色片段样本', backdrop && backdrop.children.length ? backdrop.children[0].outerHTML.slice(0, 120) : '(none)')

console.log('== 6. 交互：脏标 + 保存 ==')
try {
  area.value = area.value + '\n测试规则 => 已替换\n'
  area.dispatchEvent(new window.Event('input', { bubbles: true }))
  await new Promise(r => setTimeout(r, 40))
  const dirty = rootEl.querySelector('#dirtyTag')
  if (dirty && dirty.classList.contains('hidden')) bad('脏标', '未显示')
  else ok('脏标已显示')

  const saveBtn = rootEl.querySelector('#saveBtn')
  saveBtn.click()
  await new Promise(r => setTimeout(r, 80))
  const posted = calls.filter(c => c.method === 'POST' && c.url === '/config')
  if (posted.length === 0) bad('POST /config', '未发出保存请求')
  else {
    ok('POST /config 已发出')
    // 关键回归：面板是一份纯文本，kind 只能沿用后端配置。
    // 早期按下标存 kind，用户在中间插一行后下标错位，保存时就会把 kind 写坏。
    const sent = JSON.parse(String(posted[posted.length - 1].body))
    const byPat = p => sent.rules.find(r => r.pattern === p)

    const litRule = byPat('借出去的魔力要用[分期还款]强制收回')
    if (!litRule) bad('字面规则保留', '保存后丢失')
    else if (litRule.kind !== 'plain') bad('字面规则类型', `含正则元字符的字面规则被改成 ${litRule.kind}`)
    else ok('字面规则类型保持不变', 'plain（元字符不触发类型推断）')

    const reRule = byPat('^(.*)\\.简繁内封(.*)$')
    if (!reRule) bad('正则规则保留', '保存后丢失')
    else if (reRule.kind !== 'regex') bad('正则规则类型', `被改成 ${reRule.kind}`)
    else ok('正则规则类型保持不变', 'regex')

    const audioRule = byPat('(1080p|2160p)\\.(ADE|7³ACG)')
    if (!audioRule) bad('音轨规则保留', '保存后丢失')
    else {
      if (audioRule.kind !== 'regex') bad('音轨规则类型', `被改成 ${audioRule.kind}（线上 2Audio 两条链路即因此失效）`)
      else ok('音轨规则类型保持不变', 'regex')
      if (/[ \t]$/.test(audioRule.replacement)) bad('尾随空格', `replacement 仍带尾随空白: ${JSON.stringify(audioRule.replacement)}`)
      else ok('尾随空格已丢弃', JSON.stringify(audioRule.replacement))
    }

    // 上下插行不得改变既有规则的 kind：模拟用户在文档开头插一行注释式规则
    const before = area.value
    area.value = '新插入的前置规则 => 前置替换\n' + before
    area.dispatchEvent(new window.Event('input', { bubbles: true }))
    await new Promise(r => setTimeout(r, 30))
    rootEl.querySelector('#saveBtn').click()
    await new Promise(r => setTimeout(r, 80))
    const round2 = JSON.parse(String(calls.filter(c => c.method === 'POST' && c.url === '/config').pop().body))
    const reAfter = round2.rules.find(r => r.pattern === '^(.*)\\.简繁内封(.*)$')
    const litAfter = round2.rules.find(r => r.pattern === '借出去的魔力要用[分期还款]强制收回')
    if (!reAfter || reAfter.kind !== 'regex') bad('插行后正则类型', `变成 ${reAfter && reAfter.kind}`)
    else ok('插行后正则类型仍为 regex')
    if (!litAfter || litAfter.kind !== 'plain') bad('插行后字面类型', `变成 ${litAfter && litAfter.kind}`)
    else ok('插行后字面类型仍为 plain')
  }
} catch (err) {
  bad('交互链路', err && err.message ? err.message : String(err))
}

console.log('== 7. 匹配方式可视化与切换 ==')
try {
  // 切到预览视图，检查每行都带「正则 / 字面」徽章
  rootEl.querySelector('.segmented button[data-view="preview"]').click()
  await new Promise(r => setTimeout(r, 30))
  const badges = [...rootEl.querySelectorAll('#previewList .mode-toggle')]
  if (badges.length === 0) bad('匹配方式徽章', '预览列表里没有任何 .mode-toggle')
  else {
    const labels = [...new Set(badges.map(b => b.textContent.trim()))].sort().join('/')
    ok('匹配方式徽章', `${badges.length} 个，取值 ${labels}`)
    if (!badges.some(b => b.textContent.trim() === '正则')) bad('正则徽章', '一条正则规则都没标出来')
    if (!badges.some(b => b.textContent.trim() === '字面')) bad('字面徽章', '一条字面规则都没标出来')
  }

  // 字面徽章点一下 → 该行变正则，且保存出去 kind=regex
  const litToggle = badges.find(b => b.dataset.mode === 'plain')
  if (!litToggle) bad('字面徽章定位', '找不到 data-mode=plain 的徽章')
  else {
    const lineNo = litToggle.dataset.line
    const row = litToggle.closest('.preview-row')
    const patText = row && row.querySelector('.pat') ? row.querySelector('.pat').textContent : ''
    if (!patText) bad('字面徽章所属行', '取不到 pattern')
    litToggle.click()
    await new Promise(r => setTimeout(r, 40))
    const after = rootEl.querySelector(`#previewList .mode-toggle[data-line="${lineNo}"]`)
    if (!after) bad('切换后徽章', '该行徽章消失')
    else if (after.dataset.mode !== 'regex') bad('切换后徽章', `仍是 ${after.dataset.mode}`)
    else ok('徽章点击切换', `L${lineNo} 字面 → 正则（${patText}）`)

    rootEl.querySelector('#saveBtn').click()
    await new Promise(r => setTimeout(r, 80))
    const sent = JSON.parse(String(calls.filter(c => c.method === 'POST' && c.url === '/config').pop().body))
    const flipped = sent.rules.find(r => r.pattern === patText)
    if (!flipped) bad('切换后保存', `规则 ${patText} 丢失`)
    else if (flipped.kind !== 'regex') bad('切换后保存 kind', `${patText} 仍是 ${flipped.kind}`)
    else ok('切换后保存 kind', `${patText} → regex（用户显式选择被尊重）`)

    // ⌥R 快捷键：把光标放回那行再切回去
    const area2 = rootEl.querySelector('#codeArea')
    const rawLines = area2.value.split('\n')
    const targetIdx = rawLines.findIndex(l => l.indexOf(patText) >= 0)
    if (targetIdx < 0) bad('⌥R 定位', '找不到目标行')
    else {
      area2.focus()
      const pos = rawLines.slice(0, targetIdx).join('\n').length + (targetIdx > 0 ? 1 : 0)
      area2.setSelectionRange(pos, pos)
      area2.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'r', altKey: true, bubbles: true }))
      await new Promise(r => setTimeout(r, 40))
      rootEl.querySelector('#saveBtn').click()
      await new Promise(r => setTimeout(r, 80))
      const sent2 = JSON.parse(String(calls.filter(c => c.method === 'POST' && c.url === '/config').pop().body))
      const back = sent2.rules.find(r => r.pattern === patText)
      if (!back) bad('⌥R 保存', '规则丢失')
      else if (back.kind !== 'plain') bad('⌥R 切换 kind', `仍为 ${back.kind}，期望切回 plain`)
      else ok('⌥R 切回字面', 'regex → plain')
    }
  }

  // 统计文案要按匹配方式给数，不能被「替换 / 字面」这种旧口径糊住
  const statsText = (rootEl.querySelector('#statusStats') || {}).textContent || ''
  if (!/正则/.test(statsText)) bad('状态栏统计口径', statsText)
  else ok('状态栏统计口径', statsText.trim())
} catch (err) {
  bad('匹配方式切换', err && err.message ? err.message : String(err))
}

console.log('== 8. 快捷片段折叠记忆 ==')
try {
  const toggleBtn = rootEl.querySelector('#snippetToggle')
  const snipBody = rootEl.querySelector('#snippetBody')
  if (!toggleBtn || !snipBody) {
    bad('片段板节点', '缺 snippetToggle / snippetBody')
  } else {
    const before = snipBody.classList.contains('collapsed')
    toggleBtn.click()
    await new Promise(r => setTimeout(r, 20))
    const after = snipBody.classList.contains('collapsed')
    if (before === after) bad('片段板折叠切换', '点击后状态未变')
    else ok('片段板折叠切换', `${before ? '折叠' : '展开'} → ${after ? '折叠' : '展开'}`)
    const stored = window.localStorage.getItem('nr.panel.collapsed')
    if (stored !== (after ? 'true' : 'false')) bad('折叠状态落盘', String(stored))
    else ok('折叠状态已落盘', stored)

    // 片段分类与视图模式同样要记住
    const cats = [...rootEl.querySelectorAll('#snippetCats button')]
    const targetCat = cats.find(b => !b.classList.contains('active') && /宿主变量|捕获组/.test(b.textContent || ''))
    if (targetCat) {
      globalThis.__wantCatLabel = targetCat.textContent || ''
      targetCat.click()
      await new Promise(r => setTimeout(r, 20))
      const storedGroup = window.localStorage.getItem('nr.panel.group')
      if (!storedGroup || storedGroup === '""') bad('片段分类落盘', String(storedGroup))
      else ok('片段分类已落盘', storedGroup)
    } else {
      bad('片段分类按钮', '未找到可切换的分组')
    }

    const previewBtn = rootEl.querySelector('.segmented button[data-view="preview"]')
    if (!previewBtn) bad('视图按钮', '缺 data-view=preview')
    else {
      previewBtn.click()
      await new Promise(r => setTimeout(r, 20))
      const storedView = window.localStorage.getItem('nr.panel.view')
      if (storedView !== '"preview"') bad('视图模式落盘', String(storedView))
      else ok('视图模式已落盘', storedView)
    }
  }
} catch (err) {
  bad('折叠记忆', err && err.message ? err.message : String(err))
}

console.log('== 9. 卸载与重挂载（记忆生效） ==')
try {
  if (typeof dispose === 'function') dispose()
  if (rootEl.children.length !== 0) bad('dispose 清理', '仍有子节点')
  else ok('dispose 清理干净')

  // 重新挂载到同一容器，模拟「关掉面板再打开」：折叠状态必须保持用户上一次的选择
  const dispose2 = mod.mount(rootEl, ctx)
  await new Promise(r => setTimeout(r, 60))
  const body2 = rootEl.querySelector('#snippetBody')
  const want = window.localStorage.getItem('nr.panel.collapsed') === 'true'
  if (!body2) bad('重挂载片段板', '缺失')
  else if (body2.classList.contains('collapsed') !== want) {
    bad('折叠状态记忆', `重挂载后 collapsed=${body2.classList.contains('collapsed')}，期望 ${want}`)
  } else ok('折叠状态记忆', `重挂载后保持${want ? '折叠' : '展开'}`)

  const activeCat = rootEl.querySelector('#snippetCats button.active')
  if (!activeCat) bad('片段分类记忆', '无 active 分组')
  else if (globalThis.__wantCatLabel && activeCat.textContent !== globalThis.__wantCatLabel) {
    bad('片段分类记忆', `重挂载后 active=${activeCat.textContent}，期望 ${globalThis.__wantCatLabel}`)
  } else ok('片段分类记忆', activeCat.textContent)

  const wantView = JSON.parse(window.localStorage.getItem('nr.panel.view') || '"code"')
  const activeView = rootEl.querySelector('.segmented button.active')
  if (!activeView) bad('视图模式记忆', '无 active 视图')
  else if (activeView.dataset.view !== wantView) {
    bad('视图模式记忆', `重挂载后 ${activeView.dataset.view}，期望 ${wantView}`)
  } else ok('视图模式记忆', activeView.dataset.view)
  if (typeof dispose2 === 'function') dispose2()
} catch (err) {
  bad('卸载/重挂载', err && err.message ? err.message : String(err))
}

console.log('')
if (failures.length) {
  console.log(`RESULT: FAIL (${failures.length})`)
  failures.forEach(f => console.log('  - ' + f))
  process.exit(1)
}
console.log('RESULT: PASS —— 面板在 Shadow DOM 内挂载、载入规则、渲染高亮、保存链路均正常')
