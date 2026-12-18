const We = `    <!-- 顶部状态条 -->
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
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          新增规则
        </button>
        <button id="saveBtn" class="btn sm primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>
          保存
        </button>
      </div>
    </div>

    <div class="workbench">
      <!-- 工具栏 -->
      <div class="wb-toolbar">
        <div class="wb-toolbar-group">
          <div class="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="searchInput" type="text" placeholder="搜索替换表 (⌘F)" aria-label="在当前替换表中搜索" />
            <span id="searchCount" class="search-count hidden">0</span>
            <button id="searchPrev" class="search-nav hidden" title="上一个匹配（Shift+Enter）" aria-label="上一个匹配">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 15 6-6 6 6"/></svg>
            </button>
            <button id="searchNext" class="search-nav hidden" title="下一个匹配（Enter）" aria-label="下一个匹配">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button id="searchClear" class="search-nav hidden" title="清空搜索" aria-label="清空搜索">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="pop-wrap">
            <button id="outlineBtn" class="btn sm" title="章节快跳">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12h-8M21 6H8M21 18h-8M3 6v4c0 1.1.9 2 2 2h3M3 10v6c0 1.1.9 2 2 2h3"/></svg>
              目录
              <span id="outlineCount" class="badge neutral">0</span>
            </button>
            <div id="outlinePop" class="pop hidden"></div>
          </div>

          <div class="pop-wrap">
            <button id="insertBtn" class="btn sm" title="插入分组标题模板">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              插入模板
            </button>
            <div id="insertPop" class="pop hidden"></div>
          </div>
        </div>

        <div class="wb-toolbar-group">
          <button id="diagBtn" class="btn sm hidden"></button>
          <button id="sandboxBtn" class="btn sm" aria-expanded="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/><path d="M7 15h10"/></svg>
            实时预演
          </button>
          <div class="segmented" role="group" aria-label="替换表视图模式">
            <button data-view="scope" title="生效范围（媒体类型 / 分类 / 伴生文件）">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/></svg>
              范围
            </button>
            <button data-view="code" class="active" title="源码视图">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>
              源码
            </button>
            <button data-view="split" title="源码 + 预览分栏">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>
              分栏
            </button>
            <button data-view="preview" title="结构化预览">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              预览
            </button>
          </div>
        </div>
      </div>

      <!-- 快捷片段 / 符号板 -->
      <div class="snippet-bar" id="snippetBar">
        <div class="snippet-head">
          <span class="snippet-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2M9 20h6M12 4v16"/></svg>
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
function Je(g, y) {
  var V = "NameRewrite", G = 22, oe = 24, ee = 150, Ee = (function() {
    try {
      var e = window.mpPluginBridge;
      return e && typeof e.fetch == "function" ? e : null;
    } catch {
      return null;
    }
  })();
  y || (y = Ee);
  var R = "/api/v1/plugin/proxy/" + encodeURIComponent(V);
  function te(e) {
    g.dataset.theme = e === "light" ? "light" : "dark";
    try {
      g.parentElement && (g.parentElement.dataset.theme = g.dataset.theme);
    } catch {
    }
  }
  function we() {
    if (!y) return "dark";
    if (y.theme === "light" || y.theme === "dark") return y.theme;
    if (typeof y.getTheme == "function")
      try {
        var e = y.getTheme();
        return e && typeof e.then == "function" ? (e.then(te).catch(function() {
        }), "dark") : e;
      } catch {
      }
    return "dark";
  }
  te(we());
  var Y = null;
  if (y && typeof y.onThemeChange == "function")
    try {
      Y = y.onThemeChange(function(e) {
        te(e);
      });
    } catch {
      Y = null;
    }
  function Le(e, n) {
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
  function ke(e) {
    var n = e.charAt(0) === "/" ? e : "/" + e;
    return n.indexOf(R) === 0 && (n = n.slice(R.length) || "/"), n.charAt(0) === "/" ? n : "/" + n;
  }
  function K(e, n, t) {
    var a = ke(n), i = { Accept: "application/json" }, r = { method: e, headers: i };
    t !== void 0 && (i["Content-Type"] = "application/json", r.body = JSON.stringify(t));
    var l;
    if (y && typeof y.fetch == "function")
      l = y.fetch(a, r);
    else if (typeof fetch == "function")
      l = fetch(R + a, r);
    else
      return Promise.reject(new Error("宿主能力桥不可用"));
    return Promise.resolve(l).then(function(c) {
      return Promise.resolve(c.text()).then(function(p) {
        return Le(c, p);
      });
    });
  }
  function U(e, n) {
    var t = g.querySelector("#toastBox");
    if (t) {
      var a = document.createElement("div");
      a.className = "toast-item " + (n || ""), a.textContent = e, t.appendChild(a), setTimeout(function() {
        a.remove();
      }, 2800);
    }
    try {
      var i = y && y.toast;
      if (i) {
        var r = i[n] || i.info;
        typeof r == "function" && r(e);
      }
    } catch {
    }
  }
  var ne = 0;
  function N() {
    !y || typeof y.reportHeight != "function" || (clearTimeout(ne), ne = setTimeout(function() {
      try {
        y.reportHeight(g.scrollHeight);
      } catch {
      }
    }, 40));
  }
  var ce = /^\s*(?:#+\s*)?[=\-*~_]{3,}\s*([^=\-*~_#\r\n]+?)\s*[=\-*~_]{3,}\s*$/, Se = /^\s*#+\s*(.+?)\s*$/, ae = "()[]{}|*+?^$";
  function Te(e) {
    if (!e) return !1;
    if (e.indexOf("(?") >= 0 || e.indexOf("\\") >= 0) return !0;
    for (var n = 0; n < ae.length; n += 1)
      if (e.indexOf(ae[n]) >= 0) return !0;
    return !1;
  }
  function M(e, n, t) {
    if (t) {
      var a = e[e.length - 1];
      a && a.type === n ? a.text += t : e.push({ type: n, text: t });
    }
  }
  function de(e, n) {
    for (var t = 0, a = e.length; t < a; ) {
      var i = e[t];
      if (i === "\\" && t + 1 < a) {
        var r = t + 2;
        e[t + 1] === "x" && t + 3 < a && /^[0-9a-fA-F]{2}$/.test(e.substr(t + 2, 2)) ? r = t + 4 : e[t + 1] === "u" && t + 5 < a && /^[0-9a-fA-F]{4}$/.test(e.substr(t + 2, 4)) && (r = t + 6), M(n, "escape", e.slice(t, r)), t = r;
        continue;
      }
      if (i === "(" && e[t + 1] === "?") {
        var l = /^\(\?[imsxU-]+:?\)|^\(\?(?:[:=!]|<=|<!|[imsxU-]+:)/.exec(e.slice(t));
        if (l) {
          M(n, "regex", l[0]), t += l[0].length;
          continue;
        }
      }
      if (ae.indexOf(i) >= 0) {
        M(n, "regex", i), t += 1;
        continue;
      }
      M(n, "text", i), t += 1;
    }
  }
  function Ne(e, n) {
    var t = e, a = "", i = /([ \t]+)$/.exec(e);
    i && i.index > 0 && (t = e.slice(0, i.index), a = i[1]);
    for (var r = 0; r < t.length; ) {
      var l = t[r];
      if (l === "\\" && r + 1 < t.length && /[0-9nrt\\]/.test(t[r + 1])) {
        M(n, "escape", t.slice(r, r + 2)), r += 2;
        continue;
      }
      if (l === "$" && r + 1 < t.length) {
        var c = /^\$\{?\d+\}?|^\$&/.exec(t.slice(r));
        if (c) {
          M(n, "escape", c[0]), r += c[0].length;
          continue;
        }
      }
      M(n, "replacement", l), r += 1;
    }
    a && M(n, "trailing-space", a);
  }
  function ue(e, n, t) {
    var a = e.indexOf(n);
    return a >= 0 ? { index: a, len: n.length } : (a = e.indexOf(t), a >= 0 ? { index: a, len: t.length } : null);
  }
  function pe(e) {
    var n = String(e || "").trim();
    if (!n) return null;
    var t = n.replace(/\(\?[imsxU-]+\)/g, "").replace(/\(\?[imsxU-]+:/g, "(?:");
    try {
      return new RegExp(t), null;
    } catch (a) {
      return "正则语法错误：" + (a && a.message ? a.message : "无法编译");
    }
  }
  function Me(e, n, t) {
    var a = e.trim(), i = [];
    if (!a) return { line: n, raw: e, kind: "empty", tokens: [], pattern: "", replacement: "" };
    var r = ce.exec(e);
    if (r)
      return { line: n, raw: e, kind: "section", sectionTitle: r[1].trim(), tokens: [{ type: "section", text: e }] };
    if (a.charAt(0) === "#") {
      var l = Se.exec(e);
      return {
        line: n,
        raw: e,
        kind: "comment",
        sectionTitle: l && l[1] ? l[1].trim() : "",
        tokens: [{ type: "comment", text: e }]
      };
    }
    if (a.indexOf("=>") >= 0) {
      var c = ue(e, " => ", "=>");
      if (c) {
        var p = e.slice(0, c.index), f = e.slice(c.index, c.index + c.len), d = e.slice(c.index + c.len), u = /[ \t]+$/.test(d) && d.trim().length > 0, m = p;
        if (t === "plain")
          for (var v = 0; v < m.length; v += 1) M(i, "text", m[v]);
        else
          de(m, i);
        M(i, "operator", f), Ne(d, i);
        var h = null;
        if (!p.trim())
          h = { severity: "error", message: "替换片段不能为空" };
        else if (t === "regex") {
          var w = pe(p);
          w && (h = { severity: "error", message: w });
        } else p.trim() === d.trim() && d.trim() && (h = { severity: "warning", message: "左右两侧内容完全相同，该规则不会产生任何变化" });
        return {
          line: n,
          raw: e,
          kind: h && h.severity === "error" ? "invalid" : "replace",
          pattern: p.trim(),
          replacement: d,
          hasTrailingSpace: u,
          tokens: i,
          diagnostic: h
        };
      }
    }
    de(e, i);
    var E = null;
    if (t === "regex") {
      var x = pe(a);
      x && (E = { severity: "error", message: x });
    } else a.indexOf("=>") < 0 && Te(a) && t === "plain" && (E = {
      severity: "warning",
      message: "包含正则元字符，但当前按字面匹配；若确需正则请把类型切成「正则」"
    });
    return {
      line: n,
      raw: e,
      kind: E && E.severity === "error" ? "invalid" : "plain",
      pattern: a,
      replacement: "",
      tokens: i,
      diagnostic: E
    };
  }
  function Ae(e, n) {
    for (var t = e.split(/\r?\n/), a = new Array(t.length), i = [], r = [], l = { ruleCount: 0, commentCount: 0, replaceCount: 0, plainCount: 0, invalidCount: 0, enabledCount: 0, disabledCount: 0 }, c = -1, p = -1, f = 0; f < t.length; f += 1) {
      var d = n && n[f] ? n[f] : "plain", u = Me(t[f], f + 1, d);
      if (a[f] = u, u.kind === "section")
        l.commentCount += 1, i.push({ line: u.line, title: u.sectionTitle || u.raw.trim(), count: 0 }), c = i.length - 1;
      else if (u.kind === "comment") {
        if (l.commentCount += 1, u.sectionTitle && u.sectionTitle.length <= 40) {
          var m = f > 0 ? a[f - 1] : null, v = t[f + 1] || "", h = v.trim();
          (f === 0 || !m || m.kind === "empty") && h && h.charAt(0) !== "#" && (i.push({ line: u.line, title: u.sectionTitle, count: 0 }), c = i.length - 1);
        }
      } else u.kind !== "empty" && (p += 1, u.ruleIndex = p, u.enabled = !0, l.ruleCount += 1, c >= 0 && (i[c].count += 1), u.kind === "replace" ? l.replaceCount += 1 : u.kind === "plain" ? l.plainCount += 1 : u.kind === "invalid" && (l.invalidCount += 1));
      u.diagnostic && r.push(Object.assign({ line: u.line }, u.diagnostic));
    }
    return { lines: a, sections: i, diagnostics: r, stats: l, totalLines: t.length };
  }
  var _e = {
    text: "wt-text",
    comment: "wt-comment",
    section: "wt-section",
    operator: "wt-operator",
    regex: "wt-regex",
    escape: "wt-escape",
    replacement: "wt-replacement",
    "trailing-space": "wt-trailing-space"
  };
  function Be(e, n) {
    if (!e || e.length === 0) return document.createTextNode(" ");
    var t = document.createDocumentFragment();
    return e.forEach(function(a) {
      var i = document.createElement("span");
      i.className = _e[a.type] || "wt-text";
      var r = a.text.toLowerCase();
      if (!n || r.indexOf(n) < 0)
        i.textContent = a.text;
      else {
        for (var l = 0, c = r.indexOf(n, l); c >= 0; ) {
          c > l && i.appendChild(document.createTextNode(a.text.slice(l, c)));
          var p = document.createElement("mark");
          p.className = "wt-search-hit", p.appendChild(document.createTextNode(a.text.slice(c, c + n.length))), i.appendChild(p), l = c + n.length, c = r.indexOf(n, l);
        }
        l < a.text.length && i.appendChild(document.createTextNode(a.text.slice(l)));
      }
      t.appendChild(i);
    }), t;
  }
  function Pe(e) {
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
  var ve = !1;
  try {
    ve = !!(window.matchMedia && window.matchMedia("(max-width: 820px)").matches);
  } catch {
  }
  var s = {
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
  }, A = {};
  function o(e) {
    return g.querySelector("#" + e);
  }
  function fe() {
    var e = g.getRootNode ? g.getRootNode() : null;
    return e && e.activeElement ? e.activeElement : document.activeElement;
  }
  function Oe(e) {
    var n = [], t = [], a = null;
    return e.forEach(function(i) {
      var r = i.kind === "regex" ? "regex" : "plain", l = i.pattern || "", c;
      i.replacement === "" || i.replacement === null || i.replacement === void 0 ? (c = l + " =>", typeof i.replacement == "string" && i.replacement === "" && (c = l + " => ")) : c = l + " => " + i.replacement, i.when && (c += " @@ " + i.when);
      var p = i.note || "";
      p && p !== a && (n.push("============= " + p + " ============="), t.push(null), a = p), n.push(c), t.push(r), i.note || (a = null);
    }), { text: n.join(`
