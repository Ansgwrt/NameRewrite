// Package rewrite 实现整理重命名改写器的纯逻辑。
//
// 语义对齐旧 Python 插件 SmartRename：
//
//	updated_str = WordsMatcher().prepare(title=render_str, custom_words=word_replacements)
//
// 即把「原文 => 替换文」的替换表按行序，逐条作用在宿主模板渲染出的目标文件名上。
// 与旧插件的唯一区别是：Neo-Go 的目标名是「解析 → 查 TMDB → 按模板重建」的产物，
// 原文件名里的某些片段（如 1080p.ADE、1080p.简繁内封.SAIO-Raws）不会出现在模板输出
// 里。这类规则如果只在目标名上跑等于空转。因此对每条规则额外做一次「源文件名探针」：
// 当该规则在原文件名上命中、且命中片段在目标名里对不上时，用原文件名里该片段的
// 前后上下文做锚点，把替换结果搬进目标名的同位位置。
//
// 抽成独立包是为了让离线校验程序（plugins/namerewrite/verify）复用与插件完全相同的
// 实现，避免「验证的是同一份、跑的是另一份」。
package rewrite

import (
	"fmt"
	"regexp"
	"strings"
)

// PluginID 与 manifest.yaml 的 id 必须完全一致。
const PluginID = "NameRewrite"

// RuleKind 是单条替换规则的匹配方式。
type RuleKind string

const (
	// RuleKindRegex 正则替换，pattern 为 Go RE2 语法，replacement 可用 ${1} 引用分组。
	RuleKindRegex RuleKind = "regex"
	// RuleKindPlain 字面替换，pattern 为原文，replacement 为替换文本。
	RuleKindPlain RuleKind = "plain"
)

// Rule 是一条替换规则。
type Rule struct {
	// Enabled 关闭时该规则被忽略，便于在 UI 上临时停用而不删除。
	Enabled bool `json:"enabled"`
	// Kind 匹配方式，缺省按 regex 处理。
	Kind RuleKind `json:"kind"`
	// Pattern 匹配表达式。
	Pattern string `json:"pattern"`
	// Replacement 替换文本。
	Replacement string `json:"replacement"`
	// Note 备注，仅用于 UI 展示（旧替换表里用来记分组标题）。
	Note string `json:"note,omitempty"`
	// When 是可选的适用条件，只有条件满足时本条规则才生效。
	// 语法：`src:正则` 只看源文件名、`dst:正则` 只看目标名、裸正则两者任一命中即可；
	// 前缀 `!` 取反。留空表示无条件应用，与旧规则完全兼容。
	When string `json:"when,omitempty"`
}

// compiledRule 是 Rule 的编译结果。
type compiledRule struct {
	kind        RuleKind
	pattern     string
	replacement string
	re          *regexp.Regexp
	when        *whenMatcher
}

// Regexp 是编译后规则的导出视图。
type Regexp = compiledRule

// Config 是插件配置。
type Config struct {
	Enabled bool `json:"enabled"`
	// MediaTypes 作用范围：tv | movie，空表示全部。
	MediaTypes []string `json:"media_types"`
	// Categories 作用范围：按宿主分类名（如 日番/电影）过滤，空表示全部。
	Categories []string `json:"categories"`
	// ApplyToCompanions 是否把同一套规则应用到伴生字幕等附属文件。
	ApplyToCompanions bool `json:"apply_to_companions"`
	// Rules 规则表，按顺序依次应用。
	Rules []Rule `json:"rules"`
}

// DefaultConfig 返回默认关闭的空规则配置。
func DefaultConfig() Config {
	return Config{
		Enabled:           false,
		MediaTypes:        []string{"tv", "movie"},
		ApplyToCompanions: true,
	}
}

// Matches 判断给定媒体类型与分类是否在作用范围内。
//
// 媒体类型要跨宿主版本对齐：宿主 v1.0.3 的 domain.MediaType 是中文枚举
// （电影/电视剧/系列/未知），而面板与旧版配置习惯写 tv/movie，
// 这里两侧都归一到统一的规范值再比较，避免「配置没错却一条都不命中」。
func (c Config) Matches(mediaType, category string) bool {
	want := normalizeMediaType(mediaType)
	if ms := normalizeList(c.MediaTypes); len(ms) > 0 {
		if want != "" && !containsMediaType(ms, want) {
			return false
		}
	}
	if cs := normalizeList(c.Categories); len(cs) > 0 {
		if !contains(cs, strings.TrimSpace(category)) {
			return false
		}
	}
	return true
}

