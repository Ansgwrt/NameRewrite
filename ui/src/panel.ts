// @ts-nocheck
/* NameRewrite 规则工作台运行时（Plugin API v1 标准 mount 契约）
 * - official/verified：宿主 mount(rootEl, ctx) 挂进 Shadow DOM，接口走 ctx.fetch
 * - community：ui/index.html 的 sandbox iframe，接口走 window.mpPluginBridge
 *   （由 /api/v1/plugin/bridge.js 提供，不再手写 postMessage 协议）
 */
export function mount(root: HTMLElement, ctx?: any): () => void {
        'use strict';

        var PLUGIN_ID = 'NameRewrite';
        var LINE_HEIGHT = 22;
        var OVERSCAN_LINES = 24;
        var PREVIEW_INITIAL_LIMIT = 150;

        /* ------------------------------------------------------------------ *
         * 宿主上下文（PluginMountContext / community iframe 的同等实现）
         * ------------------------------------------------------------------ */
        // community 模式下 window.mpPluginBridge 由宿主的 /api/v1/plugin/bridge.js 注入，
        // 与 Shadow DOM 的 ctx 保持同名同语义（fetch / getTheme / toast / reportHeight）。
        var bridgeClient = (function () {
          try {
            var b = window.mpPluginBridge;
            return b && typeof b.fetch === 'function' ? b : null;
          } catch (_) {
            return null;
          }
        })();

        if (!ctx) ctx = bridgeClient;

        // 宿主代理前缀：所有后端调用最后都由 api() 归一成该前缀内的相对路径。
        var ACTION_BASE = '/api/v1/plugin/proxy/' + encodeURIComponent(PLUGIN_ID);

        function applyTheme(theme) {
          // 未知值（undefined / 空 / bridge 尚未握手）一律不动，
          // 否则会在宿主明确是浅色时强行写成 dark，反过来又把暗色覆盖成浅色。
          if (theme !== 'light' && theme !== 'dark') return;
          root.dataset.theme = theme;
          try {
            if (root.parentElement) root.parentElement.dataset.theme = theme;
          } catch (_) { /* 忽略 */ }
          // iframe（community）是独立文档，内置变量挂在 :root[data-theme] 上才能整页生效
          try {
            if (window.parent !== window && document.documentElement) {
              document.documentElement.dataset.theme = theme;
            }
          } catch (_) { /* 跨源访问 parent 会抛，忽略 */ }
        }

        function readTheme() {
          if (!ctx) return null;
          if (ctx.theme === 'light' || ctx.theme === 'dark') return ctx.theme;
          if (typeof ctx.getTheme === 'function') {
            try {
              var t = ctx.getTheme();
              if (t && typeof t.then === 'function') {
                t.then(applyTheme).catch(function () { /* 忽略 */ });
                return null;
              }
              return t;
            } catch (_) { /* 忽略 */ }
          }
          return null;
        }

        applyTheme(readTheme());

        var offTheme = null;
        if (ctx && typeof ctx.onThemeChange === 'function') {
          try {
            offTheme = ctx.onThemeChange(function (theme) { applyTheme(theme); });
          } catch (_) { offTheme = null; }
        }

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

        // 把 ACTION_BASE 前缀内的完整代理路径归一成插件内相对路径（/config、/stats...），
        // ctx.fetch 与 mpPluginBridge.fetch 都只接受该前缀内的子路径。
        function toRelPath(path) {
          var p = path.charAt(0) === '/' ? path : '/' + path;
          if (p.indexOf(ACTION_BASE) === 0) p = p.slice(ACTION_BASE.length) || '/';
          return p.charAt(0) === '/' ? p : '/' + p;
        }

        // 统一出口：宿主的 ctx.fetch 会自动附加会话凭据并限定在本插件代理前缀内，
        // community 模式下 mpPluginBridge.fetch 走同一套策略，插件侧不接触任何令牌。
        function api(method, path, body) {
          var rel = toRelPath(path);
          var headers = { Accept: 'application/json' };
          var init = { method: method, headers: headers };
          if (body !== undefined) {
            headers['Content-Type'] = 'application/json';
            init.body = JSON.stringify(body);
          }

          var request;
          if (ctx && typeof ctx.fetch === 'function') {
            request = ctx.fetch(rel, init);
          } else if (typeof fetch === 'function') {
            request = fetch(ACTION_BASE + rel, init);
          } else {
            return Promise.reject(new Error('宿主能力桥不可用'));
          }

          return Promise.resolve(request).then(function (res) {
            return Promise.resolve(res.text()).then(function (raw) {
              return parsePayload(res, raw);
            });
          });
        }

        function toast(text, kind) {
          var box = root.querySelector('#toastBox');
          if (box) {
            var el = document.createElement('div');
            el.className = 'toast-item ' + (kind || '');
            el.textContent = text;
            box.appendChild(el);
            setTimeout(function () {
              el.remove();
            }, 2800);
          }
          // 规范 §8.1：ctx.toast 由宿主统一呈现，插件内联提示保留即时反馈。
          try {
            var hostToast = ctx && ctx.toast;
            if (hostToast) {
              var fn = hostToast[kind] || hostToast.info;
              if (typeof fn === 'function') fn(text);
            }
          } catch (_) { /* 忽略 */ }
        }

        var resizeTimer = 0;
        function reportHeight() {
          // Shadow DOM 挂载由宿主自适应高度；只有 iframe 模式需要上报文档高度。
          if (!ctx || typeof ctx.reportHeight !== 'function') return;
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(function () {
            try {
              ctx.reportHeight(root.scrollHeight);
            } catch (_) { /* 忽略 */ }
          }, 40);
        }

        /* ------------------------------------------------------------------ *
         * 替换表语法解析（与宿主自定义词表编辑器同一套视觉语言）
         * ------------------------------------------------------------------ */
        var SECTION_RE = /^\s*(?:#+\s*)?[=\-*~_]{3,}\s*([^=\-*~_#\r\n]+?)\s*[=\-*~_]{3,}\s*$/;
        var HASH_SECTION_RE = /^\s*#+\s*(.+?)\s*$/;
        var RE_META = '()[]{}|*+?^$';

        function isRegexPattern(text) {
          if (!text) return false;
          if (text.indexOf('(?') >= 0 || text.indexOf('\\') >= 0) return true;
          for (var i = 0; i < RE_META.length; i += 1) {
            if (text.indexOf(RE_META[i]) >= 0) return true;
          }
          return false;
        }

        /**
         * 判断一段 pattern 是否「明显是正则」——只认强烈信号，用于给没有历史 kind 的行推断类型。
         *
         * 为什么不能直接用 isRegexPattern：它把 `[]{}` 也算元字符，而中文规则里
         * `借出去的魔力要用[分期还款]强制收回`、`{{title}}` 这类写法全是**字面**语义，
         * 一旦推断成正则就会变成字符类 / 量词，静默改变行为。所以这里先剥掉宿主变量
         * `{{...}}`，再只看 `\ | ( ) + * ? ^ $`（`{}[]` 不参与判定：真正用到的
         * `\d{2}`、`[^ ]` 一定伴随 `\` 或 `^`，会被下面的信号捕获）。
         *
         * 这份判定只在「该行没有任何 kind 记录」时兜底（见 kindForLine），
         * 已有规则的类型一律以库里的 kind 为准，不会被推断覆盖。
         */
        // 强信号：这些字符在真实文件名里几乎不存在，出现即意味着用户写的是正则。
        // 刻意不含 ( ) * + ? [ ] { } —— 括号在文件名里很常见（如 `[Group] (2024)`），
        // 把它们当推断依据会把字面规则误改成正则，反而改变匹配行为。
        var RE_STRONG = '\\|^$';

        function looksLikeRegex(text) {
          if (!text) return false;
          var probe = String(text).replace(/\{\{[^{}]*\}\}/g, '');
          if (probe.indexOf('(?') >= 0) return true;
          if (/\.\*|\.\+/.test(probe)) return true;
          for (var i = 0; i < RE_STRONG.length; i += 1) {
            if (probe.indexOf(RE_STRONG[i]) >= 0) return true;
          }
          return false;
        }

        function pushToken(tokens, type, text) {
          if (!text) return;
          var last = tokens[tokens.length - 1];
          if (last && last.type === type) last.text += text;
          else tokens.push({ type: type, text: text });
        }

        // 正则片段着色：转义序列 / 内联标志 / 元字符 / 普通文本，严格 1:1 保真
        function tokenizeRegex(text, tokens) {
          var i = 0;
          var n = text.length;
          while (i < n) {
            var ch = text[i];
            if (ch === '\\' && i + 1 < n) {
              var end = i + 2;
              if (text[i + 1] === 'x' && i + 3 < n && /^[0-9a-fA-F]{2}$/.test(text.substr(i + 2, 2))) end = i + 4;
              else if (text[i + 1] === 'u' && i + 5 < n && /^[0-9a-fA-F]{4}$/.test(text.substr(i + 2, 4))) end = i + 6;
              pushToken(tokens, 'escape', text.slice(i, end));
              i = end;
              continue;
            }
            if (ch === '(' && text[i + 1] === '?') {
              var m = /^\(\?[imsxU-]+:?\)|^\(\?(?:[:=!]|<=|<!|[imsxU-]+:)/.exec(text.slice(i));
              if (m) {
                pushToken(tokens, 'regex', m[0]);
                i += m[0].length;
                continue;
              }
            }
            if (RE_META.indexOf(ch) >= 0) {
              pushToken(tokens, 'regex', ch);
              i += 1;
              continue;
            }
            pushToken(tokens, 'text', ch);
            i += 1;
          }
        }

        // 替换片段着色：反向引用 ${n} / \n 与行尾有意空格
        function tokenizeReplacement(text, tokens) {
          var main = text;
          var trailing = '';
          var tm = /([ \t]+)$/.exec(text);
          if (tm && tm.index > 0) {
            main = text.slice(0, tm.index);
            trailing = tm[1];
          }
          var i = 0;
          while (i < main.length) {
            var ch = main[i];
            if (ch === '\\' && i + 1 < main.length && /[0-9nrt\\]/.test(main[i + 1])) {
              pushToken(tokens, 'escape', main.slice(i, i + 2));
              i += 2;
              continue;
            }
            if (ch === '$' && i + 1 < main.length) {
              var g = /^\$\{?\d+\}?|^\$&/.exec(main.slice(i));
              if (g) {
                pushToken(tokens, 'escape', g[0]);
                i += g[0].length;
                continue;
              }
            }
            pushToken(tokens, 'replacement', ch);
            i += 1;
          }
          if (trailing) pushToken(tokens, 'trailing-space', trailing);
        }

        function findOp(raw, padded, compact) {
          var idx = raw.indexOf(padded);
          if (idx >= 0) return { index: idx, len: padded.length };
          idx = raw.indexOf(compact);
          if (idx >= 0) return { index: idx, len: compact.length };
          return null;
        }

        function validateRegex(pattern) {
          var trimmed = String(pattern || '').trim();
          if (!trimmed) return null;
          var normalized = trimmed.replace(/\(\?[imsxU-]+\)/g, '').replace(/\(\?[imsxU-]+:/g, '(?:');
          try {
            new RegExp(normalized);
            return null;
          } catch (err) {
            return '正则语法错误：' + (err && err.message ? err.message : '无法编译');
          }
        }

        /**
         * 解析单行：返回 kind / tokens / pattern / replacement / diagnostic。
         * kind: empty | comment | section | replace | plain | invalid
         */
        function parseLine(raw, line, mode) {
          var trimmed = raw.trim();
          var tokens = [];

          if (!trimmed) return { line: line, raw: raw, kind: 'empty', tokens: [], pattern: '', replacement: '' };

          var sec = SECTION_RE.exec(raw);
          if (sec) {
            return { line: line, raw: raw, kind: 'section', sectionTitle: sec[1].trim(), tokens: [{ type: 'section', text: raw }] };
          }

          if (trimmed.charAt(0) === '#') {
            var hm = HASH_SECTION_RE.exec(raw);
            return {
              line: line,
              raw: raw,
              kind: 'comment',
              sectionTitle: hm && hm[1] ? hm[1].trim() : '',
              tokens: [{ type: 'comment', text: raw }],
            };
          }

          if (trimmed.indexOf('=>') >= 0) {
            var sp = findOp(raw, ' => ', '=>');
            if (sp) {
              var patRaw = raw.slice(0, sp.index);
              var opText = raw.slice(sp.index, sp.index + sp.len);
              var repRaw = raw.slice(sp.index + sp.len);
              var hasTrailing = /[ \t]+$/.test(repRaw) && repRaw.trim().length > 0;

              var patText = patRaw;
              if (mode === 'plain') {
                for (var k = 0; k < patText.length; k += 1) pushToken(tokens, 'text', patText[k]);
              } else {
                tokenizeRegex(patText, tokens);
              }
              pushToken(tokens, 'operator', opText);
              tokenizeReplacement(repRaw, tokens);

              var diagMsg = null;
              if (!patRaw.trim()) {
                diagMsg = { severity: 'error', message: '替换片段不能为空' };
              } else if (mode === 'regex') {
                var reErr = validateRegex(patRaw);
                if (reErr) diagMsg = { severity: 'error', message: reErr };
              } else if (patRaw.trim() === repRaw.trim() && repRaw.trim()) {
                diagMsg = { severity: 'warning', message: '左右两侧内容完全相同，该规则不会产生任何变化' };
              }
              // 替换片段右侧的尾随空白会被保存时丢弃（它会被原样拼进文件名），提前提示，
              // 别让用户以为写了却有空格没生效。
              if (!diagMsg && hasTrailing) {
                diagMsg = { severity: 'warning', message: '替换片段右侧有尾随空白，保存时会被丢弃' };
              }
              // 这条最容易哑火：左侧写着 `\.` `|` `^` `$` 却按字面匹配，
              // 整条规则永不命中且没有任何报错（线上 FROGE / 2Audio 就是这样失效的）。
              if (!diagMsg && mode === 'plain' && looksLikeRegex(patRaw)) {
                diagMsg = {
                  severity: 'warning',
                  message: '左侧含正则特征（\\. | ^ $ (?) 等），但当前按字面匹配；按 ⌥R 或点徽章切成「正则」',
                };
              }

              return {
                line: line,
                raw: raw,
                kind: diagMsg && diagMsg.severity === 'error' ? 'invalid' : 'replace',
                matchMode: mode === 'regex' ? 'regex' : 'plain',
                pattern: patRaw.trim(),
                replacement: repRaw,
                hasTrailingSpace: hasTrailing,
                tokens: tokens,
                diagnostic: diagMsg,
              };
            }
          }

          tokenizeRegex(raw, tokens);
          var plainDiag = null;
          if (mode === 'regex') {
            var err2 = validateRegex(trimmed);
            if (err2) plainDiag = { severity: 'error', message: err2 };
          } else if (trimmed.indexOf('=>') < 0 && isRegexPattern(trimmed) && mode === 'plain') {
            plainDiag = {
              severity: 'warning',
              message: '包含正则元字符，但当前按字面匹配；按 ⌥R 切成「正则」',
            };
          }

          return {
            line: line,
            raw: raw,
            kind: plainDiag && plainDiag.severity === 'error' ? 'invalid' : 'plain',
            matchMode: mode === 'regex' ? 'regex' : 'plain',
            pattern: trimmed,
            replacement: '',
            tokens: tokens,
            diagnostic: plainDiag,
          };
        }

        /** 整份文档分析：目录、统计、诊断一次扫描完成 */
        function analyze(text, modes) {
          var rawLines = text.split(/\r?\n/);
          var lines = new Array(rawLines.length);
          var sections = [];
          var diagnostics = [];
          var stats = {
            ruleCount: 0,
            commentCount: 0,
            replaceCount: 0,
            regexCount: 0,
            plainCount: 0,
            invalidCount: 0,
            enabledCount: 0,
            disabledCount: 0,
          };
          var activeSectionIdx = -1;
          var ruleIdx = -1;

          for (var i = 0; i < rawLines.length; i += 1) {
            var mode = modes && modes[i] ? modes[i] : 'plain';
            var parsed = parseLine(rawLines[i], i + 1, mode);
            lines[i] = parsed;

            if (parsed.kind === 'section') {
              stats.commentCount += 1;
              sections.push({ line: parsed.line, title: parsed.sectionTitle || parsed.raw.trim(), count: 0 });
              activeSectionIdx = sections.length - 1;
            } else if (parsed.kind === 'comment') {
              stats.commentCount += 1;
              if (parsed.sectionTitle && parsed.sectionTitle.length <= 40) {
                var prev = i > 0 ? lines[i - 1] : null;
                var nextRaw = rawLines[i + 1] || '';
                var nextTrim = nextRaw.trim();
                if ((i === 0 || !prev || prev.kind === 'empty') && nextTrim && nextTrim.charAt(0) !== '#') {
                  sections.push({ line: parsed.line, title: parsed.sectionTitle, count: 0 });
                  activeSectionIdx = sections.length - 1;
                }
              }
            } else if (parsed.kind !== 'empty') {
              ruleIdx += 1;
              parsed.ruleIndex = ruleIdx;
              parsed.enabled = true;
              stats.ruleCount += 1;
              if (activeSectionIdx >= 0) sections[activeSectionIdx].count += 1;
              if (parsed.kind === 'replace') stats.replaceCount += 1;
              if (parsed.kind === 'invalid') stats.invalidCount += 1;
              // 统计口径按「匹配方式」而不是「有没有 =>」：
              // kind=plain 却写成正则就是 FROGE 规则静默失效的原因，
              // 所以两种匹配方式必须在数字上分开可见。
              if (parsed.matchMode === 'regex') stats.regexCount += 1;
              else stats.plainCount += 1;
            }

            if (parsed.diagnostic) diagnostics.push(Object.assign({ line: parsed.line }, parsed.diagnostic));
          }

          return { lines: lines, sections: sections, diagnostics: diagnostics, stats: stats, totalLines: rawLines.length };
        }

        var TOKEN_CLASS = {
          text: 'wt-text',
          comment: 'wt-comment',
          section: 'wt-section',
          operator: 'wt-operator',
          regex: 'wt-regex',
          escape: 'wt-escape',
          replacement: 'wt-replacement',
          'trailing-space': 'wt-trailing-space',
        };

        function renderTokens(tokens, queryLower) {
          if (!tokens || tokens.length === 0) return document.createTextNode('\u00A0');
          var frag = document.createDocumentFragment();
          tokens.forEach(function (tok) {
            var span = document.createElement('span');
            span.className = TOKEN_CLASS[tok.type] || 'wt-text';
            var lower = tok.text.toLowerCase();
            if (!queryLower || lower.indexOf(queryLower) < 0) {
              span.textContent = tok.text;
            } else {
              var cursor = 0;
              var hit = lower.indexOf(queryLower, cursor);
              while (hit >= 0) {
                if (hit > cursor) span.appendChild(document.createTextNode(tok.text.slice(cursor, hit)));
                var mark = document.createElement('mark');
                mark.className = 'wt-search-hit';
                mark.appendChild(document.createTextNode(tok.text.slice(hit, hit + queryLower.length)));
                span.appendChild(mark);
                cursor = hit + queryLower.length;
                hit = lower.indexOf(queryLower, cursor);
              }
              if (cursor < tok.text.length) span.appendChild(document.createTextNode(tok.text.slice(cursor)));
            }
            frag.appendChild(span);
          });
          return frag;
        }

        /**
         * 匹配方式徽章。kind 只说「有没有 =>」，真正决定行为的是 kind=plain/regex：
         * plain 走 strings.ReplaceAll（字面），regex 走 Go RE2。二者在编辑器里长得一模一样，
         * 这正是 2026-12 线上 FROGE / 2Audio 规则被静默写着不生效的根源 —— 所以徽章必须显式区分。
         */
        function matchBadge(mode) {
          return mode === 'regex'
            ? { label: '正则', cls: 'violet', title: '按正则匹配（Go RE2）。点此切成字面' }
            : { label: '字面', cls: 'neutral', title: '按字面匹配，元字符不解释。点此切成正则' };
        }

        /* ------------------------------------------------------------------ *
         * 状态
         * ------------------------------------------------------------------ */
        // 窄屏判定：手机上片段板默认折叠、「分栏」不参与（CSS ≤820px 已隐藏该档），
        // 把有限的高度让给代码区。用 matchMedia 而不是 clientWidth，避免首帧未布局时误判。
        var NARROW = false;
        try {
          NARROW = !!(window.matchMedia && window.matchMedia('(max-width: 820px)').matches);
        } catch (_) {}

        var state = {
          text: '',
          savedText: '',
          // 内容签名 → plain / regex。不能按行下标存：面板没有逐行类型控件，
          // 下标一旦因增删行错位，保存时 kind 就会在 plain / regex 间漂移。
          kinds: new Map(),
          cfg: null,
          rules: [],
          view: 'code',
          scrollTop: 0,
          scrollLeft: 0,
          viewportHeight: 460,
          cursorLine: 1,
          cursorCol: 1,
          selStart: 0,        // 记忆的选区：焦点离开编辑器（点片段按钮）后仍可用于插入
          selEnd: 0,
          query: '',
          matchCursor: 0,
          previewFilter: 'all',
          previewExpanded: false,
          diagCursor: 0,
          analysis: { lines: [], sections: [], diagnostics: [], stats: {}, totalLines: 0 },
          matches: [],
          matchSet: null,
          currentMatchLine: null,
        };

        var el = {};
        function $(id) { return root.querySelector('#' + id); }

        // Shadow DOM 内 document.activeElement 被边界遮蔽（只返回宿主元素），焦点判定必须走本 shadow root
        function activeInScope() {
          var node = root.getRootNode ? root.getRootNode() : null;
          if (node && node.activeElement) return node.activeElement;
          return document.activeElement;
        }

        /* ------------------------------------------------------------------ *
         * 文档 ⇄ 规则互转
         * 规则行：pattern => replacement（kind=plain）/ 无 => 的裸模式（kind=regex，等价正则片段）
         * ------------------------------------------------------------------ */
        /**
         * 规则的身份签名。
         * 面板是纯文本编辑器，没有「这一行是正则」的控件 —— kind 只能来自后端配置。
         * 早期实现把 kind 存成「按行下标的数组」（state.modes），用户增删一行后下标就错位，
         * 保存时 kind 在 plain / regex 之间随机漂移（2026-12 线上 2Audio 规则两次被写坏即此因）。
         * 改为「内容签名 → kind」的映射：只要这一行的 pattern/replacement/when 没变，
         * 无论它被挪到第几行、上下插了多少行，kind 都能原样还原。
         * 替换片段右侧的尾随空白在签名里归一掉 —— 保存时会被丢弃，不该影响身份判定。
         */
        function ruleSig(pattern, replacement, when) {
          var rep = replacement === null || replacement === undefined ? '' : String(replacement);
          rep = rep.replace(/[ \t]+$/, '');
          return 'F' + String(pattern || '') + '\u0000' + rep + '\u0000' + String(when || '');
        }

        // 只按 pattern(+when) 的身份，用于「用户编辑了替换片段但类型不该变」的回落
        function patternSig(pattern, when) {
          return 'P' + String(pattern || '') + '\u0000' + String(when || '');
        }

        function patternOnlySig(pattern) {
          return 'p' + String(pattern || '');
        }

        /**
         * 拆解一行文本，返回该行的候选签名（按优先级）。
         * 空行 / 分组标题 / 注释行返回 null —— 它们不承载 kind。
         */
        function lineSigs(raw) {
          var body = raw;
          var when = '';
          var wpos = raw.indexOf('@@');
          if (wpos >= 0) {
            when = raw.slice(wpos + 2).trim();
            body = raw.slice(0, wpos);
          }
          if (!body.trim()) return null;
          if (SECTION_RE.test(body)) return null;
          if (body.trim().charAt(0) === '#') return null;
          var pattern = body.trim();
          var replacement = '';
          var sp = findOp(body, ' => ', '=>');
          if (sp) {
            pattern = body.slice(0, sp.index).trim();
            replacement = body.slice(sp.index + sp.len).replace(/^[ \t]+/, '');
          }
          if (!pattern) return null;
          return [ruleSig(pattern, replacement, when), patternSig(pattern, when), patternOnlySig(pattern)];
        }

        // 冲突时 regex 优先：一个 pattern 若被标成正则，说明是刻意为之，不该被 plain 覆盖
        function rememberKind(map, key, mode) {
          if (!key) return;
          if (map.get(key) === 'regex') return;
          map.set(key, mode);
        }

        function kindsFromRules(rules, into) {
          var map = new Map();
          if (into && typeof into.forEach === 'function') {
            into.forEach(function (v, k) { map.set(k, v); });
          }
          (rules || []).forEach(function (r) {
            var mode = r && r.kind === 'regex' ? 'regex' : 'plain';
            var pat = (r && r.pattern) || '';
            rememberKind(map, ruleSig(pat, r && r.replacement, r && r.when), mode);
            rememberKind(map, patternSig(pat, r && r.when), mode);
            rememberKind(map, patternOnlySig(pat), mode);
          });
          return map;
        }

        function kindForLine(pattern, replacement, when, kinds) {
          if (!kinds || kinds.size === 0) return 'plain';
          var direct = ruleSig(pattern, replacement, when);
          if (kinds.has(direct)) return kinds.get(direct);
          var byPat = patternSig(pattern, when);
          if (kinds.has(byPat)) return kinds.get(byPat);
          var byPatOnly = patternOnlySig(pattern);
          if (kinds.has(byPatOnly)) return kinds.get(byPatOnly);
          return 'plain';
        }

        /** 为整份文本逐行推导 kind 数组（供 analyze / 语法着色使用），与 textToRules 同一套判定 */
        function modesForText(text, kinds) {
          var rawLines = text.split(/\r?\n/);
          var modes = new Array(rawLines.length);
          for (var i = 0; i < rawLines.length; i += 1) {
            var sigs = lineSigs(rawLines[i]);
            if (!sigs) { modes[i] = null; continue; }
            var mode = null;
            for (var k = 0; k < sigs.length && !mode; k += 1) {
              if (kinds && kinds.has(sigs[k])) mode = kinds.get(sigs[k]);
            }
            modes[i] = mode || 'plain';
          }
          return modes;
        }

        function rulesToText(rules) {
          var kinds = kindsFromRules(rules, null);
          var out = [];
          var modes = [];
          var lastGroup = null;
          rules.forEach(function (r) {
            var mode = r.kind === 'regex' ? 'regex' : 'plain';
            var pat = r.pattern || '';
            var line;
            if (r.replacement === '' || r.replacement === null || r.replacement === undefined) {
              line = pat + ' =>';
              if (typeof r.replacement === 'string' && r.replacement === '') line = pat + ' => ';
            } else {
              line = pat + ' => ' + r.replacement;
            }
            // 适用条件跟在行尾，用 @@ 与替换片段分开，保证「一行一条规则」不被破坏。
            if (r.when) line += ' @@ ' + r.when;
            // 旧 SmartRename 的三段注释原样恢复成分组标题
            var group = r.note || '';
            if (group && group !== lastGroup) {
              out.push('============= ' + group + ' =============');
              modes.push(null);
              lastGroup = group;
            }
            out.push(line);
            modes.push(mode);
            if (!r.note) lastGroup = null;
          });
          return { text: out.join('\n'), modes: modes, kinds: kinds, lineCount: out.length };
        }

        function textToRules(text, kinds) {
          var rawLines = text.split(/\r?\n/);
          var rules = [];
          var currentNote = '';
          for (var i = 0; i < rawLines.length; i += 1) {
            var raw = rawLines[i];
            // 先剥掉行尾的适用条件（@@ 之后），再解析 pattern => replacement，
            // 这样条件里出现 => 也不会把规则切错。
            var when = '';
            var wpos = raw.indexOf('@@');
            if (wpos >= 0) {
              when = raw.slice(wpos + 2).trim();
              raw = raw.slice(0, wpos);
            }
            var trimmed = raw.trim();
            if (!trimmed) continue;
            var sec = SECTION_RE.exec(raw);
            if (sec) {
              currentNote = sec[1].trim();
              continue;
            }
            if (trimmed.charAt(0) === '#') continue;

            var pattern = trimmed;
            var replacement = '';
            var sp = findOp(raw, ' => ', '=>');
            if (sp) {
              pattern = raw.slice(0, sp.index).trim();
              replacement = raw.slice(sp.index + sp.len);
              // 右侧只去掉「语法性」前导空格
              replacement = replacement.replace(/^[ \t]+/, '');
              // 尾随空白一律丢弃：它会原样拼进文件名，且会让内容签名与库里的规则对不上，
              // 是 2Audio 规则被反复写坏的一个诱因。面板会在诊断里提示，不静默吞掉。
              replacement = replacement.replace(/[ \t]+$/, '');
              if (replacement.length === 0) replacement = '';
            }
            if (!pattern) continue;
            var mode = kindForLine(pattern, replacement, when, kinds);
            rules.push({
              enabled: true,
              kind: mode === 'regex' ? 'regex' : 'plain',
              pattern: pattern,
              replacement: replacement,
              note: currentNote,
              when: when || undefined,
            });
          }
          return rules;
        }

        /* ------------------------------------------------------------------ *
         * 渲染
         * ------------------------------------------------------------------ */
        function currentLineDiag() {
          var line = state.analysis.lines[state.cursorLine - 1];
          return line && line.diagnostic ? line.diagnostic : null;
        }

        function renderEditor() {
          var total = state.analysis.totalLines;
          var vh = state.viewportHeight || 460;
          var visible = Math.ceil(vh / LINE_HEIGHT) + 2;
          var start = Math.max(0, Math.floor(state.scrollTop / LINE_HEIGHT) - OVERSCAN_LINES);
          var end = Math.min(total, start + visible + OVERSCAN_LINES * 2);
          var topSpacer = start * LINE_HEIGHT;
          var bottomSpacer = Math.max(0, (total - end) * LINE_HEIGHT);
          var queryLower = state.query.trim().toLowerCase();

          // 行号槽
          var gutter = $('gutterViewport');
          gutter.style.transform = 'translateY(-' + state.scrollTop + 'px)';
          var gFrag = document.createDocumentFragment();
          if (topSpacer > 0) {
            var gTop = document.createElement('div');
            gTop.style.height = topSpacer + 'px';
            gFrag.appendChild(gTop);
          }
          for (var i = start; i < end; i += 1) {
            var item = state.analysis.lines[i];
            if (!item) continue;
            var g = document.createElement('div');
            g.className = 'gutter-line';
            g.dataset.line = String(item.line);
            var diag = item.diagnostic;
            var isMatch = state.matchSet ? state.matchSet.has(item.line) : false;
            var isActive = state.cursorLine === item.line;
            if (diag && diag.severity === 'error') g.classList.add('is-error');
            else if (diag && diag.severity === 'warning') g.classList.add('is-warning');
            else if (isActive) g.classList.add('is-active');
            else if (isMatch) g.classList.add('is-match');
            if (diag) {
              g.title = diag.message;
              var dot = document.createElement('span');
              dot.className = 'gutter-dot ' + (diag.severity === 'error' ? 'error' : 'warning');
              g.appendChild(dot);
            }
            var num = document.createElement('span');
            num.textContent = String(item.line);
            g.appendChild(num);
            gFrag.appendChild(g);
          }
          if (bottomSpacer > 0) {
            var gBottom = document.createElement('div');
            gBottom.style.height = bottomSpacer + 'px';
            gFrag.appendChild(gBottom);
          }
          gutter.textContent = '';
          gutter.appendChild(gFrag);

          // 高亮层
          var backdrop = $('backdropInner');
          backdrop.style.transform = 'translate3d(-' + state.scrollLeft + 'px, -' + state.scrollTop + 'px, 0)';
          var bFrag = document.createDocumentFragment();
          if (topSpacer > 0) {
            var bTop = document.createElement('div');
            bTop.style.height = topSpacer + 'px';
            bFrag.appendChild(bTop);
          }
          for (var j = start; j < end; j += 1) {
            var row = state.analysis.lines[j];
            if (!row) continue;
            var div = document.createElement('div');
            div.className = 'code-row';
            var rDiag = row.diagnostic;
            var rIsMatch = state.matchSet ? state.matchSet.has(row.line) : false;
            var rIsCurrent = state.currentMatchLine === row.line;
            if (row.kind === 'section') div.classList.add('is-section');
            if (rDiag && rDiag.severity === 'error') div.classList.add('is-error');
            else if (rDiag && rDiag.severity === 'warning') div.classList.add('is-warning');
            else if (rIsCurrent) div.classList.add('is-current-match');
            else if (rIsMatch) div.classList.add('is-match');
            else if (state.cursorLine === row.line) div.classList.add('is-active');
            div.appendChild(renderTokens(row.tokens, queryLower));
            bFrag.appendChild(div);
          }
          if (bottomSpacer > 0) {
            var bBottom = document.createElement('div');
            bBottom.style.height = bottomSpacer + 'px';
            bFrag.appendChild(bBottom);
          }
          backdrop.textContent = '';
          backdrop.appendChild(bFrag);
        }

        function previewRows() {
          var queryLower = state.query.trim().toLowerCase();
          var out = [];
          state.analysis.lines.forEach(function (item) {
            if (item.kind === 'empty') return;
            if (queryLower && item.raw.toLowerCase().indexOf(queryLower) < 0) return;
            if (state.previewFilter === 'error') {
              if (!item.diagnostic) return;
            } else if (state.previewFilter === 'replace') {
              if (item.kind !== 'replace') return;
            } else if (state.previewFilter === 'plain') {
              if (item.matchMode !== 'plain') return;
            } else if (state.previewFilter === 'regex') {
              if (item.matchMode !== 'regex') return;
            } else if (state.previewFilter === 'section') {
              if (item.kind !== 'section' && item.kind !== 'comment') return;
            }
            out.push(item);
          });
          return out;
        }

        function renderPreview() {
          var stats = state.analysis.stats;
          var chips = [
            { id: 'all', label: '全部', count: stats.ruleCount },
            { id: 'replace', label: '替换', count: stats.replaceCount },
            { id: 'regex', label: '正则', count: stats.regexCount },
            { id: 'plain', label: '字面', count: stats.plainCount },
            { id: 'section', label: '分组', count: state.analysis.sections.length },
          ];
          if (state.analysis.diagnostics.length > 0) {
            chips.push({ id: 'error', label: '异常', count: state.analysis.diagnostics.length });
          }
          var chipHost = $('previewChips');
          chipHost.textContent = '';
          chips.forEach(function (c) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'chip' + (state.previewFilter === c.id ? ' active' : '');
            b.dataset.filter = c.id;
            var sp = document.createElement('span');
            sp.textContent = c.label;
            var sn = document.createElement('span');
            sn.className = 'n';
            sn.textContent = String(c.count);
            b.appendChild(sp);
            b.appendChild(sn);
            chipHost.appendChild(b);
          });

          var rows = previewRows();
          var shown = state.previewExpanded ? rows : rows.slice(0, PREVIEW_INITIAL_LIMIT);
          var host = $('previewList');
          host.textContent = '';

          if (shown.length === 0) {
            var empty = document.createElement('div');
            empty.className = 'preview-empty';
            empty.innerHTML =
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/></svg>';
            var t = document.createElement('span');
            t.textContent = state.query.trim() ? '没有匹配当前搜索词的规则' : '当前替换表暂无可预览规则';
            empty.appendChild(t);
            host.appendChild(empty);
            return;
          }

          shown.forEach(function (item) {
            if (item.kind === 'section') {
              var sb = document.createElement('button');
              sb.type = 'button';
              sb.className = 'preview-section';
              sb.dataset.line = String(item.line);
              var s1 = document.createElement('span');
              s1.textContent = item.sectionTitle || item.raw.trim();
              var s2 = document.createElement('span');
              s2.textContent = 'L' + item.line;
              sb.appendChild(s1);
              sb.appendChild(s2);
              host.appendChild(sb);
              return;
            }
            if (item.kind === 'comment') {
              var cb = document.createElement('button');
              cb.type = 'button';
              cb.className = 'preview-comment';
              cb.dataset.line = String(item.line);
              var c1 = document.createElement('span');
              c1.textContent = item.raw.trim();
              c1.style.overflow = 'hidden';
              c1.style.textOverflow = 'ellipsis';
              c1.style.whiteSpace = 'nowrap';
              var c2 = document.createElement('span');
              c2.textContent = 'L' + item.line;
              c2.style.fontFamily = 'var(--font-mono)';
              cb.appendChild(c1);
              cb.appendChild(c2);
              host.appendChild(cb);
              return;
            }

            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'preview-row';
            row.dataset.line = String(item.line);
            if (state.cursorLine === item.line) row.classList.add('is-active');
            if (item.diagnostic && item.diagnostic.severity === 'error') row.classList.add('is-error');

            var ln = document.createElement('span');
            ln.className = 'ln';
            ln.textContent = String(item.line);

            var body = document.createElement('div');
            body.className = 'body';

            var head = document.createElement('div');
            head.className = 'line-io';
            var mb = matchBadge(item.matchMode);
            // 用 span 而不是 button：外层 row 本身就是 <button>，嵌套按钮是非法 HTML
            var bEl = document.createElement('span');
            bEl.className = 'badge mode-toggle ' + mb.cls;
            bEl.textContent = mb.label;
            bEl.title = mb.title;
            bEl.dataset.line = String(item.line);
            bEl.dataset.mode = item.matchMode;
            head.appendChild(bEl);

            var pat = document.createElement('span');
            pat.className = 'pat';
            pat.textContent = item.pattern || '';
            head.appendChild(pat);

            if (item.kind === 'replace') {
              var arrow = document.createElement('span');
              arrow.className = 'arrow';
              arrow.textContent = '→';
              head.appendChild(arrow);
              var rep = document.createElement('span');
              var repText = (item.replacement || '').replace(/^\s+/, '');
              if (repText.length === 0) {
                rep.className = 'rep empty';
                rep.textContent = '(置空，命中即删除)';
              } else {
                rep.className = 'rep';
                rep.textContent = repText;
              }
              head.appendChild(rep);
              if (item.hasTrailingSpace) {
                var ts = document.createElement('span');
                ts.className = 'badge accent';
                ts.textContent = '尾空格';
                ts.title = '替换结果保留了末尾空格';
                head.appendChild(ts);
              }
            }
            body.appendChild(head);

            if (item.diagnostic) {
              var dEl = document.createElement('div');
              dEl.className = 'diag ' + item.diagnostic.severity;
              dEl.textContent = item.diagnostic.message;
              body.appendChild(dEl);
            }

            row.appendChild(ln);
            row.appendChild(body);
            host.appendChild(row);
          });

          if (!state.previewExpanded && rows.length > PREVIEW_INITIAL_LIMIT) {
            var more = document.createElement('div');
            more.style.textAlign = 'center';
            more.style.paddingTop = '4px';
            var mb = document.createElement('button');
            mb.type = 'button';
            mb.className = 'btn sm';
            mb.id = 'previewMore';
            mb.textContent = '展开剩余 ' + (rows.length - PREVIEW_INITIAL_LIMIT) + ' 项';
            more.appendChild(mb);
            host.appendChild(more);
          }
        }

        function renderOutline() {
          var host = $('outlinePop');
          host.textContent = '';
          var secs = state.analysis.sections;
          $('outlineCount').textContent = String(secs.length);
          if (secs.length === 0) {
            var none = document.createElement('div');
            none.className = 'pop-head';
            none.textContent = '暂无分组标题';
            host.appendChild(none);
            return;
          }
          var head = document.createElement('div');
          head.className = 'pop-head';
          head.textContent = '点击分组快速定位';
          host.appendChild(head);
          secs.forEach(function (sec) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'pop-item';
            b.dataset.line = String(sec.line);
            var s = document.createElement('span');
            s.className = 'truncate';
            s.textContent = sec.title;
            var m = document.createElement('span');
            m.className = 'meta';
            m.textContent = 'L' + sec.line + (sec.count > 0 ? ' · ' + sec.count : '');
            b.appendChild(s);
            b.appendChild(m);
            host.appendChild(b);
          });
        }

        function renderStatus() {
          var stats = state.analysis.stats;
          var diag = currentLineDiag();
          var diagEl = $('statusDiag');
          if (diag) {
            diagEl.className = '';
            diagEl.textContent = '第 ' + state.cursorLine + ' 行：' + diag.message;
            diagEl.style.color = diag.severity === 'error' ? 'var(--status-err)' : 'var(--status-warn)';
          } else {
            diagEl.className = 'hidden';
          }
          $('statusStats').textContent =
            '有效规则 ' + stats.ruleCount + ' · 注释 ' + stats.commentCount +
            '（匹配：正则 ' + stats.regexCount + ' / 字面 ' + stats.plainCount + '）';
          $('statusCursor').textContent = '行 ' + state.cursorLine + ', 列 ' + state.cursorCol;
          $('ruleCount').textContent = String(stats.ruleCount);

          var errCount = 0;
          state.analysis.diagnostics.forEach(function (d) {
            if (d.severity === 'error') errCount += 1;
          });
          var warnCount = state.analysis.diagnostics.length - errCount;
          var btn = $('diagBtn');
          if (state.analysis.diagnostics.length > 0) {
            btn.classList.remove('hidden');
            btn.textContent = errCount > 0 ? errCount + ' 处语法错误' : warnCount + ' 处提醒';
            btn.style.background = errCount > 0 ? 'var(--status-err-soft)' : 'var(--status-warn-soft)';
            btn.style.color = errCount > 0 ? 'var(--status-err)' : 'var(--status-warn)';
            btn.style.borderColor = 'transparent';
            btn.title = state.analysis.diagnostics[0].message;
          } else {
            btn.classList.remove('hidden');
            btn.textContent = '语法正常';
            btn.style.background = 'transparent';
            btn.style.color = 'var(--status-ok)';
            btn.style.borderColor = 'transparent';
            btn.title = '当前替换表语法检查通过';
            btn.disabled = true;
          }

          $('dirtyTag').classList.toggle('hidden', state.text === state.savedText);
        }

        function renderAll() {
          state.analysis = analyze(state.text, modesForText(state.text, state.kinds));
          var queryLower = state.query.trim().toLowerCase();
          state.matches = [];
          if (queryLower) {
            state.analysis.lines.forEach(function (l) {
              if (l.kind !== 'empty' && l.raw.toLowerCase().indexOf(queryLower) >= 0) state.matches.push(l.line);
            });
          }
          state.matchSet = state.matches.length ? new Set(state.matches) : null;
          if (state.matches.length > 0) {
            state.matchCursor = state.matchCursor % state.matches.length;
            state.currentMatchLine = state.matches[state.matchCursor];
          } else {
            state.currentMatchLine = null;
          }
          renderEditor();
          renderPreview();
          renderOutline();
          renderStatus();
          renderSearchState();
          reportHeight();
        }

        function renderSearchState() {
          var has = !!state.query;
          $('searchCount').classList.toggle('hidden', !has);
          $('searchPrev').classList.toggle('hidden', !has);
          $('searchNext').classList.toggle('hidden', !has);
          $('searchClear').classList.toggle('hidden', !has);
          $('searchCount').textContent = state.matches.length
            ? (state.matches.length ? (state.matchCursor + 1) + '/' + state.matches.length : '0')
            : '0';
          $('searchPrev').disabled = state.matches.length === 0;
          $('searchNext').disabled = state.matches.length === 0;
        }

        /* ------------------------------------------------------------------ *
         * 视图与光标
         * ------------------------------------------------------------------ */
        function setView(view) {
          if (['code', 'split', 'preview', 'scope'].indexOf(view) < 0) view = 'code';
          state.view = view;
          savePref('view', view);
          Array.prototype.forEach.call(root.querySelectorAll('.segmented button'), function (b) {
            b.classList.toggle('active', b.dataset.view === view);
          });
          var main = $('wbMain');
          var codeShell = $('codeShell');
          var previewPane = $('previewPane');
          var scopePane = $('scopePane');

          codeShell.classList.toggle('hidden', view === 'preview' || view === 'scope');
          previewPane.classList.toggle('hidden', view === 'code' || view === 'scope');
          scopePane.classList.toggle('hidden', view !== 'scope');
          main.classList.toggle('split', view === 'split');
          $('previewHint').classList.toggle('hidden', view !== 'preview');
          var snippetBar = $('snippetBar');
          if (snippetBar) snippetBar.classList.toggle('hidden', view === 'scope');
          if (view === 'code' || view === 'split') {
            requestAnimationFrame(measureViewport);
          }
          reportHeight();
        }

        function measureViewport() {
          var stage = $('stage');
          if (stage && stage.clientHeight > 0) {
            state.viewportHeight = stage.clientHeight;
            renderEditor();
          }
        }

        function lineOffsets(text, lineNumber) {
          var lines = text.split('\n');
          var safe = Math.max(1, Math.min(lineNumber, lines.length));
          var start = 0;
          for (var i = 0; i < safe - 1; i += 1) start += lines[i].length + 1;
          return { start: start, end: start + (lines[safe - 1] || '').length };
        }

        function jumpToLine(lineNumber, opts) {
          var target = Math.max(1, Math.min(lineNumber, Math.max(1, state.analysis.totalLines)));
          if (state.view === 'preview' || state.view === 'scope') setView('code');
          requestAnimationFrame(function () {
            var area = $('codeArea');
            if (!area) return;
            var off = lineOffsets(state.text, target);
            var targetScroll = Math.max(0, (target - 1) * LINE_HEIGHT - Math.floor(state.viewportHeight * 0.32));
            area.scrollTop = targetScroll;
            state.scrollTop = targetScroll;
            if (!opts || opts.focusEditor !== false) area.focus();
            area.setSelectionRange(off.start, opts && opts.selectLine ? off.end : off.start);
            state.cursorLine = target;
            state.cursorCol = 1;
            renderEditor();
            renderStatus();
          });
        }

        function syncCursor(area) {
          if (!area) return;
          var pos = area.selectionStart || 0;
          state.selStart = area.selectionStart || 0;
          state.selEnd = area.selectionEnd || pos;
          var before = area.value.slice(0, pos);
          var lastNl = before.lastIndexOf('\n');
          state.cursorLine = before.split('\n').length;
          state.cursorCol = pos - lastNl;
          renderEditor();
          renderStatus();
        }

        function stepSearch(delta) {
          if (state.matches.length === 0) return;
          state.matchCursor = (state.matchCursor + delta + state.matches.length) % state.matches.length;
          var line = state.matches[state.matchCursor];
          state.currentMatchLine = line;
          jumpToLine(line, { selectLine: true, focusEditor: false });
          renderSearchState();
        }

        function jumpNextDiagnostic() {
          var diags = state.analysis.diagnostics;
          if (!diags.length) return;
          var idx = state.diagCursor % diags.length;
          var target = diags[idx];
          state.diagCursor = (idx + 1) % diags.length;
          jumpToLine(target.line, { selectLine: true });
        }

        /* ------------------------------------------------------------------ *
         * 快捷片段 / 符号板
         * ------------------------------------------------------------------ */
        var SNIPPET_GROUPS = [
          {
            id: 'rule',
            label: '规则骨架',
            items: [
              { label: '替换规则', tpl: '原始片段 => 替换片段', ss: 0, se: 4 },
              { label: '正则规则', tpl: '(?i)正则模式(.*) => 替换${1}', ss: 0, se: 4, tone: 'regex', mode: 'regex' },
              { label: '捕获组包裹', tpl: '(.*)片段(.*) => ${1}替换${2}', ss: 0, se: 4, tone: 'regex', mode: 'regex' },
              { label: '删除片段', tpl: '要删除的片段 => ', ss: 0, se: 6, tone: 'danger' },
              { label: '分组标题', tpl: '============= 分组名称 =============', ss: 15, se: 19 },
              { label: '注释行', tpl: '# 说明文字', ss: 2, se: 6 },
              { label: '变量替换', tpl: '原始片段 => {{title}}', ss: 0, se: 4 },
              { label: '条件规则', tpl: '原始片段 => 替换片段 @@ src:2Audio', ss: 0, se: 4 },
              { label: '组合条件', tpl: '原始片段 => 替换片段 @@ src:2Audio && !dst:Remux', ss: 0, se: 4 },
            ],
          },
          {
            id: 'vars',
            label: '宿主变量',
            items: [
              // 这些变量由宿主 rename_dict 提供，只有在「替换片段」一侧才有意义。
              // 预览时 {{org_string}} 取面板填的源文件名，实跑时取整理源文件名。
              { label: '{{org_string}} 源文件名', tpl: '{{org_string}}', ss: 2, se: 12 },
              { label: '{{wordRewrittenName}} 改写后名', tpl: '{{wordRewrittenName}}', ss: 2, se: 20 },
              { label: '{{title}} 标题', tpl: '{{title}}', ss: 2, se: 7 },
              { label: '{{en_title}} 英文标题', tpl: '{{en_title}}', ss: 2, se: 10 },
              { label: '{{original_title}} 原始标题', tpl: '{{original_title}}', ss: 2, se: 16 },
              { label: '{{year}} 年份', tpl: '{{year}}', ss: 2, se: 6 },
              { label: '{{category}} 分类', tpl: '{{category}}', ss: 2, se: 10 },
              { label: '{{season}} 季（数字）', tpl: '{{season}}', ss: 2, se: 8 },
              { label: '{{episode}} 集（数字）', tpl: '{{episode}}', ss: 2, se: 9 },
              { label: '{{tmdbid}} TMDB', tpl: '{{tmdbid}}', ss: 2, se: 8 },
              { label: '{{customization}} 定制词', tpl: '{{customization}}', ss: 2, se: 15 },
              { label: '{{releaseGroup}} 压制组', tpl: '{{releaseGroup}}', ss: 2, se: 14 },
              { label: '{{videoFormat}} 分辨率', tpl: '{{videoFormat}}', ss: 2, se: 13 },
              { label: '{{videoCodec}} 视频编码', tpl: '{{videoCodec}}', ss: 2, se: 12 },
              { label: '{{audioCodec}} 音频编码', tpl: '{{audioCodec}}', ss: 2, se: 12 },
              { label: '{{resourceType}} 资源类型', tpl: '{{resourceType}}', ss: 2, se: 14 },
              { label: '{{fileExt}} 扩展名', tpl: '{{fileExt}}', ss: 2, se: 9 },
              { label: '{{name}} 识别名', tpl: '{{name}}', ss: 2, se: 6 },
            ],
          },
          {
            id: 'capture',
            label: '捕获组',
            items: [
              { label: '${1}', tpl: '${1}', ss: 0, se: 4, tone: 'regex' },
              { label: '${2}', tpl: '${2}', ss: 0, se: 4, tone: 'regex' },
              { label: '${3}', tpl: '${3}', ss: 0, se: 4, tone: 'regex' },
              { label: '${0} 整体', tpl: '${0}', ss: 0, se: 4, tone: 'regex' },
              { label: '(.*) 贪婪', tpl: '(.*)', ss: 0, se: 4, tone: 'regex' },
              { label: '(.*?) 懒惰', tpl: '(.*?)', ss: 0, se: 5, tone: 'regex' },
              { label: '分组 ( )', tpl: '()', ss: 1, se: 1, tone: 'regex' },
              { label: '命名组', tpl: '(?P<name>.*)', ss: 5, se: 9, tone: 'regex' },
            ],
          },
          {
            id: 'regex',
            label: '正则语法',
            items: [
              { label: '或 |', tpl: '|', ss: 0, se: 0, tone: 'regex' },
              { label: '可选 ?', tpl: '?', ss: 0, se: 0, tone: 'regex' },
              { label: '重复 *', tpl: '*', ss: 0, se: 0, tone: 'regex' },
              { label: '至少 +', tpl: '+', ss: 0, se: 0, tone: 'regex' },
              { label: '次数 {n,m}', tpl: '{1,3}', ss: 1, se: 4, tone: 'regex' },
              { label: '字符集 [ ]', tpl: '[]', ss: 1, se: 1, tone: 'regex' },
              { label: '非字符 [^ ]', tpl: '[^]', ss: 2, se: 2, tone: 'regex' },
              { label: '行首 ^', tpl: '^', ss: 0, se: 0, tone: 'regex' },
              { label: '行尾 $', tpl: '$', ss: 0, se: 0, tone: 'regex' },
              { label: '不区分大小写', tpl: '(?i)', ss: 4, se: 4, tone: 'regex' },
              { label: '负向环视', tpl: '(?!不合规内容)', ss: 3, se: 8, tone: 'regex' },
            ],
          },
          {
            id: 'symbol',
            label: '分隔符号',
            items: [
              { label: '. 点', tpl: '.', ss: 0, se: 0 },
              { label: '@ 艾特', tpl: '@', ss: 0, se: 0 },
              { label: '& 与', tpl: '&', ss: 0, se: 0 },
              { label: '- 连字符', tpl: '-', ss: 0, se: 0 },
              { label: '_ 下划线', tpl: '_', ss: 0, se: 0 },
              { label: '／ 全角斜杠', tpl: '／', ss: 0, se: 0 },
              { label: '/ 斜杠', tpl: '/', ss: 0, se: 0 },
              { label: '【 】', tpl: '【】', ss: 1, se: 1 },
              { label: '[ ]', tpl: '[]', ss: 1, se: 1 },
              { label: '( )', tpl: '()', ss: 1, se: 1 },
              { label: '　　空格', tpl: ' ', ss: 0, se: 0 },
              { label: '→ => 箭头', tpl: ' => ', ss: 0, se: 0 },
            ],
          },
          {
            id: 'tail',
            label: '扩展名 / 标记',
            items: [
              { label: '.mkv', tpl: '.mkv', ss: 0, se: 0 },
              { label: '.mp4', tpl: '.mp4', ss: 0, se: 0 },
              { label: '.ass', tpl: '.ass', ss: 0, se: 0 },
              { label: '.srt', tpl: '.srt', ss: 0, se: 0 },
              { label: '1080p', tpl: '1080p', ss: 0, se: 0 },
              { label: '2160p', tpl: '2160p', ss: 0, se: 0 },
              { label: 'WEB-DL', tpl: 'WEB-DL', ss: 0, se: 0 },
              { label: 'BDRip', tpl: 'BDRip', ss: 0, se: 0 },
              { label: 'x265', tpl: 'x265', ss: 0, se: 0 },
              { label: 'x264', tpl: 'x264', ss: 0, se: 0 },
              { label: 'Remux', tpl: 'Remux', ss: 0, se: 0 },
              { label: '简繁内封', tpl: '简繁内封', ss: 0, se: 4 },
              { label: '简繁日内封', tpl: '简繁日内封', ss: 0, se: 5 },
              { label: '简体内嵌', tpl: '简体内嵌', ss: 0, se: 4 },
              { label: '繁体内嵌', tpl: '繁体内嵌', ss: 0, se: 4 },
            ],
          },
        ];

        /* ------------------------------------------------------------------ *
         * 界面偏好：快捷片段折叠 / 片段分类 / 视图模式
         * ------------------------------------------------------------------ *
         * official、verified 走 Shadow DOM（同源），localStorage 同步读写，零延迟。
         * community 面板跑在 sandbox="allow-scripts allow-forms" 的 iframe 里（无
         * allow-same-origin ⇒ opaque origin），window.localStorage 直接抛
         * SecurityError，所以退到插件自己的 /prefs（宿主 KV）异步持久化。
         */
        var PREF_PREFIX = 'nr.panel.';
        var prefsCache = {};
        var prefsSyncTimer = null;
        var prefsSyncing = false;
        // 启动期（读偏好 → 首次 setView）不允许回写，否则会把远端/上一次的值覆盖成默认值
        var prefsBooting = true;

        function readPref(key, fallback) {
          try {
            var raw = window.localStorage.getItem(PREF_PREFIX + key);
            if (raw !== null && raw !== '') return JSON.parse(raw);
          } catch (_) {}
          if (Object.prototype.hasOwnProperty.call(prefsCache, key)) return prefsCache[key];
          return fallback;
        }

        function savePref(key, val) {
          prefsCache[key] = val;
          if (prefsSyncing || prefsBooting) return;
          try {
            window.localStorage.setItem(PREF_PREFIX + key, JSON.stringify(val));
          } catch (_) {}
          if (prefsSyncTimer) clearTimeout(prefsSyncTimer);
          prefsSyncTimer = setTimeout(function () {
            prefsSyncTimer = null;
            api('POST', '/prefs', { prefs: prefsCache }).catch(function () {});
          }, 400);
        }

        function hasLocalStorage() {
          try {
            window.localStorage.setItem(PREF_PREFIX + '__probe', '1');
            window.localStorage.removeItem(PREF_PREFIX + '__probe');
            return true;
          } catch (_) {
            return false;
          }
        }

        // community/iframe：localStorage 不可用时，把上次的偏好转成后续动作回放一遍
        function initPrefs() {
          if (hasLocalStorage()) {
            prefsBooting = false;
            return;
          }
          api('GET', '/prefs')
            .then(function (res) {
              var p = (res && res.data && res.data.prefs) || null;
              if (!p || typeof p !== 'object') return;
              prefsSyncing = true;
              try {
                if (typeof p.collapsed === 'boolean' && p.collapsed !== SNIPPET_STATE.collapsed) {
                  SNIPPET_STATE.collapsed = p.collapsed;
                  var t = $('snippetToggle');
                  if (t) t.textContent = p.collapsed ? '展开' : '收起';
                  renderSnippetBody();
                }
                if (typeof p.group === 'string' && p.group !== SNIPPET_STATE.group) {
                  var known = false;
                  SNIPPET_GROUPS.forEach(function (g) {
                    if (g.id === p.group) known = true;
                  });
                  if (known) {
                    SNIPPET_STATE.group = p.group;
                    renderSnippetCats();
                    renderSnippetBody();
                  }
                }
                if (typeof p.view === 'string' && p.view !== state.view) setView(p.view);
              } finally {
                prefsSyncing = false;
                prefsBooting = false;
              }
            })
            .catch(function () {
              prefsBooting = false;
            });
        }

        var SNIPPET_STATE = {
          group: readPref('group', 'rule'),
          collapsed: readPref('collapsed', NARROW),
        };

        function renderSnippetCats() {
          var host = $('snippetCats');
          if (!host) return;
          host.textContent = '';
          SNIPPET_GROUPS.forEach(function (g) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = g.label + ' ' + g.items.length;
            b.classList.toggle('active', g.id === SNIPPET_STATE.group);
            b.addEventListener('click', function (e) {
              e.stopPropagation();
              SNIPPET_STATE.group = g.id;
              savePref('group', g.id);
              renderSnippetCats();
              renderSnippetBody();
            });
            host.appendChild(b);
          });
        }

        function renderSnippetBody() {
          var host = $('snippetBody');
          if (!host) return;
          host.textContent = '';
          host.classList.toggle('collapsed', SNIPPET_STATE.collapsed);
          var group = null;
          SNIPPET_GROUPS.forEach(function (g) { if (g.id === SNIPPET_STATE.group) group = g; });
          if (!group) return;
          group.items.forEach(function (sn) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'snip' + (sn.tone === 'regex' ? ' regex' : '') + (sn.tone === 'danger' ? ' danger' : '');
            b.title = sn.tpl + '\n点击插入到光标处';
            var lab = document.createElement('span');
            lab.className = 'snip-label';
            lab.textContent = sn.label;
            b.appendChild(lab);
            if (sn.tpl !== sn.label && sn.tpl.trim() !== '') {
              var sep = document.createElement('span');
              sep.className = 'snip-sep';
              sep.textContent = '·';
              b.appendChild(sep);
              var code = document.createElement('span');
              code.textContent = sn.tpl.length > 26 ? sn.tpl.slice(0, 26) + '…' : sn.tpl;
              b.appendChild(code);
            }
            b.addEventListener('click', function () { insertSnippet(sn.tpl, sn.ss, sn.se, sn.mode); });
            // 阻止按下时把焦点从编辑器抢走，否则插入点会丢
            b.addEventListener('mousedown', function (e) { e.preventDefault(); });
            host.appendChild(b);
          });
        }

        // ── 面板高度可调 ─────────────────────────────────────────────
        // 宿主把面板塞进内容区，桌面上固定 clamp(520px,76vh,880px) 常常不够：
        // 规则一多就得来回滚整页，而「工具 → 自定义词表」的弹窗是定高 + 内部滚动。
        // 这里给 workbench 底边挂一个把手，拖动改高度并记住；双击恢复自适应。
        var WB_HEIGHT_KEY = 'nr.panel.height';

        function setWorkbenchHeight(px) {
          var wb = root.querySelector('.workbench');
          if (!wb) return 0;
          var h = Math.round(px);
          var max = Math.round((window.innerHeight || 900) * 1.8);
          h = Math.max(280, Math.min(h, Math.max(520, max)));
          root.style.setProperty('--nr-wb-h', h + 'px');
          return h;
        }

        function initWorkbenchResize() {
          var wb = root.querySelector('.workbench');
          if (!wb || !wb.parentNode) return;

          var handle = root.querySelector('#wbResize');
          if (!handle) {
            handle = document.createElement('div');
            handle.className = 'wb-resize';
            handle.id = 'wbResize';
            handle.setAttribute('role', 'separator');
            handle.setAttribute('aria-label', '拖动调整词表高度，双击恢复自适应');
            handle.title = '拖动调整高度，双击恢复自适应';
            wb.parentNode.insertBefore(handle, wb.nextSibling);
          }

          // 恢复上次高度（community iframe 的 opaque origin 下 localStorage 会抛，
          // 所以整段都包在 try 里，失败就退回 CSS 的自适应高度）
          try {
            var saved = parseInt(window.localStorage.getItem(WB_HEIGHT_KEY) || '0', 10);
            if (saved > 0) setWorkbenchHeight(saved);
          } catch (_) {}

          var dragging = false;
          var startY = 0;
          var startH = 0;

          handle.addEventListener('pointerdown', function (e) {
            dragging = true;
            startY = e.clientY;
            startH = wb.getBoundingClientRect().height;
            handle.classList.add('is-dragging');
            try { handle.setPointerCapture(e.pointerId); } catch (_) {}
            e.preventDefault();
          });

          handle.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            setWorkbenchHeight(startH + (e.clientY - startY));
            reportHeight();
          });

          function endDrag(e) {
            if (!dragging) return;
            dragging = false;
            handle.classList.remove('is-dragging');
            try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
            var applied = root.style.getPropertyValue('--nr-wb-h');
            try {
              if (applied) window.localStorage.setItem(WB_HEIGHT_KEY, String(parseInt(applied, 10)));
            } catch (_) {}
          }

          handle.addEventListener('pointerup', endDrag);
          handle.addEventListener('pointercancel', endDrag);

          handle.addEventListener('dblclick', function () {
            root.style.removeProperty('--nr-wb-h');
            try { window.localStorage.removeItem(WB_HEIGHT_KEY); } catch (_) {}
            reportHeight();
          });

          // 键盘可达：上下方向键微调，Home 恢复自适应
          handle.setAttribute('tabindex', '0');
          handle.addEventListener('keydown', function (e) {
            var cur = Math.round(wb.getBoundingClientRect().height);
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              setWorkbenchHeight(cur + (e.key === 'ArrowDown' ? 24 : -24));
              reportHeight();
              e.preventDefault();
            } else if (e.key === 'Home') {
              root.style.removeProperty('--nr-wb-h');
              reportHeight();
              e.preventDefault();
            }
          });
        }

        function initSnippetBar() {
          renderSnippetCats();
          renderSnippetBody();
          var toggle = $('snippetToggle');
          if (toggle) {
            toggle.textContent = SNIPPET_STATE.collapsed ? '展开' : '收起';
            toggle.addEventListener('click', function () {
              SNIPPET_STATE.collapsed = !SNIPPET_STATE.collapsed;
              toggle.textContent = SNIPPET_STATE.collapsed ? '展开' : '收起';
              savePref('collapsed', SNIPPET_STATE.collapsed);
              renderSnippetBody();
              reportHeight();
            });
          }
        }

        /* ------------------------------------------------------------------ *
         * 编辑动作
         * ------------------------------------------------------------------ */
        function applyText(next) {
          state.text = next;
          var area = $('codeArea');
          if (area.value !== next) {
            var keepStart = state.selStart;
            var keepEnd = state.selEnd;
            if (keepStart > next.length) keepStart = next.length;
            if (keepEnd > next.length) keepEnd = next.length;
            if (keepEnd < keepStart) keepEnd = keepStart;
            area.value = next;
            state.selStart = keepStart;
            state.selEnd = keepEnd;
          }
          renderAll();
        }

        function insertSnippet(template, selectStart, selectEnd, mode) {
          var area = $('codeArea');
          var value = state.text;
          // 插入点来源优先级：
          //   1) 记忆选区（selectionchange / keyup / click 都会记账）——点片段按钮后焦点已移走，仍可靠
          //   2) 实时选区——没有记忆值时兜底
          //   3) 文本末尾
          var start = (typeof state.selStart === 'number') ? state.selStart : -1;
          var end = (typeof state.selEnd === 'number') ? state.selEnd : start;
          if (start < 0 && area) {
            start = area.selectionStart;
            end = area.selectionEnd;
          }
          if (start < 0) start = value.length;
          if (start < 0) start = 0;
          if (end < start) end = start;
          if (start > value.length) start = value.length;
          if (end > value.length) end = value.length;

          var lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
          var lineEndIdx = value.indexOf('\n', start);
          var lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
          var lineText = value.slice(lineStart, lineEnd);
          var lineEmpty = lineText.trim() === '';
          var nextValue;
          var insertOffset;
          var caretStart = selectStart || 0;
          var caretEnd = (typeof selectEnd === 'number') ? selectEnd : caretStart;

          if (end > start) {
            // 有选区 → 原位覆盖选区
            nextValue = value.slice(0, start) + template + value.slice(end);
            insertOffset = start;
          } else if (lineEmpty) {
            // 光标在空行：把模板当作这一行的内容写进去（原空行被占用，不留双空行）
            // 若该空行是文件末尾的新空行（后面没有 \n），补一个换行保证结构完整
            var tail = value.slice(lineEnd);
            nextValue = value.slice(0, lineStart) + template + tail;
            insertOffset = lineStart;
          } else {
            // 行内有内容且无选区 → 插到光标处
            nextValue = value.slice(0, start) + template + value.slice(start);
            insertOffset = start;
          }
          applyText(nextValue);
          // 片段本身就是一条完整正则规则时（「正则规则」「捕获组包裹」模板），
          // 顺手把插入行的匹配方式定成正则。否则用户插了正则模板、类型还停在字面，
          // 规则入库后按字面量匹配，永不命中 —— 线上 FROGE 规则就是这么失效的。
          // 只有「整行模板」才带 mode；片段库里的 `(.*)`、`|` 这类语法碎片不改类型，
          // 它们只是往已有规则里补字符。
          if (mode) {
            var ln = nextValue.slice(0, insertOffset).split('\n').length;
            if (setLineMatchMode(ln, mode)) renderAll();
          }
          requestAnimationFrame(function () {
            var a = $('codeArea');
            if (!a) return;
            a.focus();
            a.setSelectionRange(insertOffset + caretStart, insertOffset + caretEnd);
            state.selStart = a.selectionStart;
            state.selEnd = a.selectionEnd;
            syncCursor(a);
          });
        }

        function handleKeyDown(e) {
          var area = e.currentTarget;
          var mod = e.metaKey || e.ctrlKey;

          if (mod && e.key.toLowerCase() === 'f') {
            e.preventDefault();
            $('searchInput').focus();
            $('searchInput').select();
            return;
          }
          if (mod && e.key.toLowerCase() === 's') {
            e.preventDefault();
            save();
            return;
          }
          if (mod && e.key === '/') {
            e.preventDefault();
            var start = area.selectionStart || 0;
            var end = area.selectionEnd || start;
            var blockStart = state.text.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
            var blockEndIdx = state.text.indexOf('\n', end);
            var blockEnd = blockEndIdx === -1 ? state.text.length : blockEndIdx;
            var selected = state.text.slice(blockStart, blockEnd).split('\n');
            var nonEmpty = selected.filter(function (l) { return l.trim().length > 0; });
            var allCommented = nonEmpty.length > 0 && nonEmpty.every(function (l) { return l.trimStart().charAt(0) === '#'; });
            var transformed = selected.map(function (line) {
              if (!line.trim()) return line;
              if (allCommented) return line.replace(/^(\s*)#\s?/, '$1');
              return '# ' + line;
            }).join('\n');
            var nextText = state.text.slice(0, blockStart) + transformed + state.text.slice(blockEnd);
            applyText(nextText);
            requestAnimationFrame(function () {
              var a = $('codeArea');
              a.focus();
              a.setSelectionRange(blockStart, blockStart + transformed.length);
              syncCursor(a);
            });
            return;
          }
          if (mod && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            var s2 = area.selectionStart || 0;
            var ls2 = state.text.lastIndexOf('\n', Math.max(0, s2 - 1)) + 1;
            var le2Idx = state.text.indexOf('\n', s2);
            var le2 = le2Idx === -1 ? state.text.length : le2Idx;
            var lineText = state.text.slice(ls2, le2);
            var next2 = state.text.slice(0, le2) + '\n' + lineText + state.text.slice(le2);
            var pos2 = le2 + 1 + (s2 - ls2);
            applyText(next2);
            requestAnimationFrame(function () {
              var a = $('codeArea');
              a.focus();
              a.setSelectionRange(pos2, pos2);
              syncCursor(a);
            });
            return;
          }
          if (e.altKey && !mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault();
            var s3 = area.selectionStart || 0;
            var lines3 = state.text.split('\n');
            var idx3 = state.text.slice(0, s3).split('\n').length - 1;
            var swap3 = e.key === 'ArrowUp' ? idx3 - 1 : idx3 + 1;
            if (swap3 < 0 || swap3 >= lines3.length) return;
            var col3 = s3 - lineOffsets(state.text, idx3 + 1).start;
            var copy3 = lines3.slice();
            var tmp3 = copy3[idx3];
            copy3[idx3] = copy3[swap3];
            copy3[swap3] = tmp3;
            var next3 = copy3.join('\n');
            var tgt3 = lineOffsets(next3, swap3 + 1).start + Math.min(col3, copy3[swap3].length);
            applyText(next3);
            requestAnimationFrame(function () {
              var a = $('codeArea');
              a.focus();
              a.setSelectionRange(tgt3, tgt3);
              syncCursor(a);
            });
            return;
          }
          if (e.key === 'Tab') {
            e.preventDefault();
            var s4 = area.selectionStart || 0;
            var e4 = area.selectionEnd || s4;
            var next4 = state.text.slice(0, s4) + '  ' + state.text.slice(e4);
            applyText(next4);
            requestAnimationFrame(function () {
              var a = $('codeArea');
              a.focus();
              a.setSelectionRange(s4 + 2, s4 + 2);
              syncCursor(a);
            });
            return;
          }
          // ⌥R：把光标所在行（或选中覆盖的每一行）在「正则 / 字面」之间切换。
          // kind 是内容签名映射，改它就等于改这一行将来保存时的匹配方式。
          if (e.altKey && !mod && e.key.toLowerCase() === 'r') {
            e.preventDefault();
            toggleMatchModeForSelection(area);
          }
        }

        /**
         * 换掉某一行的匹配方式。target 为空则取反。
         * 当前值直接读 self.analysis —— 那已经是 modesForText 用完整签名算出来的结果，
         * 不必在这里重新拼 pattern/replacement/when。
         * 返回切换后的模式；该行不是规则行时返回 null。
         */
        function setLineMatchMode(lineNo, target) {
          var idx = lineNo - 1;
          var rows = (state.analysis && state.analysis.lines) || [];
          var row = rows[idx];
          if (!row || !row.matchMode) return null;
          var next = target || (row.matchMode === 'regex' ? 'plain' : 'regex');
          var sigs = lineSigs(row.raw || '');
          if (!sigs) return null;
          sigs.forEach(function (sig) { state.kinds.set(sig, next); });
          row.matchMode = next; // 让紧随其后的 renderAll 之前的状态也自洽
          return next;
        }

        function lineStarts(text) {
          var starts = [0];
          for (var i = 0; i < text.length; i += 1) {
            if (text.charCodeAt(i) === 10) starts.push(i + 1);
          }
          return starts;
        }

        function toggleMatchModeForSelection(area) {
          var start = area.selectionStart || 0;
          var end = area.selectionEnd || start;
          var starts = lineStarts(state.text);
          var firstLine = starts.length;
          var lastLine = 1;
          for (var j = 0; j < starts.length; j += 1) {
            var nextStart = j + 1 < starts.length ? starts[j + 1] - 1 : state.text.length + 1;
            if (start < nextStart) { firstLine = Math.min(firstLine, j + 1); }
            if (end < nextStart) { lastLine = Math.max(lastLine, j + 1); break; }
          }
          if (firstLine > lastLine) { firstLine = lastLine; }

          var changed = 0;
          var mode = null;
          for (var ln = firstLine; ln <= lastLine; ln += 1) {
            // 第一行按当前值取反，其余行跟随同一目标，避免区间内两种类型被翻成混杂
            var applied = setLineMatchMode(ln, mode);
            if (applied) {
              changed += 1;
              mode = applied;
            }
          }
          if (!changed) {
            toast('当前行不是规则行，无法切换匹配方式', 'warn');
            return;
          }
          renderAll();
          requestAnimationFrame(function () {
            var a = $('codeArea');
            if (!a) return;
            a.focus();
            a.setSelectionRange(start, end);
            syncCursor(a);
          });
          toast('匹配方式已切为「' + (mode === 'regex' ? '正则' : '字面') + '」' + (changed > 1 ? '，共 ' + changed + ' 行' : ''), 'ok');
        }

        /* ------------------------------------------------------------------ *
         * 保存 / 加载
         * ------------------------------------------------------------------ */
        function collectScope() {
          var mts = [];
          if ($('mtTv').checked) mts.push('tv');
          if ($('mtMovie').checked) mts.push('movie');
          return {
            enabled: $('enabledChk').checked,
            media_types: mts,
            categories: $('catInput').value.split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean),
            apply_to_companions: $('compChk').checked,
          };
        }

        function save() {
          var btn = $('saveBtn');
          btn.disabled = true;
          var rules = textToRules(state.text, state.kinds);
          var scope = collectScope();
          var body = {
            enabled: scope.enabled,
            media_types: scope.media_types,
            categories: scope.categories,
            apply_to_companions: scope.apply_to_companions,
            rules: rules,
          };
          api('POST', ACTION_BASE + '/config', body)
            .then(function () {
              state.savedText = state.text;
              state.rules = rules;
              state.cfg = body;
              // 保存后把本轮判定并入签名表，后续再打开面板时 kind 才稳定
              state.kinds = kindsFromRules(rules, state.kinds);
              $('ruleEnabledCount').textContent = String(rules.filter(function (r) { return r.enabled !== false; }).length);
              renderStatus();
              toast('已保存 ' + rules.length + ' 条规则', 'ok');
              refreshStats();
            })
            .catch(function (err) {
              toast('保存失败：' + err.message, 'err');
            })
            .finally(function () {
              btn.disabled = false;
            });
        }

        function refreshStats() {
          api('GET', ACTION_BASE + '/stats')
            .then(function (res) {
              var d = (res && res.data) || {};
              $('hitCount').textContent = String(d.hit_count || 0);
              if (typeof d.enabled === 'boolean') $('enabledChk').checked = d.enabled;
            })
            .catch(function () { /* 统计失败不打扰用户 */ });
        }

        function setState(ok, text) {
          var dot = $('stateDot');
          dot.className = 'dot ' + (ok ? 'on' : 'off');
          $('stateText').textContent = text;
        }

        function toBool(v, fallback) {
          if (typeof v === 'boolean') return v;
          return fallback;
        }

        function load() {
          Promise.all([
            api('GET', ACTION_BASE + '/config'),
            api('GET', ACTION_BASE + '/stats').catch(function () { return null; }),
          ])
            .then(function (res) {
              var cfg = (res[0] && res[0].data) || {};
              var rules = Array.isArray(cfg.rules) ? cfg.rules : [];
              state.cfg = cfg;
              state.rules = rules;
              var conv = rulesToText(rules);
              state.text = conv.text;
              state.savedText = conv.text;
              state.kinds = conv.kinds;

              $('codeArea').value = state.text;
              $('enabledChk').checked = toBool(cfg.enabled, false);
              var mts = Array.isArray(cfg.media_types) ? cfg.media_types : ['tv', 'movie'];
              $('mtTv').checked = mts.indexOf('tv') >= 0;
              $('mtMovie').checked = mts.indexOf('movie') >= 0;
              $('catInput').value = (Array.isArray(cfg.categories) ? cfg.categories : []).join(', ');
              $('compChk').checked = toBool(cfg.apply_to_companions, true);

              var stats = (res[1] && res[1].data) || {};
              $('hitCount').textContent = String(stats.hit_count || 0);
              $('ruleEnabledCount').textContent = String(rules.filter(function (r) { return r.enabled !== false; }).length);

              renderAll();
              setState(true, '已连接');
              measureViewport();
            })
            .catch(function (err) {
              setState(false, '加载失败');
              toast(err.message, 'err');
            });
        }

        /* ------------------------------------------------------------------ *
         * 预演
         * ------------------------------------------------------------------ */
        function runPreview() {
          var rel = $('pvRel').value.trim();
          var src = $('pvSrc').value.trim();
          if (!rel) {
            toast('请填写目标相对路径', 'err');
            return;
          }
          var btn = $('pvBtn');
          btn.disabled = true;
          api('POST', ACTION_BASE + '/preview', { rel_path: rel, source_name: src, companions: [] })
            .then(function (res) {
              var d = (res && res.data) || {};
              var box = $('pvResult');
              box.classList.remove('hidden');
              box.textContent = '';

              var head = document.createElement('div');
              head.className = 'head';
              var badge = document.createElement('span');
              badge.className = 'badge ' + (d.changed ? 'ok' : 'warn');
              badge.textContent = d.changed ? '命中，已改写' : '未命中，保持原样';
              head.appendChild(badge);
              if (typeof d.applied === 'number') {
                var applied = document.createElement('span');
                applied.className = 'badge neutral';
                applied.textContent = '生效 ' + d.applied + ' 条';
                head.appendChild(applied);
              }
              box.appendChild(head);

              var io = document.createElement('div');
              io.className = 'io';
              var lbl1 = document.createElement('span');
              lbl1.className = 'lbl';
              lbl1.textContent = '改写前';
              var v1 = document.createElement('span');
              v1.className = 'val before';
              v1.textContent = rel;
              io.appendChild(lbl1);
              io.appendChild(v1);
              var lbl2 = document.createElement('span');
              lbl2.className = 'lbl';
              lbl2.textContent = '改写后';
              var v2 = document.createElement('span');
              v2.className = 'val ' + (d.changed ? 'after' : 'same');
              v2.textContent = d.rel_path || '(空)';
              io.appendChild(lbl2);
              io.appendChild(v2);
              box.appendChild(io);

              reportHeight();
            })
            .catch(function (err) {
              toast('预演失败：' + err.message, 'err');
            })
            .finally(function () {
              btn.disabled = false;
            });
        }

        /* ------------------------------------------------------------------ *
         * 事件绑定
         * ------------------------------------------------------------------ */
        function bind() {
          el.area = $('codeArea');

          el.area.addEventListener('input', function (e) {
            state.text = e.currentTarget.value;
            renderAll();
            syncCursor(e.currentTarget);
          });
          el.area.addEventListener('scroll', function (e) {
            state.scrollTop = e.currentTarget.scrollTop;
            state.scrollLeft = e.currentTarget.scrollLeft;
            renderEditor();
          });
          el.area.addEventListener('keyup', function (e) { syncCursor(e.currentTarget); });
          el.area.addEventListener('click', function (e) { syncCursor(e.currentTarget); });
          el.area.addEventListener('select', function (e) { syncCursor(e.currentTarget); });
          el.area.addEventListener('focus', function (e) { syncCursor(e.currentTarget); });
          el.area.addEventListener('keydown', handleKeyDown);

          // 选区一有变化就记账，保证点击片段按钮时（焦点已移走）还能拿到正确的插入点
          document.addEventListener('selectionchange', function () {
            var a = el.area;
            if (!a || activeInScope() !== a) return;
            state.selStart = a.selectionStart || 0;
            state.selEnd = a.selectionEnd || state.selStart;
          });

          // 搜索
          $('searchInput').addEventListener('input', function (e) {
            state.query = e.target.value;
            state.matchCursor = 0;
            renderAll();
          });
          $('searchInput').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              stepSearch(e.shiftKey ? -1 : 1);
            } else if (e.key === 'Escape') {
              state.query = '';
              e.target.value = '';
              renderAll();
              el.area.focus();
            }
          });
          $('searchPrev').addEventListener('click', function () { stepSearch(-1); });
          $('searchNext').addEventListener('click', function () { stepSearch(1); });
          $('searchClear').addEventListener('click', function () {
            state.query = '';
            $('searchInput').value = '';
            renderAll();
          });

          // 目录 / 模板气泡
          /**
           * 气泡贴边纠正。
           *
           * .pop 是 position:absolute + left:0，从触发按钮左边向右展开；
           * 窄屏下「插入模板」按钮贴着右侧，300px 宽的浮层会直接顶出屏幕
           * （手机上看到的是被切掉一半的列表）。打开后量一次实际矩形，
           * 超出右侧就改成右对齐，改成右对齐后若又顶出左侧就回落成左对齐
           * 并把宽度收到可用宽度内。
           */
          function fitPop(pop) {
            pop.style.left = '';
            pop.style.right = '';
            pop.style.maxWidth = '';
            var bound = root.getBoundingClientRect();
            var r = pop.getBoundingClientRect();
            if (r.right > bound.right - 8) {
              pop.style.left = 'auto';
              pop.style.right = '0';
              r = pop.getBoundingClientRect();
            }
            if (r.left < bound.left + 8) {
              pop.style.left = '0';
              pop.style.right = 'auto';
              pop.style.maxWidth = Math.max(160, Math.floor(bound.width - 16)) + 'px';
            }
          }

          function togglePop(popId, build) {
            var pop = $(popId);
            var willOpen = pop.classList.contains('hidden');
            root.querySelectorAll('.pop').forEach(function (p) { p.classList.add('hidden'); });
            if (willOpen) {
              build();
              pop.classList.remove('hidden');
              fitPop(pop);
            }
          }
          $('outlineBtn').addEventListener('click', function (e) {
            e.stopPropagation();
            togglePop('outlinePop', renderOutline);
          });
          $('insertBtn').addEventListener('click', function (e) {
            e.stopPropagation();
            togglePop('insertPop', function () {
              var host = $('insertPop');
              host.textContent = '';
              var head = document.createElement('div');
              head.className = 'pop-head';
              head.textContent = '在当前行插入标准语法';
              host.appendChild(head);
              [
                { label: '替换规则', desc: '原始片段 => 替换片段（字面）', tpl: '原始片段 => 替换片段', ss: 0, se: 4 },
                { label: '正则规则', desc: '插入后把该行类型切成「正则」', tpl: '(?i)正则模式(.*) => 替换${1}', ss: 0, se: 4 },
                { label: '删除片段', desc: '右值留空，命中即从文件名中抹除', tpl: '要删除的片段 => ', ss: 0, se: 6 },
                { label: '分组标题', desc: '为替换表划分章节，支持目录快跳', tpl: '============= 分组名称 =============', ss: 15, se: 19 },
              ].forEach(function (sn) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'pop-item';
                b.style.flexDirection = 'column';
                b.style.alignItems = 'flex-start';
                var t = document.createElement('span');
                t.className = 'truncate';
                t.textContent = sn.label;
                var d = document.createElement('span');
                d.className = 'desc';
                d.textContent = sn.desc;
                b.appendChild(t);
                b.appendChild(d);
                b.addEventListener('click', function () {
                  $('insertPop').classList.add('hidden');
                  insertSnippet(sn.tpl, sn.ss, sn.se);
                });
                host.appendChild(b);
              });
            });
          });
          document.addEventListener('click', function () {
            root.querySelectorAll('.pop').forEach(function (p) { p.classList.add('hidden'); });
          });

          $('diagBtn').addEventListener('click', jumpNextDiagnostic);

          // 视图切换
          Array.prototype.forEach.call(root.querySelectorAll('.segmented button'), function (b) {
            b.addEventListener('click', function () { setView(b.dataset.view); });
          });

          // 预览列表点击定位
          $('previewList').addEventListener('click', function (e) {
            var more = e.target.closest('#previewMore');
            if (more) {
              state.previewExpanded = true;
              renderPreview();
              reportHeight();
              return;
            }
            // 徽章点击 = 切换该行匹配方式，不要顺带跳行
            var toggle = e.target.closest('.mode-toggle');
            if (toggle) {
              e.preventDefault();
              e.stopPropagation();
              var applied = setLineMatchMode(Number(toggle.dataset.line), null);
              if (!applied) return;
              renderAll();
              toast('第 ' + toggle.dataset.line + ' 行已切为「' + (applied === 'regex' ? '正则' : '字面') + '」', 'ok');
              return;
            }
            var row = e.target.closest('[data-line]');
            if (!row) return;
            jumpToLine(Number(row.dataset.line), { selectLine: true });
          });
          $('previewChips').addEventListener('click', function (e) {
            var chip = e.target.closest('[data-filter]');
            if (!chip) return;
            state.previewFilter = chip.dataset.filter;
            state.previewExpanded = false;
            renderPreview();
            reportHeight();
          });
          $('outlinePop').addEventListener('click', function (e) {
            var row = e.target.closest('[data-line]');
            if (!row) return;
            $('outlinePop').classList.add('hidden');
            jumpToLine(Number(row.dataset.line), { selectLine: false });
          });

          // 行号点击
          $('gutterViewport').addEventListener('click', function (e) {
            var g = e.target.closest('[data-line]');
            if (!g) return;
            jumpToLine(Number(g.dataset.line), { selectLine: true });
          });

          // 快捷片段板
          initSnippetBar();

          // 词表高度可调（拖动 / 方向键微调 / 双击恢复）
          initWorkbenchResize();

          // 窄屏下按钮只剩图标（CSS 用 font-size:0 吃掉文本节点），
          // 补 title 让悬停/长按能看出各自是什么，别让人对着 5 个图标猜
          (function () {
            var titles = {
              addBtn: '新增规则',
              saveBtn: '保存',
              outlineBtn: '规则大纲',
              insertBtn: '插入片段',
              sandboxBtn: '预演替换',
              diagBtn: '诊断'
            };
            Object.keys(titles).forEach(function (id) {
              var el = $(id);
              if (el && !el.getAttribute('title')) el.setAttribute('title', titles[id]);
            });
          })();

          // 顶部动作
          $('addBtn').addEventListener('click', function () {
            var lines = state.text.split('\n');
            var lastNonEmpty = lines.length;
            while (lastNonEmpty > 0 && !lines[lastNonEmpty - 1].trim()) lastNonEmpty -= 1;
            var newText = lines.slice(0, lastNonEmpty).join('\n') + (lastNonEmpty > 0 ? '\n' : '') + '新片段 => 替换片段';
            // 新行先登记成 plain；其余行的 kind 由签名表按内容还原，与行号无关
            rememberKind(state.kinds, ruleSig('新片段', '替换片段', ''), 'plain');
            rememberKind(state.kinds, patternSig('新片段', ''), 'plain');
            rememberKind(state.kinds, patternOnlySig('新片段'), 'plain');
            applyText(newText);
            if (state.view === 'preview') setView('code');
            requestAnimationFrame(function () {
              var total = state.analysis.totalLines;
              jumpToLine(total, { selectLine: true });
              var area = $('codeArea');
              var off = lineOffsets(state.text, total);
              area.setSelectionRange(off.start, off.start + 3);
            });
          });
          $('saveBtn').addEventListener('click', save);
          $('enabledChk').addEventListener('change', function () {
            $('dirtyTag').classList.remove('hidden');
          });

          // 实时预演
          $('sandboxBtn').addEventListener('click', function () {
            var bar = $('sandboxBar');
            var open = bar.classList.contains('hidden');
            bar.classList.toggle('hidden', !open);
            this.classList.toggle('primary', open);
            this.setAttribute('aria-expanded', String(open));
            reportHeight();
            if (open) $('pvRel').focus();
          });
          $('sandboxForm').addEventListener('submit', function (e) {
            e.preventDefault();
            runPreview();
          });

          // 尺寸
          if (typeof ResizeObserver !== 'undefined') {
            var ro = new ResizeObserver(function () {
              measureViewport();
              reportHeight();
            });
            ro.observe(root);
            ro.observe($('stage'));
          }
          window.addEventListener('resize', function () {
            measureViewport();
            reportHeight();
          });

          // 全局快捷键：⌘S
          document.addEventListener('keydown', function (e) {
            if (!root.contains(activeInScope())) return;
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
              e.preventDefault();
              save();
            }
          });
        }

        /* ------------------------------------------------------------------ *
         * 启动
         * ------------------------------------------------------------------ */
        bind();
        setView(readPref('view', 'code'));
        initPrefs();
        // iframe 模式下 /api/v1/plugin/bridge.js 已自动发送 ready 并挂 ResizeObserver，
        // 这里只补一次高度上报，消除首帧加载遮罩。
        reportHeight();
        load();
        setTimeout(function () {
          measureViewport();
          reportHeight();
        }, 80);
  return function dispose(): void {
    try {
      if (typeof offTheme === 'function') offTheme();
    } catch (_) { /* 忽略 */ }
    if (typeof clearTimeout === 'function') clearTimeout(resizeTimer);
  };
}
