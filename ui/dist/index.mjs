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
function Je(g, b) {
  var F = "NameRewrite", H = 22, V = 24, G = 150, j = (function() {
    try {
      var e = window.mpPluginBridge;
      return e && typeof e.fetch == "function" ? e : null;
    } catch {
      return null;
    }
  })();
  b || (b = j);
  var T = "/api/v1/plugin/proxy/" + encodeURIComponent(F);
  function ae(e) {
    g.dataset.theme = e === "light" ? "light" : "dark";
    try {
      g.parentElement && (g.parentElement.dataset.theme = g.dataset.theme);
    } catch {
    }
  }
  function we() {
    if (!b) return "dark";
    if (b.theme === "light" || b.theme === "dark") return b.theme;
    if (typeof b.getTheme == "function")
      try {
        var e = b.getTheme();
        return e && typeof e.then == "function" ? (e.then(ae).catch(function() {
        }), "dark") : e;
      } catch {
      }
    return "dark";
  }
  ae(we());
  var X = null;
  if (b && typeof b.onThemeChange == "function")
    try {
      X = b.onThemeChange(function(e) {
        ae(e);
      });
    } catch {
      X = null;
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
    return n.indexOf(T) === 0 && (n = n.slice(T.length) || "/"), n.charAt(0) === "/" ? n : "/" + n;
  }
  function J(e, n, t) {
    var a = ke(n), r = { Accept: "application/json" }, i = { method: e, headers: r };
    t !== void 0 && (r["Content-Type"] = "application/json", i.body = JSON.stringify(t));
    var l;
    if (b && typeof b.fetch == "function")
      l = b.fetch(a, i);
    else if (typeof fetch == "function")
      l = fetch(T + a, i);
    else
      return Promise.reject(new Error("宿主能力桥不可用"));
    return Promise.resolve(l).then(function(c) {
      return Promise.resolve(c.text()).then(function(p) {
        return Le(c, p);
      });
    });
  }
  function Y(e, n) {
    var t = g.querySelector("#toastBox");
    if (t) {
      var a = document.createElement("div");
      a.className = "toast-item " + (n || ""), a.textContent = e, t.appendChild(a), setTimeout(function() {
        a.remove();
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
  var se = 0;
  function M() {
    !b || typeof b.reportHeight != "function" || (clearTimeout(se), se = setTimeout(function() {
      try {
        b.reportHeight(g.scrollHeight);
      } catch {
      }
    }, 40));
  }
  var de = /^\s*(?:#+\s*)?[=\-*~_]{3,}\s*([^=\-*~_#\r\n]+?)\s*[=\-*~_]{3,}\s*$/, Se = /^\s*#+\s*(.+?)\s*$/, ie = "()[]{}|*+?^$";
  function Te(e) {
    if (!e) return !1;
    if (e.indexOf("(?") >= 0 || e.indexOf("\\") >= 0) return !0;
    for (var n = 0; n < ie.length; n += 1)
      if (e.indexOf(ie[n]) >= 0) return !0;
    return !1;
  }
  function A(e, n, t) {
    if (t) {
      var a = e[e.length - 1];
      a && a.type === n ? a.text += t : e.push({ type: n, text: t });
    }
  }
  function ue(e, n) {
    for (var t = 0, a = e.length; t < a; ) {
      var r = e[t];
      if (r === "\\" && t + 1 < a) {
        var i = t + 2;
        e[t + 1] === "x" && t + 3 < a && /^[0-9a-fA-F]{2}$/.test(e.substr(t + 2, 2)) ? i = t + 4 : e[t + 1] === "u" && t + 5 < a && /^[0-9a-fA-F]{4}$/.test(e.substr(t + 2, 4)) && (i = t + 6), A(n, "escape", e.slice(t, i)), t = i;
        continue;
      }
      if (r === "(" && e[t + 1] === "?") {
        var l = /^\(\?[imsxU-]+:?\)|^\(\?(?:[:=!]|<=|<!|[imsxU-]+:)/.exec(e.slice(t));
        if (l) {
          A(n, "regex", l[0]), t += l[0].length;
          continue;
        }
      }
      if (ie.indexOf(r) >= 0) {
        A(n, "regex", r), t += 1;
        continue;
      }
      A(n, "text", r), t += 1;
    }
  }
  function Ne(e, n) {
    var t = e, a = "", r = /([ \t]+)$/.exec(e);
    r && r.index > 0 && (t = e.slice(0, r.index), a = r[1]);
    for (var i = 0; i < t.length; ) {
      var l = t[i];
      if (l === "\\" && i + 1 < t.length && /[0-9nrt\\]/.test(t[i + 1])) {
        A(n, "escape", t.slice(i, i + 2)), i += 2;
        continue;
      }
      if (l === "$" && i + 1 < t.length) {
        var c = /^\$\{?\d+\}?|^\$&/.exec(t.slice(i));
        if (c) {
          A(n, "escape", c[0]), i += c[0].length;
          continue;
        }
      }
      A(n, "replacement", l), i += 1;
    }
    a && A(n, "trailing-space", a);
  }
  function pe(e, n, t) {
    var a = e.indexOf(n);
    return a >= 0 ? { index: a, len: n.length } : (a = e.indexOf(t), a >= 0 ? { index: a, len: t.length } : null);
  }
  function ve(e) {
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
    var a = e.trim(), r = [];
    if (!a) return { line: n, raw: e, kind: "empty", tokens: [], pattern: "", replacement: "" };
    var i = de.exec(e);
    if (i)
      return { line: n, raw: e, kind: "section", sectionTitle: i[1].trim(), tokens: [{ type: "section", text: e }] };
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
      var c = pe(e, " => ", "=>");
      if (c) {
        var p = e.slice(0, c.index), h = e.slice(c.index, c.index + c.len), d = e.slice(c.index + c.len), u = /[ \t]+$/.test(d) && d.trim().length > 0, m = p;
        if (t === "plain")
          for (var v = 0; v < m.length; v += 1) A(r, "text", m[v]);
        else
          ue(m, r);
        A(r, "operator", h), Ne(d, r);
        var f = null;
        if (!p.trim())
          f = { severity: "error", message: "替换片段不能为空" };
        else if (t === "regex") {
          var w = ve(p);
          w && (f = { severity: "error", message: w });
        } else p.trim() === d.trim() && d.trim() && (f = { severity: "warning", message: "左右两侧内容完全相同，该规则不会产生任何变化" });
        return {
          line: n,
          raw: e,
          kind: f && f.severity === "error" ? "invalid" : "replace",
          pattern: p.trim(),
          replacement: d,
          hasTrailingSpace: u,
          tokens: r,
          diagnostic: f
        };
      }
    }
    ue(e, r);
    var E = null;
    if (t === "regex") {
      var C = ve(a);
      C && (E = { severity: "error", message: C });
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
      tokens: r,
      diagnostic: E
    };
  }
  function Ae(e, n) {
    for (var t = e.split(/\r?\n/), a = new Array(t.length), r = [], i = [], l = { ruleCount: 0, commentCount: 0, replaceCount: 0, plainCount: 0, invalidCount: 0, enabledCount: 0, disabledCount: 0 }, c = -1, p = -1, h = 0; h < t.length; h += 1) {
      var d = n && n[h] ? n[h] : "plain", u = Me(t[h], h + 1, d);
      if (a[h] = u, u.kind === "section")
        l.commentCount += 1, r.push({ line: u.line, title: u.sectionTitle || u.raw.trim(), count: 0 }), c = r.length - 1;
      else if (u.kind === "comment") {
        if (l.commentCount += 1, u.sectionTitle && u.sectionTitle.length <= 40) {
          var m = h > 0 ? a[h - 1] : null, v = t[h + 1] || "", f = v.trim();
          (h === 0 || !m || m.kind === "empty") && f && f.charAt(0) !== "#" && (r.push({ line: u.line, title: u.sectionTitle, count: 0 }), c = r.length - 1);
        }
      } else u.kind !== "empty" && (p += 1, u.ruleIndex = p, u.enabled = !0, l.ruleCount += 1, c >= 0 && (r[c].count += 1), u.kind === "replace" ? l.replaceCount += 1 : u.kind === "plain" ? l.plainCount += 1 : u.kind === "invalid" && (l.invalidCount += 1));
      u.diagnostic && i.push(Object.assign({ line: u.line }, u.diagnostic));
    }
    return { lines: a, sections: r, diagnostics: i, stats: l, totalLines: t.length };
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
      var r = document.createElement("span");
      r.className = _e[a.type] || "wt-text";
      var i = a.text.toLowerCase();
      if (!n || i.indexOf(n) < 0)
        r.textContent = a.text;
      else {
        for (var l = 0, c = i.indexOf(n, l); c >= 0; ) {
          c > l && r.appendChild(document.createTextNode(a.text.slice(l, c)));
          var p = document.createElement("mark");
          p.className = "wt-search-hit", p.appendChild(document.createTextNode(a.text.slice(c, c + n.length))), r.appendChild(p), l = c + n.length, c = i.indexOf(n, l);
        }
        l < a.text.length && r.appendChild(document.createTextNode(a.text.slice(l)));
      }
      t.appendChild(r);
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
  var he = !1;
  try {
    he = !!(window.matchMedia && window.matchMedia("(max-width: 820px)").matches);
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
  }, _ = {};
  function o(e) {
    return g.querySelector("#" + e);
  }
  function fe() {
    var e = g.getRootNode ? g.getRootNode() : null;
    return e && e.activeElement ? e.activeElement : document.activeElement;
  }
  function Oe(e) {
    var n = [], t = [], a = null;
    return e.forEach(function(r) {
      var i = r.kind === "regex" ? "regex" : "plain", l = r.pattern || "", c;
      r.replacement === "" || r.replacement === null || r.replacement === void 0 ? (c = l + " =>", typeof r.replacement == "string" && r.replacement === "" && (c = l + " => ")) : c = l + " => " + r.replacement, r.when && (c += " @@ " + r.when);
      var p = r.note || "";
      p && p !== a && (n.push("============= " + p + " ============="), t.push(null), a = p), n.push(c), t.push(i), r.note || (a = null);
    }), { text: n.join(`
`), modes: t, lineCount: n.length };
  }
  function Ie(e, n) {
    for (var t = e.split(/\r?\n/), a = [], r = "", i = 0; i < t.length; i += 1) {
      var l = t[i], c = "", p = l.indexOf("@@");
      p >= 0 && (c = l.slice(p + 2).trim(), l = l.slice(0, p));
      var h = l.trim();
      if (h) {
        var d = de.exec(l);
        if (d) {
          r = d[1].trim();
          continue;
        }
        if (h.charAt(0) !== "#") {
          var u = n && i < n.length && n[i] ? n[i] : "plain", m = h, v = "", f = pe(l, " => ", "=>");
          f && (m = l.slice(0, f.index).trim(), v = l.slice(f.index + f.len), v = v.replace(/^[ \t]+/, ""), v.length === 0 && (v = "")), m && a.push({
            enabled: !0,
            kind: u === "regex" ? "regex" : "plain",
            pattern: m,
            replacement: v,
            note: r,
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
  function Z() {
    var e = s.analysis.totalLines, n = s.viewportHeight || 460, t = Math.ceil(n / H) + 2, a = Math.max(0, Math.floor(s.scrollTop / H) - V), r = Math.min(e, a + t + V * 2), i = a * H, l = Math.max(0, (e - r) * H), c = s.query.trim().toLowerCase(), p = o("gutterViewport");
    p.style.transform = "translateY(-" + s.scrollTop + "px)";
    var h = document.createDocumentFragment();
    if (i > 0) {
      var d = document.createElement("div");
      d.style.height = i + "px", h.appendChild(d);
    }
    for (var u = a; u < r; u += 1) {
      var m = s.analysis.lines[u];
      if (m) {
        var v = document.createElement("div");
        v.className = "gutter-line", v.dataset.line = String(m.line);
        var f = m.diagnostic, w = s.matchSet ? s.matchSet.has(m.line) : !1, E = s.cursorLine === m.line;
        if (f && f.severity === "error" ? v.classList.add("is-error") : f && f.severity === "warning" ? v.classList.add("is-warning") : E ? v.classList.add("is-active") : w && v.classList.add("is-match"), f) {
          v.title = f.message;
          var C = document.createElement("span");
          C.className = "gutter-dot " + (f.severity === "error" ? "error" : "warning"), v.appendChild(C);
        }
        var $ = document.createElement("span");
        $.textContent = String(m.line), v.appendChild($), h.appendChild(v);
      }
    }
    if (l > 0) {
      var P = document.createElement("div");
      P.style.height = l + "px", h.appendChild(P);
    }
    p.textContent = "", p.appendChild(h);
    var L = o("backdropInner");
    L.style.transform = "translate3d(-" + s.scrollLeft + "px, -" + s.scrollTop + "px, 0)";
    var O = document.createDocumentFragment();
    if (i > 0) {
      var N = document.createElement("div");
      N.style.height = i + "px", O.appendChild(N);
    }
    for (var k = a; k < r; k += 1) {
      var S = s.analysis.lines[k];
      if (S) {
        var y = document.createElement("div");
        y.className = "code-row";
        var I = S.diagnostic, R = s.matchSet ? s.matchSet.has(S.line) : !1, q = s.currentMatchLine === S.line;
        S.kind === "section" && y.classList.add("is-section"), I && I.severity === "error" ? y.classList.add("is-error") : I && I.severity === "warning" ? y.classList.add("is-warning") : q ? y.classList.add("is-current-match") : R ? y.classList.add("is-match") : s.cursorLine === S.line && y.classList.add("is-active"), y.appendChild(Be(S.tokens, c)), O.appendChild(y);
      }
    }
    if (l > 0) {
      var z = document.createElement("div");
      z.style.height = l + "px", O.appendChild(z);
    }
    L.textContent = "", L.appendChild(O);
  }
  function Fe() {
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
  function re() {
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
    var a = Fe(), r = s.previewExpanded ? a : a.slice(0, G), i = o("previewList");
    if (i.textContent = "", r.length === 0) {
      var l = document.createElement("div");
      l.className = "preview-empty", l.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/></svg>';
      var c = document.createElement("span");
      c.textContent = s.query.trim() ? "没有匹配当前搜索词的规则" : "当前替换表暂无可预览规则", l.appendChild(c), i.appendChild(l);
      return;
    }
    if (r.forEach(function(d) {
      if (d.kind === "section") {
        var u = document.createElement("button");
        u.type = "button", u.className = "preview-section", u.dataset.line = String(d.line);
        var m = document.createElement("span");
        m.textContent = d.sectionTitle || d.raw.trim();
        var v = document.createElement("span");
        v.textContent = "L" + d.line, u.appendChild(m), u.appendChild(v), i.appendChild(u);
        return;
      }
      if (d.kind === "comment") {
        var f = document.createElement("button");
        f.type = "button", f.className = "preview-comment", f.dataset.line = String(d.line);
        var w = document.createElement("span");
        w.textContent = d.raw.trim(), w.style.overflow = "hidden", w.style.textOverflow = "ellipsis", w.style.whiteSpace = "nowrap";
        var E = document.createElement("span");
        E.textContent = "L" + d.line, E.style.fontFamily = "var(--font-mono)", f.appendChild(w), f.appendChild(E), i.appendChild(f);
        return;
      }
      var C = document.createElement("button");
      C.type = "button", C.className = "preview-row", C.dataset.line = String(d.line), s.cursorLine === d.line && C.classList.add("is-active"), d.diagnostic && d.diagnostic.severity === "error" && C.classList.add("is-error");
      var $ = document.createElement("span");
      $.className = "ln", $.textContent = String(d.line);
      var P = document.createElement("div");
      P.className = "body";
      var L = document.createElement("div");
      L.className = "line-io";
      var O = Pe(d.kind), N = document.createElement("span");
      N.className = "badge " + O.cls, N.textContent = O.label, L.appendChild(N);
      var k = document.createElement("span");
      if (k.className = "pat", k.textContent = d.pattern || "", L.appendChild(k), d.kind === "replace") {
        var S = document.createElement("span");
        S.className = "arrow", S.textContent = "→", L.appendChild(S);
        var y = document.createElement("span"), I = (d.replacement || "").replace(/^\s+/, "");
        if (I.length === 0 ? (y.className = "rep empty", y.textContent = "(置空，命中即删除)") : (y.className = "rep", y.textContent = I), L.appendChild(y), d.hasTrailingSpace) {
          var R = document.createElement("span");
          R.className = "badge accent", R.textContent = "尾空格", R.title = "替换结果保留了末尾空格", L.appendChild(R);
        }
      }
      if (P.appendChild(L), d.diagnostic) {
        var q = document.createElement("div");
        q.className = "diag " + d.diagnostic.severity, q.textContent = d.diagnostic.message, P.appendChild(q);
      }
      C.appendChild($), C.appendChild(P), i.appendChild(C);
    }), !s.previewExpanded && a.length > G) {
      var p = document.createElement("div");
      p.style.textAlign = "center", p.style.paddingTop = "4px";
      var h = document.createElement("button");
      h.type = "button", h.className = "btn sm", h.id = "previewMore", h.textContent = "展开剩余 " + (a.length - G) + " 项", p.appendChild(h), i.appendChild(p);
    }
  }
  function me() {
    var e = o("outlinePop");
    e.textContent = "";
    var n = s.analysis.sections;
    if (o("outlineCount").textContent = String(n.length), n.length === 0) {
      var t = document.createElement("div");
      t.className = "pop-head", t.textContent = "暂无分组标题", e.appendChild(t);
      return;
    }
    var a = document.createElement("div");
    a.className = "pop-head", a.textContent = "点击分组快速定位", e.appendChild(a), n.forEach(function(r) {
      var i = document.createElement("button");
      i.type = "button", i.className = "pop-item", i.dataset.line = String(r.line);
      var l = document.createElement("span");
      l.className = "truncate", l.textContent = r.title;
      var c = document.createElement("span");
      c.className = "meta", c.textContent = "L" + r.line + (r.count > 0 ? " · " + r.count : ""), i.appendChild(l), i.appendChild(c), e.appendChild(i);
    });
  }
  function ee() {
    var e = s.analysis.stats, n = Re(), t = o("statusDiag");
    n ? (t.className = "", t.textContent = "第 " + s.cursorLine + " 行：" + n.message, t.style.color = n.severity === "error" ? "var(--status-err)" : "var(--status-warn)") : t.className = "hidden", o("statusStats").textContent = "有效规则 " + e.ruleCount + " · 注释 " + e.commentCount + "（替换 " + e.replaceCount + " / 字面 " + e.plainCount + "）", o("statusCursor").textContent = "行 " + s.cursorLine + ", 列 " + s.cursorCol, o("ruleCount").textContent = String(e.ruleCount);
    var a = 0;
    s.analysis.diagnostics.forEach(function(l) {
      l.severity === "error" && (a += 1);
    });
    var r = s.analysis.diagnostics.length - a, i = o("diagBtn");
    s.analysis.diagnostics.length > 0 ? (i.classList.remove("hidden"), i.textContent = a > 0 ? a + " 处语法错误" : r + " 处提醒", i.style.background = a > 0 ? "var(--status-err-soft)" : "var(--status-warn-soft)", i.style.color = a > 0 ? "var(--status-err)" : "var(--status-warn)", i.style.borderColor = "transparent", i.title = s.analysis.diagnostics[0].message) : (i.classList.remove("hidden"), i.textContent = "语法正常", i.style.background = "transparent", i.style.color = "var(--status-ok)", i.style.borderColor = "transparent", i.title = "当前替换表语法检查通过", i.disabled = !0), o("dirtyTag").classList.toggle("hidden", s.text === s.savedText);
  }
  function K() {
    s.analysis = Ae(s.text, s.modes);
    var e = s.query.trim().toLowerCase();
    s.matches = [], e && s.analysis.lines.forEach(function(n) {
      n.kind !== "empty" && n.raw.toLowerCase().indexOf(e) >= 0 && s.matches.push(n.line);
    }), s.matchSet = s.matches.length ? new Set(s.matches) : null, s.matches.length > 0 ? (s.matchCursor = s.matchCursor % s.matches.length, s.currentMatchLine = s.matches[s.matchCursor]) : s.currentMatchLine = null, Z(), re(), me(), ee(), ge(), M();
  }
  function ge() {
    var e = !!s.query;
    o("searchCount").classList.toggle("hidden", !e), o("searchPrev").classList.toggle("hidden", !e), o("searchNext").classList.toggle("hidden", !e), o("searchClear").classList.toggle("hidden", !e), o("searchCount").textContent = s.matches.length && s.matches.length ? s.matchCursor + 1 + "/" + s.matches.length : "0", o("searchPrev").disabled = s.matches.length === 0, o("searchNext").disabled = s.matches.length === 0;
  }
  function te(e) {
    s.view = e, Array.prototype.forEach.call(g.querySelectorAll(".segmented button"), function(l) {
      l.classList.toggle("active", l.dataset.view === e);
    });
    var n = o("wbMain"), t = o("codeShell"), a = o("previewPane"), r = o("scopePane");
    t.classList.toggle("hidden", e === "preview" || e === "scope"), a.classList.toggle("hidden", e === "code" || e === "scope"), r.classList.toggle("hidden", e !== "scope"), n.classList.toggle("split", e === "split"), o("previewHint").classList.toggle("hidden", e !== "preview");
    var i = o("snippetBar");
    i && i.classList.toggle("hidden", e === "scope"), (e === "code" || e === "split") && requestAnimationFrame(Q), M();
  }
  function Q() {
    var e = o("stage");
    e && e.clientHeight > 0 && (s.viewportHeight = e.clientHeight, Z());
  }
  function ne(e, n) {
    for (var t = e.split(`
`), a = Math.max(1, Math.min(n, t.length)), r = 0, i = 0; i < a - 1; i += 1) r += t[i].length + 1;
    return { start: r, end: r + (t[a - 1] || "").length };
  }
  function U(e, n) {
    var t = Math.max(1, Math.min(e, Math.max(1, s.analysis.totalLines)));
    (s.view === "preview" || s.view === "scope") && te("code"), requestAnimationFrame(function() {
      var a = o("codeArea");
      if (a) {
        var r = ne(s.text, t), i = Math.max(0, (t - 1) * H - Math.floor(s.viewportHeight * 0.32));
        a.scrollTop = i, s.scrollTop = i, (!n || n.focusEditor !== !1) && a.focus(), a.setSelectionRange(r.start, n && n.selectLine ? r.end : r.start), s.cursorLine = t, s.cursorCol = 1, Z(), ee();
      }
    });
  }
  function B(e) {
    if (e) {
      var n = e.selectionStart || 0;
      s.selStart = e.selectionStart || 0, s.selEnd = e.selectionEnd || n;
      var t = e.value.slice(0, n), a = t.lastIndexOf(`
`);
      s.cursorLine = t.split(`
`).length, s.cursorCol = n - a, Z(), ee();
    }
  }
  function le(e) {
    if (s.matches.length !== 0) {
      s.matchCursor = (s.matchCursor + e + s.matches.length) % s.matches.length;
      var n = s.matches[s.matchCursor];
      s.currentMatchLine = n, U(n, { selectLine: !0, focusEditor: !1 }), ge();
    }
  }
  function De() {
    var e = s.analysis.diagnostics;
    if (e.length) {
      var n = s.diagCursor % e.length, t = e[n];
      s.diagCursor = (n + 1) % e.length, U(t.line, { selectLine: !0 });
    }
  }
  var be = [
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
  ], D = { group: "rule", collapsed: he };
  function xe() {
    var e = o("snippetCats");
    e && (e.textContent = "", be.forEach(function(n) {
      var t = document.createElement("button");
      t.type = "button", t.textContent = n.label + " " + n.items.length, t.classList.toggle("active", n.id === D.group), t.addEventListener("click", function(a) {
        a.stopPropagation(), D.group = n.id, xe(), oe();
      }), e.appendChild(t);
    }));
  }
  function oe() {
    var e = o("snippetBody");
    if (e) {
      e.textContent = "", e.classList.toggle("collapsed", D.collapsed);
      var n = null;
      be.forEach(function(t) {
        t.id === D.group && (n = t);
      }), n && n.items.forEach(function(t) {
        var a = document.createElement("button");
        a.type = "button", a.className = "snip" + (t.tone === "regex" ? " regex" : "") + (t.tone === "danger" ? " danger" : ""), a.title = t.tpl + `
点击插入到光标处`;
        var r = document.createElement("span");
        if (r.className = "snip-label", r.textContent = t.label, a.appendChild(r), t.tpl !== t.label && t.tpl.trim() !== "") {
          var i = document.createElement("span");
          i.className = "snip-sep", i.textContent = "·", a.appendChild(i);
          var l = document.createElement("span");
          l.textContent = t.tpl.length > 26 ? t.tpl.slice(0, 26) + "…" : t.tpl, a.appendChild(l);
        }
        a.addEventListener("click", function() {
          Ce(t.tpl, t.ss, t.se);
        }), a.addEventListener("mousedown", function(c) {
          c.preventDefault();
        }), e.appendChild(a);
      });
    }
  }
  function $e() {
    xe(), oe();
    var e = o("snippetToggle");
    e && (e.textContent = D.collapsed ? "展开" : "收起", e.addEventListener("click", function() {
      D.collapsed = !D.collapsed, e.textContent = D.collapsed ? "展开" : "收起", oe(), M();
    }));
  }
  function W(e) {
    s.text = e;
    var n = o("codeArea");
    if (n.value !== e) {
      var t = s.selStart, a = s.selEnd;
      t > e.length && (t = e.length), a > e.length && (a = e.length), a < t && (a = t), n.value = e, s.selStart = t, s.selEnd = a;
    }
    K();
  }
  function Ce(e, n, t) {
    var a = o("codeArea"), r = s.text, i = typeof s.selStart == "number" ? s.selStart : -1, l = typeof s.selEnd == "number" ? s.selEnd : i;
    i < 0 && a && (i = a.selectionStart, l = a.selectionEnd), i < 0 && (i = r.length), i < 0 && (i = 0), l < i && (l = i), i > r.length && (i = r.length), l > r.length && (l = r.length);
    var c = r.lastIndexOf(`
`, Math.max(0, i - 1)) + 1, p = r.indexOf(`
`, i), h = p === -1 ? r.length : p, d = r.slice(c, h), u = d.trim() === "", m, v, f = n || 0, w = typeof t == "number" ? t : f;
    if (l > i)
      m = r.slice(0, i) + e + r.slice(l), v = i;
    else if (u) {
      var E = r.slice(h);
      m = r.slice(0, c) + e + E, v = c;
    } else
      m = r.slice(0, i) + e + r.slice(i), v = i;
    W(m), requestAnimationFrame(function() {
      var C = o("codeArea");
      C && (C.focus(), C.setSelectionRange(v + f, v + w), s.selStart = C.selectionStart, s.selEnd = C.selectionEnd, B(C));
    });
  }
  function qe(e) {
    var n = e.currentTarget, t = e.metaKey || e.ctrlKey;
    if (t && e.key.toLowerCase() === "f") {
      e.preventDefault(), o("searchInput").focus(), o("searchInput").select();
      return;
    }
    if (t && e.key.toLowerCase() === "s") {
      e.preventDefault(), ce();
      return;
    }
    if (t && e.key === "/") {
      e.preventDefault();
      var a = n.selectionStart || 0, r = n.selectionEnd || a, i = s.text.lastIndexOf(`
`, Math.max(0, a - 1)) + 1, l = s.text.indexOf(`
`, r), c = l === -1 ? s.text.length : l, p = s.text.slice(i, c).split(`
`), h = p.filter(function(x) {
        return x.trim().length > 0;
      }), d = h.length > 0 && h.every(function(x) {
        return x.trimStart().charAt(0) === "#";
      }), u = p.map(function(x) {
        return x.trim() ? d ? x.replace(/^(\s*)#\s?/, "$1") : "# " + x : x;
      }).join(`
`), m = s.text.slice(0, i) + u + s.text.slice(c);
      W(m), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(i, i + u.length), B(x);
      });
      return;
    }
    if (t && e.key.toLowerCase() === "d") {
      e.preventDefault();
      var v = n.selectionStart || 0, f = s.text.lastIndexOf(`
`, Math.max(0, v - 1)) + 1, w = s.text.indexOf(`
`, v), E = w === -1 ? s.text.length : w, C = s.text.slice(f, E), $ = s.text.slice(0, E) + `
` + C + s.text.slice(E), P = E + 1 + (v - f);
      W($), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(P, P), B(x);
      });
      return;
    }
    if (e.altKey && !t && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      var L = n.selectionStart || 0, O = s.text.split(`
`), N = s.text.slice(0, L).split(`
`).length - 1, k = e.key === "ArrowUp" ? N - 1 : N + 1;
      if (k < 0 || k >= O.length) return;
      var S = L - ne(s.text, N + 1).start, y = O.slice(), I = y[N];
      y[N] = y[k], y[k] = I;
      var R = y.join(`
`), q = ne(R, k + 1).start + Math.min(S, y[k].length);
      W(R), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(q, q), B(x);
      });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      var z = n.selectionStart || 0, Ke = n.selectionEnd || z, Ue = s.text.slice(0, z) + "  " + s.text.slice(Ke);
      W(Ue), requestAnimationFrame(function() {
        var x = o("codeArea");
        x.focus(), x.setSelectionRange(z + 2, z + 2), B(x);
      });
    }
  }
  function He() {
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
  function ce() {
    var e = o("saveBtn");
    e.disabled = !0;
    var n = Ie(s.text, s.modes), t = He(), a = {
      enabled: t.enabled,
      media_types: t.media_types,
      categories: t.categories,
      apply_to_companions: t.apply_to_companions,
      rules: n
    };
    J("POST", T + "/config", a).then(function() {
      s.savedText = s.text, s.rules = n, s.cfg = a, o("ruleEnabledCount").textContent = String(n.filter(function(r) {
        return r.enabled !== !1;
      }).length), ee(), Y("已保存 " + n.length + " 条规则", "ok"), je();
    }).catch(function(r) {
      Y("保存失败：" + r.message, "err");
    }).finally(function() {
      e.disabled = !1;
    });
  }
  function je() {
    J("GET", T + "/stats").then(function(e) {
      var n = e && e.data || {};
      o("hitCount").textContent = String(n.hit_count || 0), typeof n.enabled == "boolean" && (o("enabledChk").checked = n.enabled);
    }).catch(function() {
    });
  }
  function ye(e, n) {
    var t = o("stateDot");
    t.className = "dot " + (e ? "on" : "off"), o("stateText").textContent = n;
  }
  function Ee(e, n) {
    return typeof e == "boolean" ? e : n;
  }
  function ze() {
    Promise.all([
      J("GET", T + "/config"),
      J("GET", T + "/stats").catch(function() {
        return null;
      })
    ]).then(function(e) {
      var n = e[0] && e[0].data || {}, t = Array.isArray(n.rules) ? n.rules : [];
      s.cfg = n, s.rules = t, s.modes = t.map(function(l) {
        return l.kind === "regex" ? "regex" : "plain";
      });
      var a = Oe(t);
      s.text = a.text, s.savedText = a.text, s.modes = a.modes, o("codeArea").value = s.text, o("enabledChk").checked = Ee(n.enabled, !1);
      var r = Array.isArray(n.media_types) ? n.media_types : ["tv", "movie"];
      o("mtTv").checked = r.indexOf("tv") >= 0, o("mtMovie").checked = r.indexOf("movie") >= 0, o("catInput").value = (Array.isArray(n.categories) ? n.categories : []).join(", "), o("compChk").checked = Ee(n.apply_to_companions, !0);
      var i = e[1] && e[1].data || {};
      o("hitCount").textContent = String(i.hit_count || 0), o("ruleEnabledCount").textContent = String(t.filter(function(l) {
        return l.enabled !== !1;
      }).length), K(), ye(!0, "已连接"), Q();
    }).catch(function(e) {
      ye(!1, "加载失败"), Y(e.message, "err");
    });
  }
  function Ve() {
    var e = o("pvRel").value.trim(), n = o("pvSrc").value.trim();
    if (!e) {
      Y("请填写目标相对路径", "err");
      return;
    }
    var t = o("pvBtn");
    t.disabled = !0, J("POST", T + "/preview", { rel_path: e, source_name: n, companions: [] }).then(function(a) {
      var r = a && a.data || {}, i = o("pvResult");
      i.classList.remove("hidden"), i.textContent = "";
      var l = document.createElement("div");
      l.className = "head";
      var c = document.createElement("span");
      if (c.className = "badge " + (r.changed ? "ok" : "warn"), c.textContent = r.changed ? "命中，已改写" : "未命中，保持原样", l.appendChild(c), typeof r.applied == "number") {
        var p = document.createElement("span");
        p.className = "badge neutral", p.textContent = "生效 " + r.applied + " 条", l.appendChild(p);
      }
      i.appendChild(l);
      var h = document.createElement("div");
      h.className = "io";
      var d = document.createElement("span");
      d.className = "lbl", d.textContent = "改写前";
      var u = document.createElement("span");
      u.className = "val before", u.textContent = e, h.appendChild(d), h.appendChild(u);
      var m = document.createElement("span");
      m.className = "lbl", m.textContent = "改写后";
      var v = document.createElement("span");
      v.className = "val " + (r.changed ? "after" : "same"), v.textContent = r.rel_path || "(空)", h.appendChild(m), h.appendChild(v), i.appendChild(h), M();
    }).catch(function(a) {
      Y("预演失败：" + a.message, "err");
    }).finally(function() {
      t.disabled = !1;
    });
  }
  function Ge() {
    _.area = o("codeArea"), _.area.addEventListener("input", function(t) {
      s.text = t.currentTarget.value, K(), B(t.currentTarget);
    }), _.area.addEventListener("scroll", function(t) {
      s.scrollTop = t.currentTarget.scrollTop, s.scrollLeft = t.currentTarget.scrollLeft, Z();
    }), _.area.addEventListener("keyup", function(t) {
      B(t.currentTarget);
    }), _.area.addEventListener("click", function(t) {
      B(t.currentTarget);
    }), _.area.addEventListener("select", function(t) {
      B(t.currentTarget);
    }), _.area.addEventListener("focus", function(t) {
      B(t.currentTarget);
    }), _.area.addEventListener("keydown", qe), document.addEventListener("selectionchange", function() {
      var t = _.area;
      !t || fe() !== t || (s.selStart = t.selectionStart || 0, s.selEnd = t.selectionEnd || s.selStart);
    }), o("searchInput").addEventListener("input", function(t) {
      s.query = t.target.value, s.matchCursor = 0, K();
    }), o("searchInput").addEventListener("keydown", function(t) {
      t.key === "Enter" ? (t.preventDefault(), le(t.shiftKey ? -1 : 1)) : t.key === "Escape" && (s.query = "", t.target.value = "", K(), _.area.focus());
    }), o("searchPrev").addEventListener("click", function() {
      le(-1);
    }), o("searchNext").addEventListener("click", function() {
      le(1);
    }), o("searchClear").addEventListener("click", function() {
      s.query = "", o("searchInput").value = "", K();
    });
    function e(t, a) {
      var r = o(t), i = r.classList.contains("hidden");
      g.querySelectorAll(".pop").forEach(function(l) {
        l.classList.add("hidden");
      }), i && (a(), r.classList.remove("hidden"));
    }
    if (o("outlineBtn").addEventListener("click", function(t) {
      t.stopPropagation(), e("outlinePop", me);
    }), o("insertBtn").addEventListener("click", function(t) {
      t.stopPropagation(), e("insertPop", function() {
        var a = o("insertPop");
        a.textContent = "";
        var r = document.createElement("div");
        r.className = "pop-head", r.textContent = "在当前行插入标准语法", a.appendChild(r), [
          { label: "替换规则", desc: "原始片段 => 替换片段（字面）", tpl: "原始片段 => 替换片段", ss: 0, se: 4 },
          { label: "正则规则", desc: "插入后把该行类型切成「正则」", tpl: "(?i)正则模式(.*) => 替换${1}", ss: 0, se: 4 },
          { label: "删除片段", desc: "右值留空，命中即从文件名中抹除", tpl: "要删除的片段 => ", ss: 0, se: 6 },
          { label: "分组标题", desc: "为替换表划分章节，支持目录快跳", tpl: "============= 分组名称 =============", ss: 15, se: 19 }
        ].forEach(function(i) {
          var l = document.createElement("button");
          l.type = "button", l.className = "pop-item", l.style.flexDirection = "column", l.style.alignItems = "flex-start";
          var c = document.createElement("span");
          c.className = "truncate", c.textContent = i.label;
          var p = document.createElement("span");
          p.className = "desc", p.textContent = i.desc, l.appendChild(c), l.appendChild(p), l.addEventListener("click", function() {
            o("insertPop").classList.add("hidden"), Ce(i.tpl, i.ss, i.se);
          }), a.appendChild(l);
        });
      });
    }), document.addEventListener("click", function() {
      g.querySelectorAll(".pop").forEach(function(t) {
        t.classList.add("hidden");
      });
    }), o("diagBtn").addEventListener("click", De), Array.prototype.forEach.call(g.querySelectorAll(".segmented button"), function(t) {
      t.addEventListener("click", function() {
        te(t.dataset.view);
      });
    }), o("previewList").addEventListener("click", function(t) {
      var a = t.target.closest("#previewMore");
      if (a) {
        s.previewExpanded = !0, re(), M();
        return;
      }
      var r = t.target.closest("[data-line]");
      r && U(Number(r.dataset.line), { selectLine: !0 });
    }), o("previewChips").addEventListener("click", function(t) {
      var a = t.target.closest("[data-filter]");
      a && (s.previewFilter = a.dataset.filter, s.previewExpanded = !1, re(), M());
    }), o("outlinePop").addEventListener("click", function(t) {
      var a = t.target.closest("[data-line]");
      a && (o("outlinePop").classList.add("hidden"), U(Number(a.dataset.line), { selectLine: !1 }));
    }), o("gutterViewport").addEventListener("click", function(t) {
      var a = t.target.closest("[data-line]");
      a && U(Number(a.dataset.line), { selectLine: !0 });
    }), $e(), o("addBtn").addEventListener("click", function() {
      for (var t = s.text.split(`
`), a = t.length; a > 0 && !t[a - 1].trim(); ) a -= 1;
      var r = t.slice(0, a).join(`
`) + (a > 0 ? `
` : "") + "新片段 => 替换片段", i = (s.modes || []).slice(0, a);
      i.push("plain"), s.modes = i, W(r), s.view === "preview" && te("code"), requestAnimationFrame(function() {
        var l = s.analysis.totalLines;
        U(l, { selectLine: !0 });
        var c = o("codeArea"), p = ne(s.text, l);
        c.setSelectionRange(p.start, p.start + 3);
      });
    }), o("saveBtn").addEventListener("click", ce), o("enabledChk").addEventListener("change", function() {
      o("dirtyTag").classList.remove("hidden");
    }), o("sandboxBtn").addEventListener("click", function() {
      var t = o("sandboxBar"), a = t.classList.contains("hidden");
      t.classList.toggle("hidden", !a), this.classList.toggle("primary", a), this.setAttribute("aria-expanded", String(a)), M(), a && o("pvRel").focus();
    }), o("sandboxForm").addEventListener("submit", function(t) {
      t.preventDefault(), Ve();
    }), typeof ResizeObserver < "u") {
      var n = new ResizeObserver(function() {
        Q(), M();
      });
      n.observe(g), n.observe(o("stage"));
    }
    window.addEventListener("resize", function() {
      Q(), M();
    }), document.addEventListener("keydown", function(t) {
      g.contains(fe()) && (t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "s" && (t.preventDefault(), ce());
    });
  }
  return Ge(), te("code"), M(), ze(), setTimeout(function() {
    Q(), M();
  }, 80), function() {
    try {
      typeof X == "function" && X();
    } catch {
    }
    typeof clearTimeout == "function" && clearTimeout(se);
  };
}
function Ye(g) {
  const b = g.querySelector(".stage");
  if (!b) return !1;
  try {
    return window.getComputedStyle(b).position === "relative";
  } catch {
    return !1;
  }
}
function Ze(g) {
  var G;
  let b = !1;
  const F = () => {
    b || (b = !0, g.style.visibility = "");
  }, H = Date.now(), V = () => {
    if (Ye(g) || Date.now() - H > 2500) {
      F();
      return;
    }
    requestAnimationFrame(V);
  };
  try {
    const j = g.getRootNode(), T = (G = j == null ? void 0 : j.querySelector) == null ? void 0 : G.call(j, 'link[rel="stylesheet"]');
    T && (T.addEventListener("load", () => requestAnimationFrame(V), { once: !0 }), T.addEventListener("error", F, { once: !0 }));
  } catch {
  }
  requestAnimationFrame(V);
}
function Qe(g, b) {
  g.classList.add("nr-panel"), g.style.visibility = "hidden", g.innerHTML = We;
  const F = Je(g, b);
  return Ze(g), () => {
    try {
      F == null || F();
    } finally {
      g.innerHTML = "", g.style.visibility = "", g.classList.remove("nr-panel");
    }
  };
}
function Xe(g) {
  g.innerHTML = "", g.classList.remove("nr-panel");
}
export {
  Qe as mount,
  Xe as unmount
};
