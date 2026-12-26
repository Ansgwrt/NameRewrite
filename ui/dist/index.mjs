const xt = `    <!-- 顶部状态条 -->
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
          <span id="statusKeys" style="opacity:.8;">⌥R 切类型 · ⌘/ 注释 · ⌘D 复制行 · ⌥↑↓ 移行 · ⌘S 保存</span>
          <span id="statusCursor" style="font-family:var(--font-mono);color:var(--fg-secondary);">行 1, 列 1</span>
        </div>
      </div>
    </div>

    <div id="toastBox" class="toast-box"></div>
`;
function yt(g, b) {
  var H = "NameRewrite", j = 22, U = 24, W = 150, G = (function() {
    try {
      var e = window.mpPluginBridge;
      return e && typeof e.fetch == "function" ? e : null;
    } catch {
      return null;
    }
  })();
  b || (b = G);
  var _ = "/api/v1/plugin/proxy/" + encodeURIComponent(H);
  function pe(e) {
    if (!(e !== "light" && e !== "dark")) {
      g.dataset.theme = e;
      try {
        g.parentElement && (g.parentElement.dataset.theme = e);
      } catch {
      }
      try {
        window.parent !== window && document.documentElement && (document.documentElement.dataset.theme = e);
      } catch {
      }
    }
  }
  function He() {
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
  pe(He());
  var ne = null;
  if (b && typeof b.onThemeChange == "function")
    try {
      ne = b.onThemeChange(function(e) {
        pe(e);
      });
    } catch {
      ne = null;
    }
  function qe(e, n) {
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
  function ze(e) {
    var n = e.charAt(0) === "/" ? e : "/" + e;
    return n.indexOf(_) === 0 && (n = n.slice(_.length) || "/"), n.charAt(0) === "/" ? n : "/" + n;
  }
  function K(e, n, a) {
    var t = ze(n), i = { Accept: "application/json" }, r = { method: e, headers: i };
    a !== void 0 && (i["Content-Type"] = "application/json", r.body = JSON.stringify(a));
    var l;
    if (b && typeof b.fetch == "function")
      l = b.fetch(t, r);
    else if (typeof fetch == "function")
      l = fetch(_ + t, r);
    else
      return Promise.reject(new Error("宿主能力桥不可用"));
    return Promise.resolve(l).then(function(o) {
      return Promise.resolve(o.text()).then(function(d) {
        return qe(o, d);
      });
    });
  }
  function q(e, n) {
    var a = g.querySelector("#toastBox");
    if (a) {
      var t = document.createElement("div");
      t.className = "toast-item " + (n || ""), t.textContent = e, a.appendChild(t), setTimeout(function() {
        t.remove();
      }, 2800);
    }
    try {
      var i = b && b.toast;
      if (i) {
        var r = i[n] || i.info;
        typeof r == "function" && r(e);
      }
    } catch {
    }
  }
  var ve = 0;
  function k() {
    !b || typeof b.reportHeight != "function" || (clearTimeout(ve), ve = setTimeout(function() {
      try {
        b.reportHeight(g.scrollHeight);
      } catch {
      }
    }, 40));
  }
  var fe = /^\s*(?:#+\s*)?[=\-*~_]{3,}\s*([^=\-*~_#\r\n]+?)\s*[=\-*~_]{3,}\s*$/, je = /^\s*#+\s*(.+?)\s*$/, he = "()[]{}|*+?^$";
  function Ge(e) {
    if (!e) return !1;
    if (e.indexOf("(?") >= 0 || e.indexOf("\\") >= 0) return !0;
    for (var n = 0; n < he.length; n += 1)
      if (e.indexOf(he[n]) >= 0) return !0;
    return !1;
  }
  var Me = "\\|^$";
  function Ke(e) {
    if (!e) return !1;
    var n = String(e).replace(/\{\{[^{}]*\}\}/g, "");
    if (n.indexOf("(?") >= 0 || /\.\*|\.\+/.test(n)) return !0;
    for (var a = 0; a < Me.length; a += 1)
      if (n.indexOf(Me[a]) >= 0) return !0;
    return !1;
  }
  function O(e, n, a) {
    if (a) {
      var t = e[e.length - 1];
      t && t.type === n ? t.text += a : e.push({ type: n, text: a });
    }
  }
  function Ne(e, n) {
    for (var a = 0, t = e.length; a < t; ) {
      var i = e[a];
      if (i === "\\" && a + 1 < t) {
        var r = a + 2;
        e[a + 1] === "x" && a + 3 < t && /^[0-9a-fA-F]{2}$/.test(e.substr(a + 2, 2)) ? r = a + 4 : e[a + 1] === "u" && a + 5 < t && /^[0-9a-fA-F]{4}$/.test(e.substr(a + 2, 4)) && (r = a + 6), O(n, "escape", e.slice(a, r)), a = r;
        continue;
      }
      if (i === "(" && e[a + 1] === "?") {
        var l = /^\(\?[imsxU-]+:?\)|^\(\?(?:[:=!]|<=|<!|[imsxU-]+:)/.exec(e.slice(a));
        if (l) {
          O(n, "regex", l[0]), a += l[0].length;
          continue;
        }
      }
      if (he.indexOf(i) >= 0) {
        O(n, "regex", i), a += 1;
        continue;
      }
      O(n, "text", i), a += 1;
    }
  }
  function Ve(e, n) {
    var a = e, t = "", i = /([ \t]+)$/.exec(e);
    i && i.index > 0 && (a = e.slice(0, i.index), t = i[1]);
    for (var r = 0; r < a.length; ) {
      var l = a[r];
      if (l === "\\" && r + 1 < a.length && /[0-9nrt\\]/.test(a[r + 1])) {
        O(n, "escape", a.slice(r, r + 2)), r += 2;
        continue;
      }
      if (l === "$" && r + 1 < a.length) {
        var o = /^\$\{?\d+\}?|^\$&/.exec(a.slice(r));
        if (o) {
          O(n, "escape", o[0]), r += o[0].length;
          continue;
        }
      }
      O(n, "replacement", l), r += 1;
    }
    t && O(n, "trailing-space", t);
  }
  function ge(e, n, a) {
    var t = e.indexOf(n);
    return t >= 0 ? { index: t, len: n.length } : (t = e.indexOf(a), t >= 0 ? { index: t, len: a.length } : null);
  }
  function Ae(e) {
    var n = String(e || "").trim();
    if (!n) return null;
    var a = n.replace(/\(\?[imsxU-]+\)/g, "").replace(/\(\?[imsxU-]+:/g, "(?:");
    try {
      return new RegExp(a), null;
    } catch (t) {
      return "正则语法错误：" + (t && t.message ? t.message : "无法编译");
    }
  }
  function Ue(e, n, a) {
    var t = e.trim(), i = [];
    if (!t) return { line: n, raw: e, kind: "empty", tokens: [], pattern: "", replacement: "" };
    var r = fe.exec(e);
    if (r)
      return { line: n, raw: e, kind: "section", sectionTitle: r[1].trim(), tokens: [{ type: "section", text: e }] };
    if (t.charAt(0) === "#") {
      var l = je.exec(e);
      return {
        line: n,
        raw: e,
        kind: "comment",
        sectionTitle: l && l[1] ? l[1].trim() : "",
        tokens: [{ type: "comment", text: e }]
      };
    }
    if (t.indexOf("=>") >= 0) {
      var o = ge(e, " => ", "=>");
      if (o) {
        var d = e.slice(0, o.index), v = e.slice(o.index, o.index + o.len), u = e.slice(o.index + o.len), p = /[ \t]+$/.test(u) && u.trim().length > 0, f = d;
        if (a === "plain")
          for (var h = 0; h < f.length; h += 1) O(i, "text", f[h]);
        else
          Ne(f, i);
        O(i, "operator", v), Ve(u, i);
        var m = null;
        if (!d.trim())
          m = { severity: "error", message: "替换片段不能为空" };
        else if (a === "regex") {
          var L = Ae(d);
          L && (m = { severity: "error", message: L });
        } else d.trim() === u.trim() && u.trim() && (m = { severity: "warning", message: "左右两侧内容完全相同，该规则不会产生任何变化" });
        return !m && p && (m = { severity: "warning", message: "替换片段右侧有尾随空白，保存时会被丢弃" }), !m && a === "plain" && Ke(d) && (m = {
          severity: "warning",
          message: "左侧含正则特征（\\. | ^ $ (?) 等），但当前按字面匹配；按 ⌥R 或点徽章切成「正则」"
        }), {
          line: n,
          raw: e,
          kind: m && m.severity === "error" ? "invalid" : "replace",
          matchMode: a === "regex" ? "regex" : "plain",
          pattern: d.trim(),
          replacement: u,
          hasTrailingSpace: p,
          tokens: i,
          diagnostic: m
        };
      }
    }
    Ne(e, i);
    var C = null;
    if (a === "regex") {
      var w = Ae(t);
      w && (C = { severity: "error", message: w });
    } else t.indexOf("=>") < 0 && Ge(t) && a === "plain" && (C = {
      severity: "warning",
      message: "包含正则元字符，但当前按字面匹配；按 ⌥R 切成「正则」"
    });
    return {
      line: n,
      raw: e,
      kind: C && C.severity === "error" ? "invalid" : "plain",
      matchMode: a === "regex" ? "regex" : "plain",
      pattern: t,
      replacement: "",
      tokens: i,
      diagnostic: C
    };
  }
  function We(e, n) {
    for (var a = e.split(/\r?\n/), t = new Array(a.length), i = [], r = [], l = {
      ruleCount: 0,
      commentCount: 0,
      replaceCount: 0,
      regexCount: 0,
      plainCount: 0,
      invalidCount: 0,
      enabledCount: 0,
      disabledCount: 0
    }, o = -1, d = -1, v = 0; v < a.length; v += 1) {
      var u = n && n[v] ? n[v] : "plain", p = Ue(a[v], v + 1, u);
      if (t[v] = p, p.kind === "section")
        l.commentCount += 1, i.push({ line: p.line, title: p.sectionTitle || p.raw.trim(), count: 0 }), o = i.length - 1;
      else if (p.kind === "comment") {
        if (l.commentCount += 1, p.sectionTitle && p.sectionTitle.length <= 40) {
          var f = v > 0 ? t[v - 1] : null, h = a[v + 1] || "", m = h.trim();
          (v === 0 || !f || f.kind === "empty") && m && m.charAt(0) !== "#" && (i.push({ line: p.line, title: p.sectionTitle, count: 0 }), o = i.length - 1);
        }
      } else p.kind !== "empty" && (d += 1, p.ruleIndex = d, p.enabled = !0, l.ruleCount += 1, o >= 0 && (i[o].count += 1), p.kind === "replace" && (l.replaceCount += 1), p.kind === "invalid" && (l.invalidCount += 1), p.matchMode === "regex" ? l.regexCount += 1 : l.plainCount += 1);
      p.diagnostic && r.push(Object.assign({ line: p.line }, p.diagnostic));
    }
    return { lines: t, sections: i, diagnostics: r, stats: l, totalLines: a.length };
  }
  var Ye = {
    text: "wt-text",
    comment: "wt-comment",
    section: "wt-section",
    operator: "wt-operator",
    regex: "wt-regex",
    escape: "wt-escape",
    replacement: "wt-replacement",
    "trailing-space": "wt-trailing-space"
  };
  function Je(e, n) {
    if (!e || e.length === 0) return document.createTextNode(" ");
    var a = document.createDocumentFragment();
    return e.forEach(function(t) {
      var i = document.createElement("span");
      i.className = Ye[t.type] || "wt-text";
      var r = t.text.toLowerCase();
      if (!n || r.indexOf(n) < 0)
        i.textContent = t.text;
      else {
        for (var l = 0, o = r.indexOf(n, l); o >= 0; ) {
          o > l && i.appendChild(document.createTextNode(t.text.slice(l, o)));
          var d = document.createElement("mark");
          d.className = "wt-search-hit", d.appendChild(document.createTextNode(t.text.slice(o, o + n.length))), i.appendChild(d), l = o + n.length, o = r.indexOf(n, l);
        }
        l < t.text.length && i.appendChild(document.createTextNode(t.text.slice(l)));
      }
      a.appendChild(i);
    }), a;
  }
  function Xe(e) {
    return e === "regex" ? { label: "正则", cls: "violet", title: "按正则匹配（Go RE2）。点此切成字面" } : { label: "字面", cls: "neutral", title: "按字面匹配，元字符不解释。点此切成正则" };
  }
  var _e = !1;
  try {
    _e = !!(window.matchMedia && window.matchMedia("(max-width: 820px)").matches);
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
  }, R = {};
  function c(e) {
    return g.querySelector("#" + e);
  }
  function Pe() {
    var e = g.getRootNode ? g.getRootNode() : null;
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
  function Be(e) {
    var n = e, a = "", t = e.indexOf("@@");
    if (t >= 0 && (a = e.slice(t + 2).trim(), n = e.slice(0, t)), !n.trim() || fe.test(n) || n.trim().charAt(0) === "#") return null;
    var i = n.trim(), r = "", l = ge(n, " => ", "=>");
    return l && (i = n.slice(0, l.index).trim(), r = n.slice(l.index + l.len).replace(/^[ \t]+/, "")), i ? [ae(i, r, a), re(i, a), ie(i)] : null;
  }
  function Y(e, n, a) {
    n && e.get(n) !== "regex" && e.set(n, a);
  }
  function Oe(e, n) {
    var a = /* @__PURE__ */ new Map();
    return n && typeof n.forEach == "function" && n.forEach(function(t, i) {
      a.set(i, t);
    }), (e || []).forEach(function(t) {
      var i = t && t.kind === "regex" ? "regex" : "plain", r = t && t.pattern || "";
      Y(a, ae(r, t && t.replacement, t && t.when), i), Y(a, re(r, t && t.when), i), Y(a, ie(r), i);
    }), a;
  }
  function Ze(e, n, a, t) {
    if (!t || t.size === 0) return "plain";
    var i = ae(e, n, a);
    if (t.has(i)) return t.get(i);
    var r = re(e, a);
    if (t.has(r)) return t.get(r);
    var l = ie(e);
    return t.has(l) ? t.get(l) : "plain";
  }
  function Qe(e, n) {
    for (var a = e.split(/\r?\n/), t = new Array(a.length), i = 0; i < a.length; i += 1) {
      var r = Be(a[i]);
      if (!r) {
        t[i] = null;
        continue;
      }
      for (var l = null, o = 0; o < r.length && !l; o += 1)
        n && n.has(r[o]) && (l = n.get(r[o]));
      t[i] = l || "plain";
    }
    return t;
  }
  function et(e) {
    var n = Oe(e, null), a = [], t = [], i = null;
    return e.forEach(function(r) {
      var l = r.kind === "regex" ? "regex" : "plain", o = r.pattern || "", d;
      r.replacement === "" || r.replacement === null || r.replacement === void 0 ? (d = o + " =>", typeof r.replacement == "string" && r.replacement === "" && (d = o + " => ")) : d = o + " => " + r.replacement, r.when && (d += " @@ " + r.when);
      var v = r.note || "";
      v && v !== i && (a.push("============= " + v + " ============="), t.push(null), i = v), a.push(d), t.push(l), r.note || (i = null);
    }), { text: a.join(`
`), modes: t, kinds: n, lineCount: a.length };
  }
  function tt(e, n) {
    for (var a = e.split(/\r?\n/), t = [], i = "", r = 0; r < a.length; r += 1) {
      var l = a[r], o = "", d = l.indexOf("@@");
      d >= 0 && (o = l.slice(d + 2).trim(), l = l.slice(0, d));
      var v = l.trim();
      if (v) {
        var u = fe.exec(l);
        if (u) {
          i = u[1].trim();
          continue;
        }
        if (v.charAt(0) !== "#") {
          var p = v, f = "", h = ge(l, " => ", "=>");
          if (h && (p = l.slice(0, h.index).trim(), f = l.slice(h.index + h.len), f = f.replace(/^[ \t]+/, ""), f = f.replace(/[ \t]+$/, ""), f.length === 0 && (f = "")), !!p) {
            var m = Ze(p, f, o, n);
            t.push({
              enabled: !0,
              kind: m === "regex" ? "regex" : "plain",
              pattern: p,
              replacement: f,
              note: i,
              when: o || void 0
            });
          }
        }
      }
    }
    return t;
  }
  function nt() {
    var e = s.analysis.lines[s.cursorLine - 1];
    return e && e.diagnostic ? e.diagnostic : null;
  }
  function Z() {
    var e = s.analysis.totalLines, n = s.viewportHeight || 460, a = Math.ceil(n / j) + 2, t = Math.max(0, Math.floor(s.scrollTop / j) - U), i = Math.min(e, t + a + U * 2), r = t * j, l = Math.max(0, (e - i) * j), o = s.query.trim().toLowerCase(), d = c("gutterViewport");
    d.style.transform = "translateY(-" + s.scrollTop + "px)";
    var v = document.createDocumentFragment();
    if (r > 0) {
      var u = document.createElement("div");
      u.style.height = r + "px", v.appendChild(u);
    }
    for (var p = t; p < i; p += 1) {
      var f = s.analysis.lines[p];
      if (f) {
        var h = document.createElement("div");
        h.className = "gutter-line", h.dataset.line = String(f.line);
        var m = f.diagnostic, L = s.matchSet ? s.matchSet.has(f.line) : !1, C = s.cursorLine === f.line;
        if (m && m.severity === "error" ? h.classList.add("is-error") : m && m.severity === "warning" ? h.classList.add("is-warning") : C ? h.classList.add("is-active") : L && h.classList.add("is-match"), m) {
          h.title = m.message;
          var w = document.createElement("span");
          w.className = "gutter-dot " + (m.severity === "error" ? "error" : "warning"), h.appendChild(w);
        }
        var I = document.createElement("span");
        I.textContent = String(f.line), h.appendChild(I), v.appendChild(h);
      }
    }
    if (l > 0) {
      var E = document.createElement("div");
      E.style.height = l + "px", v.appendChild(E);
    }
    d.textContent = "", d.appendChild(v);
    var T = c("backdropInner");
    T.style.transform = "translate3d(-" + s.scrollLeft + "px, -" + s.scrollTop + "px, 0)";
    var B = document.createDocumentFragment();
    if (r > 0) {
      var S = document.createElement("div");
      S.style.height = r + "px", B.appendChild(S);
    }
    for (var M = t; M < i; M += 1) {
      var A = s.analysis.lines[M];
      if (A) {
        var y = document.createElement("div");
        y.className = "code-row";
        var D = A.diagnostic, $ = s.matchSet ? s.matchSet.has(A.line) : !1, z = s.currentMatchLine === A.line;
        A.kind === "section" && y.classList.add("is-section"), D && D.severity === "error" ? y.classList.add("is-error") : D && D.severity === "warning" ? y.classList.add("is-warning") : z ? y.classList.add("is-current-match") : $ ? y.classList.add("is-match") : s.cursorLine === A.line && y.classList.add("is-active"), y.appendChild(Je(A.tokens, o)), B.appendChild(y);
      }
    }
    if (l > 0) {
      var V = document.createElement("div");
      V.style.height = l + "px", B.appendChild(V);
    }
    T.textContent = "", T.appendChild(B);
  }
  function at() {
    var e = s.query.trim().toLowerCase(), n = [];
    return s.analysis.lines.forEach(function(a) {
      if (a.kind !== "empty" && !(e && a.raw.toLowerCase().indexOf(e) < 0)) {
        if (s.previewFilter === "error") {
          if (!a.diagnostic) return;
        } else if (s.previewFilter === "replace") {
          if (a.kind !== "replace") return;
        } else if (s.previewFilter === "plain") {
          if (a.matchMode !== "plain") return;
        } else if (s.previewFilter === "regex") {
          if (a.matchMode !== "regex") return;
        } else if (s.previewFilter === "section" && a.kind !== "section" && a.kind !== "comment")
          return;
        n.push(a);
      }
    }), n;
  }
  function me() {
    var e = s.analysis.stats, n = [
      { id: "all", label: "全部", count: e.ruleCount },
      { id: "replace", label: "替换", count: e.replaceCount },
      { id: "regex", label: "正则", count: e.regexCount },
      { id: "plain", label: "字面", count: e.plainCount },
      { id: "section", label: "分组", count: s.analysis.sections.length }
    ];
    s.analysis.diagnostics.length > 0 && n.push({ id: "error", label: "异常", count: s.analysis.diagnostics.length });
    var a = c("previewChips");
    a.textContent = "", n.forEach(function(u) {
      var p = document.createElement("button");
      p.type = "button", p.className = "chip" + (s.previewFilter === u.id ? " active" : ""), p.dataset.filter = u.id;
      var f = document.createElement("span");
      f.textContent = u.label;
      var h = document.createElement("span");
      h.className = "n", h.textContent = String(u.count), p.appendChild(f), p.appendChild(h), a.appendChild(p);
    });
    var t = at(), i = s.previewExpanded ? t : t.slice(0, W), r = c("previewList");
    if (r.textContent = "", i.length === 0) {
      var l = document.createElement("div");
      l.className = "preview-empty", l.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/></svg>';
      var o = document.createElement("span");
      o.textContent = s.query.trim() ? "没有匹配当前搜索词的规则" : "当前替换表暂无可预览规则", l.appendChild(o), r.appendChild(l);
      return;
    }
    if (i.forEach(function(u) {
      if (u.kind === "section") {
        var p = document.createElement("button");
        p.type = "button", p.className = "preview-section", p.dataset.line = String(u.line);
        var f = document.createElement("span");
        f.textContent = u.sectionTitle || u.raw.trim();
        var h = document.createElement("span");
        h.textContent = "L" + u.line, p.appendChild(f), p.appendChild(h), r.appendChild(p);
        return;
      }
      if (u.kind === "comment") {
        var m = document.createElement("button");
        m.type = "button", m.className = "preview-comment", m.dataset.line = String(u.line);
        var L = document.createElement("span");
        L.textContent = u.raw.trim(), L.style.overflow = "hidden", L.style.textOverflow = "ellipsis", L.style.whiteSpace = "nowrap";
        var C = document.createElement("span");
        C.textContent = "L" + u.line, C.style.fontFamily = "var(--font-mono)", m.appendChild(L), m.appendChild(C), r.appendChild(m);
        return;
      }
      var w = document.createElement("button");
      w.type = "button", w.className = "preview-row", w.dataset.line = String(u.line), s.cursorLine === u.line && w.classList.add("is-active"), u.diagnostic && u.diagnostic.severity === "error" && w.classList.add("is-error");
      var I = document.createElement("span");
      I.className = "ln", I.textContent = String(u.line);
      var E = document.createElement("div");
      E.className = "body";
      var T = document.createElement("div");
      T.className = "line-io";
      var B = Xe(u.matchMode), S = document.createElement("span");
      S.className = "badge mode-toggle " + B.cls, S.textContent = B.label, S.title = B.title, S.dataset.line = String(u.line), S.dataset.mode = u.matchMode, T.appendChild(S);
      var M = document.createElement("span");
      if (M.className = "pat", M.textContent = u.pattern || "", T.appendChild(M), u.kind === "replace") {
        var A = document.createElement("span");
        A.className = "arrow", A.textContent = "→", T.appendChild(A);
        var y = document.createElement("span"), D = (u.replacement || "").replace(/^\s+/, "");
        if (D.length === 0 ? (y.className = "rep empty", y.textContent = "(置空，命中即删除)") : (y.className = "rep", y.textContent = D), T.appendChild(y), u.hasTrailingSpace) {
          var $ = document.createElement("span");
          $.className = "badge accent", $.textContent = "尾空格", $.title = "替换结果保留了末尾空格", T.appendChild($);
        }
      }
      if (E.appendChild(T), u.diagnostic) {
        var z = document.createElement("div");
        z.className = "diag " + u.diagnostic.severity, z.textContent = u.diagnostic.message, E.appendChild(z);
      }
      w.appendChild(I), w.appendChild(E), r.appendChild(w);
    }), !s.previewExpanded && t.length > W) {
      var d = document.createElement("div");
      d.style.textAlign = "center", d.style.paddingTop = "4px";
      var v = document.createElement("button");
      v.type = "button", v.className = "btn sm", v.id = "previewMore", v.textContent = "展开剩余 " + (t.length - W) + " 项", d.appendChild(v), r.appendChild(d);
    }
  }
  function Re() {
    var e = c("outlinePop");
    e.textContent = "";
    var n = s.analysis.sections;
    if (c("outlineCount").textContent = String(n.length), n.length === 0) {
      var a = document.createElement("div");
      a.className = "pop-head", a.textContent = "暂无分组标题", e.appendChild(a);
      return;
    }
    var t = document.createElement("div");
    t.className = "pop-head", t.textContent = "点击分组快速定位", e.appendChild(t), n.forEach(function(i) {
      var r = document.createElement("button");
      r.type = "button", r.className = "pop-item", r.dataset.line = String(i.line);
      var l = document.createElement("span");
      l.className = "truncate", l.textContent = i.title;
      var o = document.createElement("span");
      o.className = "meta", o.textContent = "L" + i.line + (i.count > 0 ? " · " + i.count : ""), r.appendChild(l), r.appendChild(o), e.appendChild(r);
    });
  }
  function se() {
    var e = s.analysis.stats, n = nt(), a = c("statusDiag");
    n ? (a.className = "", a.textContent = "第 " + s.cursorLine + " 行：" + n.message, a.style.color = n.severity === "error" ? "var(--status-err)" : "var(--status-warn)") : a.className = "hidden", c("statusStats").textContent = "有效规则 " + e.ruleCount + " · 注释 " + e.commentCount + "（匹配：正则 " + e.regexCount + " / 字面 " + e.plainCount + "）", c("statusCursor").textContent = "行 " + s.cursorLine + ", 列 " + s.cursorCol, c("ruleCount").textContent = String(e.ruleCount);
    var t = 0;
    s.analysis.diagnostics.forEach(function(l) {
      l.severity === "error" && (t += 1);
    });
    var i = s.analysis.diagnostics.length - t, r = c("diagBtn");
    s.analysis.diagnostics.length > 0 ? (r.classList.remove("hidden"), r.textContent = t > 0 ? t + " 处语法错误" : i + " 处提醒", r.style.background = t > 0 ? "var(--status-err-soft)" : "var(--status-warn-soft)", r.style.color = t > 0 ? "var(--status-err)" : "var(--status-warn)", r.style.borderColor = "transparent", r.title = s.analysis.diagnostics[0].message) : (r.classList.remove("hidden"), r.textContent = "语法正常", r.style.background = "transparent", r.style.color = "var(--status-ok)", r.style.borderColor = "transparent", r.title = "当前替换表语法检查通过", r.disabled = !0), c("dirtyTag").classList.toggle("hidden", s.text === s.savedText);
  }
  function F() {
    s.analysis = We(s.text, Qe(s.text, s.kinds));
    var e = s.query.trim().toLowerCase();
    s.matches = [], e && s.analysis.lines.forEach(function(n) {
      n.kind !== "empty" && n.raw.toLowerCase().indexOf(e) >= 0 && s.matches.push(n.line);
    }), s.matchSet = s.matches.length ? new Set(s.matches) : null, s.matches.length > 0 ? (s.matchCursor = s.matchCursor % s.matches.length, s.currentMatchLine = s.matches[s.matchCursor]) : s.currentMatchLine = null, Z(), me(), Re(), se(), Ie(), k();
  }
  function Ie() {
    var e = !!s.query;
    c("searchCount").classList.toggle("hidden", !e), c("searchPrev").classList.toggle("hidden", !e), c("searchNext").classList.toggle("hidden", !e), c("searchClear").classList.toggle("hidden", !e), c("searchCount").textContent = s.matches.length && s.matches.length ? s.matchCursor + 1 + "/" + s.matches.length : "0", c("searchPrev").disabled = s.matches.length === 0, c("searchNext").disabled = s.matches.length === 0;
  }
  function Q(e) {
    ["code", "split", "preview", "scope"].indexOf(e) < 0 && (e = "code"), s.view = e, we("view", e), Array.prototype.forEach.call(g.querySelectorAll(".segmented button"), function(l) {
      l.classList.toggle("active", l.dataset.view === e);
    });
    var n = c("wbMain"), a = c("codeShell"), t = c("previewPane"), i = c("scopePane");
    a.classList.toggle("hidden", e === "preview" || e === "scope"), t.classList.toggle("hidden", e === "code" || e === "scope"), i.classList.toggle("hidden", e !== "scope"), n.classList.toggle("split", e === "split"), c("previewHint").classList.toggle("hidden", e !== "preview");
    var r = c("snippetBar");
    r && r.classList.toggle("hidden", e === "scope"), (e === "code" || e === "split") && requestAnimationFrame(ee), k();
  }
  function ee() {
    var e = c("stage");
    e && e.clientHeight > 0 && (s.viewportHeight = e.clientHeight, Z());
  }
  function le(e, n) {
    for (var a = e.split(`
`), t = Math.max(1, Math.min(n, a.length)), i = 0, r = 0; r < t - 1; r += 1) i += a[r].length + 1;
    return { start: i, end: i + (a[t - 1] || "").length };
  }
  function J(e, n) {
    var a = Math.max(1, Math.min(e, Math.max(1, s.analysis.totalLines)));
    (s.view === "preview" || s.view === "scope") && Q("code"), requestAnimationFrame(function() {
      var t = c("codeArea");
      if (t) {
        var i = le(s.text, a), r = Math.max(0, (a - 1) * j - Math.floor(s.viewportHeight * 0.32));
        t.scrollTop = r, s.scrollTop = r, (!n || n.focusEditor !== !1) && t.focus(), t.setSelectionRange(i.start, n && n.selectLine ? i.end : i.start), s.cursorLine = a, s.cursorCol = 1, Z(), se();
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
      s.currentMatchLine = n, J(n, { selectLine: !0, focusEditor: !1 }), Ie();
    }
  }
  function rt() {
    var e = s.analysis.diagnostics;
    if (e.length) {
      var n = s.diagCursor % e.length, a = e[n];
      s.diagCursor = (n + 1) % e.length, J(a.line, { selectLine: !0 });
    }
  }
  var xe = [
    {
      id: "rule",
      label: "规则骨架",
      items: [
        { label: "替换规则", tpl: "原始片段 => 替换片段", ss: 0, se: 4 },
        { label: "正则规则", tpl: "(?i)正则模式(.*) => 替换${1}", ss: 0, se: 4, tone: "regex", mode: "regex" },
        { label: "捕获组包裹", tpl: "(.*)片段(.*) => ${1}替换${2}", ss: 0, se: 4, tone: "regex", mode: "regex" },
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
        de = null, K("POST", "/prefs", { prefs: ce }).catch(function() {
        });
      }, 400);
    }
  }
  function it() {
    try {
      return window.localStorage.setItem(oe + "__probe", "1"), window.localStorage.removeItem(oe + "__probe"), !0;
    } catch {
      return !1;
    }
  }
  function st() {
    if (it()) {
      ue = !1;
      return;
    }
    K("GET", "/prefs").then(function(e) {
      var n = e && e.data && e.data.prefs || null;
      if (!(!n || typeof n != "object")) {
        ye = !0;
        try {
          if (typeof n.collapsed == "boolean" && n.collapsed !== N.collapsed) {
            N.collapsed = n.collapsed;
            var a = c("snippetToggle");
            a && (a.textContent = n.collapsed ? "展开" : "收起"), te();
          }
          if (typeof n.group == "string" && n.group !== N.group) {
            var t = !1;
            xe.forEach(function(i) {
              i.id === n.group && (t = !0);
            }), t && (N.group = n.group, Ee(), te());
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
  var N = {
    group: Ce("group", "rule"),
    collapsed: Ce("collapsed", _e)
  };
  function Ee() {
    var e = c("snippetCats");
    e && (e.textContent = "", xe.forEach(function(n) {
      var a = document.createElement("button");
      a.type = "button", a.textContent = n.label + " " + n.items.length, a.classList.toggle("active", n.id === N.group), a.addEventListener("click", function(t) {
        t.stopPropagation(), N.group = n.id, we("group", n.id), Ee(), te();
      }), e.appendChild(a);
    }));
  }
  function te() {
    var e = c("snippetBody");
    if (e) {
      e.textContent = "", e.classList.toggle("collapsed", N.collapsed);
      var n = null;
      xe.forEach(function(a) {
        a.id === N.group && (n = a);
      }), n && n.items.forEach(function(a) {
        var t = document.createElement("button");
        t.type = "button", t.className = "snip" + (a.tone === "regex" ? " regex" : "") + (a.tone === "danger" ? " danger" : ""), t.title = a.tpl + `
点击插入到光标处`;
        var i = document.createElement("span");
        if (i.className = "snip-label", i.textContent = a.label, t.appendChild(i), a.tpl !== a.label && a.tpl.trim() !== "") {
          var r = document.createElement("span");
          r.className = "snip-sep", r.textContent = "·", t.appendChild(r);
          var l = document.createElement("span");
          l.textContent = a.tpl.length > 26 ? a.tpl.slice(0, 26) + "…" : a.tpl, t.appendChild(l);
        }
        t.addEventListener("click", function() {
          Fe(a.tpl, a.ss, a.se, a.mode);
        }), t.addEventListener("mousedown", function(o) {
          o.preventDefault();
        }), e.appendChild(t);
      });
    }
  }
  var Le = "nr.panel.height";
  function ke(e) {
    var n = g.querySelector(".workbench");
    if (!n) return 0;
    var a = Math.round(e), t = Math.round((window.innerHeight || 900) * 1.8);
    return a = Math.max(280, Math.min(a, Math.max(520, t))), g.style.setProperty("--nr-wb-h", a + "px"), a;
  }
  function lt() {
    var e = g.querySelector(".workbench");
    if (!e || !e.parentNode) return;
    var n = g.querySelector("#wbResize");
    n || (n = document.createElement("div"), n.className = "wb-resize", n.id = "wbResize", n.setAttribute("role", "separator"), n.setAttribute("aria-label", "拖动调整词表高度，双击恢复自适应"), n.title = "拖动调整高度，双击恢复自适应", e.parentNode.insertBefore(n, e.nextSibling));
    try {
      var a = parseInt(window.localStorage.getItem(Le) || "0", 10);
      a > 0 && ke(a);
    } catch {
    }
    var t = !1, i = 0, r = 0;
    n.addEventListener("pointerdown", function(o) {
      t = !0, i = o.clientY, r = e.getBoundingClientRect().height, n.classList.add("is-dragging");
      try {
        n.setPointerCapture(o.pointerId);
      } catch {
      }
      o.preventDefault();
    }), n.addEventListener("pointermove", function(o) {
      t && (ke(r + (o.clientY - i)), k());
    });
    function l(o) {
      if (t) {
        t = !1, n.classList.remove("is-dragging");
        try {
          n.releasePointerCapture(o.pointerId);
        } catch {
        }
        var d = g.style.getPropertyValue("--nr-wb-h");
        try {
          d && window.localStorage.setItem(Le, String(parseInt(d, 10)));
        } catch {
        }
      }
    }
    n.addEventListener("pointerup", l), n.addEventListener("pointercancel", l), n.addEventListener("dblclick", function() {
      g.style.removeProperty("--nr-wb-h");
      try {
        window.localStorage.removeItem(Le);
      } catch {
      }
      k();
    }), n.setAttribute("tabindex", "0"), n.addEventListener("keydown", function(o) {
      var d = Math.round(e.getBoundingClientRect().height);
      o.key === "ArrowUp" || o.key === "ArrowDown" ? (ke(d + (o.key === "ArrowDown" ? 24 : -24)), k(), o.preventDefault()) : o.key === "Home" && (g.style.removeProperty("--nr-wb-h"), k(), o.preventDefault());
    });
  }
  function ot() {
    Ee(), te();
    var e = c("snippetToggle");
    e && (e.textContent = N.collapsed ? "展开" : "收起", e.addEventListener("click", function() {
      N.collapsed = !N.collapsed, e.textContent = N.collapsed ? "展开" : "收起", we("collapsed", N.collapsed), te(), k();
    }));
  }
  function X(e) {
    s.text = e;
    var n = c("codeArea");
    if (n.value !== e) {
      var a = s.selStart, t = s.selEnd;
      a > e.length && (a = e.length), t > e.length && (t = e.length), t < a && (t = a), n.value = e, s.selStart = a, s.selEnd = t;
    }
    F();
  }
  function Fe(e, n, a, t) {
    var i = c("codeArea"), r = s.text, l = typeof s.selStart == "number" ? s.selStart : -1, o = typeof s.selEnd == "number" ? s.selEnd : l;
    l < 0 && i && (l = i.selectionStart, o = i.selectionEnd), l < 0 && (l = r.length), l < 0 && (l = 0), o < l && (o = l), l > r.length && (l = r.length), o > r.length && (o = r.length);
    var d = r.lastIndexOf(`
`, Math.max(0, l - 1)) + 1, v = r.indexOf(`
`, l), u = v === -1 ? r.length : v, p = r.slice(d, u), f = p.trim() === "", h, m, L = n || 0, C = typeof a == "number" ? a : L;
    if (o > l)
      h = r.slice(0, l) + e + r.slice(o), m = l;
    else if (f) {
      var w = r.slice(u);
      h = r.slice(0, d) + e + w, m = d;
    } else
      h = r.slice(0, l) + e + r.slice(l), m = l;
    if (X(h), t) {
      var I = h.slice(0, m).split(`
`).length;
      Se(I, t) && F();
    }
    requestAnimationFrame(function() {
      var E = c("codeArea");
      E && (E.focus(), E.setSelectionRange(m + L, m + C), s.selStart = E.selectionStart, s.selEnd = E.selectionEnd, P(E));
    });
  }
  function ct(e) {
    var n = e.currentTarget, a = e.metaKey || e.ctrlKey;
    if (a && e.key.toLowerCase() === "f") {
      e.preventDefault(), c("searchInput").focus(), c("searchInput").select();
      return;
    }
    if (a && e.key.toLowerCase() === "s") {
      e.preventDefault(), Te();
      return;
    }
    if (a && e.key === "/") {
      e.preventDefault();
      var t = n.selectionStart || 0, i = n.selectionEnd || t, r = s.text.lastIndexOf(`
`, Math.max(0, t - 1)) + 1, l = s.text.indexOf(`
`, i), o = l === -1 ? s.text.length : l, d = s.text.slice(r, o).split(`
`), v = d.filter(function(x) {
        return x.trim().length > 0;
      }), u = v.length > 0 && v.every(function(x) {
        return x.trimStart().charAt(0) === "#";
      }), p = d.map(function(x) {
        return x.trim() ? u ? x.replace(/^(\s*)#\s?/, "$1") : "# " + x : x;
      }).join(`
`), f = s.text.slice(0, r) + p + s.text.slice(o);
      X(f), requestAnimationFrame(function() {
        var x = c("codeArea");
        x.focus(), x.setSelectionRange(r, r + p.length), P(x);
      });
      return;
    }
    if (a && e.key.toLowerCase() === "d") {
      e.preventDefault();
      var h = n.selectionStart || 0, m = s.text.lastIndexOf(`
`, Math.max(0, h - 1)) + 1, L = s.text.indexOf(`
`, h), C = L === -1 ? s.text.length : L, w = s.text.slice(m, C), I = s.text.slice(0, C) + `
` + w + s.text.slice(C), E = C + 1 + (h - m);
      X(I), requestAnimationFrame(function() {
        var x = c("codeArea");
        x.focus(), x.setSelectionRange(E, E), P(x);
      });
      return;
    }
    if (e.altKey && !a && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      var T = n.selectionStart || 0, B = s.text.split(`
`), S = s.text.slice(0, T).split(`
`).length - 1, M = e.key === "ArrowUp" ? S - 1 : S + 1;
      if (M < 0 || M >= B.length) return;
      var A = T - le(s.text, S + 1).start, y = B.slice(), D = y[S];
      y[S] = y[M], y[M] = D;
      var $ = y.join(`
`), z = le($, M + 1).start + Math.min(A, y[M].length);
      X($), requestAnimationFrame(function() {
        var x = c("codeArea");
        x.focus(), x.setSelectionRange(z, z), P(x);
      });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      var V = n.selectionStart || 0, mt = n.selectionEnd || V, bt = s.text.slice(0, V) + "  " + s.text.slice(mt);
      X(bt), requestAnimationFrame(function() {
        var x = c("codeArea");
        x.focus(), x.setSelectionRange(V + 2, V + 2), P(x);
      });
      return;
    }
    e.altKey && !a && e.key.toLowerCase() === "r" && (e.preventDefault(), ut(n));
  }
  function Se(e, n) {
    var a = e - 1, t = s.analysis && s.analysis.lines || [], i = t[a];
    if (!i || !i.matchMode) return null;
    var r = n || (i.matchMode === "regex" ? "plain" : "regex"), l = Be(i.raw || "");
    return l ? (l.forEach(function(o) {
      s.kinds.set(o, r);
    }), i.matchMode = r, r) : null;
  }
  function dt(e) {
    for (var n = [0], a = 0; a < e.length; a += 1)
      e.charCodeAt(a) === 10 && n.push(a + 1);
    return n;
  }
  function ut(e) {
    for (var n = e.selectionStart || 0, a = e.selectionEnd || n, t = dt(s.text), i = t.length, r = 1, l = 0; l < t.length; l += 1) {
      var o = l + 1 < t.length ? t[l + 1] - 1 : s.text.length + 1;
      if (n < o && (i = Math.min(i, l + 1)), a < o) {
        r = Math.max(r, l + 1);
        break;
      }
    }
    i > r && (i = r);
    for (var d = 0, v = null, u = i; u <= r; u += 1) {
      var p = Se(u, v);
      p && (d += 1, v = p);
    }
    if (!d) {
      q("当前行不是规则行，无法切换匹配方式", "warn");
      return;
    }
    F(), requestAnimationFrame(function() {
      var f = c("codeArea");
      f && (f.focus(), f.setSelectionRange(n, a), P(f));
    }), q("匹配方式已切为「" + (v === "regex" ? "正则" : "字面") + "」" + (d > 1 ? "，共 " + d + " 行" : ""), "ok");
  }
  function pt() {
    var e = [];
    return c("mtTv").checked && e.push("tv"), c("mtMovie").checked && e.push("movie"), {
      enabled: c("enabledChk").checked,
      media_types: e,
      categories: c("catInput").value.split(/[,，]/).map(function(n) {
        return n.trim();
      }).filter(Boolean),
      apply_to_companions: c("compChk").checked
    };
  }
  function Te() {
    var e = c("saveBtn");
    e.disabled = !0;
    var n = tt(s.text, s.kinds), a = pt(), t = {
      enabled: a.enabled,
      media_types: a.media_types,
      categories: a.categories,
      apply_to_companions: a.apply_to_companions,
      rules: n
    };
    K("POST", _ + "/config", t).then(function() {
      s.savedText = s.text, s.rules = n, s.cfg = t, s.kinds = Oe(n, s.kinds), c("ruleEnabledCount").textContent = String(n.filter(function(i) {
        return i.enabled !== !1;
      }).length), se(), q("已保存 " + n.length + " 条规则", "ok"), vt();
    }).catch(function(i) {
      q("保存失败：" + i.message, "err");
    }).finally(function() {
      e.disabled = !1;
    });
  }
  function vt() {
    K("GET", _ + "/stats").then(function(e) {
      var n = e && e.data || {};
      c("hitCount").textContent = String(n.hit_count || 0), typeof n.enabled == "boolean" && (c("enabledChk").checked = n.enabled);
    }).catch(function() {
    });
  }
  function De(e, n) {
    var a = c("stateDot");
    a.className = "dot " + (e ? "on" : "off"), c("stateText").textContent = n;
  }
  function $e(e, n) {
    return typeof e == "boolean" ? e : n;
  }
  function ft() {
    Promise.all([
      K("GET", _ + "/config"),
      K("GET", _ + "/stats").catch(function() {
        return null;
      })
    ]).then(function(e) {
      var n = e[0] && e[0].data || {}, a = Array.isArray(n.rules) ? n.rules : [];
      s.cfg = n, s.rules = a;
      var t = et(a);
      s.text = t.text, s.savedText = t.text, s.kinds = t.kinds, c("codeArea").value = s.text, c("enabledChk").checked = $e(n.enabled, !1);
      var i = Array.isArray(n.media_types) ? n.media_types : ["tv", "movie"];
      c("mtTv").checked = i.indexOf("tv") >= 0, c("mtMovie").checked = i.indexOf("movie") >= 0, c("catInput").value = (Array.isArray(n.categories) ? n.categories : []).join(", "), c("compChk").checked = $e(n.apply_to_companions, !0);
      var r = e[1] && e[1].data || {};
      c("hitCount").textContent = String(r.hit_count || 0), c("ruleEnabledCount").textContent = String(a.filter(function(l) {
        return l.enabled !== !1;
      }).length), F(), De(!0, "已连接"), ee();
    }).catch(function(e) {
      De(!1, "加载失败"), q(e.message, "err");
    });
  }
  function ht() {
    var e = c("pvRel").value.trim(), n = c("pvSrc").value.trim();
    if (!e) {
      q("请填写目标相对路径", "err");
      return;
    }
    var a = c("pvBtn");
    a.disabled = !0, K("POST", _ + "/preview", { rel_path: e, source_name: n, companions: [] }).then(function(t) {
      var i = t && t.data || {}, r = c("pvResult");
      r.classList.remove("hidden"), r.textContent = "";
      var l = document.createElement("div");
      l.className = "head";
      var o = document.createElement("span");
      if (o.className = "badge " + (i.changed ? "ok" : "warn"), o.textContent = i.changed ? "命中，已改写" : "未命中，保持原样", l.appendChild(o), typeof i.applied == "number") {
        var d = document.createElement("span");
        d.className = "badge neutral", d.textContent = "生效 " + i.applied + " 条", l.appendChild(d);
      }
      r.appendChild(l);
      var v = document.createElement("div");
      v.className = "io";
      var u = document.createElement("span");
      u.className = "lbl", u.textContent = "改写前";
      var p = document.createElement("span");
      p.className = "val before", p.textContent = e, v.appendChild(u), v.appendChild(p);
      var f = document.createElement("span");
      f.className = "lbl", f.textContent = "改写后";
      var h = document.createElement("span");
      h.className = "val " + (i.changed ? "after" : "same"), h.textContent = i.rel_path || "(空)", v.appendChild(f), v.appendChild(h), r.appendChild(v), k();
    }).catch(function(t) {
      q("预演失败：" + t.message, "err");
    }).finally(function() {
      a.disabled = !1;
    });
  }
  function gt() {
    R.area = c("codeArea"), R.area.addEventListener("input", function(t) {
      s.text = t.currentTarget.value, F(), P(t.currentTarget);
    }), R.area.addEventListener("scroll", function(t) {
      s.scrollTop = t.currentTarget.scrollTop, s.scrollLeft = t.currentTarget.scrollLeft, Z();
    }), R.area.addEventListener("keyup", function(t) {
      P(t.currentTarget);
    }), R.area.addEventListener("click", function(t) {
      P(t.currentTarget);
    }), R.area.addEventListener("select", function(t) {
      P(t.currentTarget);
    }), R.area.addEventListener("focus", function(t) {
      P(t.currentTarget);
    }), R.area.addEventListener("keydown", ct), document.addEventListener("selectionchange", function() {
      var t = R.area;
      !t || Pe() !== t || (s.selStart = t.selectionStart || 0, s.selEnd = t.selectionEnd || s.selStart);
    }), c("searchInput").addEventListener("input", function(t) {
      s.query = t.target.value, s.matchCursor = 0, F();
    }), c("searchInput").addEventListener("keydown", function(t) {
      t.key === "Enter" ? (t.preventDefault(), be(t.shiftKey ? -1 : 1)) : t.key === "Escape" && (s.query = "", t.target.value = "", F(), R.area.focus());
    }), c("searchPrev").addEventListener("click", function() {
      be(-1);
    }), c("searchNext").addEventListener("click", function() {
      be(1);
    }), c("searchClear").addEventListener("click", function() {
      s.query = "", c("searchInput").value = "", F();
    });
    function e(t) {
      t.style.left = "", t.style.right = "", t.style.maxWidth = "";
      var i = g.getBoundingClientRect(), r = t.getBoundingClientRect();
      r.right > i.right - 8 && (t.style.left = "auto", t.style.right = "0", r = t.getBoundingClientRect()), r.left < i.left + 8 && (t.style.left = "0", t.style.right = "auto", t.style.maxWidth = Math.max(160, Math.floor(i.width - 16)) + "px");
    }
    function n(t, i) {
      var r = c(t), l = r.classList.contains("hidden");
      g.querySelectorAll(".pop").forEach(function(o) {
        o.classList.add("hidden");
      }), l && (i(), r.classList.remove("hidden"), e(r));
    }
    if (c("outlineBtn").addEventListener("click", function(t) {
      t.stopPropagation(), n("outlinePop", Re);
    }), c("insertBtn").addEventListener("click", function(t) {
      t.stopPropagation(), n("insertPop", function() {
        var i = c("insertPop");
        i.textContent = "";
        var r = document.createElement("div");
        r.className = "pop-head", r.textContent = "在当前行插入标准语法", i.appendChild(r), [
          { label: "替换规则", desc: "原始片段 => 替换片段（字面）", tpl: "原始片段 => 替换片段", ss: 0, se: 4 },
          { label: "正则规则", desc: "插入后把该行类型切成「正则」", tpl: "(?i)正则模式(.*) => 替换${1}", ss: 0, se: 4 },
          { label: "删除片段", desc: "右值留空，命中即从文件名中抹除", tpl: "要删除的片段 => ", ss: 0, se: 6 },
          { label: "分组标题", desc: "为替换表划分章节，支持目录快跳", tpl: "============= 分组名称 =============", ss: 15, se: 19 }
        ].forEach(function(l) {
          var o = document.createElement("button");
          o.type = "button", o.className = "pop-item", o.style.flexDirection = "column", o.style.alignItems = "flex-start";
          var d = document.createElement("span");
          d.className = "truncate", d.textContent = l.label;
          var v = document.createElement("span");
          v.className = "desc", v.textContent = l.desc, o.appendChild(d), o.appendChild(v), o.addEventListener("click", function() {
            c("insertPop").classList.add("hidden"), Fe(l.tpl, l.ss, l.se);
          }), i.appendChild(o);
        });
      });
    }), document.addEventListener("click", function() {
      g.querySelectorAll(".pop").forEach(function(t) {
        t.classList.add("hidden");
      });
    }), c("diagBtn").addEventListener("click", rt), Array.prototype.forEach.call(g.querySelectorAll(".segmented button"), function(t) {
      t.addEventListener("click", function() {
        Q(t.dataset.view);
      });
    }), c("previewList").addEventListener("click", function(t) {
      var i = t.target.closest("#previewMore");
      if (i) {
        s.previewExpanded = !0, me(), k();
        return;
      }
      var r = t.target.closest(".mode-toggle");
      if (r) {
        t.preventDefault(), t.stopPropagation();
        var l = Se(Number(r.dataset.line), null);
        if (!l) return;
        F(), q("第 " + r.dataset.line + " 行已切为「" + (l === "regex" ? "正则" : "字面") + "」", "ok");
        return;
      }
      var o = t.target.closest("[data-line]");
      o && J(Number(o.dataset.line), { selectLine: !0 });
    }), c("previewChips").addEventListener("click", function(t) {
      var i = t.target.closest("[data-filter]");
      i && (s.previewFilter = i.dataset.filter, s.previewExpanded = !1, me(), k());
    }), c("outlinePop").addEventListener("click", function(t) {
      var i = t.target.closest("[data-line]");
      i && (c("outlinePop").classList.add("hidden"), J(Number(i.dataset.line), { selectLine: !1 }));
    }), c("gutterViewport").addEventListener("click", function(t) {
      var i = t.target.closest("[data-line]");
      i && J(Number(i.dataset.line), { selectLine: !0 });
    }), ot(), lt(), (function() {
      var t = {
        addBtn: "新增规则",
        saveBtn: "保存",
        outlineBtn: "规则大纲",
        insertBtn: "插入片段",
        sandboxBtn: "预演替换",
        diagBtn: "诊断"
      };
      Object.keys(t).forEach(function(i) {
        var r = c(i);
        r && !r.getAttribute("title") && r.setAttribute("title", t[i]);
      });
    })(), c("addBtn").addEventListener("click", function() {
      for (var t = s.text.split(`
`), i = t.length; i > 0 && !t[i - 1].trim(); ) i -= 1;
      var r = t.slice(0, i).join(`
`) + (i > 0 ? `
` : "") + "新片段 => 替换片段";
      Y(s.kinds, ae("新片段", "替换片段", ""), "plain"), Y(s.kinds, re("新片段", ""), "plain"), Y(s.kinds, ie("新片段"), "plain"), X(r), s.view === "preview" && Q("code"), requestAnimationFrame(function() {
        var l = s.analysis.totalLines;
        J(l, { selectLine: !0 });
        var o = c("codeArea"), d = le(s.text, l);
        o.setSelectionRange(d.start, d.start + 3);
      });
    }), c("saveBtn").addEventListener("click", Te), c("enabledChk").addEventListener("change", function() {
      c("dirtyTag").classList.remove("hidden");
    }), c("sandboxBtn").addEventListener("click", function() {
      var t = c("sandboxBar"), i = t.classList.contains("hidden");
      t.classList.toggle("hidden", !i), this.classList.toggle("primary", i), this.setAttribute("aria-expanded", String(i)), k(), i && c("pvRel").focus();
    }), c("sandboxForm").addEventListener("submit", function(t) {
      t.preventDefault(), ht();
    }), typeof ResizeObserver < "u") {
      var a = new ResizeObserver(function() {
        ee(), k();
      });
      a.observe(g), a.observe(c("stage"));
    }
    window.addEventListener("resize", function() {
      ee(), k();
    }), document.addEventListener("keydown", function(t) {
      g.contains(Pe()) && (t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "s" && (t.preventDefault(), Te());
    });
  }
  return gt(), Q(Ce("view", "code")), st(), k(), ft(), setTimeout(function() {
    ee(), k();
  }, 80), function() {
    try {
      typeof ne == "function" && ne();
    } catch {
    }
    typeof clearTimeout == "function" && clearTimeout(ve);
  };
}
function Ct(g) {
  const b = g.querySelector(".stage");
  if (!b) return !1;
  try {
    return window.getComputedStyle(b).position === "relative";
  } catch {
    return !1;
  }
}
function wt(g) {
  var W;
  let b = !1;
  const H = () => {
    b || (b = !0, g.style.visibility = "");
  }, j = Date.now(), U = () => {
    if (Ct(g) || Date.now() - j > 2500) {
      H();
      return;
    }
    requestAnimationFrame(U);
  };
  try {
    const G = g.getRootNode(), _ = (W = G == null ? void 0 : G.querySelector) == null ? void 0 : W.call(G, 'link[rel="stylesheet"]');
    _ && (_.addEventListener("load", () => requestAnimationFrame(U), { once: !0 }), _.addEventListener("error", H, { once: !0 }));
  } catch {
  }
  requestAnimationFrame(U);
}
function Et(g, b) {
  g.classList.add("nr-panel"), g.style.visibility = "hidden", g.innerHTML = xt;
  const H = yt(g, b);
  return wt(g), () => {
    try {
      H == null || H();
    } finally {
      g.innerHTML = "", g.style.visibility = "", g.classList.remove("nr-panel");
    }
  };
}
function Lt(g) {
  g.innerHTML = "", g.classList.remove("nr-panel");
}
export {
  Et as mount,
  Lt as unmount
};
