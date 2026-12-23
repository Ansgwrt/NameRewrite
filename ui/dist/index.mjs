const ft = `    <!-- 顶部状态条 -->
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
function ht(h, b) {
  var D = "NameRewrite", q = 22, G = 24, K = 150, j = (function() {
    try {
      var e = window.mpPluginBridge;
      return e && typeof e.fetch == "function" ? e : null;
    } catch {
      return null;
    }
  })();
  b || (b = j);
  var A = "/api/v1/plugin/proxy/" + encodeURIComponent(D);
  function pe(e) {
    if (!(e !== "light" && e !== "dark")) {
      h.dataset.theme = e;
      try {
        h.parentElement && (h.parentElement.dataset.theme = e);
      } catch {
      }
      try {
        window.parent !== window && document.documentElement && (document.documentElement.dataset.theme = e);
      } catch {
      }
    }
  }
  function Fe() {
    if (!b) return null;
    if (b.theme === "light" || b.theme === "dark") return b.theme;
    if (typeof b.getTheme == "function")
      try {
        var e = b.getTheme();
        return e && typeof e.then == "function" ? (e.then(pe).catch(function() {
        }), null) : e;
      } catch {
      }
    return null;
  }
  pe(Fe());
  var ne = null;
  if (b && typeof b.onThemeChange == "function")
    try {
      ne = b.onThemeChange(function(e) {
        pe(e);
      });
    } catch {
      ne = null;
    }
  function De(e, n) {
    var a = null;
    try {
      a = n ? JSON.parse(n) : null;
    } catch {
      a = null;
    }
    if (!e.ok)
      throw new Error(a && (a.message || a.detail) || "HTTP " + e.status);
    return a;
  }
  function He(e) {
    var n = e.charAt(0) === "/" ? e : "/" + e;
    return n.indexOf(A) === 0 && (n = n.slice(A.length) || "/"), n.charAt(0) === "/" ? n : "/" + n;
  }
  function z(e, n, a) {
    var t = He(n), r = { Accept: "application/json" }, i = { method: e, headers: r };
    a !== void 0 && (r["Content-Type"] = "application/json", i.body = JSON.stringify(a));
    var l;
    if (b && typeof b.fetch == "function")
      l = b.fetch(t, i);
    else if (typeof fetch == "function")
      l = fetch(A + t, i);
    else
      return Promise.reject(new Error("宿主能力桥不可用"));
    return Promise.resolve(l).then(function(c) {
      return Promise.resolve(c.text()).then(function(d) {
        return De(c, d);
      });
    });
  }
  function X(e, n) {
    var a = h.querySelector("#toastBox");
    if (a) {
      var t = document.createElement("div");
      t.className = "toast-item " + (n || ""), t.textContent = e, a.appendChild(t), setTimeout(function() {
        t.remove();
      }, 2800);
    }
    try {
      var r = b && b.toast;
      if (r) {
        var i = r[n] || r.info;
        typeof i == "function" && i(e);
      }
    } catch {
    }
  }
  var ve = 0;
  function E() {
    !b || typeof b.reportHeight != "function" || (clearTimeout(ve), ve = setTimeout(function() {
      try {
        b.reportHeight(h.scrollHeight);
      } catch {
      }
    }, 40));
  }
  var fe = /^\s*(?:#+\s*)?[=\-*~_]{3,}\s*([^=\-*~_#\r\n]+?)\s*[=\-*~_]{3,}\s*$/, $e = /^\s*#+\s*(.+?)\s*$/, he = "()[]{}|*+?^$";
  function qe(e) {
    if (!e) return !1;
    if (e.indexOf("(?") >= 0 || e.indexOf("\\") >= 0) return !0;
    for (var n = 0; n < he.length; n += 1)
      if (e.indexOf(he[n]) >= 0) return !0;
    return !1;
  }
  function _(e, n, a) {
    if (a) {
      var t = e[e.length - 1];
      t && t.type === n ? t.text += a : e.push({ type: n, text: a });
    }
  }
  function Te(e, n) {
    for (var a = 0, t = e.length; a < t; ) {
      var r = e[a];
      if (r === "\\" && a + 1 < t) {
        var i = a + 2;
        e[a + 1] === "x" && a + 3 < t && /^[0-9a-fA-F]{2}$/.test(e.substr(a + 2, 2)) ? i = a + 4 : e[a + 1] === "u" && a + 5 < t && /^[0-9a-fA-F]{4}$/.test(e.substr(a + 2, 4)) && (i = a + 6), _(n, "escape", e.slice(a, i)), a = i;
        continue;
      }
      if (r === "(" && e[a + 1] === "?") {
        var l = /^\(\?[imsxU-]+:?\)|^\(\?(?:[:=!]|<=|<!|[imsxU-]+:)/.exec(e.slice(a));
        if (l) {
          _(n, "regex", l[0]), a += l[0].length;
          continue;
        }
      }
      if (he.indexOf(r) >= 0) {
        _(n, "regex", r), a += 1;
        continue;
      }
      _(n, "text", r), a += 1;
    }
  }
  function je(e, n) {
    var a = e, t = "", r = /([ \t]+)$/.exec(e);
    r && r.index > 0 && (a = e.slice(0, r.index), t = r[1]);
    for (var i = 0; i < a.length; ) {
      var l = a[i];
      if (l === "\\" && i + 1 < a.length && /[0-9nrt\\]/.test(a[i + 1])) {
        _(n, "escape", a.slice(i, i + 2)), i += 2;
        continue;
      }
      if (l === "$" && i + 1 < a.length) {
        var c = /^\$\{?\d+\}?|^\$&/.exec(a.slice(i));
        if (c) {
          _(n, "escape", c[0]), i += c[0].length;
          continue;
        }
      }
      _(n, "replacement", l), i += 1;
    }
    t && _(n, "trailing-space", t);
  }
  function me(e, n, a) {
    var t = e.indexOf(n);
    return t >= 0 ? { index: t, len: n.length } : (t = e.indexOf(a), t >= 0 ? { index: t, len: a.length } : null);
  }
  function Ne(e) {
    var n = String(e || "").trim();
    if (!n) return null;
    var a = n.replace(/\(\?[imsxU-]+\)/g, "").replace(/\(\?[imsxU-]+:/g, "(?:");
    try {
      return new RegExp(a), null;
    } catch (t) {
      return "正则语法错误：" + (t && t.message ? t.message : "无法编译");
    }
  }
  function ze(e, n, a) {
    var t = e.trim(), r = [];
    if (!t) return { line: n, raw: e, kind: "empty", tokens: [], pattern: "", replacement: "" };
    var i = fe.exec(e);
    if (i)
      return { line: n, raw: e, kind: "section", sectionTitle: i[1].trim(), tokens: [{ type: "section", text: e }] };
    if (t.charAt(0) === "#") {
      var l = $e.exec(e);
      return {
        line: n,
        raw: e,
        kind: "comment",
        sectionTitle: l && l[1] ? l[1].trim() : "",
        tokens: [{ type: "comment", text: e }]
      };
    }
    if (t.indexOf("=>") >= 0) {
      var c = me(e, " => ", "=>");
      if (c) {
        var d = e.slice(0, c.index), p = e.slice(c.index, c.index + c.len), v = e.slice(c.index + c.len), u = /[ \t]+$/.test(v) && v.trim().length > 0, m = d;
        if (a === "plain")
          for (var f = 0; f < m.length; f += 1) _(r, "text", m[f]);
        else
          Te(m, r);
        _(r, "operator", p), je(v, r);
        var g = null;
        if (!d.trim())
          g = { severity: "error", message: "替换片段不能为空" };
        else if (a === "regex") {
          var L = Ne(d);
          L && (g = { severity: "error", message: L });
        } else d.trim() === v.trim() && v.trim() && (g = { severity: "warning", message: "左右两侧内容完全相同，该规则不会产生任何变化" });
        return !g && u && (g = { severity: "warning", message: "替换片段右侧有尾随空白，保存时会被丢弃" }), {
          line: n,
          raw: e,
          kind: g && g.severity === "error" ? "invalid" : "replace",
          pattern: d.trim(),
          replacement: v,
          hasTrailingSpace: u,
          tokens: r,
          diagnostic: g
        };
      }
    }
    Te(e, r);
    var w = null;
    if (a === "regex") {
      var y = Ne(t);
      y && (w = { severity: "error", message: y });
    } else t.indexOf("=>") < 0 && qe(t) && a === "plain" && (w = {
      severity: "warning",
      message: "包含正则元字符，但当前按字面匹配；若确需正则请把类型切成「正则」"
    });
    return {
      line: n,
      raw: e,
      kind: w && w.severity === "error" ? "invalid" : "plain",
      pattern: t,
      replacement: "",
      tokens: r,
      diagnostic: w
    };
  }
  function Ve(e, n) {
    for (var a = e.split(/\r?\n/), t = new Array(a.length), r = [], i = [], l = { ruleCount: 0, commentCount: 0, replaceCount: 0, plainCount: 0, invalidCount: 0, enabledCount: 0, disabledCount: 0 }, c = -1, d = -1, p = 0; p < a.length; p += 1) {
      var v = n && n[p] ? n[p] : "plain", u = ze(a[p], p + 1, v);
      if (t[p] = u, u.kind === "section")
        l.commentCount += 1, r.push({ line: u.line, title: u.sectionTitle || u.raw.trim(), count: 0 }), c = r.length - 1;
      else if (u.kind === "comment") {
        if (l.commentCount += 1, u.sectionTitle && u.sectionTitle.length <= 40) {
          var m = p > 0 ? t[p - 1] : null, f = a[p + 1] || "", g = f.trim();
          (p === 0 || !m || m.kind === "empty") && g && g.charAt(0) !== "#" && (r.push({ line: u.line, title: u.sectionTitle, count: 0 }), c = r.length - 1);
        }
      } else u.kind !== "empty" && (d += 1, u.ruleIndex = d, u.enabled = !0, l.ruleCount += 1, c >= 0 && (r[c].count += 1), u.kind === "replace" ? l.replaceCount += 1 : u.kind === "plain" ? l.plainCount += 1 : u.kind === "invalid" && (l.invalidCount += 1));
      u.diagnostic && i.push(Object.assign({ line: u.line }, u.diagnostic));
    }
    return { lines: t, sections: r, diagnostics: i, stats: l, totalLines: a.length };
  }
  var Ge = {
    text: "wt-text",
    comment: "wt-comment",
    section: "wt-section",
    operator: "wt-operator",
    regex: "wt-regex",
    escape: "wt-escape",
    replacement: "wt-replacement",
    "trailing-space": "wt-trailing-space"
  };
  function Ke(e, n) {
    if (!e || e.length === 0) return document.createTextNode(" ");
    var a = document.createDocumentFragment();
    return e.forEach(function(t) {
      var r = document.createElement("span");
      r.className = Ge[t.type] || "wt-text";
      var i = t.text.toLowerCase();
      if (!n || i.indexOf(n) < 0)
        r.textContent = t.text;
      else {
        for (var l = 0, c = i.indexOf(n, l); c >= 0; ) {
          c > l && r.appendChild(document.createTextNode(t.text.slice(l, c)));
          var d = document.createElement("mark");
          d.className = "wt-search-hit", d.appendChild(document.createTextNode(t.text.slice(c, c + n.length))), r.appendChild(d), l = c + n.length, c = i.indexOf(n, l);
        }
        l < t.text.length && r.appendChild(document.createTextNode(t.text.slice(l)));
      }
      a.appendChild(r);
    }), a;
  }
  function Ue(e) {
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
  var Ae = !1;
  try {
    Ae = !!(window.matchMedia && window.matchMedia("(max-width: 820px)").matches);
  } catch {
  }
  var s = {
    text: "",
    savedText: "",
    // 内容签名 → plain / regex。不能按行下标存：面板没有逐行类型控件，
    // 下标一旦因增删行错位，保存时 kind 就会在 plain / regex 间漂移。
    kinds: /* @__PURE__ */ new Map(),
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
  function Me() {
    var e = h.getRootNode ? h.getRootNode() : null;
    return e && e.activeElement ? e.activeElement : document.activeElement;
  }
  function ae(e, n, a) {
    var t = n == null ? "" : String(n);
    return t = t.replace(/[ \t]+$/, ""), "F" + String(e || "") + "\0" + t + "\0" + String(a || "");
  }
  function re(e, n) {
    return "P" + String(e || "") + "\0" + String(n || "");
  }
  function ie(e) {
    return "p" + String(e || "");
  }
  function We(e) {
    var n = e, a = "", t = e.indexOf("@@");
    if (t >= 0 && (a = e.slice(t + 2).trim(), n = e.slice(0, t)), !n.trim() || fe.test(n) || n.trim().charAt(0) === "#") return null;
    var r = n.trim(), i = "", l = me(n, " => ", "=>");
    return l && (r = n.slice(0, l.index).trim(), i = n.slice(l.index + l.len).replace(/^[ \t]+/, "")), r ? [ae(r, i, a), re(r, a), ie(r)] : null;
  }
  function U(e, n, a) {
    n && e.get(n) !== "regex" && e.set(n, a);
  }
  function _e(e, n) {
    var a = /* @__PURE__ */ new Map();
    return n && typeof n.forEach == "function" && n.forEach(function(t, r) {
      a.set(r, t);
    }), (e || []).forEach(function(t) {
      var r = t && t.kind === "regex" ? "regex" : "plain", i = t && t.pattern || "";
      U(a, ae(i, t && t.replacement, t && t.when), r), U(a, re(i, t && t.when), r), U(a, ie(i), r);
    }), a;
  }
  function Ye(e, n, a, t) {
    if (!t || t.size === 0) return "plain";
    var r = ae(e, n, a);
    if (t.has(r)) return t.get(r);
    var i = re(e, a);
    if (t.has(i)) return t.get(i);
    var l = ie(e);
    return t.has(l) ? t.get(l) : "plain";
  }
  function Je(e, n) {
    for (var a = e.split(/\r?\n/), t = new Array(a.length), r = 0; r < a.length; r += 1) {
      var i = We(a[r]);
      if (!i) {
        t[r] = null;
        continue;
      }
      for (var l = null, c = 0; c < i.length && !l; c += 1)
        n && n.has(i[c]) && (l = n.get(i[c]));
      t[r] = l || "plain";
    }
    return t;
  }
  function Xe(e) {
    var n = _e(e, null), a = [], t = [], r = null;
    return e.forEach(function(i) {
      var l = i.kind === "regex" ? "regex" : "plain", c = i.pattern || "", d;
      i.replacement === "" || i.replacement === null || i.replacement === void 0 ? (d = c + " =>", typeof i.replacement == "string" && i.replacement === "" && (d = c + " => ")) : d = c + " => " + i.replacement, i.when && (d += " @@ " + i.when);
      var p = i.note || "";
      p && p !== r && (a.push("============= " + p + " ============="), t.push(null), r = p), a.push(d), t.push(l), i.note || (r = null);
    }), { text: a.join(`