`), modes: t, lineCount: n.length };
  }
  function Ie(e, n) {
    for (var t = e.split(/\r?\n/), a = [], i = "", r = 0; r < t.length; r += 1) {
      var l = t[r], c = "", p = l.indexOf("@@");
      p >= 0 && (c = l.slice(p + 2).trim(), l = l.slice(0, p));
      var f = l.trim();
      if (f) {
        var d = ce.exec(l);
        if (d) {
          i = d[1].trim();
          continue;
        }
        if (f.charAt(0) !== "#") {
          var u = n && r < n.length && n[r] ? n[r] : "plain", m = f, v = "", h = ue(l, " => ", "=>");
          h && (m = l.slice(0, h.index).trim(), v = l.slice(h.index + h.len), v = v.replace(/^[ \t]+/, ""), v.length === 0 && (v = "")), m && a.push({
            enabled: !0,
            kind: u === "regex" ? "regex" : "plain",
            pattern: m,
            replacement: v,
            note: i,
            when: c || void 0
          });
        }
      }
    }
    return a;
  }
  function Re() {
    var e = s.analysis.lines[s.cursorLine - 1];
    return e && e.diagnostic ? e.diagnostic : null;
  }
  function W() {
    var e = s.analysis.totalLines, n = s.viewportHeight || 460, t = Math.ceil(n / G) + 2, a = Math.max(0, Math.floor(s.scrollTop / G) - oe), i = Math.min(e, a + t + oe * 2), r = a * G, l = Math.max(0, (e - i) * G), c = s.query.trim().toLowerCase(), p = o("gutterViewport");
    p.style.transform = "translateY(-" + s.scrollTop + "px)";
    var f = document.createDocumentFragment();
    if (r > 0) {
      var d = document.createElement("div");
      d.style.height = r + "px", f.appendChild(d);
    }
    for (var u = a; u < i; u += 1) {
      var m = s.analysis.lines[u];
      if (m) {
        var v = document.createElement("div");
        v.className = "gutter-line", v.dataset.line = String(m.line);
        var h = m.diagnostic, w = s.matchSet ? s.matchSet.has(m.line) : !1, E = s.cursorLine === m.line;
        if (h && h.severity === "error" ? v.classList.add("is-error") : h && h.severity === "warning" ? v.classList.add("is-warning") : E ? v.classList.add("is-active") : w && v.classList.add("is-match"), h) {
          v.title = h.message;
          var x = document.createElement("span");
          x.className = "gutter-dot " + (h.severity === "error" ? "error" : "warning"), v.appendChild(x);
        }
        var D = document.createElement("span");
        D.textContent = String(m.line), v.appendChild(D), f.appendChild(v);
      }
    }
    if (l > 0) {
      var B = document.createElement("div");
      B.style.height = l + "px", f.appendChild(B);
    }
    p.textContent = "", p.appendChild(f);
    var L = o("backdropInner");
    L.style.transform = "translate3d(-" + s.scrollLeft + "px, -" + s.scrollTop + "px, 0)";
    var P = document.createDocumentFragment();
    if (r > 0) {
      var T = document.createElement("div");
      T.style.height = r + "px", P.appendChild(T);
    }
    for (var k = a; k < i; k += 1) {
      var S = s.analysis.lines[k];
      if (S) {
        var C = document.createElement("div");
        C.className = "code-row";
        var O = S.diagnostic, I = s.matchSet ? s.matchSet.has(S.line) : !1, F = s.currentMatchLine === S.line;
        S.kind === "section" && C.classList.add("is-section"), O && O.severity === "error" ? C.classList.add("is-error") : O && O.severity === "warning" ? C.classList.add("is-warning") : F ? C.classList.add("is-current-match") : I ? C.classList.add("is-match") : s.cursorLine === S.line && C.classList.add("is-active"), C.appendChild(Be(S.tokens, c)), P.appendChild(C);
      }
    }
    if (l > 0) {
      var H = document.createElement("div");
      H.style.height = l + "px", P.appendChild(H);
    }
    L.textContent = "", L.appendChild(P);
  }
  function $e() {
    var e = s.query.trim().toLowerCase(), n = [];
    return s.analysis.lines.forEach(function(t) {
      if (t.kind !== "empty" && !(e && t.raw.toLowerCase().indexOf(e) < 0)) {
        if (s.previewFilter === "error") {
          if (!t.diagnostic) return;
        } else if (s.previewFilter === "replace") {
          if (t.kind !== "replace") return;
        } else if (s.previewFilter === "plain") {
          if (t.kind !== "plain") return;
        } else if (s.previewFilter === "section" && t.kind !== "section" && t.kind !== "comment")
          return;
        n.push(t);
      }
    }), n;
  }
  function se() {
    var e = s.analysis.stats, n = [
      { id: "all", label: "全部", count: e.ruleCount },
      { id: "replace", label: "替换", count: e.replaceCount },
      { id: "plain", label: "字面", count: e.plainCount },
      { id: "section", label: "分组", count: s.analysis.sections.length }
    ];
    s.analysis.diagnostics.length > 0 && n.push({ id: "error", label: "异常", count: s.analysis.diagnostics.length });
    var t = o("previewChips");
    t.textContent = "", n.forEach(function(d) {
      var u = document.createElement("button");
      u.type = "button", u.className = "chip" + (s.previewFilter === d.id ? " active" : ""), u.dataset.filter = d.id;
      var m = document.createElement("span");
      m.textContent = d.label;
      var v = document.createElement("span");
      v.className = "n", v.textContent = String(d.count), u.appendChild(m), u.appendChild(v), t.appendChild(u);
    });
    var a = $e(), i = s.previewExpanded ? a : a.slice(0, ee), r = o("previewList");
    if (r.textContent = "", i.length === 0) {
      var l = document.createElement("div");
      l.className = "preview-empty", l.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/></svg>';
      var c = document.createElement("span");
      c.textContent = s.query.trim() ? "没有匹配当前搜索词的规则" : "当前替换表暂无可预览规则", l.appendChild(c), r.appendChild(l);
      return;
    }
    if (i.forEach(function(d) {
      if (d.kind === "section") {
        var u = document.createElement("button");
        u.type = "button", u.className = "preview-section", u.dataset.line = String(d.line);
        var m = document.createElement("span");
        m.textContent = d.sectionTitle || d.raw.trim();
        var v = document.createElement("span");
        v.textContent = "L" + d.line, u.appendChild(m), u.appendChild(v), r.appendChild(u);
        return;
      }
      if (d.kind === "comment") {
        var h = document.createElement("button");
        h.type = "button", h.className = "preview-comment", h.dataset.line = String(d.line);
        var w = document.createElement("span");
        w.textContent = d.raw.trim(), w.style.overflow = "hidden", w.style.textOverflow = "ellipsis", w.style.whiteSpace = "nowrap";
        var E = document.createElement("span");
        E.textContent = "L" + d.line, E.style.fontFamily = "var(--font-mono)", h.appendChild(w), h.appendChild(E), r.appendChild(h);
        return;
      }
      var x = document.createElement("button");
      x.type = "button", x.className = "preview-row", x.dataset.line = String(d.line), s.cursorLine === d.line && x.classList.add("is-active"), d.diagnostic && d.diagnostic.severity === "error" && x.classList.add("is-error");
      var D = document.createElement("span");
      D.className = "ln", D.textContent = String(d.line);
      var B = document.createElement("div");
      B.className = "body";
      var L = document.createElement("div");
      L.className = "line-io";
      var P = Pe(d.kind), T = document.createElement("span");
      T.className = "badge " + P.cls, T.textContent = P.label, L.appendChild(T);
      var k = document.createElement("span");
      if (k.className = "pat", k.textContent = d.pattern || "", L.appendChild(k), d.kind === "replace") {
        var S = document.createElement("span");
        S.className = "arrow", S.textContent = "→", L.appendChild(S);
        var C = document.createElement("span"), O = (d.replacement || "").replace(/^\s+/, "");
        if (O.length === 0 ? (C.className = "rep empty", C.textContent = "(置空，命中即删除)") : (C.className = "rep", C.textContent = O), L.appendChild(C), d.hasTrailingSpace) {
          var I = document.createElement("span");
          I.className = "badge accent", I.textContent = "尾空格", I.title = "替换结果保留了末尾空格", L.appendChild(I);
        }
      }
      if (B.appendChild(L), d.diagnostic) {
        var F = document.createElement("div");
        F.className = "diag " + d.diagnostic.severity, F.textContent = d.diagnostic.message, B.appendChild(F);
      }
      x.appendChild(D), x.appendChild(B), r.appendChild(x);
    }), !s.previewExpanded && a.length > ee) {
      var p = document.createElement("div");
      p.style.textAlign = "center", p.style.paddingTop = "4px";
      var f = document.createElement("button");
      f.type = "button", f.className = "btn sm", f.id = "previewMore", f.textContent = "展开剩余 " + (a.length - ee) + " 项", p.appendChild(f), r.appendChild(p);
    }
  }
  function he() {
    var e = o("outlinePop");
    e.textContent = "";
    var n = s.analysis.sections;
    if (o("outlineCount").textContent = String(n.length), n.length === 0) {
      var t = document.createElement("div");
      t.className = "pop-head", t.textContent = "暂无分组标题", e.appendChild(t);
      return;
    }
    var a = document.createElement("div");
    a.className = "pop-head", a.textContent = "点击分组快速定位", e.appendChild(a), n.forEach(function(i) {
      var r = document.createElement("button");
      r.type = "button", r.className = "pop-item", r.dataset.line = String(i.line);
      var l = document.createElement("span");
      l.className = "truncate", l.textContent = i.title;
      var c = document.createElement("span");
      c.className = "meta", c.textContent = "L" + i.line + (i.count > 0 ? " · " + i.count : ""), r.appendChild(l), r.appendChild(c), e.appendChild(r);
    });
  }
  function Z() {
    var e = s.analysis.stats, n = Re(), t = o("statusDiag");
    n ? (t.className = "", t.textContent = "第 " + s.cursorLine + " 行：" + n.message, t.style.color = n.severity === "error" ? "var(--status-err)" : "var(--status-warn)") : t.className = "hidden", o("statusStats").textContent = "有效规则 " + e.ruleCount + " · 注释 " + e.commentCount + "（替换 " + e.replaceCount + " / 字面 " + e.plainCount + "）", o("statusCursor").textContent = "行 " + s.cursorLine + ", 列 " + s.cursorCol, o("ruleCount").textContent = String(e.ruleCount);
    var a = 0;
    s.analysis.diagnostics.forEach(function(l) {
      l.severity === "error" && (a += 1);
    });
    var i = s.analysis.diagnostics.length - a, r = o("diagBtn");
    s.analysis.diagnostics.length > 0 ? (r.classList.remove("hidden"), r.textContent = a > 0 ? a + " 处语法错误" : i + " 处提醒", r.style.background = a > 0 ? "var(--status-err-soft)" : "var(--status-warn-soft)", r.style.color = a > 0 ? "var(--status-err)" : "var(--status-warn)", r.style.borderColor = "transparent", r.title = s.analysis.diagnostics[0].message) : (r.classList.remove("hidden"), r.textContent = "语法正常", r.style.background = "transparent", r.style.color = "var(--status-ok)", r.style.borderColor = "transparent", r.title = "当前替换表语法检查通过", r.disabled = !0), o("dirtyTag").classList.toggle("hidden", s.text === s.savedText);
  }
  function q() {
    s.analysis = Ae(s.text, s.modes);
    var e = s.query.trim().toLowerCase();
    s.matches = [], e && s.analysis.lines.forEach(function(n) {
      n.kind !== "empty" && n.raw.toLowerCase().indexOf(e) >= 0 && s.matches.push(n.line);
    }), s.matchSet = s.matches.length ? new Set(s.matches) : null, s.matches.length > 0 ? (s.matchCursor = s.matchCursor % s.matches.length, s.currentMatchLine = s.matches[s.matchCursor]) : s.currentMatchLine = null, W(), se(), he(), Z(), me(), N();
  }
  function me() {
    var e = !!s.query;
    o("searchCount").classList.toggle("hidden", !e), o("searchPrev").classList.toggle("hidden", !e), o("searchNext").classList.toggle("hidden", !e), o("searchClear").classList.toggle("hidden", !e), o("searchCount").textContent = s.matches.length && s.matches.length ? s.matchCursor + 1 + "/" + s.matches.length : "0", o("searchPrev").disabled = s.matches.length === 0, o("searchNext").disabled = s.matches.length === 0;
  }
  function Q(e) {
    s.view = e, Array.prototype.forEach.call(g.querySelectorAll(".segmented button"), function(l) {
      l.classList.toggle("active", l.dataset.view === e);
    });
    var n = o("wbMain"), t = o("codeShell"), a = o("previewPane"), i = o("scopePane");
    t.classList.toggle("hidden", e === "preview" || e === "scope"), a.classList.toggle("hidden", e === "code" || e === "scope"), i.classList.toggle("hidden", e !== "scope"), n.classList.toggle("split", e === "split"), o("previewHint").classList.toggle("hidden", e !== "preview");
    var r = o("snippetBar");
    r && r.classList.toggle("hidden", e === "scope"), (e === "code" || e === "split") && requestAnimationFrame(J), N();
  }
  function J() {
    var e = o("stage");
    e && e.clientHeight > 0 && (s.viewportHeight = e.clientHeight, W());
  }
  function X(e, n) {
    for (var t = e.split(`
