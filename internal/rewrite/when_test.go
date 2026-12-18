package rewrite

import "testing"

func TestWhenEmptyMeansAlways(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "a", Replacement: "b"},
	})
	if len(rules) != 1 || rules[0].when != nil {
		t.Fatalf("空条件应编译为 nil matcher")
	}
	if got := RewriteName("a", "", rules); got != "b" {
		t.Fatalf("无条件规则未生效: %q", got)
	}
}

func TestWhenSourceOnly(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "ADE", Replacement: "ADE.2Audio", When: "src:2Audio"},
	})
	// 源名含 2Audio → 规则生效。
	got := RewriteName("剧集 1080p.ADE.mkv", "[SUB] 剧集 1080p.2Audio.ADE.mkv", rules)
	if got != "剧集 1080p.ADE.2Audio.mkv" {
		t.Fatalf("源名命中时未生效: %q", got)
	}
	// 源名不含 → 不生效。
	got = RewriteName("剧集 1080p.ADE.mkv", "[SUB] 剧集 1080p.ADE.mkv", rules)
	if got != "剧集 1080p.ADE.mkv" {
		t.Fatalf("源名未命中却生效: %q", got)
	}
	// 源名为空（宿主没给 org_string）→ src: 条件不命中。
	got = RewriteName("剧集 1080p.ADE.mkv", "", rules)
	if got != "剧集 1080p.ADE.mkv" {
		t.Fatalf("无源名时 src 条件不应命中: %q", got)
	}
}

func TestWhenTargetOnly(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "1080p", Replacement: "1080p.x265", When: "dst:4K"},
	})
	if got := RewriteName("剧集 1080p.mkv", "完全无关的源名", rules); got != "剧集 1080p.mkv" {
		t.Fatalf("目标名不含 4K 却生效: %q", got)
	}
	if got := RewriteName("剧集 4K 1080p.mkv", "", rules); got != "剧集 4K 1080p.x265.mkv" {
		t.Fatalf("目标名含 4K 时未生效: %q", got)
	}
}

func TestWhenBothSides(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "ADE", Replacement: "ADE.x265", When: "2Audio"},
	})
	if got := RewriteName("剧集 ADE.mkv", "", rules); got != "剧集 ADE.mkv" {
		t.Fatalf("两侧都不含 2Audio 却生效: %q", got)
	}
	if got := RewriteName("剧集 ADE.mkv", "src 2Audio", rules); got != "剧集 ADE.x265.mkv" {
		t.Fatalf("源名含 2Audio 未生效: %q", got)
	}
	if got := RewriteName("剧集 2Audio ADE.mkv", "", rules); got != "剧集 2Audio ADE.x265.mkv" {
		t.Fatalf("目标名含 2Audio 未生效: %q", got)
	}
}

func TestWhenNegate(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "ADE", Replacement: "ADE.x265", When: "!src:HEVC"},
	})
	if got := RewriteName("剧集 ADE.mkv", "src HEVC", rules); got != "剧集 ADE.mkv" {
		t.Fatalf("取反条件不应对 HEVC 生效: %q", got)
	}
	if got := RewriteName("剧集 ADE.mkv", "src AVC", rules); got != "剧集 ADE.x265.mkv" {
		t.Fatalf("取反条件应对非 HEVC 生效: %q", got)
	}
	// 源名缺失时 `!src:x` 视为「不含」，规则生效。
	if got := RewriteName("剧集 ADE.mkv", "", rules); got != "剧集 ADE.x265.mkv" {
		t.Fatalf("源名缺失时取反条件应生效: %q", got)
	}
}

func TestWhenBadRegexDropsRule(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "a", Replacement: "b", When: "src:([unclosed"},
		{Enabled: true, Kind: RuleKindPlain, Pattern: "c", Replacement: "d", When: "src:"},
		{Enabled: true, Kind: RuleKindPlain, Pattern: "e", Replacement: "f"},
	})
	if len(rules) != 1 || rules[0].pattern != "e" {
		t.Fatalf("条件写错的规则应被丢弃，剩下 %d 条", len(rules))
	}
}

func TestWhenUsesOriginalSource(t *testing.T) {
	// 前一条规则把源名里的 2Audio 删掉后，后一条 src:2Audio 的条件仍按原始源名判定。
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "2Audio", Replacement: ""},
		{Enabled: true, Kind: RuleKindPlain, Pattern: "ADE", Replacement: "ADE.2Audio", When: "src:2Audio"},
	})
	got := RewriteName("剧集 ADE.mkv", "剧集 2Audio ADE.mkv", rules)
	if got != "剧集 ADE.2Audio.mkv" {
		t.Fatalf("条件应基于原始源名: %q", got)
	}
}