`), modes: t, kinds: n, lineCount: a.length };
  }
  function Ze(e, n) {
    for (var a = e.split(/\r?\n/), t = [], r = "", i = 0; i < a.length; i += 1) {
      var l = a[i], c = "", d = l.indexOf("@@");
      d >= 0 && (c = l.slice(d + 2).trim(), l = l.slice(0, d));
      var p = l.trim();
      if (p) {
        var v = fe.exec(l);
        if (v) {
          r = v[1].trim();
          continue;
        }
        if (p.charAt(0) !== "#") {
          var u = p, m = "", f = me(l, " => ", "=>");
          if (f && (u = l.slice(0, f.index).trim(), m = l.slice(f.index + f.len), m = m.replace(/^[ \t]+/, ""), m = m.replace(/[ \t]+$/, ""), m.length === 0 && (m = "")), !!u) {
            var g = Ye(u, m, c, n);
            t.push({
              enabled: !0,
              kind: g === "regex" ? "regex" : "plain",
              pattern: u,
              replacement: m,
              note: r,
              when: c || void 0
            });
          }
        }
      }
    }
    return t;
  }
  function Qe() {
    var e = s.analysis.lines[s.cursorLine - 1];
    return e && e.diagnostic ? e.diagnostic : null;
  }
  function Z() {
    var e = s.analysis.totalLines, n = s.viewportHeight || 460, a = Math.ceil(n / q) + 2, t = Math.max(0, Math.floor(s.scrollTop / q) - G), r = Math.min(e, t + a + G * 2), i = t * q, l = Math.max(0, (e - r) * q), c = s.query.trim().toLowerCase(), d = o("gutterViewport");
    d.style.transform = "translateY(-" + s.scrollTop + "px)";
    var p = document.createDocumentFragment();
    if (i > 0) {
      var v = document.createElement("div");
      v.style.height = i + "px", p.appendChild(v);
    }
    for (var u = t; u < r; u += 1) {
      var m = s.analysis.lines[u];
      if (m) {
        var f = document.createElement("div");
        f.className = "gutter-line", f.dataset.line = String(m.line);
        var g = m.diagnostic, L = s.matchSet ? s.matchSet.has(m.line) : !1, w = s.cursorLine === m.line;
        if (g && g.severity === "error" ? f.classList.add("is-error") : g && g.severity === "warning" ? f.classList.add("is-warning") : w ? f.classList.add("is-active") : L && f.classList.add("is-match"), g) {
          f.title = g.message;
          var y = document.createElement("span");
          y.className = "gutter-dot " + (g.severity === "error" ? "error" : "warning"), f.appendChild(y);
        }
        var H = document.createElement("span");
        H.textContent = String(m.line), f.appendChild(H), p.appendChild(f);
      }
    }
    if (l > 0) {
      var O = document.createElement("div");
      O.style.height = l + "px", p.appendChild(O);
    }
    d.textContent = "", d.appendChild(p);
    var k = o("backdropInner");
    k.style.transform = "translate3d(-" + s.scrollLeft + "px, -" + s.scrollTop + "px, 0)";
    var I = document.createDocumentFragment();
    if (i > 0) {
      var M = document.createElement("div");
      M.style.height = i + "px", I.appendChild(M);
    }
    for (var S = t; S < r; S += 1) {
      var N = s.analysis.lines[S];
      if (N) {
        var C = document.createElement("div");
        C.className = "code-row";
        var R = N.diagnostic, F = s.matchSet ? s.matchSet.has(N.line) : !1, $ = s.currentMatchLine === N.line;
        N.kind === "section" && C.classList.add("is-section"), R && R.severity === "error" ? C.classList.add("is-error") : R && R.severity === "warning" ? C.classList.add("is-warning") : $ ? C.classList.add("is-current-match") : F ? C.classList.add("is-match") : s.cursorLine === N.line && C.classList.add("is-active"), C.appendChild(Ke(N.tokens, c)), I.appendChild(C);
      }
    }
    if (l > 0) {
      var V = document.createElement("div");
      V.style.height = l + "px", I.appendChild(V);
    }
    k.textContent = "", k.appendChild(I);
  }
  function et() {
    var e = s.query.trim().toLowerCase(), n = [];
    return s.analysis.lines.forEach(function(a) {
      if (a.kind !== "empty" && !(e && a.raw.toLowerCase().indexOf(e) < 0)) {
        if (s.previewFilter === "error") {
          if (!a.diagnostic) return;
        } else if (s.previewFilter === "replace") {
          if (a.kind !== "replace") return;
        } else if (s.previewFilter === "plain") {
          if (a.kind !== "plain") return;
        } else if (s.previewFilter === "section" && a.kind !== "section" && a.kind !== "comment")
          return;
        n.push(a);
      }
    }), n;
  }
  function ge() {
    var e = s.analysis.stats, n = [
      { id: "all", label: "全部", count: e.ruleCount },
      { id: "replace", label: "替换", count: e.replaceCount },
      { id: "plain", label: "字面", count: e.plainCount },
      { id: "section", label: "分组", count: s.analysis.sections.length }
    ];
    s.analysis.diagnostics.length > 0 && n.push({ id: "error", label: "异常", count: s.analysis.diagnostics.length });
    var a = o("previewChips");
    a.textContent = "", n.forEach(function(v) {
      var u = document.createElement("button");
      u.type = "button", u.className = "chip" + (s.previewFilter === v.id ? " active" : ""), u.dataset.filter = v.id;
      var m = document.createElement("span");
      m.textContent = v.label;
      var f = document.createElement("span");
      f.className = "n", f.textContent = String(v.count), u.appendChild(m), u.appendChild(f), a.appendChild(u);
    });
    var t = et(), r = s.previewExpanded ? t : t.slice(0, K), i = o("previewList");
    if (i.textContent = "", r.length === 0) {
      var l = document.createElement("div");
      l.className = "preview-empty", l.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/></svg>';
      var c = document.createElement("span");
      c.textContent = s.query.trim() ? "没有匹配当前搜索词的规则" : "当前替换表暂无可预览规则", l.appendChild(c), i.appendChild(l);
      return;
    }
    if (r.forEach(function(v) {
      if (v.kind === "section") {
        var u = document.createElement("button");
        u.type = "button", u.className = "preview-section", u.dataset.line = String(v.line);
        var m = document.createElement("span");
        m.textContent = v.sectionTitle || v.raw.trim();
        var f = document.createElement("span");
        f.textContent = "L" + v.line, u.appendChild(m), u.appendChild(f), i.appendChild(u);
        return;
      }
      if (v.kind === "comment") {
        var g = document.createElement("button");
        g.type = "button", g.className = "preview-comment", g.dataset.line = String(v.line);
        var L = document.createElement("span");
        L.textContent = v.raw.trim(), L.style.overflow = "hidden", L.style.textOverflow = "ellipsis", L.style.whiteSpace = "nowrap";
        var w = document.createElement("span");
        w.textContent = "L" + v.line, w.style.fontFamily = "var(--font-mono)", g.appendChild(L), g.appendChild(w), i.appendChild(g);
        return;
      }
      var y = document.createElement("button");
      y.type = "button", y.className = "preview-row", y.dataset.line = String(v.line), s.cursorLine === v.line && y.classList.add("is-active"), v.diagnostic && v.diagnostic.severity === "error" && y.classList.add("is-error");
      var H = document.createElement("span");
      H.className = "ln", H.textContent = String(v.line);
      var O = document.createElement("div");
      O.className = "body";
      var k = document.createElement("div");
      k.className = "line-io";
      var I = Ue(v.kind), M = document.createElement("span");
      M.className = "badge " + I.cls, M.textContent = I.label, k.appendChild(M);
      var S = document.createElement("span");
      if (S.className = "pat", S.textContent = v.pattern || "", k.appendChild(S), v.kind === "replace") {
        var N = document.createElement("span");
        N.className = "arrow", N.textContent = "→", k.appendChild(N);
        var C = document.createElement("span"), R = (v.replacement || "").replace(/^\s+/, "");
        if (R.length === 0 ? (C.className = "rep empty", C.textContent = "(置空，命中即删除)") : (C.className = "rep", C.textContent = R), k.appendChild(C), v.hasTrailingSpace) {
          var F = document.createElement("span");
          F.className = "badge accent", F.textContent = "尾空格", F.title = "替换结果保留了末尾空格", k.appendChild(F);
        }
      }
      if (O.appendChild(k), v.diagnostic) {
        var $ = document.createElement("div");
        $.className = "diag " + v.diagnostic.severity, $.textContent = v.diagnostic.message, O.appendChild($);
      }
      y.appendChild(H), y.appendChild(O), i.appendChild(y);
    }), !s.previewExpanded && t.length > K) {
      var d = document.createElement("div");
      d.style.textAlign = "center", d.style.paddingTop = "4px";
      var p = document.createElement("button");
      p.type = "button", p.className = "btn sm", p.id = "previewMore", p.textContent = "展开剩余 " + (t.length - K) + " 项", d.appendChild(p), i.appendChild(d);
    }
  }
  function Be() {
    var e = o("outlinePop");
    e.textContent = "";
    var n = s.analysis.sections;
    if (o("outlineCount").textContent = String(n.length), n.length === 0) {
      var a = document.createElement("div");
      a.className = "pop-head", a.textContent = "暂无分组标题", e.appendChild(a);
      return;
    }
    var t = document.createElement("div");
    t.className = "pop-head", t.textContent = "点击分组快速定位", e.appendChild(t), n.forEach(function(r) {
      var i = document.createElement("button");
      i.type = "button", i.className = "pop-item", i.dataset.line = String(r.line);
      var l = document.createElement("span");
      l.className = "truncate", l.textContent = r.title;
      var c = document.createElement("span");
      c.className = "meta", c.textContent = "L" + r.line + (r.count > 0 ? " · " + r.count : ""), i.appendChild(l), i.appendChild(c), e.appendChild(i);
    });
  }
  function se() {
    var e = s.analysis.stats, n = Qe(), a = o("statusDiag");
    n ? (a.className = "", a.textContent = "第 " + s.cursorLine + " 行：" + n.message, a.style.color = n.severity === "error" ? "var(--status-err)" : "var(--status-warn)") : a.className = "hidden", o("statusStats").textContent = "有效规则 " + e.ruleCount + " · 注释 " + e.commentCount + "（替换 " + e.replaceCount + " / 字面 " + e.plainCount + "）", o("statusCursor").textContent = "行 " + s.cursorLine + ", 列 " + s.cursorCol, o("ruleCount").textContent = String(e.ruleCount);
    var t = 0;
    s.analysis.diagnostics.forEach(function(l) {
      l.severity === "error" && (t += 1);
    });
    var r = s.analysis.diagnostics.length - t, i = o("diagBtn");
    s.analysis.diagnostics.length > 0 ? (i.classList.remove("hidden"), i.textContent = t > 0 ? t + " 处语法错误" : r + " 处提醒", i.style.background = t > 0 ? "var(--status-err-soft)" : "var(--status-warn-soft)", i.style.color = t > 0 ? "var(--status-err)" : "var(--status-warn)", i.style.borderColor = "transparent", i.title = s.analysis.diagnostics[0].message) : (i.classList.remove("hidden"), i.textContent = "语法正常", i.style.background = "transparent", i.style.color = "var(--status-ok)", i.style.borderColor = "transparent", i.title = "当前替换表语法检查通过", i.disabled = !0), o("dirtyTag").classList.toggle("hidden", s.text === s.savedText);
  }
  function W() {
    s.analysis = Ve(s.text, Je(s.text, s.kinds));
    var e = s.query.trim().toLowerCase();
    s.matches = [], e && s.analysis.lines.forEach(function(n) {
      n.kind !== "empty" && n.raw.toLowerCase().indexOf(e) >= 0 && s.matches.push(n.line);
    }), s.matchSet = s.matches.length ? new Set(s.matches) : null, s.matches.length > 0 ? (s.matchCursor = s.matchCursor % s.matches.length, s.currentMatchLine = s.matches[s.matchCursor]) : s.currentMatchLine = null, Z(), ge(), Be(), se(), Pe(), E();
  }
  function Pe() {
    var e = !!s.query;
    o("searchCount").classList.toggle("hidden", !e), o("searchPrev").classList.toggle("hidden", !e), o("searchNext").classList.toggle("hidden", !e), o("searchClear").classList.toggle("hidden", !e), o("searchCount").textContent = s.matches.length && s.matches.length ? s.matchCursor + 1 + "/" + s.matches.length : "0", o("searchPrev").disabled = s.matches.length === 0, o("searchNext").disabled = s.matches.length === 0;
  }
  function Q(e) {
    ["code", "split", "preview", "scope"].indexOf(e) < 0 && (e = "code"), s.view = e, we("view", e), Array.prototype.forEach.call(h.querySelectorAll(".segmented button"), function(l) {
      l.classList.toggle("active", l.dataset.view === e);
    });
    var n = o("wbMain"), a = o("codeShell"), t = o("previewPane"), r = o("scopePane");
    a.classList.toggle("hidden", e === "preview" || e === "scope"), t.classList.toggle("hidden", e === "code" || e === "scope"), r.classList.toggle("hidden", e !== "scope"), n.classList.toggle("split", e === "split"), o("previewHint").classList.toggle("hidden", e !== "preview");
    var i = o("snippetBar");
    i && i.classList.toggle("hidden", e === "scope"), (e === "code" || e === "split") && requestAnimationFrame(ee), E();
  }
  function ee() {
    var e = o("stage");
    e && e.clientHeight > 0 && (s.viewportHeight = e.clientHeight, Z());
  }
  function le(e, n) {
    for (var a = e.split(`