// normalizeMediaType 把宿主中文枚举与面板英文取值归一到同一规范值。
func normalizeMediaType(s string) string {
	switch strings.ToLower(strings.TrimSpace(s)) {
	case "tv", "电视剧", "剧集", "series", "show":
		return "tv"
	case "movie", "电影", "影片", "film":
		return "movie"
	case "collection", "系列", "合集":
		return "collection"
	}
	return strings.ToLower(strings.TrimSpace(s))
}

// containsMediaType 归一化后判断作用范围是否覆盖 want。
func containsMediaType(list []string, want string) bool {
	for _, s := range list {
		if normalizeMediaType(s) == want {
			return true
		}
	}
	return false
}

// Validate 校验配置合法性，主要是正则能否编译。
func (c Config) Validate() error {
	for i, r := range c.Rules {
		if strings.TrimSpace(r.Pattern) == "" {
			return fmt.Errorf("第 %d 条规则：匹配表达式不能为空", i+1)
		}
		if RuleKindOf(r.Kind) == RuleKindRegex {
			if _, err := regexp.Compile(r.Pattern); err != nil {
				return fmt.Errorf("第 %d 条规则正则无法编译: %w", i+1, err)
			}
		}
	}
	return nil
}

// ToMap 把配置扁平化为可持久化的 map。
func (c Config) ToMap() map[string]any {
	rules := make([]any, 0, len(c.Rules))
	for _, r := range c.Rules {
		m := map[string]any{
			"enabled":     r.Enabled,
			"kind":        string(RuleKindOf(r.Kind)),
			"pattern":     r.Pattern,
			"replacement": r.Replacement,
			"note":        r.Note,
		}
		// 空条件不落库，保持旧配置文件逐字节兼容。
		if r.When != "" {
			m["when"] = r.When
		}
		rules = append(rules, m)
	}
	return map[string]any{
		"enabled":             c.Enabled,
		"media_types":         c.MediaTypes,
		"categories":          c.Categories,
		"apply_to_companions": c.ApplyToCompanions,
		"rules":               rules,
	}
}

// MergeConfig 用宿主下发的原始配置覆盖默认值，未知字段忽略、类型不符回落默认。
func MergeConfig(base Config, raw map[string]any) Config {
	if raw == nil {
		return base
	}
	if v, ok := raw["enabled"].(bool); ok {
		base.Enabled = v
	}
	if v, ok := raw["apply_to_companions"].(bool); ok {
		base.ApplyToCompanions = v
	}
	if v, ok := raw["media_types"].([]any); ok {
		base.MediaTypes = toStringSlice(v)
	}
	if v, ok := raw["categories"].([]any); ok {
		base.Categories = toStringSlice(v)
	}
	if v, ok := raw["rules"].([]any); ok {
		rules := make([]Rule, 0, len(v))
		for _, item := range v {
			m, isMap := item.(map[string]any)
			if !isMap {
				continue
			}
			r := Rule{
				Enabled:     true,
				Kind:        RuleKindRegex,
				Pattern:     stringField(m, "pattern"),
				Replacement: stringField(m, "replacement"),
				Note:        stringField(m, "note"),
				When:        stringField(m, "when"),
			}
			if b, ok := m["enabled"].(bool); ok {
				r.Enabled = b
			}
			if s, ok := m["kind"].(string); ok {
				r.Kind = RuleKind(strings.ToLower(strings.TrimSpace(s)))
			}
			if strings.TrimSpace(r.Pattern) == "" {
				continue
			}
			rules = append(rules, r)
		}
		base.Rules = rules
	}
	return base
}

func stringField(m map[string]any, key string) string {
	if v, ok := m[key].(string); ok {
		return v
	}
	return ""
}

