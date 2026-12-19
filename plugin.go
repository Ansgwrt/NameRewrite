package main

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"sync"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk"
	"github.com/Ansgwrt/NameRewrite/internal/rewrite"
)

// PluginID 与 manifest.yaml 的 id 必须完全一致。
const PluginID = rewrite.PluginID

// NameRewritePlugin 是插件主体。
type NameRewritePlugin struct {
	mu       sync.RWMutex
	host     *pluginsdk.HostClient
	cfg      rewrite.Config
	compiled []rewrite.Regexp

	active   bool
	hitCount int64
}

// NewPlugin 构造插件实例。
func NewPlugin() *NameRewritePlugin {
	cfg := rewrite.DefaultConfig()
	return &NameRewritePlugin{cfg: cfg, compiled: rewrite.CompileRules(cfg.Rules)}
}

// Manifest 返回插件清单，必须与 manifest.yaml 完全对应。
func (p *NameRewritePlugin) Manifest() pluginsdk.Manifest {
	return pluginsdk.Manifest{
		APIVersion:       pluginsdk.CurrentAPIVersion,
		Runtime:          pluginsdk.RuntimeBinary,
		ID:               PluginID,
		StorageNamespace: PluginID,
		Name:             "整理重命名改写器",
		Version:          "1.1.11",
		MinCoreVersion:   "1.0.0",
		Description:      "通过 transfer.rename 同步 Hook 在整理落盘前链式改写目标文件名（含伴生字幕）：逐条字面/正则替换、仅作用于文件名末段、带只读预演，承接旧 Python 版 SmartRename 的自定义替换表能力。",
		Author:           "Ansgwrt",
		AuthorURL:        "https://github.com/Ansgwrt",
		Icon:             "icon.png",
		Label:            "整理,重命名,自动化",
		Order:            25,
		AuthLevel:        1,
		Binary:           "namerewrite",
		Permissions: []string{
			pluginsdk.PermKVRead,
			pluginsdk.PermKVWrite,
			pluginsdk.PermConfigRead,
			pluginsdk.PermConfigWrite,
			pluginsdk.PermUIESM,
		},
		Hooks: []string{
			pluginsdk.HookTransferRename,
		},
		Resources: pluginsdk.ResourcesSpec{MaxMemoryMB: 128},
		HTTPProxy: pluginsdk.HTTPProxySpec{Enabled: true, MaxBodyMB: 8, MaxConcurrency: 4},
		// 与 manifest.yaml 的 ui 段严格对应：插件导出标准 mount(container, ctx)，
		// 样式由宿主按 esm_css 注入 ShadowRoot；community 级降级入口是 ui/panel.html。
		// ⚠ 入口文件名不能叫 index.html：宿主用 http.ServeFile 服务插件静态资产，
		// 而 net/http 的 serveFile 对以 /index.html 结尾的请求会 301 到 "./"（目录），
		// 结果 iframe 落在 /ui/ 上拿 404 "not found"。panel.html 不含该后缀，正常 302 到 signed URL。
		// v1.0.3 的 UISpec 结构体没有 iframe_entry 字段，该值只写在 manifest.yaml 里，
		// 由支持 Plugin API v1 完整规范的宿主（v1.0.4+）读取，旧宿主忽略即可。
		UI: pluginsdk.UISpec{
			Mode:          pluginsdk.RenderModeHybrid,
			ESMEntry:      "ui/dist/index.mjs",
			ESMCSS:        "ui/dist/style.css",
			IframeEntry:   "ui/panel.html",
			MountProtocol: pluginsdk.MountProtocolMount,
		},
	}
}

// Init 在宿主握手时加载配置并编译规则。
func (p *NameRewritePlugin) Init(ctx context.Context, host *pluginsdk.HostClient, req pluginsdk.InitRequest) (*pluginsdk.InitResponse, error) {
	// 宿主在「重新挂载 / 热重载 / 重装」瞬间可能把空 config 递进来（v1.0.4 实测：子进程收到 {}），
	// 若直接采用默认值就会把 enabled 报成 false、规则清零 —— 宿主据此判定「业务已停用」，
	// 同时 Hook 也真的不再改写。这里主动回拉一次真实配置，避免一次时序抖动把插件打回默认状态。
	if len(req.Config) == 0 && host != nil {
		if got, err := host.ConfigGet(ctx); err == nil && len(got) > 0 {
			req.Config = got
			pluginsdk.LogInfo("Init 收到空配置，已从宿主回拉", map[string]any{
				"keys": len(got),
			})
		}
	}

	p.mu.Lock()
	p.host = host
	p.cfg = rewrite.MergeConfig(rewrite.DefaultConfig(), req.Config)
	p.compiled = rewrite.CompileRules(p.cfg.Rules)
	enabled := p.cfg.Enabled
	total, active := len(p.cfg.Rules), len(p.compiled)
	p.active = enabled
	p.mu.Unlock()

	pluginsdk.LogInfo("整理重命名改写器已加载", map[string]any{
		"enabled":      enabled,
		"rules_total":  total,
		"rules_active": active,
	})

	resp := &pluginsdk.InitResponse{OK: true, Enabled: enabled}
	if !enabled {
		resp.Message = "插件已安装但未启用，启用后才会介入整理流程"
	}
	return resp, nil
}