`), t = Math.max(1, Math.min(n, a.length)), r = 0, i = 0; i < t - 1; i += 1) r += a[i].length + 1;
    return { start: r, end: r + (a[t - 1] || "").length };
  }
  function Y(e, n) {
    var a = Math.max(1, Math.min(e, Math.max(1, s.analysis.totalLines)));
    (s.view === "preview" || s.view === "scope") && Q("code"), requestAnimationFrame(function() {
      var t = o("codeArea");
      if (t) {
        var r = le(s.text, a), i = Math.max(0, (a - 1) * q - Math.floor(s.viewportHeight * 0.32));
        t.scrollTop = i, s.scrollTop = i, (!n || n.focusEditor !== !1) && t.focus(), t.setSelectionRange(r.start, n && n.selectLine ? r.end : r.start), s.cursorLine = a, s.cursorCol = 1, Z(), se();
      }
    });
  }
  function P(e) {
    if (e) {
      var n = e.selectionStart || 0;
      s.selStart = e.selectionStart || 0, s.selEnd = e.selectionEnd || n;
      var a = e.value.slice(0, n), t = a.lastIndexOf(`
`);
      s.cursorLine = a.split(`
`).length, s.cursorCol = n - t, Z(), se();
    }
  }
  function be(e) {
    if (s.matches.length !== 0) {
      s.matchCursor = (s.matchCursor + e + s.matches.length) % s.matches.length;
      var n = s.matches[s.matchCursor];
      s.currentMatchLine = n, Y(n, { selectLine: !0, focusEditor: !1 }), Pe();
    }
  }
  function tt() {
    var e = s.analysis.diagnostics;
    if (e.length) {
      var n = s.diagCursor % e.length, a = e[n];
      s.diagCursor = (n + 1) % e.length, Y(a.line, { selectLine: !0 });
    }
  }
  var xe = [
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
  ], oe = "nr.panel.", ce = {}, de = null, ye = !1, ue = !0;
  function Ce(e, n) {
    try {
      var a = window.localStorage.getItem(oe + e);
      if (a !== null && a !== "") return JSON.parse(a);
    } catch {
    }
    return Object.prototype.hasOwnProperty.call(ce, e) ? ce[e] : n;
  }
  function we(e, n) {
    if (ce[e] = n, !(ye || ue)) {
      try {
        window.localStorage.setItem(oe + e, JSON.stringify(n));
      } catch {
      }
      de && clearTimeout(de), de = setTimeout(function() {
        de = null, z("POST", "/prefs", { prefs: ce }).catch(function() {
        });
      }, 400);
    }
  }
  function nt() {
    try {
      return window.localStorage.setItem(oe + "__probe", "1"), window.localStorage.removeItem(oe + "__probe"), !0;
    } catch {
      return !1;
    }
  }
  function at() {
    if (nt()) {
      ue = !1;
      return;
    }
    z("GET", "/prefs").then(function(e) {
      var n = e && e.data && e.data.prefs || null;
      if (!(!n || typeof n != "object")) {
        ye = !0;
        try {
          if (typeof n.collapsed == "boolean" && n.collapsed !== T.collapsed) {
            T.collapsed = n.collapsed;
            var a = o("snippetToggle");
            a && (a.textContent = n.collapsed ? "展开" : "收起"), te();
          }
          if (typeof n.group == "string" && n.group !== T.group) {
            var t = !1;
            xe.forEach(function(r) {
              r.id === n.group && (t = !0);
            }), t && (T.group = n.group, Ee(), te());
          }
          typeof n.view == "string" && n.view !== s.view && Q(n.view);
        } finally {
          ye = !1, ue = !1;
        }
      }
    }).catch(function() {
      ue = !1;
    });
  }
  var T = {
    group: Ce("group", "rule"),
    collapsed: Ce("collapsed", Ae)
  };
  function Ee() {
    var e = o("snippetCats");
    e && (e.textContent = "", xe.forEach(function(n) {
      var a = document.createElement("button");
      a.type = "button", a.textContent = n.label + " " + n.items.length, a.classList.toggle("active", n.id === T.group), a.addEventListener("click", function(t) {
        t.stopPropagation(), T.group = n.id, we("group", n.id), Ee(), te();
      }), e.appendChild(a);
    }));
  }
  function te() {
    var e = o("snippetBody");
    if (e) {
      e.textContent = "", e.classList.toggle("collapsed", T.collapsed);
      var n = null;
      xe.forEach(function(a) {
        a.id === T.group && (n = a);
      }), n && n.items.forEach(function(a) {
        var t = document.createElement("button");
        t.type = "button", t.className = "snip" + (a.tone === "regex" ? " regex" : "") + (a.tone === "danger" ? " danger" : ""), t.title = a.tpl + `
