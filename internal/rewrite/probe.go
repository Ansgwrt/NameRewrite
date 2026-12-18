// Package rewrite 的离线自检驱动器：New 返回一个与插件行为等价的最小实现，
// 供 verify 程序走一遍真实的 OnTransferRename 分支，不需要起进程或 UDS。
//
// 协议说明（v1.0.3 起）：宿主派发的同步 Hook 是 POST /_internal/hook/transfer-rename，
// 入参为 TransferRenameRequest{template_string, rename_dict, render_str, updated, updated_str, ...}，
// 出参为 TransferRenameResponse{updated, updated_str, source, rename_dict}。
// 因此本包不再使用 rel_path/allow/companions 那套旧 DTO，而是把宿主字段映射回内部语义。
package rewrite

import (
	"context"
	"strings"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk"
)

// Probe 是插件 OnTransferRename 的等价实现（不含 host/config 持久化）。
type Probe struct {
	cfg   Config
	rules []compiledRule
}

// New 构造一个离线探针。
func New(cfg Config, rules []compiledRule) *Probe {
	return &Probe{cfg: cfg, rules: rules}
}

// OnTransferRename 与 NameRewritePlugin.OnTransferRename 保持同一判断顺序与返回语义。
func (p *Probe) OnTransferRename(_ context.Context, req pluginsdk.TransferRenameRequest) (pluginsdk.TransferRenameResponse, error) {
	if !p.cfg.Enabled {
		return pluginsdk.TransferRenameResponse{}, nil
	}
	if !p.cfg.Matches(req.MediaType, req.Category) {
		return pluginsdk.TransferRenameResponse{}, nil
	}
	relPath := TargetRelPath(req)
	if relPath == "" {
		return pluginsdk.TransferRenameResponse{}, nil
	}
	srcOrig := SourceName(req.RenameDict)
	rules := WithVars(p.rules, req.RenameDict)
	newPath, _, changed := RewriteRelPath(relPath, srcOrig, nil, rules, p.cfg)
	if !changed {
		return pluginsdk.TransferRenameResponse{}, nil
	}
	return pluginsdk.TransferRenameResponse{Updated: true, UpdatedStr: newPath, Source: PluginID}, nil
}

// TargetRelPath 从宿主入参里取「当前目标相对路径」：首跳取 render_str，
// 链式调用取上游插件写入的 updated_str。
func TargetRelPath(req pluginsdk.TransferRenameRequest) string {
	if req.Updated {
		if s := strings.TrimSpace(req.UpdatedStr); s != "" {
			return s
		}
	}
	return strings.TrimSpace(req.RenderStr)
}

// SourceName 从 rename_dict 里取整理源文件名，作为「原文件名探针」（等价于旧版的
// parsed.org_string）。候选键按可靠度排序：
//
//   - org_string / orgString：带扩展名的完整源文件名（旧协议语义，规则锚点最精确）；
//   - wordRewrittenName：自定义识别词改写后、已去目录去扩展名的清洗名（v1.0.4+ 宿主提供）。
//
// 三者都不存在时返回空串，表示宿主本次没给源名，规则只作用于目标名。
func SourceName(dict map[string]any) string {
	if dict == nil {
		return ""
	}
	for _, key := range []string{"org_string", "orgString", "wordRewrittenName"} {
		raw, ok := dict[key]
		if !ok {
			continue
		}
		s, isStr := raw.(string)
		if !isStr {
			continue
		}
		if s = strings.TrimSpace(s); s != "" {
			return s
		}
	}
	return ""
}