func toStringSlice(v []any) []string {
	out := make([]string, 0, len(v))
	for _, item := range v {
		if s, ok := item.(string); ok {
			out = append(out, s)
		}
	}
	return out
}

// RuleKindOf 归一规则类型，非法值按 regex 处理。
func RuleKindOf(k RuleKind) RuleKind {
	if k == RuleKindPlain {
		return RuleKindPlain
	}
	return RuleKindRegex
}

func normalizeList(in []string) []string {
	out := make([]string, 0, len(in))
	for _, s := range in {
		s = strings.TrimSpace(s)
		if s != "" {
			out = append(out, s)
		}
	}
	return out
}

func contains(list []string, want string) bool {
	for _, s := range list {
		if strings.EqualFold(s, want) {
			return true
		}
	}
	return false
}

// CompileRules 编译规则表，跳过停用项与非法正则。
func CompileRules(rules []Rule) []Regexp {
	out := make([]Regexp, 0, len(rules))
	for _, r := range rules {
		if !r.Enabled {
			continue
		}
		cr := compiledRule{kind: RuleKindOf(r.Kind), pattern: r.Pattern, replacement: r.Replacement}
		if cr.kind == RuleKindRegex {
			re, err := regexp.Compile(r.Pattern)
			if err != nil {
				continue
			}
			cr.re = re
		}
		// 条件写错时整条丢弃，与正则编译失败的处理保持一致：
		// 宁可这条规则不生效，也不要退化成「无条件应用」把全库改错。
		w, err := compileWhen(r.When)
		if err != nil {
			continue
		}
		cr.when = w
		out = append(out, cr)
	}
	return out
}

// apply 对单条字符串执行一条规则。
func (r compiledRule) apply(in string) string {
	switch r.kind {
	case RuleKindPlain:
		return strings.ReplaceAll(in, r.pattern, r.replacement)
	default:
		if r.re != nil {
			return r.re.ReplaceAllString(in, r.replacement)
		}
	}
	return in
}

// matchSpan 返回规则在 in 上第一处命中的区间与替换结果。
func (r compiledRule) matchSpan(in string) (start, end int, replaced string, ok bool) {
	switch r.kind {
	case RuleKindPlain:
		idx := strings.Index(in, r.pattern)
		if idx < 0 {
			return 0, 0, "", false
		}
		return idx, idx + len(r.pattern), r.replacement, true
	default:
		if r.re == nil {
			return 0, 0, "", false
		}
		loc := r.re.FindStringSubmatchIndex(in)
		if loc == nil {
			return 0, 0, "", false
		}
		return loc[0], loc[1], string(r.re.ExpandString(nil, r.replacement, in, loc)), true
	}
}

// ApplyRules 对单个字符串按顺序应用全部规则（等价旧插件的 custom_words 逐行替换）。
//
// 这条通道没有源文件名上下文，带 `src:` 条件的规则在这里不会命中；
// 需要源名条件时走 RewriteName。
func ApplyRules(name string, rules []Regexp) string {
	out := name
	for _, r := range rules {
		if !r.when.match(out, "") {
			continue
		}
		out = r.apply(out)
	}
	return out
}

// RewriteName 在同一条规则上同时推进「目标名」与「源文件名探针」两个游标。
//
//   - target 是宿主模板渲染出的目标文件名末段，规则优先直接作用其上；
//   - srcOrig 是整理源文件名末段（parsed.org_string），用于承接「模板输出里不存在」
//     的原文件名片段（如 1080p.ADE、1080p.简繁内封.SAIO-Raws）。
//
// 规则在 srcOrig 上命中而目标名里找不到同样的片段时，用命中片段在 srcOrig 里的
// 前后邻接片段做锚点，把「替换后的片段」插到目标名中对应锚点旁，从而复刻旧插件
// 那种「在文件名字符串上直接替换」的最终效果。
func RewriteName(target, srcOrig string, rules []Regexp) string {
	out := target
	src := srcOrig
	for _, r := range rules {
		// 条件不满足时这条规则完全不参与：既不改造目标名，也不推进源名游标。
		if !r.when.match(out, srcOrig) {
			continue
		}
		prevOut, prevSrc := out, src
		out = r.apply(out)
		if srcOrig != "" {
			// 先记录本规则在源文件名上的真实命中区间，供 graft 使用。
			if start, end, replaced, ok := r.matchSpan(src); ok {
				newSrc := src[:start] + replaced + src[end:]
				if out != prevOut {
					src = newSrc
					continue
				}
				out = graftSpan(out, prevSrc, start, end, replaced)
				src = newSrc
				continue
			}
			src = r.apply(src)
		}
		if out != prevOut || src == prevSrc || srcOrig == "" {
			// 目标名已命中，或源文件名没变化（规则不适用）——无需补位。
			continue
		}
		out = graftFromSource(prevOut, prevSrc, src)
	}
	return out
}