点击插入到光标处`;
        var r = document.createElement("span");
        if (r.className = "snip-label", r.textContent = a.label, t.appendChild(r), a.tpl !== a.label && a.tpl.trim() !== "") {
          var i = document.createElement("span");
          i.className = "snip-sep", i.textContent = "·", t.appendChild(i);
          var l = document.createElement("span");
          l.textContent = a.tpl.length > 26 ? a.tpl.slice(0, 26) + "…" : a.tpl, t.appendChild(l);
        }
        t.addEventListener("click", function() {
          Oe(a.tpl, a.ss, a.se);
        }), t.addEventListener("mousedown", function(c) {
          c.preventDefault();
        }), e.appendChild(t);
      });
    }
  }
  var Le = "nr.panel.height";
  function ke(e) {
    var n = h.querySelector(".workbench");
    if (!n) return 0;
    var a = Math.round(e), t = Math.round((window.innerHeight || 900) * 1.8);
    return a = Math.max(280, Math.min(a, Math.max(520, t))), h.style.setProperty("--nr-wb-h", a + "px"), a;
  }
  function rt() {
    var e = h.querySelector(".workbench");
    if (!e || !e.parentNode) return;
    var n = h.querySelector("#wbResize");
    n || (n = document.createElement("div"), n.className = "wb-resize", n.id = "wbResize", n.setAttribute("role", "separator"), n.setAttribute("aria-label", "拖动调整词表高度，双击恢复自适应"), n.title = "拖动调整高度，双击恢复自适应", e.parentNode.insertBefore(n, e.nextSibling));
    try {
      var a = parseInt(window.localStorage.getItem(Le) || "0", 10);
      a > 0 && ke(a);
    } catch {
    }
    var t = !1, r = 0, i = 0;
    n.addEventListener("pointerdown", function(c) {
      t = !0, r = c.clientY, i = e.getBoundingClientRect().height, n.classList.add("is-dragging");
      try {
        n.setPointerCapture(c.pointerId);
      } catch {
      }
      c.preventDefault();
    }), n.addEventListener("pointermove", function(c) {
      t && (ke(i + (c.clientY - r)), E());
    });
    function l(c) {
      if (t) {
        t = !1, n.classList.remove("is-dragging");
        try {
          n.releasePointerCapture(c.pointerId);
        } catch {
        }
        var d = h.style.getPropertyValue("--nr-wb-h");
        try {
          d && window.localStorage.setItem(Le, String(parseInt(d, 10)));
        } catch {
        }
      }
    }
    n.addEventListener("pointerup", l), n.addEventListener("pointercancel", l), n.addEventListener("dblclick", function() {
      h.style.removeProperty("--nr-wb-h");
      try {
        window.localStorage.removeItem(Le);
      } catch {
      }
      E();
    }), n.setAttribute("tabindex", "0"), n.addEventListener("keydown", function(c) {
      var d = Math.round(e.getBoundingClientRect().height);
      c.key === "ArrowUp" || c.key === "ArrowDown" ? (ke(d + (c.key === "ArrowDown" ? 24 : -24)), E(), c.preventDefault()) : c.key === "Home" && (h.style.removeProperty("--nr-wb-h"), E(), c.preventDefault());
    });
  }
  function it() {
    Ee(), te();
    var e = o("snippetToggle");
    e && (e.textContent = T.collapsed ? "展开" : "收起", e.addEventListener("click", function() {
      T.collapsed = !T.collapsed, e.textContent = T.collapsed ? "展开" : "收起", we("collapsed", T.collapsed), te(), E();
    }));
  }
  function J(e) {
    s.text = e;
    var n = o("codeArea");
    if (n.value !== e) {
      var a = s.selStart, t = s.selEnd;
      a > e.length && (a = e.length), t > e.length && (t = e.length), t < a && (t = a), n.value = e, s.selStart = a, s.selEnd = t;
    }
    W();
  }
  function Oe(e, n, a) {
    var t = o("codeArea"), r = s.text, i = typeof s.selStart == "number" ? s.selStart : -1, l = typeof s.selEnd == "number" ? s.selEnd : i;
    i < 0 && t && (i = t.selectionStart, l = t.selectionEnd), i < 0 && (i = r.length), i < 0 && (i = 0), l < i && (l = i), i > r.length && (i = r.length), l > r.length && (l = r.length);
    var c = r.lastIndexOf(`