`), a = Math.max(1, Math.min(n, t.length)), i = 0, r = 0; r < a - 1; r += 1) i += t[r].length + 1;
    return { start: i, end: i + (t[a - 1] || "").length };
  }
  function j(e, n) {
    var t = Math.max(1, Math.min(e, Math.max(1, s.analysis.totalLines)));
    (s.view === "preview" || s.view === "scope") && Q("code"), requestAnimationFrame(function() {
      var a = o("codeArea");
      if (a) {
        var i = X(s.text, t), r = Math.max(0, (t - 1) * G - Math.floor(s.viewportHeight * 0.32));
        a.scrollTop = r, s.scrollTop = r, (!n || n.focusEditor !== !1) && a.focus(), a.setSelectionRange(i.start, n && n.selectLine ? i.end : i.start), s.cursorLine = t, s.cursorCol = 1, W(), Z();
      }
    });
  }
  function _(e) {
    if (e) {
      var n = e.selectionStart || 0;
      s.selStart = e.selectionStart || 0, s.selEnd = e.selectionEnd || n;
      var t = e.value.slice(0, n), a = t.lastIndexOf(`
`);
      s.cursorLine = t.split(`
`).length, s.cursorCol = n - a, W(), Z();
    }
  }
  function re(e) {
    if (s.matches.length !== 0) {
      s.matchCursor = (s.matchCursor + e + s.matches.length) % s.matches.length;
      var n = s.matches[s.matchCursor];
      s.currentMatchLine = n, j(n, { selectLine: !0, focusEditor: !1 }), me();
    }
  }
  function De() {
    var e = s.analysis.diagnostics;
    if (e.length) {
      var n = s.diagCursor % e.length, t = e[n];
      s.diagCursor = (n + 1) % e.length, j(t.line, { selectLine: !0 });
    }
  }
  var ge = [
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
  ], $ = { group: "rule", collapsed: ve };
  function be() {
    var e = o("snippetCats");
    e && (e.textContent = "", ge.forEach(function(n) {
      var t = document.createElement("button");
      t.type = "button", t.textContent = n.label + " " + n.items.length, t.classList.toggle("active", n.id === $.group), t.addEventListener("click", function(a) {
        a.stopPropagation(), $.group = n.id, be(), ie();
      }), e.appendChild(t);
    }));
  }
  function ie() {
    var e = o("snippetBody");
    if (e) {
      e.textContent = "", e.classList.toggle("collapsed", $.collapsed);
      var n = null;
      ge.forEach(function(t) {
        t.id === $.group && (n = t);
      }), n && n.items.forEach(function(t) {
        var a = document.createElement("button");
        a.type = "button", a.className = "snip" + (t.tone === "regex" ? " regex" : "") + (t.tone === "danger" ? " danger" : ""), a.title = t.tpl + `