// RuntimeStatus 供宿主侧边栏与状态灯展示。
func (p *NameRewritePlugin) RuntimeStatus(_ context.Context) (bool, []pluginsdk.SidebarNavItem, []pluginsdk.CronJobSpec) {
	p.mu.RLock()
	defer p.mu.RUnlock()
	return p.active, nil, nil
}

// OnTransferRename 是 transfer.rename Hook 的实现：只改文件名末段，目录层级沿用宿主模板结果。
//
// 协议（v1.0.3 起）：宿主 POST /_internal/hook/transfer-rename，入参 render_str 是首跳渲染结果，
// 链式调用时上游插件把结果写进 updated_str；本插件命中就回 updated=true + 改写后的完整相对路径，
// 未命中回 updated=false（宿主原样沿用上一跳结果），因此不需要 allow/reject 语义。
func (p *NameRewritePlugin) OnTransferRename(_ context.Context, req pluginsdk.TransferRenameRequest) (pluginsdk.TransferRenameResponse, error) {
	p.mu.RLock()
	cfg, rules := p.cfg, p.compiled
	p.mu.RUnlock()

	// 未启用 / 不在作用范围 / 缺目标路径 / 无规则命中，一律「这一跳不改写」。
	var unchanged pluginsdk.TransferRenameResponse

	if !cfg.Enabled {
		return unchanged, nil
	}
	if !cfg.Matches(req.MediaType, req.Category) {
		return unchanged, nil
	}
	relPath := rewrite.TargetRelPath(req)
	if relPath == "" {
		return unchanged, nil
	}

	// 宿主 v1.0.3 的 RenameDict 里没有 org_string，源名探针取不到值时规则只作用于目标名；
	// v1.0.4+ 起宿主会带 wordRewrittenName，同一套规则自动获得「按源名补位」的能力。
	srcOrig := rewrite.SourceName(req.RenameDict)
	// 规则 replacement 里可以引用宿主上下文变量（{{org_string}}、{{title}} 等）。
	// v1.0.4 起宿主把 org_string 也注入了 rename_dict，这条通道才真正有内容可用。
	rules = rewrite.WithVars(rules, req.RenameDict)
	newPath, companions, changed := rewrite.RewriteRelPath(relPath, srcOrig, nil, rules, cfg)
	if !changed {
		return unchanged, nil
	}

	p.mu.Lock()
	p.hitCount++
	p.mu.Unlock()

	pluginsdk.LogInfo("整理重命名改写命中", map[string]any{
		"before":      relPath,
		"after":       newPath,
		"stage":       req.Stage,
		"dry_run":     req.DryRun,
		"source_name": srcOrig != "",
		"companions":  len(companions),
	})
	return pluginsdk.TransferRenameResponse{
		Updated:    true,
		UpdatedStr: newPath,
		Source:     PluginID,
	}, nil
}

// HandleAction 处理面板的配置读写与只读预演。
func (p *NameRewritePlugin) HandleAction(ctx context.Context, req *pluginsdk.ActionRequest) *pluginsdk.ActionResponse {
	action := strings.TrimPrefix(req.Action, "/")
	action = strings.SplitN(action, "/", 2)[0]

	switch action {
	case "config":
		return p.handleConfig(ctx, req)
	case "preview":
		return p.handlePreview(req)
	case "stats":
		return p.handleStats()
	case "prefs":
		return p.handlePrefs(ctx, req)
	default:
		return pluginsdk.JSON(404, pluginsdk.APIResponse{Success: false, Message: "未知动作: " + req.Action})
	}
}