`, Math.max(0, i - 1)) + 1, d = r.indexOf(`
`, i), p = d === -1 ? r.length : d, v = r.slice(c, p), u = v.trim() === "", m, f, g = n || 0, L = typeof a == "number" ? a : g;
    if (l > i)
      m = r.slice(0, i) + e + r.slice(l), f = i;
    else if (u) {
      var w = r.slice(p);
      m = r.slice(0, c) + e + w, f = c;
    } else
      m = r.slice(0, i) + e + r.slice(i), f = i;
    J(m), requestAnimationFrame(function() {
      var y = o("codeArea");
      y && (y.focus(), y.setSelectionRange(f + g, f + L), s.selStart = y.selectionStart, s.selEnd = y.selectionEnd, P(y));
    });
  }
  function st(e) {
    var n = e.currentTarget, a = e.metaKey || e.ctrlKey;
    if (a && e.key.toLowerCase() === "f") {
      e.preventDefault(), o("searchInput").focus(), o("searchInput").select();
      return;
    }
    if (a && e.key.toLowerCase() === "s") {
      e.preventDefault(), Se();
      return;
    }
    if (a && e.key === "/") {
      e.preventDefault();
      var t = n.selectionStart || 0, r = n.selectionEnd || t, i = s.text.lastIndexOf(`