点击插入到光标处`;
        var i = document.createElement("span");
        if (i.className = "snip-label", i.textContent = t.label, a.appendChild(i), t.tpl !== t.label && t.tpl.trim() !== "") {
          var r = document.createElement("span");
          r.className = "snip-sep", r.textContent = "·", a.appendChild(r);
          var l = document.createElement("span");
          l.textContent = t.tpl.length > 26 ? t.tpl.slice(0, 26) + "…" : t.tpl, a.appendChild(l);
        }
        a.addEventListener("click", function() {
          xe(t.tpl, t.ss, t.se);
        }), a.addEventListener("mousedown", function(c) {
          c.preventDefault();
        }), e.appendChild(a);
      });
    }
  }
  function Fe() {
    be(), ie();
    var e = o("snippetToggle");
    e && (e.textContent = $.collapsed ? "展开" : "收起", e.addEventListener("click", function() {
      $.collapsed = !$.collapsed, e.textContent = $.collapsed ? "展开" : "收起", ie(), N();
    }));
  }
  function z(e) {
    s.text = e;
    var n = o("codeArea");
    if (n.value !== e) {
      var t = s.selStart, a = s.selEnd;
      t > e.length && (t = e.length), a > e.length && (a = e.length), a < t && (a = t), n.value = e, s.selStart = t, s.selEnd = a;
    }
    q();
  }
  function xe(e, n, t) {
    var a = o("codeArea"), i = s.text, r = typeof s.selStart == "number" ? s.selStart : -1, l = typeof s.selEnd == "number" ? s.selEnd : r;
    r < 0 && a && (r = a.selectionStart, l = a.selectionEnd), r < 0 && (r = i.length), r < 0 && (r = 0), l < r && (l = r), r > i.length && (r = i.length), l > i.length && (l = i.length);
    var c = i.lastIndexOf(`
