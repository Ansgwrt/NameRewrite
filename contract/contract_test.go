// Package contract 锁定插件与宿主之间的 SDK 契约。
//
// sdk/pluginsdk 是从上游 MoviePilot-Neo-Go 同步的副本（见 sdk/pluginsdk/VENDORED.md）。
// 上游改动这个包时，编译期能抓到的只有「字段被删/改名」，而 JSON 线格式改名、
// manifest 校验加严、hook 常量字符串漂移这类变化**编译完全通过、运行时静默失效**。
//
// 这个包的测试就是防这一类静默失效：同步 SDK 后先跑它，红了说明适配工作没做完。
package contract

import (
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"gopkg.in/yaml.v3"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk"
)

// 宿主发给插件的 transfer.rename 请求体。字段改名 = Hook 静默失效。
var wantTransferRenameRequest = map[string]string{
	"TemplateString": "template_string",
	"RenameDict":     "rename_dict",
	"RenderStr":      "render_str",
	"Updated":        "updated,omitempty",
	"UpdatedStr":     "updated_str,omitempty",
	"Source":         "source,omitempty",
	"Category":       "category,omitempty",
	"TMDBID":         "tmdb_id,omitempty",
	"MediaType":      "media_type,omitempty",
	"DryRun":         "dry_run,omitempty",
	"Stage":          "stage,omitempty",
}

// 插件回给宿主的响应体。Updated/UpdatedStr 是宿主判断「是否采纳改写」的唯一依据。
var wantTransferRenameResponse = map[string]string{
	"Updated":    "updated",
	"UpdatedStr": "updated_str,omitempty",
	"Source":     "source,omitempty",
	"RenameDict": "rename_dict,omitempty",
}

func jsonTags(typ reflect.Type) map[string]string {
	out := make(map[string]string, typ.NumField())
	for i := 0; i < typ.NumField(); i++ {
		f := typ.Field(i)
		out[f.Name] = f.Tag.Get("json")
	}
	return out
}

// TestTransferRenameRequestWireFormat 锁住请求体 JSON tag。
// 允许上游新增字段（多传不算错），但已存在的字段 tag 必须一字不差。
func TestTransferRenameRequestWireFormat(t *testing.T) {
	got := jsonTags(reflect.TypeOf(pluginsdk.TransferRenameRequest{}))
	for name, want := range wantTransferRenameRequest {
		actual, ok := got[name]
		if !ok {
			t.Errorf("TransferRenameRequest 缺少字段 %s —— 上游可能改名，需同步适配 plugin.go", name)
			continue
		}
		if actual != want {
			t.Errorf("TransferRenameRequest.%s 的 json tag 变了: 期望 %q，实际 %q", name, want, actual)
		}
	}
}

// TestTransferRenameResponseWireFormat 锁住响应体 JSON tag。
func TestTransferRenameResponseWireFormat(t *testing.T) {
	got := jsonTags(reflect.TypeOf(pluginsdk.TransferRenameResponse{}))
	for name, want := range wantTransferRenameResponse {
		actual, ok := got[name]
		if !ok {
			t.Errorf("TransferRenameResponse 缺少字段 %s", name)
			continue
		}
		if actual != want {
			t.Errorf("TransferRenameResponse.%s 的 json tag 变了: 期望 %q，实际 %q", name, want, actual)
		}
	}
}

// TestHookAndProtocolConstants 锁住字符串常量。
// 这些值是宿主路由与前端挂载判定的依据，漂移后不会有任何编译错误。
func TestHookAndProtocolConstants(t *testing.T) {
	cases := []struct{ name, got, want string }{
		{"HookTransferRename", pluginsdk.HookTransferRename, "transfer.rename"},
		{"MountProtocolMount", pluginsdk.MountProtocolMount, "mount"},
		{"MountProtocolLegacyReact", pluginsdk.MountProtocolLegacyReact, "legacy_react"},
		{"MountProtocolIframe", pluginsdk.MountProtocolIframe, "iframe"},
		{"RenderModeHybrid", pluginsdk.RenderModeHybrid, "hybrid"},
	}
	for _, c := range cases {
		if c.got != c.want {
			t.Errorf("%s 常量漂移: 期望 %q，实际 %q", c.name, c.want, c.got)
		}
	}
}