func TestWhenWithVars(t *testing.T) {
	rules := CompileRules([]Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "ADE", Replacement: "ADE.{{videoCodec}}.2Audio", When: "src:2Audio"},
	})
	rules = WithVars(rules, map[string]any{"videoCodec": "x265"})
	got := RewriteName("剧集 1080p.ADE.mkv", "剧集 1080p.2Audio.ADE.mkv", rules)
	if got != "剧集 1080p.ADE.x265.2Audio.mkv" {
		t.Fatalf("条件 + 变量应同时生效: %q", got)
	}
}

func TestWhenOrderingGivesDifferentResult(t *testing.T) {
	base := []Rule{
		{Enabled: true, Kind: RuleKindPlain, Pattern: "1080p.ADE", Replacement: "1080p.{{videoCodec}}.ADE"},
	}
	withAudio := append(append([]Rule{}, base...), Rule{
		Enabled: true, Kind: RuleKindPlain, Pattern: "1080p.x265.ADE", Replacement: "1080p.x265.ADE.2Audio", When: "src:2Audio",
	})
	rules := WithVars(CompileRules(withAudio), map[string]any{"videoCodec": "x265"})
	got := RewriteName("剧集 S01E01 1080p.ADE.mkv", "剧集 2Audio 1080p.ADE.mkv", rules)
	if got != "剧集 S01E01 1080p.x265.ADE.2Audio.mkv" {
		t.Fatalf("通用 + 例外两条叠加失败: %q", got)
	}
	// 非多音轨文件只走通用规则。
	got = RewriteName("剧集 S01E01 1080p.ADE.mkv", "剧集 1080p.ADE.mkv", rules)
	if got != "剧集 S01E01 1080p.x265.ADE.mkv" {
		t.Fatalf("普通文件不应带 2Audio: %q", got)
	}
}

func TestWhenSurvivesConfigRoundTrip(t *testing.T) {
	// 配置要经过 ToMap → JSON → MergeConfig 的往返，when 必须全程保留，
	// 否则保存一次规则就静默退化成「无条件应用」。
	src := Config{
		Enabled: true,
		Rules: []Rule{
			{Enabled: true, Kind: RuleKindPlain, Pattern: "ADE", Replacement: "ADE.2Audio", When: "src:2Audio"},
			{Enabled: true, Kind: RuleKindPlain, Pattern: "1080p", Replacement: "1080p.x265"},
		},
	}
	got := MergeConfig(DefaultConfig(), src.ToMap())
	if len(got.Rules) != 2 {
		t.Fatalf("规则数 = %d", len(got.Rules))
	}
	if got.Rules[0].When != "src:2Audio" {
		t.Fatalf("when 丢失: %q", got.Rules[0].When)
	}
	if got.Rules[1].When != "" {
		t.Fatalf("空条件被写成 %q", got.Rules[1].When)
	}

	// 无条件的规则不应在 ToMap 里多出 when 键，保持旧配置文件兼容。
	m := src.ToMap()["rules"].([]any)[1].(map[string]any)
	if _, ok := m["when"]; ok {
		t.Fatalf("空条件不应落库")
	}
}

func TestWhenCombined(t *testing.T) {
	// && 多条件：源名有 2Audio，且目标名还没有 Remux。
	// 第二条是关键 —— replacement 里带着 pattern 本身时，没有它重复执行会越加越多。
	rules := CompileRules([]Rule{{
		Enabled:     true,
		Kind:        RuleKindPlain,
		Pattern:     "AnimeF@ADE",
		Replacement: "Remux.2Audio.AnimeF@ADE",
		When:        "src:2Audio && !dst:Remux",
	}})
	if len(rules) != 1 {
		t.Fatalf("组合条件被丢弃")
	}
	src := "[ADE] 葬送的芙莉莲 - 01 [1080p][2Audio].AnimeF@ADE.mkv"
	got := RewriteName("葬送的芙莉莲 S01E01 1080p.AnimeF@ADE.mkv", src, rules)
	if got != "葬送的芙莉莲 S01E01 1080p.Remux.2Audio.AnimeF@ADE.mkv" {
		t.Fatalf("首次改写 = %q", got)
	}
	// 幂等：把刚才的结果再跑一遍，不得叠加。
	again := RewriteName(got, src, rules)
	if again != got {
		t.Fatalf("重复执行不幂等: %q", again)
	}
	// 没有 2Audio 的文件不动作。
	if v := RewriteName("葬送的芙莉莲 S01E01 1080p.AnimeF@ADE.mkv",
		"葬送的芙莉莲 - 01 [1080p].AnimeF@ADE.mkv", rules); v != "葬送的芙莉莲 S01E01 1080p.AnimeF@ADE.mkv" {
		t.Fatalf("无音轨标识被改写: %q", v)
	}
	// 任一条件写错，整条丢弃。
	if v := CompileRules([]Rule{{Enabled: true, Kind: RuleKindPlain, Pattern: "a",
		Replacement: "b", When: "src:x && "}}); len(v) != 0 {
		t.Fatalf("空子条件未被丢弃")
	}
}
