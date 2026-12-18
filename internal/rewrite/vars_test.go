package rewrite

import (
	"strings"
	"testing"
)

func TestExpandVarsBasic(t *testing.T) {
	dict := map[string]any{
		"org_string":    "[ADE] 葬送的芙莉莲 - 01 [1080p].mkv",
		"title":         "葬送的芙莉莲",
		"year":          float64(2023),
		"season":        1,
		"customization": "",
	}
	got := ExpandVars("{{title}} ({{year}})", dict, false)
	want := "葬送的芙莉莲 (2023)"
	if got != want {
		t.Fatalf("ExpandVars = %q, want %q", got, want)
	}

	// 前后空白、下划线、数字都允许写进变量名。
	got = ExpandVars("{{ org_string }}", dict, false)
	if got != dict["org_string"] {
		t.Fatalf("空格包裹未展开: %q", got)
	}
	got = ExpandVars("S{{season}}", dict, false)
	if got != "S1" {
		t.Fatalf("整型未展开: %q", got)
	}
}

func TestExpandVarsKeepsUnknown(t *testing.T) {
	dict := map[string]any{"org_string": "x.mkv"}
	cases := []string{
		"{{nope}}",               // 键不存在
		"{{org_string}}{{nope}}", // 部分命中
		"{{ list }}",             // 复合类型不展开
		"$1",                     // 不是变量语法
		"{{}}",                   // 空变量名
	}
	dict["list"] = []string{"a", "b"}
	for _, in := range cases {
		got := ExpandVars(in, dict, false)
		if in == "{{org_string}}{{nope}}" {
			if got != "x.mkv{{nope}}" {
				t.Fatalf("%q → %q", in, got)
			}
			continue
		}
		if got != in {
			t.Fatalf("%q 被改写为 %q，未知引用应原样保留", in, got)
		}
	}
}

func TestExpandVarsNilAndEmpty(t *testing.T) {
	if got := ExpandVars("", map[string]any{"a": "b"}, false); got != "" {
		t.Fatalf("空串不应变化: %q", got)
	}
	if got := ExpandVars("{{a}}", nil, false); got != "{{a}}" {
		t.Fatalf("nil dict 应原样返回: %q", got)
	}
	// 没有 {{ 时直接返回原串，不进入正则。
	if got := ExpandVars("1080p.ADE", map[string]any{"a": "b"}, false); got != "1080p.ADE" {
		t.Fatalf("无变量不应变化: %q", got)
	}
}

func TestExpandVarsNoRescan(t *testing.T) {
	// 变量值里含 {{...}} 不能被二次展开，否则会自引用或注入。
	dict := map[string]any{"a": "{{b}}", "b": "BOOM"}
	if got := ExpandVars("{{a}}", dict, false); got != "{{b}}" {
		t.Fatalf("发生了二次展开: %q", got)
	}
}

func TestExpandVarsEscapeDollar(t *testing.T) {
	dict := map[string]any{"org_string": "cost$5$1.mkv"}
	got := ExpandVars("{{org_string}}", dict, true)
	if got != "cost$$5$$1.mkv" {
		t.Fatalf("$ 未转义: %q", got)
	}
	// plain 规则不需要转义，$ 是普通字符。
	if got := ExpandVars("{{org_string}}", dict, false); got != "cost$5$1.mkv" {
		t.Fatalf("plain 不应转义: %q", got)
	}
}

func TestWithVarsOnlyTouchesReplacement(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "{{title}}", Replacement: "{{title}}"},
		{Enabled: true, Kind: RuleKindRegex, Pattern: `(.*)\.ADE`, Replacement: "${1}.x265.ADE {{title}}"},
	})
	dict := map[string]any{"title": "葬送的芙莉莲"}
	got := WithVars(rules, dict)
	if len(got) != 2 {
		t.Fatalf("规则数 = %d", len(got))
	}
	// pattern 必须保持原样：把标题塞进正则会直接改变匹配语义。
	if got[0].pattern != "{{title}}" {
		t.Fatalf("pattern 被展开: %q", got[0].pattern)
	}
	if got[0].replacement != "葬送的芙莉莲" {
		t.Fatalf("plain replacement = %q", got[0].replacement)
	}
	if got[1].replacement != "${1}.x265.ADE 葬送的芙莉莲" {
		t.Fatalf("regex replacement = %q，捕获组应保留", got[1].replacement)
	}

	// 展开后的规则能真正参与改写，且捕获组仍生效。
	out := RewriteName("剧集 S01E01 1080p.ADE", "", got)
	if !strings.Contains(out, "x265.ADE") || !strings.Contains(out, "葬送的芙莉莲") {
		t.Fatalf("改写结果 = %q", out)
	}
}

