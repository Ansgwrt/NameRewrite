import './panel.css'
import { PANEL_TEMPLATE } from './panelTemplate'
import { mount as mountPanelRuntime } from './panel'

/**
 * 宿主注入的挂载上下文（Plugin API v1 / PLUGIN_SDK_SPEC.md §8.1）。
 *
 * 插件不 import 宿主类型：这里是本插件侧的最小结构声明，字段与规范逐项对齐，
 * 宿主传下来的对象天然满足该形状。
 */
export interface PluginTheme {
  readonly theme?: 'dark' | 'light'
  pluginId?: string
  trustLevel?: 'official' | 'verified' | 'community'
  proxyBaseUrl?: string
  portalRoot?: HTMLElement | null
  fetch?: (input: string, init?: RequestInit) => Promise<Response>
  signUrl?: (path: string) => Promise<string>
  toast?: {
    success?: (title: string, description?: string) => void
    error?: (title: string, description?: string) => void
    info?: (title: string, description?: string) => void
    warning?: (title: string, description?: string) => void
  }
  navigate?: (to: string) => void
  getTheme?: () => 'dark' | 'light'
  onThemeChange?: (listener: (theme: 'dark' | 'light') => void) => () => void
  openLogModal?: (opts?: { traceId?: string; search?: string }) => void
}

export type PluginMountContext = PluginTheme

/**
 * NameRewrite 规则工作台（Plugin API v1 标准 mount 协议）。
 *
 * - 宿主 official / verified：`mount(rootEl, ctx)` 挂进同源 Shadow DOM，
 *   样式由宿主按 `manifest.ui.esm_css` 注入，接口统一走 `ctx.fetch`
 *   （宿主自动附加 Bearer 会话令牌并限定在本插件 proxy 前缀内）。
 * - 宿主 community：降级到 `ui/index.html` 的 sandbox iframe，由本文档内的
 *   `/api/v1/plugin/bridge.js` 提供同一份 ctx 语义（fetch / theme / toast / resize）。
 *
 * 交互范本 = 宿主「工具 → 自定义词表」：源码视图 + 行号槽 + 语法着色 +
 * 章节大纲 + 片段板 + 实时预览 + ⌘S 直存，规则逐行写 `匹配 => 替换`。
 */

/**
 * 面板样式是否已生效的探针。
 *
 * 宿主把 `manifest.ui.esm_css` 以 `<link rel="stylesheet">` 插进 ShadowRoot
 * 之后**立刻**调用 mount（`EsmPluginMount.tsx:192-228`），此时 link 还没下载完，
 * 模板插进 DOM 的那一刻是「无样式」状态：14 个 `<svg viewBox="0 0 24 24">` 没有
 * 内联尺寸、按容器宽度撑满，状态条文字也裸排 —— 肉眼就是一帧巨型圆弧加一排
 * 挤在一起的文字。
 *
 * `.stage` 的 `position: relative` 只由 panel.css 提供、默认是 static，
 * 拿它当「样式到位」的信号比数固定帧数可靠。
 */
function isPanelStyled(el: HTMLElement): boolean {
  const probe = el.querySelector('.stage')
  if (!probe) return false
  try {
    return window.getComputedStyle(probe).position === 'relative'
  } catch {
    return false
  }
}

/**
 * 样式到位前先把面板藏起来，避免无样式帧闪现；最多等 2.5s 就放行，
 * CSS 加载失败时面板也不会永久不可见。
 */
function revealWhenStyled(el: HTMLElement): void {
  let done = false
  const reveal = () => {
    if (done) return
    done = true
    el.style.visibility = ''
  }

  const startedAt = Date.now()
  const tick = () => {
    if (isPanelStyled(el) || Date.now() - startedAt > 2500) {
      reveal()
      return
    }
    requestAnimationFrame(tick)
  }

  try {
    const root = el.getRootNode() as unknown as ParentNode
    const link = root?.querySelector?.('link[rel="stylesheet"]') as HTMLLinkElement | null
    if (link) {
      link.addEventListener('load', () => requestAnimationFrame(tick), { once: true })
      link.addEventListener('error', reveal, { once: true })
    }
  } catch {
    // 拿不到 ShadowRoot 时退回纯 rAF 轮询
  }

  requestAnimationFrame(tick)
}

export function mount(container: HTMLElement, ctx?: PluginMountContext): () => void {
  container.classList.add('nr-panel')

  // 先藏后显：等 esm_css 生效（见 revealWhenStyled），杜绝无样式帧闪现
  container.style.visibility = 'hidden'
  container.innerHTML = PANEL_TEMPLATE

  const dispose = mountPanelRuntime(container, ctx)

  revealWhenStyled(container)

  return () => {
    try {
      dispose?.()
    } finally {
      container.innerHTML = ''
      container.style.visibility = ''
      container.classList.remove('nr-panel')
    }
  }
}

export function unmount(container: HTMLElement): void {
  container.innerHTML = ''
  container.classList.remove('nr-panel')
}