`, Math.max(0, t - 1)) + 1, l = s.text.indexOf(`
`, r), c = l === -1 ? s.text.length : l, d = s.text.slice(i, c).split(`
`), p = d.filter(function(x) {
        return x.trim().length > 0;
      }), v = p.length > 0 && p.every(function(x) {
        return x.trimStart().charAt(0) === "#";
      }), u = d.map(function(x) {
        return x.trim() ? v ? x.replace(/^(\s*)#\s?/, "$1") : "# " + x : x;
      }).join(`
`), m = s.text.slice(0, i) + u + s.text.slice(c);
      J(m), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(i, i + u.length), P(x);
      });
      return;
    }
    if (a && e.key.toLowerCase() === "d") {
      e.preventDefault();
      var f = n.selectionStart || 0, g = s.text.lastIndexOf(`
`, Math.max(0, f - 1)) + 1, L = s.text.indexOf(`
`, f), w = L === -1 ? s.text.length : L, y = s.text.slice(g, w), H = s.text.slice(0, w) + `
` + y + s.text.slice(w), O = w + 1 + (f - g);
      J(H), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(O, O), P(x);
      });
      return;
    }
    if (e.altKey && !a && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      var k = n.selectionStart || 0, I = s.text.split(`
`), M = s.text.slice(0, k).split(`
`).length - 1, S = e.key === "ArrowUp" ? M - 1 : M + 1;
      if (S < 0 || S >= I.length) return;
      var N = k - le(s.text, M + 1).start, C = I.slice(), R = C[M];
      C[M] = C[S], C[S] = R;
      var F = C.join(`