// graftSpan 用「规则在源文件名上的精确命中区间」把替换结果搬进目标名。
//
// 旧 SmartRename 是在最终文件名上直接做 replace；Neo-Go 的最终名是模板重渲染的产物，
// 规则命中的片段往往只存在于源文件名里。这里按三级策略把改编落进目标名：
//  1. 目标名里含 oldText → 整段换成 newText（与旧插件行为完全一致）；
//  2. oldText 与 newText 只差一段 → 把该差异段替换/插入到目标名的对应位置；
//  3. 兜底：把新Text 多出来的 token 挂到目标名里能对上的锚点后面。
func graftSpan(target, prevSrc string, start, end int, newText string) string {
	if prevSrc == "" || start < 0 || end > len(prevSrc) || start >= end {
		return target
	}
	oldText := prevSrc[start:end]
	if oldText == "" || oldText == newText {
		return target
	}
	if strings.Contains(target, oldText) {
		return strings.ReplaceAll(target, oldText, newText)
	}
	if _, _, oldMid, newMid := diffSemantic(oldText, newText); oldMid != "" || newMid != "" {
		if out, ok := diffReplace(target, oldMid, newMid); ok {
			return out
		}
		if out, ok := diffInsert(target, oldMid, newMid, oldText, newText); ok {
			return out
		}
	}
	extra := addedPart(oldText, newText)
	if extra == "" || strings.Contains(target, extra) {
		return target
	}
	oldToks := splitTokens(oldText)
	newToks := splitTokens(newText)
	for _, anchor := range oldToks {
		if anchor == "" || !containsToken(newToks, anchor) {
			continue
		}
		if strings.Contains(target, anchor) {
			return strings.Replace(target, anchor, anchor+"."+extra, 1)
		}
	}
	return target
}

// graftFromSource 把「源文件名上发生的替换」按上下文锚点搬进目标名。
//
// prevSrc 为替换前的源文件名末段，newSrc 为替换后；target 为当前目标名。
// 如果目标名里已经含有被替换掉的原片段，则交给常规 replace（已在上面完成），
// 这里只处理「原片段根本不在目标名里」的情况：用替换后片段的相邻 token 作为
// 落点，把新增的部分插进去。
func graftFromSource(target, prevSrc, newSrc string) string {
	if prevSrc == newSrc {
		return target
	}
	srcParts := splitTokens(prevSrc)
	newParts := splitTokens(newSrc)
	if len(srcParts) != len(newParts) {
		// 规则改变了片段数量：退化为「把替换后多出来的片段并入目标名」。
		return mergeExtraTokens(target, srcParts, newParts)
	}
	out := target
	for i := range srcParts {
		if srcParts[i] == newParts[i] {
			continue
		}
		oldTok, newTok := srcParts[i], newParts[i]
		if oldTok == "" || oldTok == newTok {
			continue
		}
		if strings.Contains(out, oldTok) {
			// 目标名里存在原片段，直接替换成新片段。
			out = strings.ReplaceAll(out, oldTok, newTok)
			continue
		}
		// 目标名里没有原片段：用替换后相对原片段「新增的部分」定位插入。
		if extra := addedPart(oldTok, newTok); extra != "" && !strings.Contains(out, extra) {
			out = insertNearToken(out, extra, oldTok, newTok, srcParts, newParts, i)
		}
	}
	return out
}

