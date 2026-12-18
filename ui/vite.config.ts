import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/**
 * 将 react / react/jsx-runtime / react-dom 全部桥接至主站 window.__MP_PLUGIN_SDK__，
 * 避免双 React Hook 崩溃并将最终 ESM 产物严格控制在 <30KB。
 */
function hostSingletonBridge(): Plugin {
  const virtualModules: Record<string, string> = {
    '\0mp:react': `
      const R = window.__MP_PLUGIN_SDK__.React;
      export default R;
      export const {
        useState, useEffect, useMemo, useCallback, useRef, useReducer, useContext,
        createContext, createElement, Fragment, memo, forwardRef
      } = R;
    `,
    '\0mp:jsx-runtime': `
      const R = window.__MP_PLUGIN_SDK__.React;
      export const Fragment = R.Fragment;
      export function jsx(type, props, key) {
        if (key !== undefined) return R.createElement(type, { ...props, key });
        return R.createElement(type, props);
      }
      export const jsxs = jsx;
      export const jsxDEV = jsx;
    `,
  }
  return {
    name: 'mp-host-singleton-bridge',
    resolveId(id) {
      if (id === 'react') return '\0mp:react'
      if (id === 'react/jsx-runtime' || id === 'react/jsx-dev-runtime') return '\0mp:jsx-runtime'
      return null
    },
    load(id) {
      return virtualModules[id] ?? null
    },
  }
}

export default defineConfig({
  root: __dirname,
  plugins: [hostSingletonBridge()],
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
  },
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    minify: 'esbuild',
    sourcemap: false,
    // Plugin API v1：样式独立产物 ui/dist/style.css，由宿主按 manifest.ui.esm_css
    // 注入 ShadowRoot；community iframe 入口在 ui/index.html 里用 <link> 直接引用。
    cssCodeSplit: true,
    lib: {
      entry: path.resolve(__dirname, 'src/index.tsx'),
      formats: ['es'],
      fileName: () => 'index.mjs',
    },
    rollupOptions: {
      output: {
        // lib 模式默认按入口名产出 index.css；固定为 style.css 以便
        // manifest.ui.esm_css 与 iframe 内的 <link> 指向同一份稳定文件名。
        assetFileNames: 'style.css',
      },
    },
  },
})