`), $ = le(F, S + 1).start + Math.min(N, C[S].length);
      J(F), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange($, $), P(x);
      });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      var V = n.selectionStart || 0, pt = n.selectionEnd || V, vt = s.text.slice(0, V) + "  " + s.text.slice(pt);
      J(vt), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(V + 2, V + 2), P(x);
      });
    }
  }
  function lt() {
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
  function Se() {
    var e = o("saveBtn");
    e.disabled = !0;
    var n = Ze(s.text, s.kinds), a = lt(), t = {
      enabled: a.enabled,
      media_types: a.media_types,
      categories: a.categories,
      apply_to_companions: a.apply_to_companions,
      rules: n
    };
    z("POST", A + "/config", t).then(function() {
      s.savedText = s.text, s.rules = n, s.cfg = t, s.kinds = _e(n, s.kinds), o("ruleEnabledCount").textContent = String(n.filter(function(r) {
        return r.enabled !== !1;
      }).length), se(), X("已保存 " + n.length + " 条规则", "ok"), ot();
    }).catch(function(r) {
      X("保存失败：" + r.message, "err");
    }).finally(function() {
      e.disabled = !1;
    });
  }
  function ot() {
    z("GET", A + "/stats").then(function(e) {
      var n = e && e.data || {};
      o("hitCount").textContent = String(n.hit_count || 0), typeof n.enabled == "boolean" && (o("enabledChk").checked = n.enabled);
    }).catch(function() {
    });
  }
  function Ie(e, n) {
    var a = o("stateDot");
    a.className = "dot " + (e ? "on" : "off"), o("stateText").textContent = n;
  }
  function Re(e, n) {
    return typeof e == "boolean" ? e : n;
  }
  function ct() {
    Promise.all([
      z("GET", A + "/config"),
      z("GET", A + "/stats").catch(function() {
        return null;
      })
    ]).then(function(e) {
      var n = e[0] && e[0].data || {}, a = Array.isArray(n.rules) ? n.rules : [];
      s.cfg = n, s.rules = a;
      var t = Xe(a);
      s.text = t.text, s.savedText = t.text, s.kinds = t.kinds, o("codeArea").value = s.text, o("enabledChk").checked = Re(n.enabled, !1);
      var r = Array.isArray(n.media_types) ? n.media_types : ["tv", "movie"];
      o("mtTv").checked = r.indexOf("tv") >= 0, o("mtMovie").checked = r.indexOf("movie") >= 0, o("catInput").value = (Array.isArray(n.categories) ? n.categories : []).join(", "), o("compChk").checked = Re(n.apply_to_companions, !0);
      var i = e[1] && e[1].data || {};
      o("hitCount").textContent = String(i.hit_count || 0), o("ruleEnabledCount").textContent = String(a.filter(function(l) {
        return l.enabled !== !1;
      }).length), W(), Ie(!0, "已连接"), ee();
    }).catch(function(e) {
      Ie(!1, "加载失败"), X(e.message, "err");
    });
  }
  function dt() {
    var e = o("pvRel").value.trim(), n = o("pvSrc").value.trim();
    if (!e) {
      X("请填写目标相对路径", "err");
      return;
    }
    var a = o("pvBtn");
    a.disabled = !0, z("POST", A + "/preview", { rel_path: e, source_name: n, companions: [] }).then(function(t) {
      var r = t && t.data || {}, i = o("pvResult");
      i.classList.remove("hidden"), i.textContent = "";
      var l = document.createElement("div");
      l.className = "head";
      var c = document.createElement("span");
      if (c.className = "badge " + (r.changed ? "ok" : "warn"), c.textContent = r.changed ? "命中，已改写" : "未命中，保持原样", l.appendChild(c), typeof r.applied == "number") {
        var d = document.createElement("span");
        d.className = "badge neutral", d.textContent = "生效 " + r.applied + " 条", l.appendChild(d);
      }
      i.appendChild(l);
      var p = document.createElement("div");
      p.className = "io";
      var v = document.createElement("span");
      v.className = "lbl", v.textContent = "改写前";
      var u = document.createElement("span");
      u.className = "val before", u.textContent = e, p.appendChild(v), p.appendChild(u);
      var m = document.createElement("span");
      m.className = "lbl", m.textContent = "改写后";
      var f = document.createElement("span");
      f.className = "val " + (r.changed ? "after" : "same"), f.textContent = r.rel_path || "(空)", p.appendChild(m), p.appendChild(f), i.appendChild(p), E();
    }).catch(function(t) {
      X("预演失败：" + t.message, "err");
    }).finally(function() {
      a.disabled = !1;
    });
  }
  function ut() {
    B.area = o("codeArea"), B.area.addEventListener("input", function(t) {
      s.text = t.currentTarget.value, W(), P(t.currentTarget);
    }), B.area.addEventListener("scroll", function(t) {
      s.scrollTop = t.currentTarget.scrollTop, s.scrollLeft = t.currentTarget.scrollLeft, Z();
    }), B.area.addEventListener("keyup", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("click", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("select", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("focus", function(t) {
      P(t.currentTarget);
    }), B.area.addEventListener("keydown", st), document.addEventListener("selectionchange", function() {
      var t = B.area;
      !t || Me() !== t || (s.selStart = t.selectionStart || 0, s.selEnd = t.selectionEnd || s.selStart);
    }), o("searchInput").addEventListener("input", function(t) {
      s.query = t.target.value, s.matchCursor = 0, W();
    }), o("searchInput").addEventListener("keydown", function(t) {
      t.key === "Enter" ? (t.preventDefault(), be(t.shiftKey ? -1 : 1)) : t.key === "Escape" && (s.query = "", t.target.value = "", W(), B.area.focus());
    }), o("searchPrev").addEventListener("click", function() {
      be(-1);
    }), o("searchNext").addEventListener("click", function() {
      be(1);
    }), o("searchClear").addEventListener("click", function() {
      s.query = "", o("searchInput").value = "", W();
    });
    function e(t) {
      t.style.left = "", t.style.right = "", t.style.maxWidth = "";
      var r = h.getBoundingClientRect(), i = t.getBoundingClientRect();
      i.right > r.right - 8 && (t.style.left = "auto", t.style.right = "0", i = t.getBoundingClientRect()), i.left < r.left + 8 && (t.style.left = "0", t.style.right = "auto", t.style.maxWidth = Math.max(160, Math.floor(r.width - 16)) + "px");
    }
    function n(t, r) {
      var i = o(t), l = i.classList.contains("hidden");
      h.querySelectorAll(".pop").forEach(function(c) {
        c.classList.add("hidden");
      }), l && (r(), i.classList.remove("hidden"), e(i));
    }
    if (o("outlineBtn").addEventListener("click", function(t) {
      t.stopPropagation(), n("outlinePop", Be);
    }), o("insertBtn").addEventListener("click", function(t) {
      t.stopPropagation(), n("insertPop", function() {
        var r = o("insertPop");
        r.textContent = "";
        var i = document.createElement("div");
        i.className = "pop-head", i.textContent = "在当前行插入标准语法", r.appendChild(i), [
          { label: "替换规则", desc: "原始片段 => 替换片段（字面）", tpl: "原始片段 => 替换片段", ss: 0, se: 4 },
          { label: "正则规则", desc: "插入后把该行类型切成「正则」", tpl: "(?i)正则模式(.*) => 替换${1}", ss: 0, se: 4 },
          { label: "删除片段", desc: "右值留空，命中即从文件名中抹除", tpl: "要删除的片段 => ", ss: 0, se: 6 },
          { label: "分组标题", desc: "为替换表划分章节，支持目录快跳", tpl: "============= 分组名称 =============", ss: 15, se: 19 }
        ].forEach(function(l) {
          var c = document.createElement("button");
          c.type = "button", c.className = "pop-item", c.style.flexDirection = "column", c.style.alignItems = "flex-start";
          var d = document.createElement("span");
          d.className = "truncate", d.textContent = l.label;
          var p = document.createElement("span");
          p.className = "desc", p.textContent = l.desc, c.appendChild(d), c.appendChild(p), c.addEventListener("click", function() {
            o("insertPop").classList.add("hidden"), Oe(l.tpl, l.ss, l.se);
          }), r.appendChild(c);
        });
      });
    }), document.addEventListener("click", function() {
      h.querySelectorAll(".pop").forEach(function(t) {
        t.classList.add("hidden");
      });
    }), o("diagBtn").addEventListener("click", tt), Array.prototype.forEach.call(h.querySelectorAll(".segmented button"), function(t) {
      t.addEventListener("click", function() {
        Q(t.dataset.view);
      });
    }), o("previewList").addEventListener("click", function(t) {
      var r = t.target.closest("#previewMore");
      if (r) {
        s.previewExpanded = !0, ge(), E();
        return;
      }
      var i = t.target.closest("[data-line]");
      i && Y(Number(i.dataset.line), { selectLine: !0 });
    }), o("previewChips").addEventListener("click", function(t) {
      var r = t.target.closest("[data-filter]");
      r && (s.previewFilter = r.dataset.filter, s.previewExpanded = !1, ge(), E());
    }), o("outlinePop").addEventListener("click", function(t) {
      var r = t.target.closest("[data-line]");
      r && (o("outlinePop").classList.add("hidden"), Y(Number(r.dataset.line), { selectLine: !1 }));
    }), o("gutterViewport").addEventListener("click", function(t) {
      var r = t.target.closest("[data-line]");
      r && Y(Number(r.dataset.line), { selectLine: !0 });
    }), it(), rt(), (function() {
      var t = {
        addBtn: "新增规则",
        saveBtn: "保存",
        outlineBtn: "规则大纲",
        insertBtn: "插入片段",
        sandboxBtn: "预演替换",
        diagBtn: "诊断"
      };
      Object.keys(t).forEach(function(r) {
        var i = o(r);
        i && !i.getAttribute("title") && i.setAttribute("title", t[r]);
      });
    })(), o("addBtn").addEventListener("click", function() {
      for (var t = s.text.split(`
