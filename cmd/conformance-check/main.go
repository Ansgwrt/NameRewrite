// Command conformance-check 用上游 pkg/pluginsdk/conformance 对当前插件目录做
// Plugin API v1 一致性验收：清单校验 → 核心版本兼容 → 二进制与前端资产存在性 →
// 真实拉起插件进程 → /_internal/health 握手 → 错误 token 401 → /_internal/init →
// /_internal/ui-schema → stdin EOF 退出。
//
// 用法：
//
//	CGO_ENABLED=0 go build -o namerewrite . && go run ./cmd/conformance-check -dir .
//
// 只做静态检查（不拉起进程，Windows 也能跑）：
//
//	go run ./cmd/conformance-check -dir . -skip-process
//
// 退出码：0 全过 / 1 有验收项失败 / 2 运行器自身出错。
package main

import (
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"os"
	"time"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk/conformance"
)

func main() {
	dir := flag.String("dir", ".", "插件目录（含 manifest.yaml 与二进制）")
	core := flag.String("core", "v2.0.0-go", "用于校验 min/max_core_version 的核心版本")
	skipProcess := flag.Bool("skip-process", false, "只做静态检查，不拉起插件进程")
	timeout := flag.Duration("timeout", 12*time.Second, "插件启动与握手等待上限")
	asJSON := flag.Bool("json", false, "以 JSON 输出完整报告")
	flag.Parse()

	report, err := conformance.Run(context.Background(), *dir, conformance.Options{
		CoreVersion:  *core,
		StartTimeout: *timeout,
		SkipProcess:  *skipProcess,
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "conformance 运行失败: %v\n", err)
		os.Exit(2)
	}

	if *asJSON {
		enc := json.NewEncoder(os.Stdout)
		enc.SetIndent("", "  ")
		_ = enc.Encode(report)
		if !report.Passed {
			os.Exit(1)
		}
		return
	}

	for _, c := range report.Checks {
		status := "PASS"
		switch {
		case c.Skipped:
			status = "SKIP"
		case !c.Passed:
			status = "FAIL"
		}
		fmt.Printf("[%s] %-24s %6dms  %s\n", status, c.Name, c.ElapsedMS, c.Message)
	}

	if len(report.PermissionRisks) > 0 {
		fmt.Println("\n--- 权限风险 ---")
		for _, p := range report.PermissionRisks {
			risk := p.RiskLevel
			if p.HighRisk {
				risk += "/高危"
			}
			fmt.Printf("  %-22s %-10s %s\n", p.Permission, risk, p.Label)
		}
	}

	if report.Manifest != nil {
		fmt.Printf("\n清单: id=%s version=%s api_version=%d mount_protocol=%s\n",
			report.Manifest.ID, report.Manifest.Version,
			report.Manifest.APIVersion, report.Manifest.UI.MountProtocol)
	}

	if !report.Passed {
		fmt.Println("\nRESULT: FAILED")
		os.Exit(1)
	}
	fmt.Println("\nRESULT: PASSED")
}