`, Math.max(0, r - 1)) + 1, p = i.indexOf(`
`, r), f = p === -1 ? i.length : p, d = i.slice(c, f), u = d.trim() === "", m, v, h = n || 0, w = typeof t == "number" ? t : h;
    if (l > r)
      m = i.slice(0, r) + e + i.slice(l), v = r;
    else if (u) {
      var E = i.slice(f);
      m = i.slice(0, c) + e + E, v = c;
    } else
      m = i.slice(0, r) + e + i.slice(r), v = r;
    z(m), requestAnimationFrame(function() {
      var x = o("codeArea");
      x && (x.focus(), x.setSelectionRange(v + h, v + w), s.selStart = x.selectionStart, s.selEnd = x.selectionEnd, _(x));
    });
  }
  function He(e) {
    var n = e.currentTarget, t = e.metaKey || e.ctrlKey;
    if (t && e.key.toLowerCase() === "f") {
      e.preventDefault(), o("searchInput").focus(), o("searchInput").select();
      return;
    }
    if (t && e.key.toLowerCase() === "s") {
      e.preventDefault(), le();
      return;
    }
    if (t && e.key === "/") {
      e.preventDefault();
      var a = n.selectionStart || 0, i = n.selectionEnd || a, r = s.text.lastIndexOf(`
