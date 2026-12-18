package rewrite

import (
	"context"
	"strings"
	"testing"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk"
)

// newTestConfig 构造一份启用状态的最小配置。
func newTestConfig(rules []Rule) Config {
	return Config{
		Enabled:           true,
		MediaTypes:        []string{"tv", "movie"},
		ApplyToCompanions: true,
		Rules:             rules,
	}
}

func plain(pattern, replacement string) Rule {
	return Rule{Enabled: true, Kind: RuleKindPlain, Pattern: pattern, Replacement: replacement}
}

func regex(pattern, replacement string) Rule {
	return Rule{Enabled: true, Kind: RuleKindRegex, Pattern: pattern, Replacement: replacement}
}

// TestRewriteNameTargetHit 规则直接命中目标名时不依赖源文件名。
func TestRewriteNameTargetHit(t *testing.T) {
	rules := CompileRules([]Rule{plain("简繁内封", "简繁日内封")})
	got := RewriteName("某番 S01E01 1080p.简繁内封.mkv", "", rules)
	want := "某番 S01E01 1080p.简繁日内封.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteNameTargetHitIgnoresSource 目标名已命中时，源文件名的同规则不得二次叠加。
func TestRewriteNameTargetHitIgnoresSource(t *testing.T) {
	rules := CompileRules([]Rule{plain("1080p.ADE", "1080p.x265.ADE")})
	got := RewriteName("某番 S01E01 1080p.x265.ADE.mkv", "某番.S01E01.1080p.ADE.mkv", rules)
	want := "某番 S01E01 1080p.x265.ADE.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteNameGraftCodec 模板输出里没有 ADE，靠源文件名补出 x265。
func TestRewriteNameGraftCodec(t *testing.T) {
	rules := CompileRules([]Rule{plain("1080p.ADE", "1080p.x265.ADE")})
	got := RewriteName("葬送的芙莉莲 S01E28 1080p.mkv",
		"Sousou.no.Frieren.S01E28.2023.1080p.ADE.mkv", rules)
	want := "葬送的芙莉莲 S01E28 1080p.x265.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteNameGraftInsertChar 纯插入型差异（简繁内封 → 简繁日内封）只补一个「日」。
func TestRewriteNameGraftInsertChar(t *testing.T) {
	rules := CompileRules([]Rule{
		plain("1080p.简繁内封.smzase&LoliHouse", "1080p.简繁日内封.smzase&LoliHouse"),
	})
	got := RewriteName("The TV Show S01E01 1080p.简繁内封.LoliHouse.mkv",
		"V.Show.S01E01.1080p.简繁内封.smzase&LoliHouse.mkv", rules)
	want := "The TV Show S01E01 1080p.简繁日内封.LoliHouse.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteNameGraftReplaceSegment 差异是换段（MAX@Cr → Cr）时按段替换。
func TestRewriteNameGraftReplaceSegment(t *testing.T) {
	rules := CompileRules([]Rule{plain("1080p.MAX@Cr@ADWeb", "1080p.Cr@ADWeb")})
	got := RewriteName("某番 S01E01 1080p.MAX@Cr.mkv",
		"Y.Show.1080p.MAX@Cr@ADWeb.mkv", rules)
	want := "某番 S01E01 1080p.Cr.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteNameNoMatch 规则与目标名、源文件名都无关时保持原样。
func TestRewriteNameNoMatch(t *testing.T) {
	rules := CompileRules([]Rule{plain("1080p.ADE", "1080p.x265.ADE")})
	in := "葬送的芙莉莲 S01E28 1080p.mkv"
	if got := RewriteName(in, "Sousou.no.Frieren.S01E28.1080p.mkv", rules); got != in {
		t.Fatalf("got %q want %q", got, in)
	}
}

// TestRewriteNameRuleOrder 规则按表序依次生效。
func TestRewriteNameRuleOrder(t *testing.T) {
	rules := CompileRules([]Rule{
		plain("A", "B"),
		plain("B", "C"),
	})
	if got := RewriteName("xxAxx", "", rules); got != "xxCxx" {
		t.Fatalf("got %q want %q", got, "xxCxx")
	}
}

// TestRewriteNameDisabledRule 停用的规则不参与替换。
func TestRewriteNameDisabledRule(t *testing.T) {
	off := plain("A", "B")
	off.Enabled = false
	rules := CompileRules([]Rule{off})
	if got := RewriteName("xxAxx", "", rules); got != "xxAxx" {
		t.Fatalf("got %q want %q", got, "xxAxx")
	}
}

// TestRewriteRelPathKeepsDirectory 只改末段，目录不动。
func TestRewriteRelPathKeepsDirectory(t *testing.T) {
	rules := CompileRules([]Rule{plain("简繁内封", "简繁日内封")})
	cfg := newTestConfig(nil)
	got, _, changed := RewriteRelPath(
		"TV/某番 (2026)/Season 1/某番 S01E01 1080p.简繁内封.mkv", "", nil, rules, cfg)
	if !changed {
		t.Fatal("expected changed")
	}
	want := "TV/某番 (2026)/Season 1/某番 S01E01 1080p.简繁日内封.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteRelPathSlashAcrossSegment 规则模式里的 `/` 落在目录段时也能改写。
//
// 旧 SmartRename 作用在完整渲染串上，`/` 只是普通字符；Neo-Go 的相对路径带目录层级，
// 若模式只存在于目录段（如 `命运/外典`），只改末段会漏掉。
func TestRewriteRelPathSlashAcrossSegment(t *testing.T) {
	rules := CompileRules([]Rule{plain("命运/外典", "命运 外典")})
	cfg := newTestConfig(nil)
	got, _, changed := RewriteRelPath(
		"某番 (2024)/Season 1/某番 S01E01 1080p.命运/外典.mkv", "", nil, rules, cfg)
	if !changed {
		t.Fatal("expected changed")
	}
	want := "某番 (2024)/Season 1/某番 S01E01 1080p.命运 外典.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

// TestRewriteRelPathKeepsTrailingSlash 整路径通道不能吃掉结尾的目录分隔符。
func TestRewriteRelPathKeepsTrailingSlash(t *testing.T) {
	rules := CompileRules([]Rule{plain("某番", "另一番")})
	cfg := newTestConfig(nil)
	got, _, _ := RewriteRelPath(
		"某番 (2024)/Season 1/某番 S01E01 1080p.mkv", "", nil, rules, cfg)
	if strings.HasSuffix(got, "/") || got == "" {
		t.Fatalf("unexpected trailing slash: %q", got)
	}
	if !strings.Contains(got, "另一番 (2024)") {
		t.Fatalf("directory segment should be rewritten too: %q", got)
	}
}

// TestRewriteRelPathCompanions 伴生字幕同步改写。
func TestRewriteRelPathCompanions(t *testing.T) {
	rules := CompileRules([]Rule{plain("简繁内封", "简繁日内封")})
	cfg := newTestConfig(nil)
	comps := []string{"TV/某番 (2026)/Season 1/某番 S01E01 1080p.简繁内封.zh.ass"}
	_, gotComps, changed := RewriteRelPath(
		"TV/某番 (2026)/Season 1/某番 S01E01 1080p.简繁内封.mkv", "", comps, rules, cfg)
	if !changed || gotComps == nil {
		t.Fatal("companion should be rewritten")
	}
	want := "TV/某番 (2026)/Season 1/某番 S01E01 1080p.简繁日内封.zh.ass"
	if gotComps[0] != want {
		t.Fatalf("got %q want %q", gotComps[0], want)
	}
}

// TestRewriteRelPathCompanionDisabled 关闭伴生改写时不动字幕。
func TestRewriteRelPathCompanionDisabled(t *testing.T) {
	rules := CompileRules([]Rule{plain("简繁内封", "简繁日内封")})
	cfg := newTestConfig(nil)
	cfg.ApplyToCompanions = false
	comps := []string{"某番 S01E01 1080p.简繁内封.zh.ass"}
	_, gotComps, _ := RewriteRelPath("某番 S01E01 1080p.简繁内封.mkv", "", comps, rules, cfg)
	if gotComps != nil {
		t.Fatalf("companions should stay nil, got %v", gotComps)
	}
}

// TestConfigMatches 作用范围过滤。
func TestConfigMatches(t *testing.T) {
	cfg := Config{MediaTypes: []string{"tv"}, Categories: []string{"日番"}}
	if !cfg.Matches("tv", "日番") {
		t.Fatal("expected match")
	}
	if cfg.Matches("movie", "日番") {
		t.Fatal("movie should be out of scope")
	}
	if cfg.Matches("tv", "电影") {
		t.Fatal("category should be out of scope")
	}
}

// TestConfigValidateRejectsBadRegex 非法正则被拒。
func TestConfigValidateRejectsBadRegex(t *testing.T) {
	cfg := Config{Rules: []Rule{regex("(?=x)", "y")}}
	if err := cfg.Validate(); err == nil {
		t.Fatal("expected error for lookahead pattern")
	}
}

// TestMergeConfigRoundTrip 配置序列化往返一致。
func TestMergeConfigRoundTrip(t *testing.T) {
	cfg := newTestConfig([]Rule{plain("A", "B"), regex("C(\\d)", "${1}D")})
	back := MergeConfig(DefaultConfig(), cfg.ToMap())
	if !back.Enabled || len(back.Rules) != 2 {
		t.Fatalf("unexpected merge result: %+v", back)
	}
	if back.Rules[0].Pattern != "A" || back.Rules[1].Replacement != "${1}D" {
		t.Fatalf("rules lost: %+v", back.Rules)
	}
}

// TestOnTransferRenameDisabled 未启用时返回零值响应（Updated=false，宿主沿用上一跳路径）。
func TestOnTransferRenameDisabled(t *testing.T) {
	cfg := newTestConfig([]Rule{plain("A", "B")})
	cfg.Enabled = false
	p := New(cfg, CompileRules(cfg.Rules))
	resp, _ := p.OnTransferRename(context.Background(), pluginsdk.TransferRenameRequest{
		RenderStr: "x/y/A.mkv",
		MediaType: "tv",
	})
	if resp.Updated || resp.UpdatedStr != "" {
		t.Fatalf("unexpected response: %+v", resp)
	}
}

// TestOnTransferRenameNoMatch 无规则命中时返回零值响应。
func TestOnTransferRenameNoMatch(t *testing.T) {
	cfg := newTestConfig([]Rule{plain("ZZZ", "B")})
	p := New(cfg, CompileRules(cfg.Rules))
	resp, _ := p.OnTransferRename(context.Background(), pluginsdk.TransferRenameRequest{
		RenderStr: "x/y/A.mkv",
		MediaType: "tv",
	})
	if resp.Updated || resp.UpdatedStr != "" {
		t.Fatalf("unexpected response: %+v", resp)
	}
}

// TestOnTransferRenameHit 命中时返回 updated_str。
func TestOnTransferRenameHit(t *testing.T) {
	cfg := newTestConfig([]Rule{plain("1080p.ADE", "1080p.x265.ADE")})
	p := New(cfg, CompileRules(cfg.Rules))
	resp, _ := p.OnTransferRename(context.Background(), pluginsdk.TransferRenameRequest{
		RenderStr:  "葬送的芙莉莲 (2023)/Season 1/葬送的芙莉莲 S01E28 1080p.mkv",
		MediaType:  "tv",
		RenameDict: map[string]any{"org_string": "Sousou.no.Frieren.S01E28.1080p.ADE.mkv"},
	})
	if !resp.Updated || resp.UpdatedStr == "" {
		t.Fatalf("expected hit, got %+v", resp)
	}
	got := resp.UpdatedStr
	want := "葬送的芙莉莲 (2023)/Season 1/葬送的芙莉莲 S01E28 1080p.x265.mkv"
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
	if resp.Source != PluginID {
		t.Fatalf("unexpected source: %q", resp.Source)
	}
}