// addedPart 返回 newTok 相对 oldTok 新增的片段（按点号/结构符切分后多出来的 token）。
//
// 例：oldTok="1080p.ADE"、newTok="1080p.x265.ADE" → "x265"
//
//	oldTok="1080p.ADE"、newTok="1080p.x265.7³ACG" → 非子集，返回 ""
func addedPart(oldTok, newTok string) string {
	if oldTok == "" || newTok == "" || oldTok == newTok {
		return ""
	}
	// 若两者只差一段连续文本（如 简繁内封→简繁日内封），直接用该差异段，
	// 比按 token 求差更精确。
	if prefix, suffix, midOld, midNew := diffSegment(oldTok, newTok); midNew != "" && midOld != "" {
		_ = prefix
		_ = suffix
		return midNew
	}
	oldSet := map[string]struct{}{}
	for _, t := range splitTokens(oldTok) {
		oldSet[t] = struct{}{}
	}
	var extra []string
	for _, t := range splitTokens(newTok) {
		if _, ok := oldSet[t]; !ok {
			extra = append(extra, t)
		}
	}
	if len(extra) == 0 {
		return ""
	}
	return strings.Join(extra, ".")
}

// diffSemantic 求两个字符串的差异段，段落边界优先落在结构符上。
//
// 先按整串求公共前后缀（用于 简繁内封 → 简繁日内封 这类纯插入），
// 若两侧差异段互不为子串且能在结构符（`.` 与 `@`）处对齐出更宽的差异，
// 则改用在结构符边界处对齐的结果——这样 MAX@Cr@ADWeb → Cr@ADWeb 会得到
// oldMid="1080p.MAX@"、newMid="1080p."，而不是被公共后缀 "Cr@ADWeb" 误导成
// 只删一个 "MAX@"。
func diffSegment(a, b string) (prefix, suffix, midA, midB string) {
	return diffAt(a, b, runeCommonPrefix(a, b), runeCommonSuffix(a, b))
}

// diffSemantic 与 diffSegment 同义，供 graftSpan 使用可读的命名。
func diffSemantic(a, b string) (prefix, suffix, midA, midB string) {
	p, s, ma, mb := diffSegment(a, b)
	if ma == "" && mb == "" {
		return p, s, ma, mb
	}
	// 原始差异段里含结构符时（说明差异跨越了片段边界），改在结构符处对齐，
	// 避免公共后缀把「删掉一整段」误判成「删掉一小截」。
	if containsSep(ma) || containsSep(mb) {
		if ai, bi, ok := alignAtSeparator(a, b); ok {
			pa, sa, maa, mba := diffAt(a, b, ai, bi)
			if maa != "" || mba != "" {
				return pa, sa, maa, mba
			}
		}
	}
	return p, s, ma, mb
}

func containsSep(s string) bool {
	for _, r := range s {
		if isSepRune(r) {
			return true
		}
	}
	return false
}

// diffAt 按给定的公共前缀长度 ai、公共后缀长度 bi 切出差异段。
func diffAt(a, b string, ai, bi int) (prefix, suffix, midA, midB string) {
	ra, rb := []rune(a), []rune(b)
	if ai < 0 {
		ai = 0
	}
	if bi < 0 {
		bi = 0
	}
	if ai+bi > len(ra) || ai+bi > len(rb) {
		return "", "", "", ""
	}
	prefix = string(ra[:ai])
	suffix = string(ra[len(ra)-bi:])
	midA = string(ra[ai : len(ra)-bi])
	midB = string(rb[ai : len(rb)-bi])
	return prefix, suffix, midA, midB
}

func runeCommonPrefix(a, b string) int {
	ra, rb := []rune(a), []rune(b)
	i := 0
	for i < len(ra) && i < len(rb) && ra[i] == rb[i] {
		i++
	}
	return i
}

func runeCommonSuffix(a, b string) int {
	ra, rb := []rune(a), []rune(b)
	j := 0
	for j < len(ra) && j < len(rb) && ra[len(ra)-1-j] == rb[len(rb)-1-j] {
		j++
	}
	return j
}

// runeCommonSuffixAt 计算可安全使用的公共后缀长度：不超过 pre。
// 公共前缀与公共后缀在 a 侧最多只能重叠到 pre 处。
func runeCommonSuffixAt(a, b string, pre int) int {
	ra, rb := []rune(a), []rune(b)
	j := 0
	for j < len(ra)-pre && j < len(rb) && ra[len(ra)-1-j] == rb[len(rb)-1-j] {
		j++
	}
	return j
}