// TestUISpecHasIframeEntry 断言 SDK 仍暴露 iframe_entry。
// 少了它，manifest.yaml 里那一行会被静默忽略，社区信任级的面板直接打不开。
func TestUISpecHasIframeEntry(t *testing.T) {
	typ := reflect.TypeOf(pluginsdk.UISpec{})
	f, ok := typ.FieldByName("IframeEntry")
	if !ok {
		t.Fatal("pluginsdk.UISpec 缺少 IframeEntry —— 社区信任级 iframe 面板失去入口配置")
	}
	if tag := f.Tag.Get("yaml"); !strings.HasPrefix(tag, "iframe_entry") {
		t.Fatalf("IframeEntry 的 yaml tag 变了: %q", tag)
	}
}

// loadManifest 读取仓库里真实的 manifest.yaml。
func loadManifest(t *testing.T) *pluginsdk.Manifest {
	t.Helper()
	path := filepath.Join("..", "manifest.yaml")
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("读取 %s 失败: %v", path, err)
	}
	var m pluginsdk.Manifest
	if err := yaml.Unmarshal(raw, &m); err != nil {
		t.Fatalf("解析 %s 失败: %v", path, err)
	}
	return &m
}

// TestManifestPassesUpstreamValidation 用**上游自己的校验器**验我们真实的 manifest.yaml。
// 上游给 manifest 加字段约束、加严路径检查时，这里会第一时间红。
func TestManifestPassesUpstreamValidation(t *testing.T) {
	m := loadManifest(t)
	if err := m.Validate(); err != nil {
		t.Fatalf("manifest.yaml 未通过上游 Validate(): %v", err)
	}

	if m.ID != "NameRewrite" {
		t.Errorf("插件 id 变了: %q", m.ID)
	}
	if m.UI.MountProtocol != pluginsdk.MountProtocolMount {
		t.Errorf("ui.mount_protocol 应为 mount（官方级走 Shadow DOM），实际 %q", m.UI.MountProtocol)
	}
	if m.UI.ESMEntry == "" || m.UI.ESMCSS == "" {
		t.Error("ui.esm_entry / ui.esm_css 不能为空")
	}
	if m.UI.IframeEntry == "" {
		t.Error("ui.iframe_entry 不能为空 —— 社区信任级靠它挂载面板")
	}

	declared := false
	for _, h := range m.Hooks {
		if h == pluginsdk.HookTransferRename {
			declared = true
			break
		}
	}
	if !declared {
		t.Errorf("manifest.hooks 未声明 %q", pluginsdk.HookTransferRename)
	}
}

// TestIframeEntryPathGuard 确认上游仍在拦不安全路径。
// 如果哪天这个校验被删，我们靠它发现「安全边界变了」。
func TestIframeEntryPathGuard(t *testing.T) {
	bad := []string{"../etc/passwd", "/etc/passwd", `ui\index.html`, "file:///etc/passwd"}
	for _, entry := range bad {
		m := loadManifest(t)
		m.UI.IframeEntry = entry
		if err := m.Validate(); err == nil {
			t.Errorf("上游 Validate() 放过了不安全的 iframe_entry %q —— 路径护栏可能被移除，需人工确认", entry)
		}
	}
}

// TestManifestDeclaresOnlySupportedUI 确认 ui 段没有上游不认识的键。
// 不认识的键会被 yaml 静默丢弃，等于配置没生效。
func TestManifestDeclaresOnlySupportedUI(t *testing.T) {
	raw, err := os.ReadFile(filepath.Join("..", "manifest.yaml"))
	if err != nil {
		t.Fatalf("读取 manifest.yaml 失败: %v", err)
	}
	var doc struct {
		UI map[string]any `yaml:"ui"`
	}
	if err := yaml.Unmarshal(raw, &doc); err != nil {
		t.Fatalf("解析 manifest.yaml 失败: %v", err)
	}

	typ := reflect.TypeOf(pluginsdk.UISpec{})
	known := make(map[string]bool, typ.NumField())
	for i := 0; i < typ.NumField(); i++ {
		tag := typ.Field(i).Tag.Get("yaml")
		known[strings.Split(tag, ",")[0]] = true
	}
	for key := range doc.UI {
		if !known[key] {
			t.Errorf("ui.%s 不是上游 UISpec 字段（会被静默丢弃），请核对 SDK 版本", key)
		}
	}
}