// handlePrefs 读写面板的界面偏好（快捷片段折叠/分组、视图模式）。
//
// community 级面板跑在 sandbox="allow-scripts allow-forms" 的 iframe 里，没有
// allow-same-origin ⇒ 是 opaque origin，window.localStorage 直接抛 SecurityError。
// official/verified 走 Shadow DOM 时有同源 localStorage，面板会优先用它（同步、零延迟），
// 这里只是那条路走不通时的持久化兜底。
func (p *NameRewritePlugin) handlePrefs(ctx context.Context, req *pluginsdk.ActionRequest) *pluginsdk.ActionResponse {
	const prefsKey = "ui_prefs"
	if p.host == nil {
		return pluginsdk.JSON(503, pluginsdk.APIResponse{Success: false, Message: "宿主未就绪，界面偏好暂不可用"})
	}

	if req.Method == "POST" || req.Method == "PUT" {
		var body struct {
			Prefs map[string]any `json:"prefs"`
		}
		if err := req.DecodeJSON(&body); err != nil {
			return pluginsdk.JSON(400, pluginsdk.APIResponse{Success: false, Message: "偏好格式错误: " + err.Error()})
		}
		if body.Prefs == nil {
			body.Prefs = map[string]any{}
		}
		if err := p.host.KVSet(ctx, prefsKey, body.Prefs); err != nil {
			return pluginsdk.JSON(500, pluginsdk.APIResponse{Success: false, Message: "偏好保存失败: " + err.Error()})
		}
		return pluginsdk.OK(map[string]any{"prefs": body.Prefs})
	}

	stored := map[string]any{}
	if p.host != nil {
		if found, err := p.host.KVGet(ctx, prefsKey, &stored); err != nil || !found || stored == nil {
			stored = map[string]any{}
		}
	}
	return pluginsdk.OK(map[string]any{"prefs": stored})
}

func (p *NameRewritePlugin) handleConfig(ctx context.Context, req *pluginsdk.ActionRequest) *pluginsdk.ActionResponse {
	if req.Method == "GET" {
		p.mu.RLock()
		cfg := p.cfg
		p.mu.RUnlock()
		return pluginsdk.OK(cfg.ToMap())
	}

	var raw map[string]any
	if err := req.DecodeJSON(&raw); err != nil {
		return pluginsdk.JSON(400, pluginsdk.APIResponse{Success: false, Message: "配置格式错误: " + err.Error()})
	}

	p.mu.RLock()
	base := p.cfg
	p.mu.RUnlock()

	next := rewrite.MergeConfig(base, raw)
	if err := next.Validate(); err != nil {
		return pluginsdk.JSON(400, pluginsdk.APIResponse{Success: false, Message: err.Error()})
	}

	if p.host != nil {
		if err := p.host.ConfigSave(ctx, next.ToMap()); err != nil {
			return pluginsdk.JSON(500, pluginsdk.APIResponse{Success: false, Message: "保存配置失败: " + err.Error()})
		}
	}

	p.mu.Lock()
	p.cfg = next
	p.compiled = rewrite.CompileRules(next.Rules)
	p.active = next.Enabled
	p.mu.Unlock()

	pluginsdk.LogInfo("整理重命名改写器配置已更新", map[string]any{
		"enabled":     next.Enabled,
		"rules_total": len(next.Rules),
	})
	return pluginsdk.OK(next.ToMap(), "配置已保存")
}

func (p *NameRewritePlugin) handlePreview(req *pluginsdk.ActionRequest) *pluginsdk.ActionResponse {
	var body struct {
		RelPath    string         `json:"rel_path"`
		SourceName string         `json:"source_name"`
		MediaType  string         `json:"media_type"`
		Category   string         `json:"category"`
		Companions []string       `json:"companions"`
		Vars       map[string]any `json:"vars"`
	}
	if err := req.DecodeJSON(&body); err != nil {
		return pluginsdk.JSON(400, pluginsdk.APIResponse{Success: false, Message: "请求格式错误: " + err.Error()})
	}

	p.mu.RLock()
	cfg, rules := p.cfg, p.compiled
	p.mu.RUnlock()

	// 预览拿不到宿主的完整 rename_dict，这里用面板能提供的字段拼一个最小上下文：
	// 预览时 {{org_string}} 就等于填进来的源文件名，其余变量由面板通过 vars 显式传入。
	dict := make(map[string]any, len(body.Vars)+3)
	for k, v := range body.Vars {
		dict[k] = v
	}
	if _, ok := dict["org_string"]; !ok && body.SourceName != "" {
		dict["org_string"] = body.SourceName
	}
	if _, ok := dict["category"]; !ok && body.Category != "" {
		dict["category"] = body.Category
	}
	rules = rewrite.WithVars(rules, dict)

	out, companions, changed := rewrite.RewriteRelPath(body.RelPath, body.SourceName,
		body.Companions, rules, cfg)

	// 回传「规则引用了但本次上下文没有」的变量名，供面板标黄提示（多半是变量名写错）。
	var unresolved []string
	for _, r := range cfg.Rules {
		if !r.Enabled {
			continue
		}
		for _, name := range rewrite.UnresolvedVars(r.Replacement, dict) {
			unresolved = appendUnique(unresolved, name)
		}
	}

	return pluginsdk.OK(map[string]any{
		"changed":         changed,
		"rel_path":        out,
		"companions":      companions,
		"enabled":         cfg.Enabled,
		"applied":         cfg.Enabled && cfg.Matches(body.MediaType, body.Category),
		"vars_known":      rewrite.KnownVars,
		"unresolved_vars": unresolved,
	})
}