`, Math.max(0, a - 1)) + 1, l = s.text.indexOf(`
`, i), c = l === -1 ? s.text.length : l, p = s.text.slice(r, c).split(`
`), f = p.filter(function(b) {
        return b.trim().length > 0;
      }), d = f.length > 0 && f.every(function(b) {
        return b.trimStart().charAt(0) === "#";
      }), u = p.map(function(b) {
        return b.trim() ? d ? b.replace(/^(\s*)#\s?/, "$1") : "# " + b : b;
      }).join(`
`), m = s.text.slice(0, r) + u + s.text.slice(c);
      z(m), requestAnimationFrame(function() {
        var b = o("codeArea");
        b.focus(), b.setSelectionRange(r, r + u.length), _(b);
      });
      return;
    }
    if (t && e.key.toLowerCase() === "d") {
      e.preventDefault();
      var v = n.selectionStart || 0, h = s.text.lastIndexOf(`
`, Math.max(0, v - 1)) + 1, w = s.text.indexOf(`
`, v), E = w === -1 ? s.text.length : w, x = s.text.slice(h, E), D = s.text.slice(0, E) + `
` + x + s.text.slice(E), B = E + 1 + (v - h);
      z(D), requestAnimationFrame(function() {
        var b = o("codeArea");
        b.focus(), b.setSelectionRange(B, B), _(b);
      });
      return;
    }
    if (e.altKey && !t && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      var L = n.selectionStart || 0, P = s.text.split(`
