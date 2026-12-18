package rewrite

import (
	"math"
	"regexp"
	"strconv"
	"strings"
)

// varRefRe 匹配 replacement 里的 {{key}} 变量引用。
//
// 选双花括号而不是 ${key}，是为了和正则捕获组 ${1} / $1 彻底分开：
// 同一条规则里既可能有捕获组，也可能有宿主上下文变量，两种语法不能混。
var varRefRe = regexp.MustCompile(`\{\{\s*([A-Za-z0-9_]+)\s*\}\}`)

// 空变量消元用的三个正则，按「两侧都有点 → 只有尾点 → 只有首点」的顺序执行，
// 保证 `1080p.{{videoCodec}}.ADE` 在 videoCodec 为空时得到 `1080p.ADE`
// 而不是 `1080p..ADE`。文件名里出现 `..` 是刺眼的硬伤，且下游工具会当成异常路径。
var (
	emptyVarBetweenDots = regexp.MustCompile(`\.\{\{\s*([A-Za-z0-9_]+)\s*\}\}\.`)
	emptyVarTrailDot    = regexp.MustCompile(`\.\{\{\s*([A-Za-z0-9_]+)\s*\}\}`)
	emptyVarLeadDot     = regexp.MustCompile(`\{\{\s*([A-Za-z0-9_]+)\s*\}\}\.`)
)

// KnownVars 是宿主任 rename_dict 里可能提供、且对改写有意义的上下文键。
//
// 宿主 BuildRenameContext 在 v1.0.4 起注入 org_string；更早的版本只有前 16 个。
// 未知键一律原样保留，不做任何替换，避免写错变量名时静默吞掉文本。
var KnownVars = []string{
	"org_string",
	"wordRewrittenName",
	"title",
	"en_title",
	"original_title",
	"original_name",
	"year",
	"category",
	"tmdbid",
	"imdbid",
	"doubanid",
	"season",
	"episode",
	"customization",
	"releaseGroup",
	"videoFormat",
	"videoCodec",
	"audioCodec",
	"resourceType",
	"edition",
	"source",
	"name",
	"en_name",
	"fileExt",
}

// ExpandVars 把 s 里的 {{key}} 展开成 dict[key] 的字符串值。
//
// 语义约定：
//   - 未声明的键、nil 值、无法字符串化的复合值，全部原样保留 {{key}}；
//   - 单次扫描，展开结果不会被再次扫描，所以变量值里含 {{...}} 也不会自引用；
//   - escapeDollar 为 true 时把值里的 $ 转义成 $$。正则替换串里 $ 是分组引用语法，
//     宿主上下文（尤其 org_string）一旦带 $ 就会把后续文本当成捕获组吃掉。
func ExpandVars(s string, dict map[string]any, escapeDollar bool) string {
	if s == "" || len(dict) == 0 || !strings.Contains(s, "{{") {
		return s
	}
	s = collapseEmptyVars(s, dict)
	return varRefRe.ReplaceAllStringFunc(s, func(ref string) string {
		m := varRefRe.FindStringSubmatch(ref)
		if len(m) < 2 {
			return ref
		}
		raw, ok := dict[m[1]]
		if !ok || raw == nil {
			return ref
		}
		val, ok := varToString(raw)
		if !ok {
			return ref
		}
		if escapeDollar {
			val = strings.ReplaceAll(val, "$", "$$")
		}
		return val
	})
}

// collapseEmptyVars 把「取值为空的变量」连同相邻的分隔点一起消掉。
//
// 只处理点分隔这一种场景：`1080p.{{code}}.ADE` → `1080p.ADE`。
// 不带点的上下文（如 `S{{season}}E{{episode}}`）保持原样交给 ExpandVars，
// 由它把空值展开成空串，避免误删用户有意的字符。
func collapseEmptyVars(s string, dict map[string]any) string {
	s = emptyVarBetweenDots.ReplaceAllStringFunc(s, func(ref string) string {
		if isEmptyVar(emptyVarBetweenDots, ref, dict) {
			return "."
		}
		return ref
	})
	s = emptyVarTrailDot.ReplaceAllStringFunc(s, func(ref string) string {
		if isEmptyVar(emptyVarTrailDot, ref, dict) {
			return ""
		}
		return ref
	})
	s = emptyVarLeadDot.ReplaceAllStringFunc(s, func(ref string) string {
		if isEmptyVar(emptyVarLeadDot, ref, dict) {
			return ""
		}
		return ref
	})
	return s
}