func TestWithVarsRegexDollarInValue(t *testing.T) {
	// org_string 里出现 $ 时，regex 规则的替换不能被当成分组引用。
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindRegex, Pattern: `\.mkv$`, Replacement: ".mkv {{org_string}}"},
	})
	dict := map[string]any{"org_string": "a$1b"}
	got := WithVars(rules, dict)
	out := RewriteName("剧集 01.mkv", "", got)
	if !strings.Contains(out, "a$1b") {
		t.Fatalf("$ 被当成分组引用，结果 = %q", out)
	}
}

func TestWithVarsNoop(t *testing.T) {
	rules := CompileRules([]Rule{{Enabled: true, Kind: RuleKindPlain, Pattern: "a", Replacement: "b"}})
	if got := WithVars(rules, nil); len(got) != 1 || got[0].replacement != "b" {
		t.Fatalf("nil dict 不应改动规则")
	}
	// replacement 不含 {{ 时直接复用原值，不做拷贝展开。
	if got := WithVars(rules, map[string]any{"x": "y"}); got[0].replacement != "b" {
		t.Fatalf("无关规则被改动: %q", got[0].replacement)
	}
}

func TestUnresolvedVars(t *testing.T) {
	dict := map[string]any{"org_string": "x", "title": "y"}
	got := UnresolvedVars("{{org_string}}{{title}}{{oops}}{{oops}}", dict)
	if len(got) != 1 || got[0] != "oops" {
		t.Fatalf("UnresolvedVars = %v", got)
	}
	if HasVarRef("no refs") {
		t.Fatalf("HasVarRef 误报")
	}
	if !HasVarRef("{{a}}") {
		t.Fatalf("HasVarRef 漏报")
	}
}

func TestExpandVarsCollapsesEmptyValue(t *testing.T) {
	// 空值不能让文件名里留下 `..`。
	cases := []struct{ tpl, want string }{
		{"1080p.{{videoCodec}}.ADE", "1080p.ADE"},
		{"1080p.{{videoCodec}}", "1080p"},
		{"{{videoCodec}}.ADE", "ADE"},
		{"{{videoCodec}}", ""},
	}
	dict := map[string]any{"videoCodec": ""}
	for _, c := range cases {
		if got := ExpandVars(c.tpl, dict, false); got != c.want {
			t.Fatalf("%q 空值展开 = %q, want %q", c.tpl, got, c.want)
		}
	}

	// 变量有值时保持原样。
	dict["videoCodec"] = "x265"
	if got := ExpandVars("1080p.{{videoCodec}}.ADE", dict, false); got != "1080p.x265.ADE" {
		t.Fatalf("有值展开 = %q", got)
	}
	// 变量不存在时保留引用，不参与消元。
	if got := ExpandVars("1080p.{{nope}}.ADE", dict, false); got != "1080p.{{nope}}.ADE" {
		t.Fatalf("未知变量被改动: %q", got)
	}
	// 不带点的上下文不消元，只展开成空串。
	if got := ExpandVars("S{{videoCodec}}E01", map[string]any{"videoCodec": ""}, false); got != "SE01" {
		t.Fatalf("无点上下文 = %q", got)
	}
}

func TestWithVarsCollapsesEmptyValue(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "1080p.ADE", Replacement: "1080p.{{videoCodec}}.ADE"},
	})
	rules = WithVars(rules, map[string]any{"videoCodec": ""})
	if got := RewriteName("剧集 S01E01 1080p.ADE.mkv", "", rules); got != "剧集 S01E01 1080p.ADE.mkv" {
		t.Fatalf("空编码应得到干净文件名: %q", got)
	}
}