`), T = s.text.slice(0, L).split(`
`).length - 1, k = e.key === "ArrowUp" ? T - 1 : T + 1;
      if (k < 0 || k >= P.length) return;
      var S = L - X(s.text, T + 1).start, C = P.slice(), O = C[T];
      C[T] = C[k], C[k] = O;
      var I = C.join(`
`), F = X(I, k + 1).start + Math.min(S, C[k].length);
      z(I), requestAnimationFrame(function() {
        var b = o("codeArea");
        b.focus(), b.setSelectionRange(F, F), _(b);
      });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      var H = n.selectionStart || 0, Ke = n.selectionEnd || H, Ue = s.text.slice(0, H) + "  " + s.text.slice(Ke);
      z(Ue), requestAnimationFrame(function() {
        var b = o("codeArea");
        b.focus(), b.setSelectionRange(H + 2, H + 2), _(b);
      });
    }
  }
  function qe() {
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
  function le() {
    var e = o("saveBtn");
    e.disabled = !0;
    var n = Ie(s.text, s.modes), t = qe(), a = {
      enabled: t.enabled,
      media_types: t.media_types,
      categories: t.categories,
      apply_to_companions: t.apply_to_companions,
      rules: n
    };
    K("POST", R + "/config", a).then(function() {
      s.savedText = s.text, s.rules = n, s.cfg = a, o("ruleEnabledCount").textContent = String(n.filter(function(i) {
        return i.enabled !== !1;
      }).length), Z(), U("已保存 " + n.length + " 条规则", "ok"), je();
    }).catch(function(i) {
      U("保存失败：" + i.message, "err");
    }).finally(function() {
      e.disabled = !1;
    });
  }
  function je() {
    K("GET", R + "/stats").then(function(e) {
      var n = e && e.data || {};
      o("hitCount").textContent = String(n.hit_count || 0), typeof n.enabled == "boolean" && (o("enabledChk").checked = n.enabled);
    }).catch(function() {
    });
  }
  function Ce(e, n) {
    var t = o("stateDot");
    t.className = "dot " + (e ? "on" : "off"), o("stateText").textContent = n;
  }
  function ye(e, n) {
    return typeof e == "boolean" ? e : n;
  }
  function ze() {
    Promise.all([
      K("GET", R + "/config"),
      K("GET", R + "/stats").catch(function() {
        return null;
      })
    ]).then(function(e) {
      var n = e[0] && e[0].data || {}, t = Array.isArray(n.rules) ? n.rules : [];
      s.cfg = n, s.rules = t, s.modes = t.map(function(l) {
        return l.kind === "regex" ? "regex" : "plain";
      });
      var a = Oe(t);
      s.text = a.text, s.savedText = a.text, s.modes = a.modes, o("codeArea").value = s.text, o("enabledChk").checked = ye(n.enabled, !1);
      var i = Array.isArray(n.media_types) ? n.media_types : ["tv", "movie"];
      o("mtTv").checked = i.indexOf("tv") >= 0, o("mtMovie").checked = i.indexOf("movie") >= 0, o("catInput").value = (Array.isArray(n.categories) ? n.categories : []).join(", "), o("compChk").checked = ye(n.apply_to_companions, !0);
      var r = e[1] && e[1].data || {};
      o("hitCount").textContent = String(r.hit_count || 0), o("ruleEnabledCount").textContent = String(t.filter(function(l) {
        return l.enabled !== !1;
      }).length), q(), Ce(!0, "已连接"), J();
    }).catch(function(e) {
      Ce(!1, "加载失败"), U(e.message, "err");
    });
  }
  function Ve() {
    var e = o("pvRel").value.trim(), n = o("pvSrc").value.trim();
    if (!e) {
      U("请填写目标相对路径", "err");
      return;
    }
    var t = o("pvBtn");
    t.disabled = !0, K("POST", R + "/preview", { rel_path: e, source_name: n, companions: [] }).then(function(a) {
      var i = a && a.data || {}, r = o("pvResult");
      r.classList.remove("hidden"), r.textContent = "";
      var l = document.createElement("div");
      l.className = "head";
      var c = document.createElement("span");
      if (c.className = "badge " + (i.changed ? "ok" : "warn"), c.textContent = i.changed ? "命中，已改写" : "未命中，保持原样", l.appendChild(c), typeof i.applied == "number") {
        var p = document.createElement("span");
        p.className = "badge neutral", p.textContent = "生效 " + i.applied + " 条", l.appendChild(p);
      }
      r.appendChild(l);
      var f = document.createElement("div");
      f.className = "io";
      var d = document.createElement("span");
      d.className = "lbl", d.textContent = "改写前";
      var u = document.createElement("span");
      u.className = "val before", u.textContent = e, f.appendChild(d), f.appendChild(u);
      var m = document.createElement("span");
      m.className = "lbl", m.textContent = "改写后";
      var v = document.createElement("span");
      v.className = "val " + (i.changed ? "after" : "same"), v.textContent = i.rel_path || "(空)", f.appendChild(m), f.appendChild(v), r.appendChild(f), N();
    }).catch(function(a) {
      U("预演失败：" + a.message, "err");
    }).finally(function() {
      t.disabled = !1;
    });
  }
  function Ge() {
    A.area = o("codeArea"), A.area.addEventListener("input", function(t) {
      s.text = t.currentTarget.value, q(), _(t.currentTarget);
    }), A.area.addEventListener("scroll", function(t) {
      s.scrollTop = t.currentTarget.scrollTop, s.scrollLeft = t.currentTarget.scrollLeft, W();
    }), A.area.addEventListener("keyup", function(t) {
      _(t.currentTarget);
    }), A.area.addEventListener("click", function(t) {
      _(t.currentTarget);
    }), A.area.addEventListener("select", function(t) {
      _(t.currentTarget);
    }), A.area.addEventListener("focus", function(t) {
      _(t.currentTarget);
    }), A.area.addEventListener("keydown", He), document.addEventListener("selectionchange", function() {
      var t = A.area;
      !t || fe() !== t || (s.selStart = t.selectionStart || 0, s.selEnd = t.selectionEnd || s.selStart);
    }), o("searchInput").addEventListener("input", function(t) {
      s.query = t.target.value, s.matchCursor = 0, q();
    }), o("searchInput").addEventListener("keydown", function(t) {
      t.key === "Enter" ? (t.preventDefault(), re(t.shiftKey ? -1 : 1)) : t.key === "Escape" && (s.query = "", t.target.value = "", q(), A.area.focus());
    }), o("searchPrev").addEventListener("click", function() {
      re(-1);
    }), o("searchNext").addEventListener("click", function() {
      re(1);
    }), o("searchClear").addEventListener("click", function() {
      s.query = "", o("searchInput").value = "", q();
    });
    function e(t, a) {
      var i = o(t), r = i.classList.contains("hidden");
      g.querySelectorAll(".pop").forEach(function(l) {
        l.classList.add("hidden");
      }), r && (a(), i.classList.remove("hidden"));
    }
    if (o("outlineBtn").addEventListener("click", function(t) {
      t.stopPropagation(), e("outlinePop", he);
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
        ].forEach(function(r) {
          var l = document.createElement("button");
          l.type = "button", l.className = "pop-item", l.style.flexDirection = "column", l.style.alignItems = "flex-start";
          var c = document.createElement("span");
          c.className = "truncate", c.textContent = r.label;
          var p = document.createElement("span");
          p.className = "desc", p.textContent = r.desc, l.appendChild(c), l.appendChild(p), l.addEventListener("click", function() {
            o("insertPop").classList.add("hidden"), xe(r.tpl, r.ss, r.se);
          }), a.appendChild(l);
        });
      });
    }), document.addEventListener("click", function() {
      g.querySelectorAll(".pop").forEach(function(t) {
        t.classList.add("hidden");
      });
    }), o("diagBtn").addEventListener("click", De), Array.prototype.forEach.call(g.querySelectorAll(".segmented button"), function(t) {
      t.addEventListener("click", function() {
        Q(t.dataset.view);
      });
    }), o("previewList").addEventListener("click", function(t) {
      var a = t.target.closest("#previewMore");
      if (a) {
        s.previewExpanded = !0, se(), N();
        return;
      }
      var i = t.target.closest("[data-line]");
      i && j(Number(i.dataset.line), { selectLine: !0 });
    }), o("previewChips").addEventListener("click", function(t) {
      var a = t.target.closest("[data-filter]");
      a && (s.previewFilter = a.dataset.filter, s.previewExpanded = !1, se(), N());
    }), o("outlinePop").addEventListener("click", function(t) {
      var a = t.target.closest("[data-line]");
      a && (o("outlinePop").classList.add("hidden"), j(Number(a.dataset.line), { selectLine: !1 }));
    }), o("gutterViewport").addEventListener("click", function(t) {
      var a = t.target.closest("[data-line]");
      a && j(Number(a.dataset.line), { selectLine: !0 });
    }), Fe(), o("addBtn").addEventListener("click", function() {
      for (var t = s.text.split(`