// isEmptyVar 判断 ref 里引用的变量在 dict 中是否存在且取值为空白。
func isEmptyVar(re *regexp.Regexp, ref string, dict map[string]any) bool {
	m := re.FindStringSubmatch(ref)
	if len(m) < 2 {
		return false
	}
	raw, ok := dict[m[1]]
	if !ok || raw == nil {
		return false
	}
	str, conv := varToString(raw)
	if !conv {
		return false
	}
	return strings.TrimSpace(str) == ""
}

// HasVarRef 判断字符串里是否还残留未展开的变量引用（供 UI 提示与诊断）。
func HasVarRef(s string) bool {
	return strings.Contains(s, "{{") && varRefRe.MatchString(s)
}

// UnresolvedVars 返回 s 里没能展开的变量名（去重，保持出现顺序）。
func UnresolvedVars(s string, dict map[string]any) []string {
	if s == "" {
		return nil
	}
	seen := map[string]bool{}
	var out []string
	for _, m := range varRefRe.FindAllStringSubmatch(s, -1) {
		key := m[1]
		if seen[key] {
			continue
		}
		seen[key] = true
		if dict == nil {
			out = append(out, key)
			continue
		}
		if raw, ok := dict[key]; ok && raw != nil {
			if _, conv := varToString(raw); conv {
				continue
			}
		}
		out = append(out, key)
	}
	return out
}

// varToString 把宿主上下文值转成替换文本；复合类型（切片/字典）不参与展开。
func varToString(raw any) (string, bool) {
	switch v := raw.(type) {
	case string:
		return v, true
	case []byte:
		return string(v), true
	case int:
		return strconv.Itoa(v), true
	case int8:
		return strconv.FormatInt(int64(v), 10), true
	case int16:
		return strconv.FormatInt(int64(v), 10), true
	case int32:
		return strconv.FormatInt(int64(v), 10), true
	case int64:
		return strconv.FormatInt(v, 10), true
	case uint:
		return strconv.FormatUint(uint64(v), 10), true
	case uint64:
		return strconv.FormatUint(v, 10), true
	case float32:
		return formatFloat(float64(v)), true
	case float64:
		return formatFloat(v), true
	case bool:
		if v {
			return "true", true
		}
		return "false", true
	default:
		return "", false
	}
}

// formatFloat 让 2023.0 输出 2023 而不是 2023.000000（JSON 数字统一是 float64）。
func formatFloat(v float64) string {
	if math.IsNaN(v) || math.IsInf(v, 0) {
		return ""
	}
	if v == math.Trunc(v) && math.Abs(v) < 1e15 {
		return strconv.FormatInt(int64(v), 10)
	}
	return strconv.FormatFloat(v, 'f', -1, 64)
}

// WithVars 返回按 dict 展开过 replacement 的规则副本。
//
// 只展开 replacement，不展开 pattern：pattern 是匹配表达式，正则里含 . * + ? 等元字符，
// 把宿主上下文塞进去会直接改变匹配语义，属于不可控行为。需要按上下文匹配时用
// 字面规则的 pattern 自己写死，或在 replacement 里取变量。
//
// regex 规则的变量值额外转义 $，避免 org_string 里的 $ 被当成捕获组引用。
func WithVars(rules []Regexp, dict map[string]any) []Regexp {
	if len(rules) == 0 || len(dict) == 0 {
		return rules
	}
	out := make([]Regexp, 0, len(rules))
	for _, r := range rules {
		nr := r
		if strings.Contains(r.replacement, "{{") {
			nr.replacement = ExpandVars(r.replacement, dict, r.kind != RuleKindPlain)
		}
		out = append(out, nr)
	}
	return out
}