// appendUnique 按出现顺序追加不重复的字符串。
func appendUnique(list []string, v string) []string {
	for _, item := range list {
		if item == v {
			return list
		}
	}
	return append(list, v)
}

func (p *NameRewritePlugin) handleStats() *pluginsdk.ActionResponse {
	p.mu.RLock()
	defer p.mu.RUnlock()
	return pluginsdk.OK(map[string]any{
		"enabled":            p.cfg.Enabled,
		"rules_total":        len(p.cfg.Rules),
		"rules_active":       len(p.compiled),
		"apply_to_companion": p.cfg.ApplyToCompanions,
		"hit_count":          p.hitCount,
	})
}

// Stop 释放资源。
func (p *NameRewritePlugin) Stop(_ context.Context) error { return nil }

// ServeProxyHTTP 实现 pluginsdk.HTTPProxyPlugin：community 级插件的面板跑在无 allow-same-origin
// 的 sandbox iframe 里，宿主桥只放行 /api/v1/plugin/proxy/<id>/*，因此面板的读写必须经这里。
// 宿主已剥离 /_proxy 前缀并完成身份头清洗，这里只做路径到 Action 的分发。
func (p *NameRewritePlugin) ServeProxyHTTP(w http.ResponseWriter, r *http.Request) {
	action := "/" + strings.Trim(strings.TrimSpace(r.URL.Path), "/")
	if action == "/" {
		writeProxyJSON(w, http.StatusOK, pluginsdk.APIResponse{
			Success: true,
			Message: "NameRewrite proxy 就绪",
			Data:    map[string]any{"actions": []string{"/config", "/preview", "/stats", "/prefs"}},
		})
		return
	}

	raw, err := io.ReadAll(io.LimitReader(r.Body, 4<<20))
	if err != nil {
		writeProxyJSON(w, http.StatusBadRequest, pluginsdk.APIResponse{Success: false, Message: "读取请求体失败: " + err.Error()})
		return
	}

	query := map[string]string{}
	for k, v := range r.URL.Query() {
		if len(v) > 0 {
			query[k] = v[0]
		}
	}

	req := &pluginsdk.ActionRequest{
		Method:      r.Method,
		Action:      action,
		Query:       query,
		Body:        raw,
		Actor:       strings.TrimSpace(r.Header.Get(pluginsdk.HeaderActor)),
		Role:        strings.TrimSpace(r.Header.Get(pluginsdk.HeaderRole)),
		IsSuperuser: strings.EqualFold(strings.TrimSpace(r.Header.Get(pluginsdk.HeaderIsSuperuser)), "true"),
		TraceID:     strings.TrimSpace(r.Header.Get(pluginsdk.HeaderTraceID)),
	}

	resp := p.HandleAction(r.Context(), req)
	if resp == nil {
		writeProxyJSON(w, http.StatusInternalServerError, pluginsdk.APIResponse{Success: false, Message: "插件未返回响应"})
		return
	}
	ct := resp.ContentType
	if ct == "" {
		ct = "application/json; charset=utf-8"
	}
	status := resp.StatusCode
	if status == 0 {
		status = http.StatusOK
	}
	w.Header().Set("Content-Type", ct)
	w.WriteHeader(status)
	_, _ = w.Write(resp.Body)
}

func writeProxyJSON(w http.ResponseWriter, status int, payload pluginsdk.APIResponse) {
	body, err := json.Marshal(payload)
	if err != nil {
		http.Error(w, `{"success":false,"message":"序列化失败"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_, _ = w.Write(body)
}

var _ pluginsdk.TransferRenamePlugin = (*NameRewritePlugin)(nil)
var _ pluginsdk.HTTPProxyPlugin = (*NameRewritePlugin)(nil)