`), a = t.length; a > 0 && !t[a - 1].trim(); ) a -= 1;
      var i = t.slice(0, a).join(`
`) + (a > 0 ? `
` : "") + "新片段 => 替换片段", r = (s.modes || []).slice(0, a);
      r.push("plain"), s.modes = r, z(i), s.view === "preview" && Q("code"), requestAnimationFrame(function() {
        var l = s.analysis.totalLines;
        j(l, { selectLine: !0 });
        var c = o("codeArea"), p = X(s.text, l);
        c.setSelectionRange(p.start, p.start + 3);
      });
    }), o("saveBtn").addEventListener("click", le), o("enabledChk").addEventListener("change", function() {
      o("dirtyTag").classList.remove("hidden");
    }), o("sandboxBtn").addEventListener("click", function() {
      var t = o("sandboxBar"), a = t.classList.contains("hidden");
      t.classList.toggle("hidden", !a), this.classList.toggle("primary", a), this.setAttribute("aria-expanded", String(a)), N(), a && o("pvRel").focus();
    }), o("sandboxForm").addEventListener("submit", function(t) {
      t.preventDefault(), Ve();
    }), typeof ResizeObserver < "u") {
      var n = new ResizeObserver(function() {
        J(), N();
      });
      n.observe(g), n.observe(o("stage"));
    }
    window.addEventListener("resize", function() {
      J(), N();
    }), document.addEventListener("keydown", function(t) {
      g.contains(fe()) && (t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "s" && (t.preventDefault(), le());
    });
  }
  return Ge(), Q("code"), N(), ze(), setTimeout(function() {
    J(), N();
  }, 80), function() {
    try {
      typeof Y == "function" && Y();
    } catch {
    }
    typeof clearTimeout == "function" && clearTimeout(ne);
  };
}
function Ye(g, y) {
  g.classList.add("nr-panel"), g.innerHTML = We;
  const V = Je(g, y);
  return () => {
    try {
      V == null || V();
    } finally {
      g.innerHTML = "", g.classList.remove("nr-panel");
    }
  };
}
function Ze(g) {
  g.innerHTML = "", g.classList.remove("nr-panel");
}
export {
  Ye as mount,
  Ze as unmount
};