func isSepRune(r rune) bool {
	return r == '.' || r == '@' || r == '-' || r == '_'
}

// diffReplace 把「差异段」搬到目标名上。
//
//	oldMid 非空、目标名含 oldMid      → 整段换成 newMid（可能为空 = 删掉该段）
//	oldMid 非空、目标名不含 oldMid    → 用 oldMid 里的实义 token（如 MAX）定位，
//	                                  替换成 newMid 里对应的实义 token（可能为空）
//	oldMid 为空、newMid 非空          → 纯插入，由 diffInsert 处理
func diffReplace(target, oldMid, newMid string) (string, bool) {
	if oldMid == "" || target == "" {
		return "", false
	}
	if strings.Contains(target, oldMid) {
		return strings.ReplaceAll(target, oldMid, newMid), true
	}
	// 目标名里只有差异段的一部分：逐个实义 token 对齐替换。
	oldToks := semanticTokens(oldMid)
	newToks := semanticTokens(newMid)
	for i, tok := range oldToks {
		if !strings.Contains(target, tok) {
			continue
		}
		repl := ""
		if i < len(newToks) {
			repl = newToks[i]
		}
		if tok == repl {
			continue
		}
		if repl == "" {
			// 删除该 token 及其后面的分隔符，避免留下 "1080p..mkv"。
			if out, ok := dropToken(target, tok); ok {
				return out, true
			}
			continue
		}
		return strings.Replace(target, tok, repl, 1), true
	}
	return "", false
}

// diffInsert 处理「oldMid 为空、newMid 非空」的纯插入。
//
// 例：1080p.简繁内封.* → 1080p.简繁日内封.* 只多一个「日」。插入点在 oldText 的
// 公共前缀末端，定位到含该端点的 token（简繁内封），在该 token 内的对应偏移处插入。
func diffInsert(target, oldMid, newMid, oldText, newText string) (string, bool) {
	if oldMid != "" || newMid == "" || strings.Contains(target, newMid) {
		return "", false
	}
	pre := runeCommonPrefix(oldText, newText)
	if pre <= 0 {
		return "", false
	}
	// 公共前缀的最后一个字符必在某个 token 内：找出该 token 与其内部偏移。
	head := []rune(oldText)
	segStart := pre - 1
	for segStart >= 0 && !isSepRune(head[segStart]) {
		segStart--
	}
	segStart++
	tok := string(head[segStart:pre])
	if tok == "" || !strings.Contains(target, tok) {
		return "", false
	}
	return strings.Replace(target, tok, tok+newMid, 1), true
}

// semanticTokens 取差异段里的实义 token（去掉纯分隔符残留）。
func semanticTokens(s string) []string {
	var out []string
	for _, t := range splitTokens(s) {
		t = strings.Trim(t, ".@-_ ")
		if t != "" {
			out = append(out, t)
		}
	}
	return out
}

// dropToken 从目标名里删掉一个 token 及紧随其后的一个分隔符。
func dropToken(target, tok string) (string, bool) {
	idx := strings.Index(target, tok)
	if idx < 0 {
		return "", false
	}
	end := idx + len(tok)
	// 优先吞掉后面的分隔符；没有则吞掉前面的。
	if end < len(target) && (target[end] == '.' || target[end] == '@') {
		end++
	} else if idx > 0 && (target[idx-1] == '.' || target[idx-1] == '@') {
		idx--
	}
	return target[:idx] + target[end:], true
}

// insertAfterToken 把 extra 接到 tok 里「与 oldText 结构对齐」的位置上。
//
// 旧表的语义是「在某片段后面补内容」，所以直接拼在 token 尾部即可。
func insertAfterToken(tok, extra, oldText string) string {
	return tok + extra
}

func runeIndex(hay []rune, needle []rune) int {
	if len(needle) == 0 {
		return 0
	}
	for i := 0; i+len(needle) <= len(hay); i++ {
		match := true
		for k := range needle {
			if hay[i+k] != needle[k] {
				match = false
				break
			}
		}
		if match {
			return i
		}
	}
	return -1
}

