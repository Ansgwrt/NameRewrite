const st = `    <!-- 顶部状态条 -->
    <div class="topbar">
      <div class="topbar-group">
        <span class="status-chip"><span id="stateDot" class="dot"></span><span id="stateText">连接中</span></span>
        <span class="status-chip">规则 <b id="ruleCount">0</b></span>
        <span class="status-chip">启用 <b id="ruleEnabledCount">0</b></span>
        <span class="status-chip">命中 <b id="hitCount">0</b></span>
        <label class="switch">
          <input id="enabledChk" type="checkbox" />
          <span class="track"></span>
          <span>启用改写</span>
        </label>
      </div>
      <div class="topbar-group">
        <span id="dirtyTag" class="badge warn hidden">有未保存改动</span>
        <button id="addBtn" class="btn sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          新增规则
        </button>
        <button id="saveBtn" class="btn sm primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>
          保存
        </button>
      </div>
    </div>

    <div class="workbench">
      <!-- 工具栏 -->
      <div class="wb-toolbar">
        <div class="wb-toolbar-group">
          <div class="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="searchInput" type="text" placeholder="搜索替换表 (⌘F)" aria-label="在当前替换表中搜索" />
            <span id="searchCount" class="search-count hidden">0</span>
            <button id="searchPrev" class="search-nav hidden" title="上一个匹配（Shift+Enter）" aria-label="上一个匹配">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 15 6-6 6 6"/></svg>
            </button>
            <button id="searchNext" class="search-nav hidden" title="下一个匹配（Enter）" aria-label="下一个匹配">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button id="searchClear" class="search-nav hidden" title="清空搜索" aria-label="清空搜索">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="pop-wrap">
            <button id="outlineBtn" class="btn sm" title="章节快跳">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12h-8M21 6H8M21 18h-8M3 6v4c0 1.1.9 2 2 2h3M3 10v6c0 1.1.9 2 2 2h3"/></svg>
              目录
              <span id="outlineCount" class="badge neutral">0</span>
            </button>
            <div id="outlinePop" class="pop hidden"></div>
          </div>

          <div class="pop-wrap">
            <button id="insertBtn" class="btn sm" title="插入分组标题模板">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              插入模板
            </button>
            <div id="insertPop" class="pop hidden"></div>
          </div>
        </div>

        <div class="wb-toolbar-group">
          <button id="diagBtn" class="btn sm hidden"></button>
          <button id="sandboxBtn" class="btn sm" aria-expanded="false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/><path d="M7 15h10"/></svg>
            实时预演
          </button>
          <div class="segmented" role="group" aria-label="替换表视图模式">
            <button data-view="scope" title="生效范围（媒体类型 / 分类 / 伴生文件）">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/></svg>
              范围
            </button>
            <button data-view="code" class="active" title="源码视图">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>
              源码
            </button>
            <button data-view="split" title="源码 + 预览分栏">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>
              分栏
            </button>
            <button data-view="preview" title="结构化预览">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              预览
            </button>
          </div>
        </div>
      </div>

      <!-- 快捷片段 / 符号板 -->
      <div class="snippet-bar" id="snippetBar">
        <div class="snippet-head">
          <span class="snippet-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2M9 20h6M12 4v16"/></svg>
            快捷片段
          </span>
          <span class="snippet-tip">点按即插入到光标处；<code>\${1}</code> ~ <code>\${9}</code> 是正则捕获组</span>
          <div class="snippet-cats" id="snippetCats"></div>
          <button id="snippetToggle" class="snippet-toggle" title="折叠/展开片段板">收起</button>
        </div>
        <div class="snippet-body" id="snippetBody"></div>
      </div>

      <!-- 主体 -->
      <div id="wbMain" class="wb-main">
        <!-- 代码编辑区 -->
        <div id="codeShell" class="code-shell">
          <div class="gutter" aria-hidden="true">
            <div id="gutterViewport" class="gutter-viewport"></div>
          </div>
          <div id="stage" class="stage">
            <div class="backdrop" aria-hidden="true">
              <div id="backdropInner" class="backdrop-inner"></div>
            </div>
            <textarea
              id="codeArea"
              class="code-area"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              wrap="off"
              aria-label="重命名替换表源码编辑器"
              placeholder="每行一条「原始片段 => 替换片段」，按行序自左向右依次生效；# 开头为注释，成组用 ===== 标题分隔。"
            ></textarea>
          </div>
        </div>

        <!-- 结构化预览 -->
        <div id="previewPane" class="preview-pane hidden">
          <div class="preview-head">
            <div id="previewChips" class="chips"></div>
            <span id="previewHint" class="badge neutral hidden">点击定位源码</span>
          </div>
          <div id="previewList" class="preview-list"></div>
        </div>

        <!-- 作用范围 -->
        <div id="scopePane" class="scope-pane hidden">
          <div class="scope-card">
            <h4>生效范围</h4>
            <div class="scope-body">
              <div class="scope-field">
                <label>媒体类型</label>
                <div class="scope-inline">
                  <label class="switch"><input id="mtTv" type="checkbox" /><span class="track"></span><span>电视剧 / 番剧</span></label>
                  <label class="switch"><input id="mtMovie" type="checkbox" /><span class="track"></span><span>电影</span></label>
                </div>
                <span class="hint">只对勾选的媒体类型触发整理重命名改写。</span>
              </div>
              <div class="scope-field">
                <label for="catInput">二级分类白名单</label>
                <input id="catInput" class="field" type="text" placeholder="留空 = 全部分类；多个用逗号分隔，例如：日番, 电视剧" />
                <span class="hint">按整理目标的二级分类名匹配，可用于只让某一类走特殊替换。</span>
              </div>
              <div class="scope-field">
                <label>伴生文件</label>
                <label class="switch"><input id="compChk" type="checkbox" /><span class="track"></span><span>字幕等伴生文件同步按同一套规则改写文件名</span></label>
                <span class="hint">关闭后仅主视频文件参与改写，.ass / .srt 等保持宿主模板结果。</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 实时预演 -->
      <div id="sandboxBar" class="sandbox-bar hidden">
        <form id="sandboxForm" class="sandbox-form">
          <input id="pvRel" class="field mono" type="text" placeholder="目标相对路径（宿主模板渲染结果），例如 某番 (2026)/Season 1/某番 S01E01 1080p.ADE.mkv" />
          <input id="pvSrc" class="field mono" type="text" placeholder="源文件名（可选，用于补出模板丢掉的片段）" />
          <button id="pvBtn" class="btn sm primary" type="submit">预演</button>
        </form>
        <div id="pvResult" class="sandbox-result hidden"></div>
      </div>

      <!-- 状态条 -->
      <div class="words-statusbar" style="display:flex;flex:0 0 auto;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;padding:5px 12px;border-top:1px solid var(--border-subtle);background:var(--surface-recessed);font-size:11px;color:var(--fg-muted);">
        <div id="statusLeft" style="display:flex;align-items:center;gap:10px;min-width:0;">
          <span id="statusDiag" class="hidden" style="font-weight:500;"></span>
          <span id="statusStats"></span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex:0 0 auto;font-variant-numeric:tabular-nums;">
          <span id="statusKeys" style="opacity:.8;">⌘/ 注释 · ⌘D 复制行 · ⌥↑↓ 移行 · ⌘S 保存</span>
          <span id="statusCursor" style="font-family:var(--font-mono);color:var(--fg-secondary);">行 1, 列 1</span>
        </div>
      </div>
    </div>

    <div id="toastBox" class="toast-box"></div>
`;
function lt(h, b) {
  var F = "NameRewrite", $ = 22, G = 24, K = 150, j = (function() {
    try {
      var e = window.mpPluginBridge;
      return e && typeof e.fetch == "function" ? e : null;
    } catch {
      return null;
    }
  })();
  b || (b = j);
  var M = "/api/v1/plugin/proxy/" + encodeURIComponent(F);
  function oe(e) {
    h.dataset.theme = e === "light" ? "light" : "dark";
    try {
      h.parentElement && (h.parentElement.dataset.theme = h.dataset.theme);
    } catch {
    }
    try {
      window.parent !== window && document.documentElement && (document.documentElement.dataset.theme = h.dataset.theme);
    } catch {
    }
  }
  function Be() {
    if (!b) return "dark";
    if (b.theme === "light" || b.theme === "dark") return b.theme;
    if (typeof b.getTheme == "function")
      try {
        var e = b.getTheme();
        return e && typeof e.then == "function" ? (e.then(oe).catch(function() {
        }), "dark") : e;
      } catch {
      }
    return "dark";
  }
  oe(Be());
  var te = null;
  if (b && typeof b.onThemeChange == "function")
    try {
      te = b.onThemeChange(function(e) {
        oe(e);
      });
    } catch {
      te = null;
    }
  function Pe(e, n) {
    var t = null;
    try {
      t = n ? JSON.parse(n) : null;
    } catch {
      t = null;
    }
    if (!e.ok)
      throw new Error(t && (t.message || t.detail) || "HTTP " + e.status);
    return t;
  }
  function Oe(e) {
    var n = e.charAt(0) === "/" ? e : "/" + e;
    return n.indexOf(M) === 0 && (n = n.slice(M.length) || "/"), n.charAt(0) === "/" ? n : "/" + n;
  }
  function z(e, n, t) {
    var a = Oe(n), i = { Accept: "application/json" }, s = { method: e, headers: i };
    t !== void 0 && (i["Content-Type"] = "application/json", s.body = JSON.stringify(t));
    var l;
    if (b && typeof b.fetch == "function")
      l = b.fetch(a, s);
    else if (typeof fetch == "function")
      l = fetch(M + a, s);
    else
      return Promise.reject(new Error("宿主能力桥不可用"));
    return Promise.resolve(l).then(function(c) {
      return Promise.resolve(c.text()).then(function(d) {
        return Pe(c, d);
      });
    });
  }
  function J(e, n) {
    var t = h.querySelector("#toastBox");
    if (t) {
      var a = document.createElement("div");
      a.className = "toast-item " + (n || ""), a.textContent = e, t.appendChild(a), setTimeout(function() {
        a.remove();
      }, 2800);
    }
    try {
      var i = b && b.toast;
      if (i) {
        var s = i[n] || i.info;
        typeof s == "function" && s(e);
      }
    } catch {
    }
  }
  var ce = 0;
  function E() {
    !b || typeof b.reportHeight != "function" || (clearTimeout(ce), ce = setTimeout(function() {
      try {
        b.reportHeight(h.scrollHeight);
      } catch {
      }
    }, 40));
  }
  var Ce = /^\s*(?:#+\s*)?[=\-*~_]{3,}\s*([^=\-*~_#\r\n]+?)\s*[=\-*~_]{3,}\s*$/, Ie = /^\s*#+\s*(.+?)\s*$/, de = "()[]{}|*+?^$";
  function Re(e) {
    if (!e) return !1;
    if (e.indexOf("(?") >= 0 || e.indexOf("\\") >= 0) return !0;
    for (var n = 0; n < de.length; n += 1)
      if (e.indexOf(de[n]) >= 0) return !0;
    return !1;
  }
  function _(e, n, t) {
    if (t) {
      var a = e[e.length - 1];
      a && a.type === n ? a.text += t : e.push({ type: n, text: t });
    }
  }
  function we(e, n) {
    for (var t = 0, a = e.length; t < a; ) {
      var i = e[t];
      if (i === "\\" && t + 1 < a) {
        var s = t + 2;
        e[t + 1] === "x" && t + 3 < a && /^[0-9a-fA-F]{2}$/.test(e.substr(t + 2, 2)) ? s = t + 4 : e[t + 1] === "u" && t + 5 < a && /^[0-9a-fA-F]{4}$/.test(e.substr(t + 2, 4)) && (s = t + 6), _(n, "escape", e.slice(t, s)), t = s;
        continue;
      }
      if (i === "(" && e[t + 1] === "?") {
        var l = /^\(\?[imsxU-]+:?\)|^\(\?(?:[:=!]|<=|<!|[imsxU-]+:)/.exec(e.slice(t));
        if (l) {
          _(n, "regex", l[0]), t += l[0].length;
          continue;
        }
      }
      if (de.indexOf(i) >= 0) {
        _(n, "regex", i), t += 1;
        continue;
      }
      _(n, "text", i), t += 1;
    }
  }
  function De(e, n) {
    var t = e, a = "", i = /([ \t]+)$/.exec(e);
    i && i.index > 0 && (t = e.slice(0, i.index), a = i[1]);
    for (var s = 0; s < t.length; ) {
      var l = t[s];
      if (l === "\\" && s + 1 < t.length && /[0-9nrt\\]/.test(t[s + 1])) {
        _(n, "escape", t.slice(s, s + 2)), s += 2;
        continue;
      }
      if (l === "$" && s + 1 < t.length) {
        var c = /^\$\{?\d+\}?|^\$&/.exec(t.slice(s));
        if (c) {
          _(n, "escape", c[0]), s += c[0].length;
          continue;
        }
      }
      _(n, "replacement", l), s += 1;
    }
    a && _(n, "trailing-space", a);
  }
  function Ee(e, n, t) {
    var a = e.indexOf(n);
    return a >= 0 ? { index: a, len: n.length } : (a = e.indexOf(t), a >= 0 ? { index: a, len: t.length } : null);
  }
  function Le(e) {
    var n = String(e || "").trim();
    if (!n) return null;
    var t = n.replace(/\(\?[imsxU-]+\)/g, "").replace(/\(\?[imsxU-]+:/g, "(?:");
    try {
      return new RegExp(t), null;
    } catch (a) {
      return "正则语法错误：" + (a && a.message ? a.message : "无法编译");
    }
  }
  function Fe(e, n, t) {
    var a = e.trim(), i = [];
    if (!a) return { line: n, raw: e, kind: "empty", tokens: [], pattern: "", replacement: "" };
    var s = Ce.exec(e);
    if (s)
      return { line: n, raw: e, kind: "section", sectionTitle: s[1].trim(), tokens: [{ type: "section", text: e }] };
    if (a.charAt(0) === "#") {
      var l = Ie.exec(e);
      return {
        line: n,
        raw: e,
        kind: "comment",
        sectionTitle: l && l[1] ? l[1].trim() : "",
        tokens: [{ type: "comment", text: e }]
      };
    }
    if (a.indexOf("=>") >= 0) {
      var c = Ee(e, " => ", "=>");
      if (c) {
        var d = e.slice(0, c.index), f = e.slice(c.index, c.index + c.len), u = e.slice(c.index + c.len), p = /[ \t]+$/.test(u) && u.trim().length > 0, g = d;
        if (t === "plain")
          for (var v = 0; v < g.length; v += 1) _(i, "text", g[v]);
        else
          we(g, i);
        _(i, "operator", f), De(u, i);
        var m = null;
        if (!d.trim())
          m = { severity: "error", message: "替换片段不能为空" };
        else if (t === "regex") {
          var L = Le(d);
          L && (m = { severity: "error", message: L });
        } else d.trim() === u.trim() && u.trim() && (m = { severity: "warning", message: "左右两侧内容完全相同，该规则不会产生任何变化" });
        return {
          line: n,
          raw: e,
          kind: m && m.severity === "error" ? "invalid" : "replace",
          pattern: d.trim(),
          replacement: u,
          hasTrailingSpace: p,
          tokens: i,
          diagnostic: m
        };
      }
    }
    we(e, i);
    var w = null;
    if (t === "regex") {
      var y = Le(a);
      y && (w = { severity: "error", message: y });
    } else a.indexOf("=>") < 0 && Re(a) && t === "plain" && (w = {
      severity: "warning",
      message: "包含正则元字符，但当前按字面匹配；若确需正则请把类型切成「正则」"
    });
    return {
      line: n,
      raw: e,
      kind: w && w.severity === "error" ? "invalid" : "plain",
      pattern: a,
      replacement: "",
      tokens: i,
      diagnostic: w
    };
  }
  function He(e, n) {
    for (var t = e.split(/\r?\n/), a = new Array(t.length), i = [], s = [], l = { ruleCount: 0, commentCount: 0, replaceCount: 0, plainCount: 0, invalidCount: 0, enabledCount: 0, disabledCount: 0 }, c = -1, d = -1, f = 0; f < t.length; f += 1) {
      var u = n && n[f] ? n[f] : "plain", p = Fe(t[f], f + 1, u);
      if (a[f] = p, p.kind === "section")
        l.commentCount += 1, i.push({ line: p.line, title: p.sectionTitle || p.raw.trim(), count: 0 }), c = i.length - 1;
      else if (p.kind === "comment") {
        if (l.commentCount += 1, p.sectionTitle && p.sectionTitle.length <= 40) {
          var g = f > 0 ? a[f - 1] : null, v = t[f + 1] || "", m = v.trim();
          (f === 0 || !g || g.kind === "empty") && m && m.charAt(0) !== "#" && (i.push({ line: p.line, title: p.sectionTitle, count: 0 }), c = i.length - 1);
        }
      } else p.kind !== "empty" && (d += 1, p.ruleIndex = d, p.enabled = !0, l.ruleCount += 1, c >= 0 && (i[c].count += 1), p.kind === "replace" ? l.replaceCount += 1 : p.kind === "plain" ? l.plainCount += 1 : p.kind === "invalid" && (l.invalidCount += 1));
      p.diagnostic && s.push(Object.assign({ line: p.line }, p.diagnostic));
    }
    return { lines: a, sections: i, diagnostics: s, stats: l, totalLines: t.length };
  }
  var qe = {
    text: "wt-text",
    comment: "wt-comment",
    section: "wt-section",
    operator: "wt-operator",
    regex: "wt-regex",
    escape: "wt-escape",
    replacement: "wt-replacement",
    "trailing-space": "wt-trailing-space"
  };
  function $e(e, n) {
    if (!e || e.length === 0) return document.createTextNode(" ");
    var t = document.createDocumentFragment();
    return e.forEach(function(a) {
      var i = document.createElement("span");
      i.className = qe[a.type] || "wt-text";
      var s = a.text.toLowerCase();
      if (!n || s.indexOf(n) < 0)
        i.textContent = a.text;
      else {
        for (var l = 0, c = s.indexOf(n, l); c >= 0; ) {
          c > l && i.appendChild(document.createTextNode(a.text.slice(l, c)));
          var d = document.createElement("mark");
          d.className = "wt-search-hit", d.appendChild(document.createTextNode(a.text.slice(c, c + n.length))), i.appendChild(d), l = c + n.length, c = s.indexOf(n, l);
        }
        l < a.text.length && i.appendChild(document.createTextNode(a.text.slice(l)));
      }
      t.appendChild(i);
    }), t;
  }
  function je(e) {
    switch (e) {
      case "replace":
        return { label: "替换", cls: "ok" };
      case "plain":
        return { label: "字面", cls: "neutral" };
      case "invalid":
        return { label: "异常", cls: "err" };
      case "section":
        return { label: "分组", cls: "cyan" };
      default:
        return { label: "规则", cls: "neutral" };
    }
  }
  var ke = !1;
  try {
    ke = !!(window.matchMedia && window.matchMedia("(max-width: 820px)").matches);
  } catch {
  }
  var r = {
    text: "",
    savedText: "",
    modes: [],
    // 每行的 plain / regex（与 cfg.rules 一一对应，仅规则行有值）
    cfg: null,
    rules: [],
    view: "code",
    scrollTop: 0,
    scrollLeft: 0,
    viewportHeight: 460,
    cursorLine: 1,
    cursorCol: 1,
    selStart: 0,
    // 记忆的选区：焦点离开编辑器（点片段按钮）后仍可用于插入
    selEnd: 0,
    query: "",
    matchCursor: 0,
    previewFilter: "all",
    previewExpanded: !1,
    diagCursor: 0,
    analysis: { lines: [], sections: [], diagnostics: [], stats: {}, totalLines: 0 },
    matches: [],
    matchSet: null,
    currentMatchLine: null
  }, B = {};
  function o(e) {
    return h.querySelector("#" + e);
  }
  function Se() {
    var e = h.getRootNode ? h.getRootNode() : null;
    return e && e.activeElement ? e.activeElement : document.activeElement;
  }
  function ze(e) {
    var n = [], t = [], a = null;
    return e.forEach(function(i) {
      var s = i.kind === "regex" ? "regex" : "plain", l = i.pattern || "", c;
      i.replacement === "" || i.replacement === null || i.replacement === void 0 ? (c = l + " =>", typeof i.replacement == "string" && i.replacement === "" && (c = l + " => ")) : c = l + " => " + i.replacement, i.when && (c += " @@ " + i.when);
      var d = i.note || "";
      d && d !== a && (n.push("============= " + d + " ============="), t.push(null), a = d), n.push(c), t.push(s), i.note || (a = null);
    }), { text: n.join(`
`), modes: t, lineCount: n.length };
  }
  function Ve(e, n) {
    for (var t = e.split(/\r?\n/), a = [], i = "", s = 0; s < t.length; s += 1) {
      var l = t[s], c = "", d = l.indexOf("@@");
      d >= 0 && (c = l.slice(d + 2).trim(), l = l.slice(0, d));
      var f = l.trim();
      if (f) {
        var u = Ce.exec(l);
        if (u) {
          i = u[1].trim();
          continue;
        }
        if (f.charAt(0) !== "#") {
          var p = n && s < n.length && n[s] ? n[s] : "plain", g = f, v = "", m = Ee(l, " => ", "=>");
          m && (g = l.slice(0, m.index).trim(), v = l.slice(m.index + m.len), v = v.replace(/^[ \t]+/, ""), v.length === 0 && (v = "")), g && a.push({
            enabled: !0,
            kind: p === "regex" ? "regex" : "plain",
            pattern: g,
            replacement: v,
            note: i,
            when: c || void 0
          });
        }
      }
    }
    return a;
  }
  function Ge() {
    var e = r.analysis.lines[r.cursorLine - 1];
    return e && e.diagnostic ? e.diagnostic : null;
  }
  function X() {
    var e = r.analysis.totalLines, n = r.viewportHeight || 460, t = Math.ceil(n / $) + 2, a = Math.max(0, Math.floor(r.scrollTop / $) - G), i = Math.min(e, a + t + G * 2), s = a * $, l = Math.max(0, (e - i) * $), c = r.query.trim().toLowerCase(), d = o("gutterViewport");
    d.style.transform = "translateY(-" + r.scrollTop + "px)";
    var f = document.createDocumentFragment();
    if (s > 0) {
      var u = document.createElement("div");
      u.style.height = s + "px", f.appendChild(u);
    }
    for (var p = a; p < i; p += 1) {
      var g = r.analysis.lines[p];
      if (g) {
        var v = document.createElement("div");
        v.className = "gutter-line", v.dataset.line = String(g.line);
        var m = g.diagnostic, L = r.matchSet ? r.matchSet.has(g.line) : !1, w = r.cursorLine === g.line;
        if (m && m.severity === "error" ? v.classList.add("is-error") : m && m.severity === "warning" ? v.classList.add("is-warning") : w ? v.classList.add("is-active") : L && v.classList.add("is-match"), m) {
          v.title = m.message;
          var y = document.createElement("span");
          y.className = "gutter-dot " + (m.severity === "error" ? "error" : "warning"), v.appendChild(y);
        }
        var H = document.createElement("span");
        H.textContent = String(g.line), v.appendChild(H), f.appendChild(v);
      }
    }
    if (l > 0) {
      var O = document.createElement("div");
      O.style.height = l + "px", f.appendChild(O);
    }
    d.textContent = "", d.appendChild(f);
    var k = o("backdropInner");
    k.style.transform = "translate3d(-" + r.scrollLeft + "px, -" + r.scrollTop + "px, 0)";
    var I = document.createDocumentFragment();
    if (s > 0) {
      var A = document.createElement("div");
      A.style.height = s + "px", I.appendChild(A);
    }
    for (var S = a; S < i; S += 1) {
      var N = r.analysis.lines[S];
      if (N) {
        var C = document.createElement("div");
        C.className = "code-row";
        var R = N.diagnostic, D = r.matchSet ? r.matchSet.has(N.line) : !1, q = r.currentMatchLine === N.line;
        N.kind === "section" && C.classList.add("is-section"), R && R.severity === "error" ? C.classList.add("is-error") : R && R.severity === "warning" ? C.classList.add("is-warning") : q ? C.classList.add("is-current-match") : D ? C.classList.add("is-match") : r.cursorLine === N.line && C.classList.add("is-active"), C.appendChild($e(N.tokens, c)), I.appendChild(C);
      }
    }
    if (l > 0) {
      var V = document.createElement("div");
      V.style.height = l + "px", I.appendChild(V);
    }
    k.textContent = "", k.appendChild(I);
  }
  function Ke() {
    var e = r.query.trim().toLowerCase(), n = [];
    return r.analysis.lines.forEach(function(t) {
      if (t.kind !== "empty" && !(e && t.raw.toLowerCase().indexOf(e) < 0)) {
        if (r.previewFilter === "error") {
          if (!t.diagnostic) return;
        } else if (r.previewFilter === "replace") {
          if (t.kind !== "replace") return;
        } else if (r.previewFilter === "plain") {
          if (t.kind !== "plain") return;
        } else if (r.previewFilter === "section" && t.kind !== "section" && t.kind !== "comment")
          return;
        n.push(t);
      }
    }), n;
  }
  function ue() {
    var e = r.analysis.stats, n = [
      { id: "all", label: "全部", count: e.ruleCount },
      { id: "replace", label: "替换", count: e.replaceCount },
      { id: "plain", label: "字面", count: e.plainCount },
      { id: "section", label: "分组", count: r.analysis.sections.length }
    ];
    r.analysis.diagnostics.length > 0 && n.push({ id: "error", label: "异常", count: r.analysis.diagnostics.length });
    var t = o("previewChips");
    t.textContent = "", n.forEach(function(u) {
      var p = document.createElement("button");
      p.type = "button", p.className = "chip" + (r.previewFilter === u.id ? " active" : ""), p.dataset.filter = u.id;
      var g = document.createElement("span");
      g.textContent = u.label;
      var v = document.createElement("span");
      v.className = "n", v.textContent = String(u.count), p.appendChild(g), p.appendChild(v), t.appendChild(p);
    });
    var a = Ke(), i = r.previewExpanded ? a : a.slice(0, K), s = o("previewList");
    if (s.textContent = "", i.length === 0) {
      var l = document.createElement("div");
      l.className = "preview-empty", l.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/></svg>';
      var c = document.createElement("span");
      c.textContent = r.query.trim() ? "没有匹配当前搜索词的规则" : "当前替换表暂无可预览规则", l.appendChild(c), s.appendChild(l);
      return;
    }
    if (i.forEach(function(u) {
      if (u.kind === "section") {
        var p = document.createElement("button");
        p.type = "button", p.className = "preview-section", p.dataset.line = String(u.line);
        var g = document.createElement("span");
        g.textContent = u.sectionTitle || u.raw.trim();
        var v = document.createElement("span");
        v.textContent = "L" + u.line, p.appendChild(g), p.appendChild(v), s.appendChild(p);
        return;
      }
      if (u.kind === "comment") {
        var m = document.createElement("button");
        m.type = "button", m.className = "preview-comment", m.dataset.line = String(u.line);
        var L = document.createElement("span");
        L.textContent = u.raw.trim(), L.style.overflow = "hidden", L.style.textOverflow = "ellipsis", L.style.whiteSpace = "nowrap";
        var w = document.createElement("span");
        w.textContent = "L" + u.line, w.style.fontFamily = "var(--font-mono)", m.appendChild(L), m.appendChild(w), s.appendChild(m);
        return;
      }
      var y = document.createElement("button");
      y.type = "button", y.className = "preview-row", y.dataset.line = String(u.line), r.cursorLine === u.line && y.classList.add("is-active"), u.diagnostic && u.diagnostic.severity === "error" && y.classList.add("is-error");
      var H = document.createElement("span");
      H.className = "ln", H.textContent = String(u.line);
      var O = document.createElement("div");
      O.className = "body";
      var k = document.createElement("div");
      k.className = "line-io";
      var I = je(u.kind), A = document.createElement("span");
      A.className = "badge " + I.cls, A.textContent = I.label, k.appendChild(A);
      var S = document.createElement("span");
      if (S.className = "pat", S.textContent = u.pattern || "", k.appendChild(S), u.kind === "replace") {
        var N = document.createElement("span");
        N.className = "arrow", N.textContent = "→", k.appendChild(N);
        var C = document.createElement("span"), R = (u.replacement || "").replace(/^\s+/, "");
        if (R.length === 0 ? (C.className = "rep empty", C.textContent = "(置空，命中即删除)") : (C.className = "rep", C.textContent = R), k.appendChild(C), u.hasTrailingSpace) {
          var D = document.createElement("span");
          D.className = "badge accent", D.textContent = "尾空格", D.title = "替换结果保留了末尾空格", k.appendChild(D);
        }
      }
      if (O.appendChild(k), u.diagnostic) {
        var q = document.createElement("div");
        q.className = "diag " + u.diagnostic.severity, q.textContent = u.diagnostic.message, O.appendChild(q);
      }
      y.appendChild(H), y.appendChild(O), s.appendChild(y);
    }), !r.previewExpanded && a.length > K) {
      var d = document.createElement("div");
      d.style.textAlign = "center", d.style.paddingTop = "4px";
      var f = document.createElement("button");
      f.type = "button", f.className = "btn sm", f.id = "previewMore", f.textContent = "展开剩余 " + (a.length - K) + " 项", d.appendChild(f), s.appendChild(d);
    }
  }
  function Te() {
    var e = o("outlinePop");
    e.textContent = "";
    var n = r.analysis.sections;
    if (o("outlineCount").textContent = String(n.length), n.length === 0) {
      var t = document.createElement("div");
      t.className = "pop-head", t.textContent = "暂无分组标题", e.appendChild(t);
      return;
    }
    var a = document.createElement("div");
    a.className = "pop-head", a.textContent = "点击分组快速定位", e.appendChild(a), n.forEach(function(i) {
      var s = document.createElement("button");
      s.type = "button", s.className = "pop-item", s.dataset.line = String(i.line);
      var l = document.createElement("span");
      l.className = "truncate", l.textContent = i.title;
      var c = document.createElement("span");
      c.className = "meta", c.textContent = "L" + i.line + (i.count > 0 ? " · " + i.count : ""), s.appendChild(l), s.appendChild(c), e.appendChild(s);
    });
  }
  function ne() {
    var e = r.analysis.stats, n = Ge(), t = o("statusDiag");
    n ? (t.className = "", t.textContent = "第 " + r.cursorLine + " 行：" + n.message, t.style.color = n.severity === "error" ? "var(--status-err)" : "var(--status-warn)") : t.className = "hidden", o("statusStats").textContent = "有效规则 " + e.ruleCount + " · 注释 " + e.commentCount + "（替换 " + e.replaceCount + " / 字面 " + e.plainCount + "）", o("statusCursor").textContent = "行 " + r.cursorLine + ", 列 " + r.cursorCol, o("ruleCount").textContent = String(e.ruleCount);
    var a = 0;
    r.analysis.diagnostics.forEach(function(l) {
      l.severity === "error" && (a += 1);
    });
    var i = r.analysis.diagnostics.length - a, s = o("diagBtn");
    r.analysis.diagnostics.length > 0 ? (s.classList.remove("hidden"), s.textContent = a > 0 ? a + " 处语法错误" : i + " 处提醒", s.style.background = a > 0 ? "var(--status-err-soft)" : "var(--status-warn-soft)", s.style.color = a > 0 ? "var(--status-err)" : "var(--status-warn)", s.style.borderColor = "transparent", s.title = r.analysis.diagnostics[0].message) : (s.classList.remove("hidden"), s.textContent = "语法正常", s.style.background = "transparent", s.style.color = "var(--status-ok)", s.style.borderColor = "transparent", s.title = "当前替换表语法检查通过", s.disabled = !0), o("dirtyTag").classList.toggle("hidden", r.text === r.savedText);
  }
  function U() {
    r.analysis = He(r.text, r.modes);
    var e = r.query.trim().toLowerCase();
    r.matches = [], e && r.analysis.lines.forEach(function(n) {
      n.kind !== "empty" && n.raw.toLowerCase().indexOf(e) >= 0 && r.matches.push(n.line);
    }), r.matchSet = r.matches.length ? new Set(r.matches) : null, r.matches.length > 0 ? (r.matchCursor = r.matchCursor % r.matches.length, r.currentMatchLine = r.matches[r.matchCursor]) : r.currentMatchLine = null, X(), ue(), Te(), ne(), Ne(), E();
  }
  function Ne() {
    var e = !!r.query;
    o("searchCount").classList.toggle("hidden", !e), o("searchPrev").classList.toggle("hidden", !e), o("searchNext").classList.toggle("hidden", !e), o("searchClear").classList.toggle("hidden", !e), o("searchCount").textContent = r.matches.length && r.matches.length ? r.matchCursor + 1 + "/" + r.matches.length : "0", o("searchPrev").disabled = r.matches.length === 0, o("searchNext").disabled = r.matches.length === 0;
  }
  function Z(e) {
    ["code", "split", "preview", "scope"].indexOf(e) < 0 && (e = "code"), r.view = e, me("view", e), Array.prototype.forEach.call(h.querySelectorAll(".segmented button"), function(l) {
      l.classList.toggle("active", l.dataset.view === e);
    });
    var n = o("wbMain"), t = o("codeShell"), a = o("previewPane"), i = o("scopePane");
    t.classList.toggle("hidden", e === "preview" || e === "scope"), a.classList.toggle("hidden", e === "code" || e === "scope"), i.classList.toggle("hidden", e !== "scope"), n.classList.toggle("split", e === "split"), o("previewHint").classList.toggle("hidden", e !== "preview");
    var s = o("snippetBar");
    s && s.classList.toggle("hidden", e === "scope"), (e === "code" || e === "split") && requestAnimationFrame(Q), E();
  }
  function Q() {
    var e = o("stage");
    e && e.clientHeight > 0 && (r.viewportHeight = e.clientHeight, X());
  }
  function ae(e, n) {
    for (var t = e.split(`
`), a = Math.max(1, Math.min(n, t.length)), i = 0, s = 0; s < a - 1; s += 1) i += t[s].length + 1;
    return { start: i, end: i + (t[a - 1] || "").length };
  }
  function W(e, n) {
    var t = Math.max(1, Math.min(e, Math.max(1, r.analysis.totalLines)));
    (r.view === "preview" || r.view === "scope") && Z("code"), requestAnimationFrame(function() {
      var a = o("codeArea");
      if (a) {
        var i = ae(r.text, t), s = Math.max(0, (t - 1) * $ - Math.floor(r.viewportHeight * 0.32));
        a.scrollTop = s, r.scrollTop = s, (!n || n.focusEditor !== !1) && a.focus(), a.setSelectionRange(i.start, n && n.selectLine ? i.end : i.start), r.cursorLine = t, r.cursorCol = 1, X(), ne();
      }
    });
  }
  function P(e) {
    if (e) {
      var n = e.selectionStart || 0;
      r.selStart = e.selectionStart || 0, r.selEnd = e.selectionEnd || n;
      var t = e.value.slice(0, n), a = t.lastIndexOf(`
`);
      r.cursorLine = t.split(`
`).length, r.cursorCol = n - a, X(), ne();
    }
  }
  function pe(e) {
    if (r.matches.length !== 0) {
      r.matchCursor = (r.matchCursor + e + r.matches.length) % r.matches.length;
      var n = r.matches[r.matchCursor];
      r.currentMatchLine = n, W(n, { selectLine: !0, focusEditor: !1 }), Ne();
    }
  }
  function Ue() {
    var e = r.analysis.diagnostics;
    if (e.length) {
      var n = r.diagCursor % e.length, t = e[n];
      r.diagCursor = (n + 1) % e.length, W(t.line, { selectLine: !0 });
    }
  }
  var ve = [
    {
      id: "rule",
      label: "规则骨架",
      items: [
        { label: "替换规则", tpl: "原始片段 => 替换片段", ss: 0, se: 4 },
        { label: "正则规则", tpl: "(?i)正则模式(.*) => 替换${1}", ss: 0, se: 4, tone: "regex" },
        { label: "捕获组包裹", tpl: "(.*)片段(.*) => ${1}替换${2}", ss: 0, se: 4, tone: "regex" },
        { label: "删除片段", tpl: "要删除的片段 => ", ss: 0, se: 6, tone: "danger" },
        { label: "分组标题", tpl: "============= 分组名称 =============", ss: 15, se: 19 },
        { label: "注释行", tpl: "# 说明文字", ss: 2, se: 6 },
        { label: "变量替换", tpl: "原始片段 => {{title}}", ss: 0, se: 4 },
        { label: "条件规则", tpl: "原始片段 => 替换片段 @@ src:2Audio", ss: 0, se: 4 },
        { label: "组合条件", tpl: "原始片段 => 替换片段 @@ src:2Audio && !dst:Remux", ss: 0, se: 4 }
      ]
    },
    {
      id: "vars",
      label: "宿主变量",
      items: [
        // 这些变量由宿主 rename_dict 提供，只有在「替换片段」一侧才有意义。
        // 预览时 {{org_string}} 取面板填的源文件名，实跑时取整理源文件名。
        { label: "{{org_string}} 源文件名", tpl: "{{org_string}}", ss: 2, se: 12 },
        { label: "{{wordRewrittenName}} 改写后名", tpl: "{{wordRewrittenName}}", ss: 2, se: 20 },
        { label: "{{title}} 标题", tpl: "{{title}}", ss: 2, se: 7 },
        { label: "{{en_title}} 英文标题", tpl: "{{en_title}}", ss: 2, se: 10 },
        { label: "{{original_title}} 原始标题", tpl: "{{original_title}}", ss: 2, se: 16 },
        { label: "{{year}} 年份", tpl: "{{year}}", ss: 2, se: 6 },
        { label: "{{category}} 分类", tpl: "{{category}}", ss: 2, se: 10 },
        { label: "{{season}} 季（数字）", tpl: "{{season}}", ss: 2, se: 8 },
        { label: "{{episode}} 集（数字）", tpl: "{{episode}}", ss: 2, se: 9 },
        { label: "{{tmdbid}} TMDB", tpl: "{{tmdbid}}", ss: 2, se: 8 },
        { label: "{{customization}} 定制词", tpl: "{{customization}}", ss: 2, se: 15 },
        { label: "{{releaseGroup}} 压制组", tpl: "{{releaseGroup}}", ss: 2, se: 14 },
        { label: "{{videoFormat}} 分辨率", tpl: "{{videoFormat}}", ss: 2, se: 13 },
        { label: "{{videoCodec}} 视频编码", tpl: "{{videoCodec}}", ss: 2, se: 12 },
        { label: "{{audioCodec}} 音频编码", tpl: "{{audioCodec}}", ss: 2, se: 12 },
        { label: "{{resourceType}} 资源类型", tpl: "{{resourceType}}", ss: 2, se: 14 },
        { label: "{{fileExt}} 扩展名", tpl: "{{fileExt}}", ss: 2, se: 9 },
        { label: "{{name}} 识别名", tpl: "{{name}}", ss: 2, se: 6 }
      ]
    },
    {
      id: "capture",
      label: "捕获组",
      items: [
        { label: "${1}", tpl: "${1}", ss: 0, se: 4, tone: "regex" },
        { label: "${2}", tpl: "${2}", ss: 0, se: 4, tone: "regex" },
        { label: "${3}", tpl: "${3}", ss: 0, se: 4, tone: "regex" },
        { label: "${0} 整体", tpl: "${0}", ss: 0, se: 4, tone: "regex" },
        { label: "(.*) 贪婪", tpl: "(.*)", ss: 0, se: 4, tone: "regex" },
        { label: "(.*?) 懒惰", tpl: "(.*?)", ss: 0, se: 5, tone: "regex" },
        { label: "分组 ( )", tpl: "()", ss: 1, se: 1, tone: "regex" },
        { label: "命名组", tpl: "(?P<name>.*)", ss: 5, se: 9, tone: "regex" }
      ]
    },
    {
      id: "regex",
      label: "正则语法",
      items: [
        { label: "或 |", tpl: "|", ss: 0, se: 0, tone: "regex" },
        { label: "可选 ?", tpl: "?", ss: 0, se: 0, tone: "regex" },
        { label: "重复 *", tpl: "*", ss: 0, se: 0, tone: "regex" },
        { label: "至少 +", tpl: "+", ss: 0, se: 0, tone: "regex" },
        { label: "次数 {n,m}", tpl: "{1,3}", ss: 1, se: 4, tone: "regex" },
        { label: "字符集 [ ]", tpl: "[]", ss: 1, se: 1, tone: "regex" },
        { label: "非字符 [^ ]", tpl: "[^]", ss: 2, se: 2, tone: "regex" },
        { label: "行首 ^", tpl: "^", ss: 0, se: 0, tone: "regex" },
        { label: "行尾 $", tpl: "$", ss: 0, se: 0, tone: "regex" },
        { label: "不区分大小写", tpl: "(?i)", ss: 4, se: 4, tone: "regex" },
        { label: "负向环视", tpl: "(?!不合规内容)", ss: 3, se: 8, tone: "regex" }
      ]
    },
    {
      id: "symbol",
      label: "分隔符号",
      items: [
        { label: ". 点", tpl: ".", ss: 0, se: 0 },
        { label: "@ 艾特", tpl: "@", ss: 0, se: 0 },
        { label: "& 与", tpl: "&", ss: 0, se: 0 },
        { label: "- 连字符", tpl: "-", ss: 0, se: 0 },
        { label: "_ 下划线", tpl: "_", ss: 0, se: 0 },
        { label: "／ 全角斜杠", tpl: "／", ss: 0, se: 0 },
        { label: "/ 斜杠", tpl: "/", ss: 0, se: 0 },
        { label: "【 】", tpl: "【】", ss: 1, se: 1 },
        { label: "[ ]", tpl: "[]", ss: 1, se: 1 },
        { label: "( )", tpl: "()", ss: 1, se: 1 },
        { label: "　　空格", tpl: " ", ss: 0, se: 0 },
        { label: "→ => 箭头", tpl: " => ", ss: 0, se: 0 }
      ]
    },
    {
      id: "tail",
      label: "扩展名 / 标记",
      items: [
        { label: ".mkv", tpl: ".mkv", ss: 0, se: 0 },
        { label: ".mp4", tpl: ".mp4", ss: 0, se: 0 },
        { label: ".ass", tpl: ".ass", ss: 0, se: 0 },
        { label: ".srt", tpl: ".srt", ss: 0, se: 0 },
        { label: "1080p", tpl: "1080p", ss: 0, se: 0 },
        { label: "2160p", tpl: "2160p", ss: 0, se: 0 },
        { label: "WEB-DL", tpl: "WEB-DL", ss: 0, se: 0 },
        { label: "BDRip", tpl: "BDRip", ss: 0, se: 0 },
        { label: "x265", tpl: "x265", ss: 0, se: 0 },
        { label: "x264", tpl: "x264", ss: 0, se: 0 },
        { label: "Remux", tpl: "Remux", ss: 0, se: 0 },
        { label: "简繁内封", tpl: "简繁内封", ss: 0, se: 4 },
        { label: "简繁日内封", tpl: "简繁日内封", ss: 0, se: 5 },
        { label: "简体内嵌", tpl: "简体内嵌", ss: 0, se: 4 },
        { label: "繁体内嵌", tpl: "繁体内嵌", ss: 0, se: 4 }
      ]
    }
  ], re = "nr.panel.", ie = {}, se = null, fe = !1, le = !0;
  function he(e, n) {
    try {
      var t = window.localStorage.getItem(re + e);
      if (t !== null && t !== "") return JSON.parse(t);
    } catch {
    }
    return Object.prototype.hasOwnProperty.call(ie, e) ? ie[e] : n;
  }
  function me(e, n) {
    if (ie[e] = n, !(fe || le)) {
      try {
        window.localStorage.setItem(re + e, JSON.stringify(n));
      } catch {
      }
      se && clearTimeout(se), se = setTimeout(function() {
        se = null, z("POST", "/prefs", { prefs: ie }).catch(function() {
        });
      }, 400);
    }
  }
  function We() {
    try {
      return window.localStorage.setItem(re + "__probe", "1"), window.localStorage.removeItem(re + "__probe"), !0;
    } catch {
      return !1;
    }
  }
  function Ye() {
    if (We()) {
      le = !1;
      return;
    }
    z("GET", "/prefs").then(function(e) {
      var n = e && e.data && e.data.prefs || null;
      if (!(!n || typeof n != "object")) {
        fe = !0;
        try {
          if (typeof n.collapsed == "boolean" && n.collapsed !== T.collapsed) {
            T.collapsed = n.collapsed;
            var t = o("snippetToggle");
            t && (t.textContent = n.collapsed ? "展开" : "收起"), ee();
          }
          if (typeof n.group == "string" && n.group !== T.group) {
            var a = !1;
            ve.forEach(function(i) {
              i.id === n.group && (a = !0);
            }), a && (T.group = n.group, ge(), ee());
          }
          typeof n.view == "string" && n.view !== r.view && Z(n.view);
        } finally {
          fe = !1, le = !1;
        }
      }
    }).catch(function() {
      le = !1;
    });
  }
  var T = {
    group: he("group", "rule"),
    collapsed: he("collapsed", ke)
  };
  function ge() {
    var e = o("snippetCats");
    e && (e.textContent = "", ve.forEach(function(n) {
      var t = document.createElement("button");
      t.type = "button", t.textContent = n.label + " " + n.items.length, t.classList.toggle("active", n.id === T.group), t.addEventListener("click", function(a) {
        a.stopPropagation(), T.group = n.id, me("group", n.id), ge(), ee();
      }), e.appendChild(t);
    }));
  }
  function ee() {
    var e = o("snippetBody");
    if (e) {
      e.textContent = "", e.classList.toggle("collapsed", T.collapsed);
      var n = null;
      ve.forEach(function(t) {
        t.id === T.group && (n = t);
      }), n && n.items.forEach(function(t) {
        var a = document.createElement("button");
        a.type = "button", a.className = "snip" + (t.tone === "regex" ? " regex" : "") + (t.tone === "danger" ? " danger" : ""), a.title = t.tpl + `
点击插入到光标处`;
        var i = document.createElement("span");
        if (i.className = "snip-label", i.textContent = t.label, a.appendChild(i), t.tpl !== t.label && t.tpl.trim() !== "") {
          var s = document.createElement("span");
          s.className = "snip-sep", s.textContent = "·", a.appendChild(s);
          var l = document.createElement("span");
          l.textContent = t.tpl.length > 26 ? t.tpl.slice(0, 26) + "…" : t.tpl, a.appendChild(l);
        }
        a.addEventListener("click", function() {
          Me(t.tpl, t.ss, t.se);
        }), a.addEventListener("mousedown", function(c) {
          c.preventDefault();
        }), e.appendChild(a);
      });
    }
  }
  var be = "nr.panel.height";
  function xe(e) {
    var n = h.querySelector(".workbench");
    if (!n) return 0;
    var t = Math.round(e), a = Math.round((window.innerHeight || 900) * 1.8);
    return t = Math.max(280, Math.min(t, Math.max(520, a))), h.style.setProperty("--nr-wb-h", t + "px"), t;
  }
  function Je() {
    var e = h.querySelector(".workbench");
    if (!e || !e.parentNode) return;
    var n = h.querySelector("#wbResize");
    n || (n = document.createElement("div"), n.className = "wb-resize", n.id = "wbResize", n.setAttribute("role", "separator"), n.setAttribute("aria-label", "拖动调整词表高度，双击恢复自适应"), n.title = "拖动调整高度，双击恢复自适应", e.parentNode.insertBefore(n, e.nextSibling));
    try {
      var t = parseInt(window.localStorage.getItem(be) || "0", 10);
      t > 0 && xe(t);
    } catch {
    }
    var a = !1, i = 0, s = 0;
    n.addEventListener("pointerdown", function(c) {
      a = !0, i = c.clientY, s = e.getBoundingClientRect().height, n.classList.add("is-dragging");
      try {
        n.setPointerCapture(c.pointerId);
      } catch {
      }
      c.preventDefault();
    }), n.addEventListener("pointermove", function(c) {
      a && (xe(s + (c.clientY - i)), E());
    });
    function l(c) {
      if (a) {
        a = !1, n.classList.remove("is-dragging");
        try {
          n.releasePointerCapture(c.pointerId);
        } catch {
        }
        var d = h.style.getPropertyValue("--nr-wb-h");
        try {
          d && window.localStorage.setItem(be, String(parseInt(d, 10)));
        } catch {
        }
      }
    }
    n.addEventListener("pointerup", l), n.addEventListener("pointercancel", l), n.addEventListener("dblclick", function() {
      h.style.removeProperty("--nr-wb-h");
      try {
        window.localStorage.removeItem(be);
      } catch {
      }
      E();
    }), n.setAttribute("tabindex", "0"), n.addEventListener("keydown", function(c) {
      var d = Math.round(e.getBoundingClientRect().height);
      c.key === "ArrowUp" || c.key === "ArrowDown" ? (xe(d + (c.key === "ArrowDown" ? 24 : -24)), E(), c.preventDefault()) : c.key === "Home" && (h.style.removeProperty("--nr-wb-h"), E(), c.preventDefault());
    });
  }
  function Xe() {
    ge(), ee();
    var e = o("snippetToggle");
    e && (e.textContent = T.collapsed ? "展开" : "收起", e.addEventListener("click", function() {
      T.collapsed = !T.collapsed, e.textContent = T.collapsed ? "展开" : "收起", me("collapsed", T.collapsed), ee(), E();
    }));
  }
  function Y(e) {
    r.text = e;
    var n = o("codeArea");
    if (n.value !== e) {
      var t = r.selStart, a = r.selEnd;
      t > e.length && (t = e.length), a > e.length && (a = e.length), a < t && (a = t), n.value = e, r.selStart = t, r.selEnd = a;
    }
    U();
  }
  function Me(e, n, t) {
    var a = o("codeArea"), i = r.text, s = typeof r.selStart == "number" ? r.selStart : -1, l = typeof r.selEnd == "number" ? r.selEnd : s;
    s < 0 && a && (s = a.selectionStart, l = a.selectionEnd), s < 0 && (s = i.length), s < 0 && (s = 0), l < s && (l = s), s > i.length && (s = i.length), l > i.length && (l = i.length);
    var c = i.lastIndexOf(`
`, Math.max(0, s - 1)) + 1, d = i.indexOf(`
`, s), f = d === -1 ? i.length : d, u = i.slice(c, f), p = u.trim() === "", g, v, m = n || 0, L = typeof t == "number" ? t : m;
    if (l > s)
      g = i.slice(0, s) + e + i.slice(l), v = s;
    else if (p) {
      var w = i.slice(f);
      g = i.slice(0, c) + e + w, v = c;
    } else
      g = i.slice(0, s) + e + i.slice(s), v = s;
    Y(g), requestAnimationFrame(function() {
      var y = o("codeArea");
      y && (y.focus(), y.setSelectionRange(v + m, v + L), r.selStart = y.selectionStart, r.selEnd = y.selectionEnd, P(y));
    });
  }
  function Ze(e) {
    var n = e.currentTarget, t = e.metaKey || e.ctrlKey;
    if (t && e.key.toLowerCase() === "f") {
      e.preventDefault(), o("searchInput").focus(), o("searchInput").select();
      return;
    }
    if (t && e.key.toLowerCase() === "s") {
      e.preventDefault(), ye();
      return;
    }
    if (t && e.key === "/") {
      e.preventDefault();
      var a = n.selectionStart || 0, i = n.selectionEnd || a, s = r.text.lastIndexOf(`
`, Math.max(0, a - 1)) + 1, l = r.text.indexOf(`
`, i), c = l === -1 ? r.text.length : l, d = r.text.slice(s, c).split(`
`), f = d.filter(function(x) {
        return x.trim().length > 0;
      }), u = f.length > 0 && f.every(function(x) {
        return x.trimStart().charAt(0) === "#";
      }), p = d.map(function(x) {
        return x.trim() ? u ? x.replace(/^(\s*)#\s?/, "$1") : "# " + x : x;
      }).join(`
`), g = r.text.slice(0, s) + p + r.text.slice(c);
      Y(g), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(s, s + p.length), P(x);
      });
      return;
    }
    if (t && e.key.toLowerCase() === "d") {
      e.preventDefault();
      var v = n.selectionStart || 0, m = r.text.lastIndexOf(`
`, Math.max(0, v - 1)) + 1, L = r.text.indexOf(`
`, v), w = L === -1 ? r.text.length : L, y = r.text.slice(m, w), H = r.text.slice(0, w) + `
` + y + r.text.slice(w), O = w + 1 + (v - m);
      Y(H), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(O, O), P(x);
      });
      return;
    }
    if (e.altKey && !t && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      var k = n.selectionStart || 0, I = r.text.split(`
`), A = r.text.slice(0, k).split(`
`).length - 1, S = e.key === "ArrowUp" ? A - 1 : A + 1;
      if (S < 0 || S >= I.length) return;
      var N = k - ae(r.text, A + 1).start, C = I.slice(), R = C[A];
      C[A] = C[S], C[S] = R;
      var D = C.join(`
`), q = ae(D, S + 1).start + Math.min(N, C[S].length);
      Y(D), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(q, q), P(x);
      });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      var V = n.selectionStart || 0, rt = n.selectionEnd || V, it = r.text.slice(0, V) + "  " + r.text.slice(rt);
      Y(it), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(V + 2, V + 2), P(x);
      });
    }
  }
  function Qe() {
    var e = [];
    return o("mtTv").checked && e.push("tv"), o("mtMovie").checked && e.push("movie"), {
      enabled: o("enabledChk").checked,
      media_types: e,
      categories: o("catInput").value.split(/[,，]/).map(function(n) {
        return n.trim();
      }).filter(Boolean),
      apply_to_companions: o("compChk").checked
    };
  }
  function ye() {
    var e = o("saveBtn");
    e.disabled = !0;
    var n = Ve(r.text, r.modes), t = Qe(), a = {
      enabled: t.enabled,
      media_types: t.media_types,
      categories: t.categories,
      apply_to_companions: t.apply_to_companions,
      rules: n
    };
    z("POST", M + "/config", a).then(function() {
      r.savedText = r.text, r.rules = n, r.cfg = a, o("ruleEnabledCount").textContent = String(n.filter(function(i) {
        return i.enabled !== !1;
      }).length), ne(), J("已保存 " + n.length + " 条规则", "ok"), et();
    }).catch(function(i) {
      J("保存失败：" + i.message, "err");
    }).finally(function() {
      e.disabled = !1;
    });
  }
  function et() {
    z("GET", M + "/stats").then(function(e) {
      var n = e && e.data || {};
      o("hitCount").textContent = String(n.hit_count || 0), typeof n.enabled == "boolean" && (o("enabledChk").checked = n.enabled);
    }).catch(function() {
    });
  }
  function Ae(e, n) {
    var t = o("stateDot");
    t.className = "dot " + (e ? "on" : "off"), o("stateText").textContent = n;
  }
  function _e(e, n) {
    return typeof e == "boolean" ? e : n;
  }
  function tt() {
    Promise.all([
      z("GET", M + "/config"),
      z("GET", M + "/stats").catch(function() {
        return null;
      })
    ]).then(function(e) {
      var n = e[0] && e[0].data || {}, t = Array.isArray(n.rules) ? n.rules : [];
      r.cfg = n, r.rules = t, r.modes = t.map(function(l) {
        return l.kind === "regex" ? "regex" : "plain";
      });
      var a = ze(t);
      r.text = a.text, r.savedText = a.text, r.modes = a.modes, o("codeArea").value = r.text, o("enabledChk").checked = _e(n.enabled, !1);
      var i = Array.isArray(n.media_types) ? n.media_types : ["tv", "movie"];
      o("mtTv").checked = i.indexOf("tv") >= 0, o("mtMovie").checked = i.indexOf("movie") >= 0, o("catInput").value = (Array.isArray(n.categories) ? n.categories : []).join(", "), o("compChk").checked = _e(n.apply_to_companions, !0);
      var s = e[1] && e[1].data || {};
      o("hitCount").textContent = String(s.hit_count || 0), o("ruleEnabledCount").textContent = String(t.filter(function(l) {
        return l.enabled !== !1;
      }).length), U(), Ae(!0, "已连接"), Q();
    }).catch(function(e) {
      Ae(!1, "加载失败"), J(e.message, "err");
    });
  }
  function nt() {
    var e = o("pvRel").value.trim(), n = o("pvSrc").value.trim();
    if (!e) {
      J("请填写目标相对路径", "err");
      return;
    }
    var t = o("pvBtn");
    t.disabled = !0, z("POST", M + "/preview", { rel_path: e, source_name: n, companions: [] }).then(function(a) {
      var i = a && a.data || {}, s = o("pvResult");
      s.classList.remove("hidden"), s.textContent = "";
      var l = document.createElement("div");
      l.className = "head";
      var c = document.createElement("span");
      if (c.className = "badge " + (i.changed ? "ok" : "warn"), c.textContent = i.changed ? "命中，已改写" : "未命中，保持原样", l.appendChild(c), typeof i.applied == "number") {
        var d = document.createElement("span");
        d.className = "badge neutral", d.textContent = "生效 " + i.applied + " 条", l.appendChild(d);
      }
      s.appendChild(l);
      var f = document.createElement("div");
      f.className = "io";
      var u = document.createElement("span");
      u.className = "lbl", u.textContent = "改写前";
      var p = document.createElement("span");
      p.className = "val before", p.textContent = e, f.appendChild(u), f.appendChild(p);
      var g = document.createElement("span");
      g.className = "lbl", g.textContent = "改写后";
      var v = document.createElement("span");
      v.className = "val " + (i.changed ? "after" : "same"), v.textContent = i.rel_path || "(空)", f.appendChild(g), f.appendChild(v), s.appendChild(f), E();
    }).catch(function(a) {
      J("预演失败：" + a.message, "err");
    }).finally(function() {
      t.disabled = !1;
    });
  }
  function at() {
    B.area = o("codeArea"), B.area.addEventListener("input", function(t) {
      r.text = t.currentTarget.value, U(), P(t.currentTarget);
    }), B.area.addEventListener("scroll", function(t) {
      r.scrollTop = t.currentTarget.scrollTop, r.scrollLeft = t.currentTarget.scrollLeft, X();
    }), B.area.addEventListener("keyup", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("click", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("select", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("focus", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("keydown", Ze), document.addEventListener("selectionchange", function() {
      var t = B.area;
      !t || Se() !== t || (r.selStart = t.selectionStart || 0, r.selEnd = t.selectionEnd || r.selStart);
    }), o("searchInput").addEventListener("input", function(t) {
      r.query = t.target.value, r.matchCursor = 0, U();
    }), o("searchInput").addEventListener("keydown", function(t) {
      t.key === "Enter" ? (t.preventDefault(), pe(t.shiftKey ? -1 : 1)) : t.key === "Escape" && (r.query = "", t.target.value = "", U(), B.area.focus());
    }), o("searchPrev").addEventListener("click", function() {
      pe(-1);
    }), o("searchNext").addEventListener("click", function() {
      pe(1);
    }), o("searchClear").addEventListener("click", function() {
      r.query = "", o("searchInput").value = "", U();
    });
    function e(t, a) {
      var i = o(t), s = i.classList.contains("hidden");
      h.querySelectorAll(".pop").forEach(function(l) {
        l.classList.add("hidden");
      }), s && (a(), i.classList.remove("hidden"));
    }
    if (o("outlineBtn").addEventListener("click", function(t) {
      t.stopPropagation(), e("outlinePop", Te);
    }), o("insertBtn").addEventListener("click", function(t) {
      t.stopPropagation(), e("insertPop", function() {
        var a = o("insertPop");
        a.textContent = "";
        var i = document.createElement("div");
        i.className = "pop-head", i.textContent = "在当前行插入标准语法", a.appendChild(i), [
          { label: "替换规则", desc: "原始片段 => 替换片段（字面）", tpl: "原始片段 => 替换片段", ss: 0, se: 4 },
          { label: "正则规则", desc: "插入后把该行类型切成「正则」", tpl: "(?i)正则模式(.*) => 替换${1}", ss: 0, se: 4 },
          { label: "删除片段", desc: "右值留空，命中即从文件名中抹除", tpl: "要删除的片段 => ", ss: 0, se: 6 },
          { label: "分组标题", desc: "为替换表划分章节，支持目录快跳", tpl: "============= 分组名称 =============", ss: 15, se: 19 }
        ].forEach(function(s) {
          var l = document.createElement("button");
          l.type = "button", l.className = "pop-item", l.style.flexDirection = "column", l.style.alignItems = "flex-start";
          var c = document.createElement("span");
          c.className = "truncate", c.textContent = s.label;
          var d = document.createElement("span");
          d.className = "desc", d.textContent = s.desc, l.appendChild(c), l.appendChild(d), l.addEventListener("click", function() {
            o("insertPop").classList.add("hidden"), Me(s.tpl, s.ss, s.se);
          }), a.appendChild(l);
        });
      });
    }), document.addEventListener("click", function() {
      h.querySelectorAll(".pop").forEach(function(t) {
        t.classList.add("hidden");
      });
    }), o("diagBtn").addEventListener("click", Ue), Array.prototype.forEach.call(h.querySelectorAll(".segmented button"), function(t) {
      t.addEventListener("click", function() {
        Z(t.dataset.view);
      });
    }), o("previewList").addEventListener("click", function(t) {
      var a = t.target.closest("#previewMore");
      if (a) {
        r.previewExpanded = !0, ue(), E();
        return;
      }
      var i = t.target.closest("[data-line]");
      i && W(Number(i.dataset.line), { selectLine: !0 });
    }), o("previewChips").addEventListener("click", function(t) {
      var a = t.target.closest("[data-filter]");
      a && (r.previewFilter = a.dataset.filter, r.previewExpanded = !1, ue(), E());
    }), o("outlinePop").addEventListener("click", function(t) {
      var a = t.target.closest("[data-line]");
      a && (o("outlinePop").classList.add("hidden"), W(Number(a.dataset.line), { selectLine: !1 }));
    }), o("gutterViewport").addEventListener("click", function(t) {
      var a = t.target.closest("[data-line]");
      a && W(Number(a.dataset.line), { selectLine: !0 });
    }), Xe(), Je(), (function() {
      var t = {
        addBtn: "新增规则",
        saveBtn: "保存",
        outlineBtn: "规则大纲",
        insertBtn: "插入片段",
        sandboxBtn: "预演替换",
        diagBtn: "诊断"
      };
      Object.keys(t).forEach(function(a) {
        var i = o(a);
        i && !i.getAttribute("title") && i.setAttribute("title", t[a]);
      });
    })(), o("addBtn").addEventListener("click", function() {
      for (var t = r.text.split(`
`), a = t.length; a > 0 && !t[a - 1].trim(); ) a -= 1;
      var i = t.slice(0, a).join(`
`) + (a > 0 ? `
` : "") + "新片段 => 替换片段", s = (r.modes || []).slice(0, a);
      s.push("plain"), r.modes = s, Y(i), r.view === "preview" && Z("code"), requestAnimationFrame(function() {
        var l = r.analysis.totalLines;
        W(l, { selectLine: !0 });
        var c = o("codeArea"), d = ae(r.text, l);
        c.setSelectionRange(d.start, d.start + 3);
      });
    }), o("saveBtn").addEventListener("click", ye), o("enabledChk").addEventListener("change", function() {
      o("dirtyTag").classList.remove("hidden");
    }), o("sandboxBtn").addEventListener("click", function() {
      var t = o("sandboxBar"), a = t.classList.contains("hidden");
      t.classList.toggle("hidden", !a), this.classList.toggle("primary", a), this.setAttribute("aria-expanded", String(a)), E(), a && o("pvRel").focus();
    }), o("sandboxForm").addEventListener("submit", function(t) {
      t.preventDefault(), nt();
    }), typeof ResizeObserver < "u") {
      var n = new ResizeObserver(function() {
        Q(), E();
      });
      n.observe(h), n.observe(o("stage"));
    }
    window.addEventListener("resize", function() {
      Q(), E();
    }), document.addEventListener("keydown", function(t) {
      h.contains(Se()) && (t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "s" && (t.preventDefault(), ye());
    });
  }
  return at(), Z(he("view", "code")), Ye(), E(), tt(), setTimeout(function() {
    Q(), E();
  }, 80), function() {
    try {
      typeof te == "function" && te();
    } catch {
    }
    typeof clearTimeout == "function" && clearTimeout(ce);
  };
}
function ot(h) {
  const b = h.querySelector(".stage");
  if (!b) return !1;
  try {
    return window.getComputedStyle(b).position === "relative";
  } catch {
    return !1;
  }
}
function ct(h) {
  var K;
  let b = !1;
  const F = () => {
    b || (b = !0, h.style.visibility = "");
  }, $ = Date.now(), G = () => {
    if (ot(h) || Date.now() - $ > 2500) {
      F();
      return;
    }
    requestAnimationFrame(G);
  };
  try {
    const j = h.getRootNode(), M = (K = j == null ? void 0 : j.querySelector) == null ? void 0 : K.call(j, 'link[rel="stylesheet"]');
    M && (M.addEventListener("load", () => requestAnimationFrame(G), { once: !0 }), M.addEventListener("error", F, { once: !0 }));
  } catch {
  }
  requestAnimationFrame(G);
}
function dt(h, b) {
  h.classList.add("nr-panel"), h.style.visibility = "hidden", h.innerHTML = st;
  const F = lt(h, b);
  return ct(h), () => {
    try {
      F == null || F();
    } finally {
      h.innerHTML = "", h.style.visibility = "", h.classList.remove("nr-panel");
    }
  };
}
function ut(h) {
  h.innerHTML = "", h.classList.remove("nr-panel");
}
export {
  dt as mount,
  ut as unmount
};