`), r = t.length; r > 0 && !t[r - 1].trim(); ) r -= 1;
      var i = t.slice(0, r).join(`
`) + (r > 0 ? `
` : "") + "新片段 => 替换片段";
      U(s.kinds, ae("新片段", "替换片段", ""), "plain"), U(s.kinds, re("新片段", ""), "plain"), U(s.kinds, ie("新片段"), "plain"), J(i), s.view === "preview" && Q("code"), requestAnimationFrame(function() {
        var l = s.analysis.totalLines;
        Y(l, { selectLine: !0 });
        var c = o("codeArea"), d = le(s.text, l);
        c.setSelectionRange(d.start, d.start + 3);
      });
    }), o("saveBtn").addEventListener("click", Se), o("enabledChk").addEventListener("change", function() {
      o("dirtyTag").classList.remove("hidden");
    }), o("sandboxBtn").addEventListener("click", function() {
      var t = o("sandboxBar"), r = t.classList.contains("hidden");
      t.classList.toggle("hidden", !r), this.classList.toggle("primary", r), this.setAttribute("aria-expanded", String(r)), E(), r && o("pvRel").focus();
    }), o("sandboxForm").addEventListener("submit", function(t) {
      t.preventDefault(), dt();
    }), typeof ResizeObserver < "u") {
      var a = new ResizeObserver(function() {
        ee(), E();
      });
      a.observe(h), a.observe(o("stage"));
    }
    window.addEventListener("resize", function() {
      ee(), E();
    }), document.addEventListener("keydown", function(t) {
      h.contains(Me()) && (t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "s" && (t.preventDefault(), Se());
    });
  }
  return ut(), Q(Ce("view", "code")), at(), E(), ct(), setTimeout(function() {
    ee(), E();
  }, 80), function() {
    try {
      typeof ne == "function" && ne();
    } catch {
    }
    typeof clearTimeout == "function" && clearTimeout(ve);
  };
}
function mt(h) {
  const b = h.querySelector(".stage");
  if (!b) return !1;
  try {
    return window.getComputedStyle(b).position === "relative";
  } catch {
    return !1;
  }
}
function gt(h) {
  var K;
  let b = !1;
  const D = () => {
    b || (b = !0, h.style.visibility = "");
  }, q = Date.now(), G = () => {
    if (mt(h) || Date.now() - q > 2500) {
      D();
      return;
    }
    requestAnimationFrame(G);
  };
  try {
    const j = h.getRootNode(), A = (K = j == null ? void 0 : j.querySelector) == null ? void 0 : K.call(j, 'link[rel="stylesheet"]');
    A && (A.addEventListener("load", () => requestAnimationFrame(G), { once: !0 }), A.addEventListener("error", D, { once: !0 }));
  } catch {
  }
  requestAnimationFrame(G);
}
function bt(h, b) {
  h.classList.add("nr-panel"), h.style.visibility = "hidden", h.innerHTML = ft;
  const D = ht(h, b);
  return gt(h), () => {
    try {
      D == null || D();
    } finally {
      h.innerHTML = "", h.style.visibility = "", h.classList.remove("nr-panel");
    }
  };
}
function xt(h) {
  h.innerHTML = "", h.classList.remove("nr-panel");
}
export {
  bt as mount,
  xt as unmount
};