// alignAtSeparator 在结构符（`.` `@` `-` `_`）处寻找一对差异边界。
//
// 从公共前缀之后开始，逐个尝试 a 侧的结构符位置：把 a[pos:] 整个当成「a 侧差异
// 起点」，去 b 里找同一段后缀的落点，得到 b 侧差异起点。取「a 侧差异段最长」的
// 那一对，这样 MAX@Cr@ADWeb → Cr@ADWeb 会得到 a[pos:] 从 ".Cr@ADWeb" 开始（即
// a 侧差异段 "1080p.MAX"），而不是被公共后缀切成 "MAX@"。
func alignAtSeparator(a, b string) (ai, bi int, ok bool) {
	ra, rb := []rune(a), []rune(b)
	pre := runeCommonPrefix(a, b)
	bestA, bestB := -1, -1
	for pos := pre; pos < len(ra); pos++ {
		if !isSepRune(ra[pos]) {
			continue
		}
		tail := ra[pos:]
		idx := runeIndex(rb, tail)
		if idx <= 0 {
			continue
		}
		// 要求 a 侧差异段含实质字符（不能只剩分隔符）。
		if strings.Trim(string(ra[pre:pos]), ".@-_ ") == "" {
			continue
		}
		// 越长越好：pos 越小，a 侧差异段越长。
		if bestA < 0 || pos < bestA {
			bestA, bestB = pos, idx
		}
	}
	if bestA < 0 || bestB < 0 {
		return 0, 0, false
	}
	return bestA, bestB, true
}

// insertNearToken 把 value 插到目标名里「原片段锚点」之后。
//
// 锚点优先取 oldTok 自身的第一个 token（如 1080p.ADE 的 1080p），因为旧表的规则
// 语义就是「在这个片段后面补内容」；目标名里找不到该锚点时，才退到左右邻接片段，
// 最后兜底挂在分辨率 token 后或扩展名之前。
func insertNearToken(target, value, oldTok, newTok string, srcParts, newParts []string, idx int) string {
	if strings.TrimSpace(value) == "" || strings.Contains(target, value) {
		return target
	}
	// 1) 原片段自身的锚点 token：oldTok 里出现、且 newTok 保留的第一个 token。
	oldToks := splitTokens(oldTok)
	newToks := splitTokens(newTok)
	for _, anchor := range oldToks {
		if anchor == "" || !containsToken(newToks, anchor) {
			continue
		}
		if strings.Contains(target, anchor) {
			return strings.Replace(target, anchor, anchor+"."+value, 1)
		}
	}
	// 左右邻接原片段作为锚点。
	for j := idx - 1; j >= 0; j-- {
		if t := srcParts[j]; t != "" && t != newParts[j] && strings.Contains(target, t) {
			return strings.Replace(target, t, t+"."+value, 1)
		}
		if t := srcParts[j]; t != "" && strings.Contains(target, t) {
			return strings.Replace(target, t, t+"."+value, 1)
		}
	}
	for j := idx + 1; j < len(srcParts) && j < len(newParts); j++ {
		if t := srcParts[j]; t != "" && strings.Contains(target, t) {
			return strings.Replace(target, t, value+"."+t, 1)
		}
	}
	// 最终兜底：挂在分辨率后面，否则插在扩展名之前。
	for _, res := range []string{"2160p", "1080p", "1080P", "720p", "720P", "480p", "4K"} {
		if strings.Contains(target, res) {
			return strings.Replace(target, res, res+"."+value, 1)
		}
	}
	stem, ext := splitExt(target)
	if stem == "" {
		return target
	}
	return stem + "." + value + ext
}

// containsToken 判断 tokens 是否包含 want（区分大小写的精确比较）。
func containsToken(tokens []string, want string) bool {
	for _, t := range tokens {
		if t == want {
			return true
		}
	}
	return false
}

