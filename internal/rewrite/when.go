package rewrite

import (
	"regexp"
	"strings"
)

// whenMatcher 是 Rule.When 编译后的适用条件。
//
// 条件存在的意义：同一套通用规则里，个别剧集需要额外差异（例如只有多音轨的版本
// 才在文件名末尾补 .2Audio/.3Audio）。把差异写成「条件 + 通用替换」，就不用为
// 每一部剧复制一整条规则，也不会污染其他文件。
//
// 多个条件用 && 连接，全部满足才应用。最典型的组合是「源名有 2Audio 且目标名
// 还没有 Remux」—— 前者决定加不加标记，后者保证重复执行时不会越加越多。
type whenMatcher struct {
	clauses []whenClause
}

type whenClause struct {
	re  *regexp.Regexp
	on  uint8 // 1=只看源文件名 2=只看目标名 3=两者任一命中
	neg bool
}

const (
	whenOnSource uint8 = 1
	whenOnTarget uint8 = 2
)

// compileWhen 解析条件表达式；空表达式返回 nil，表示无条件应用。
//
// 支持的写法：
//
//	""                 无条件
//	"2Audio"           源名或目标名任一含 2Audio
//	"src:2Audio"       仅看源文件名
//	"dst:1080p"        仅看目标名
//	"!src:2Audio"      源名不含 2Audio（源名为空也算「不含」，因此会生效）
//	"src:^\[ADE\]"     正则语法，与 pattern 相同（Go RE2）
//	"src:2Audio && !dst:Remux"  两个条件同时成立
func compileWhen(spec string) (*whenMatcher, error) {
	spec = strings.TrimSpace(spec)
	if spec == "" {
		return nil, nil
	}
	w := &whenMatcher{}
	for _, part := range strings.Split(spec, "&&") {
		c, err := compileWhenClause(part)
		if err != nil {
			return nil, err
		}
		w.clauses = append(w.clauses, c)
	}
	return w, nil
}

func compileWhenClause(spec string) (whenClause, error) {
	c := whenClause{on: whenOnSource | whenOnTarget}
	spec = strings.TrimSpace(spec)
	if strings.HasPrefix(spec, "!") {
		c.neg = true
		spec = strings.TrimSpace(strings.TrimPrefix(spec, "!"))
	}
	switch {
	case strings.HasPrefix(spec, "src:"):
		c.on = whenOnSource
		spec = spec[len("src:"):]
	case strings.HasPrefix(spec, "dst:"):
		c.on = whenOnTarget
		spec = spec[len("dst:"):]
	}
	spec = strings.TrimSpace(spec)
	if spec == "" {
		return c, errEmptyWhen
	}
	re, err := regexp.Compile(spec)
	if err != nil {
		return c, err
	}
	c.re = re
	return c, nil
}

type whenError string

func (e whenError) Error() string { return string(e) }

const errEmptyWhen = whenError("适用条件为空")

// match 判断本条规则在当前上下文中是否适用。
// target 是当前目标名（可能已被前序规则改写），src 取原始源文件名，避免
// 「前一条规则删掉了 2Audio，后面条件就再也命中不了」这种链式副作用。
func (w *whenMatcher) match(target, src string) bool {
	if w == nil || len(w.clauses) == 0 {
		return true
	}
	for _, c := range w.clauses {
		if !c.match(target, src) {
			return false
		}
	}
	return true
}

func (c whenClause) match(target, src string) bool {
	if c.re == nil {
		return true
	}
	hit := false
	if c.on&whenOnSource != 0 && src != "" && c.re.MatchString(src) {
		hit = true
	}
	if !hit && c.on&whenOnTarget != 0 && c.re.MatchString(target) {
		hit = true
	}
	if c.neg {
		return !hit
	}
	return hit
}