// mergeExtraTokens 处理「规则让源文件名片段数变化」的情况：把多出来的片段并入目标名。
func mergeExtraTokens(target string, srcParts, newParts []string) string {
	oldSet := map[string]struct{}{}
	for _, t := range srcParts {
		oldSet[strings.ToLower(t)] = struct{}{}
	}
	out := target
	for _, t := range newParts {
		if t == "" {
			continue
		}
		if _, ok := oldSet[strings.ToLower(t)]; ok {
			continue
		}
		if strings.Contains(out, t) {
			continue
		}
		stem, ext := splitExt(out)
		anchor := ""
		for _, tok := range srcParts {
			if tok != "" && strings.Contains(out, tok) {
				anchor = tok
				break
			}
		}
		if anchor != "" {
			out = strings.Replace(out, anchor, anchor+"."+t, 1)
			continue
		}
		if stem == "" {
			continue
		}
		out = stem + "." + t + ext
	}
	return out
}

// splitTokens 按点号/结构符切分文件名末段，去掉扩展名。
func splitTokens(name string) []string {
	base := name
	if stem, ext := splitExt(base); ext != "" {
		base = stem
	}
	fields := strings.FieldsFunc(base, func(r rune) bool {
		return r == '.' || r == '@'
	})
	out := make([]string, 0, len(fields))
	for _, s := range fields {
		if s != "" {
			out = append(out, s)
		}
	}
	return out
}

// splitExt 拆出主名与扩展名（含点）。
func splitExt(name string) (string, string) {
	idx := strings.LastIndex(name, ".")
	if idx <= 0 {
		return name, ""
	}
	ext := name[idx:]
	if len(ext) > 6 || strings.ContainsAny(ext, "/\\") {
		return name, ""
	}
	return name[:idx], ext
}

// RewriteRelPath 只改写相对路径的最后一段（文件名），目录层级保持宿主模板结果不变。
//
// srcOrig 是整理源文件名（parsed.org_string，可含扩展名），用于承接模板输出里不存在
// 的原文件名片段。返回 changed 为 false 表示无改动，宿主沿用上一跳结果。
func RewriteRelPath(relPath, srcOrig string, companions []string, rules []Regexp, cfg Config) (string, []string, bool) {
	if len(rules) == 0 {
		return relPath, nil, false
	}
	srcBase := srcOrig
	if srcBase != "" {
		_, srcBase = SplitRelPath(srcBase)
	}

	dir, base := SplitRelPath(relPath)
	newBase := RewriteName(base, srcBase, rules)

	// 旧 SmartRename 作用在完整渲染串上，`/` 只是普通字符；Neo-Go 的相对路径带目录层级，
	// 若规则的模式只存在于目录段（如 `命运/外典`），只改末段会漏掉。这里补一条整路径通道：
	// 规则在「目录 + 末段」整体上能命中，但单独末段命中不了时，允许改写目录段。
	if len(rules) > 0 && dir != "" {
		full := dir + base
		if rewritten := RewriteName(full, srcBase, rules); rewritten != full && !strings.HasSuffix(rewritten, "/") {
			if nd, nb := SplitRelPath(rewritten); nb != "" {
				dir, newBase = nd, nb
			}
		}
	}

	var newCompanions []string
	if cfg.ApplyToCompanions {
		for i, c := range companions {
			_, cBase := SplitRelPath(c)
			rewritten := RewriteName(cBase, srcBase, rules)
			if rewritten == cBase {
				continue
			}
			if newCompanions == nil {
				newCompanions = append([]string(nil), companions...)
			}
			if strings.HasPrefix(c, dir) {
				newCompanions[i] = JoinRelPath(dir, rewritten)
			} else {
				newCompanions[i] = rewritten
			}
		}
	}

	if newBase == base && newCompanions == nil {
		return relPath, nil, false
	}
	return JoinRelPath(dir, newBase), newCompanions, true
}

// SplitRelPath 拆出目录前缀（含结尾 /）与文件名；无目录时 dir 为空。
func SplitRelPath(p string) (string, string) {
	norm := strings.ReplaceAll(p, "\\", "/")
	if idx := strings.LastIndex(norm, "/"); idx >= 0 {
		return norm[:idx+1], norm[idx+1:]
	}
	return "", norm
}

// JoinRelPath 拼回相对路径。
func JoinRelPath(dir, base string) string { return dir + base }
