package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk"
	"github.com/Ansgwrt/NameRewrite/internal/rewrite"
)

// sample 一组「宿主模板输出 + 整理源文件名」的对照样例。
//
// target 是 transfer/name 实际渲染出的目标相对路径，src 是 parsed.org_string
// （原文件名），两者一起喂给 RewriteName 才是真实链路。
type sample struct {
	name   string
	target string
	src    string
}

func main() {
	path := "namerewrite_rules_final.json"
	if len(os.Args) > 1 {
		path = os.Args[1]
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		fmt.Println("读取规则失败:", err)
		os.Exit(1)
	}
	var m map[string]any
	if err := json.Unmarshal(raw, &m); err != nil {
		fmt.Println("解析规则失败:", err)
		os.Exit(1)
	}
	cfg := rewrite.MergeConfig(rewrite.DefaultConfig(), m)
	if err := cfg.Validate(); err != nil {
		fmt.Println("规则校验失败:", err)
		os.Exit(1)
	}
	rules := rewrite.CompileRules(cfg.Rules)
	fmt.Printf("已加载 %d 条规则（编译后 %d 条生效）\n\n", len(cfg.Rules), len(rules))

	samples := []sample{
		{
			"ADE 补编码",
			"葬送的芙莉莲 (2023)/Season 1/葬送的芙莉莲 S01E28 1080p.mkv",
			"Sousou.no.Frieren.S01E28.2023.1080p.ADE.mkv",
		},
		{
			"7³ACG 补编码",
			"葬送的芙莉莲 (2023)/Season 1/葬送的芙莉莲 S01E28 1080p.mkv",
			"Sousou.no.Frieren.S01E28.2023.1080p.7³ACG.mkv",
		},
		{
			"简繁内封→日内封(smzase)",
			"The TV Show (2009)/Season 1/The TV Show S01E01 1080p.简繁内封.LoliHouse.mkv",
			"V.Show.S01E01.1080p.简繁内封.smzase&LoliHouse.mkv",
		},
		{
			"冰之城墙正则",
			"冰之城墙 (2026)/Season 2/冰之城墙 S02E15 1080p.简繁内封.LoliHouse.mkv",
			"Koori.no.Jouheki.S02E15.1080p.简繁内封.SweetSub&LoliHouse.mkv",
		},
		{
			"MAX@Cr@ADWeb",
			"某番 (2024)/Season 1/某番 S01E01 1080p.MAX@Cr.mkv",
			"Y.Show.1080p.MAX@Cr@ADWeb.mkv",
		},
		{
			"朱音落语",
			"朱音落语 (2026)/Season 1/朱音落语 S01E05 1080p.mkv",
			"朱音落语.S01E05.1080p.mkv",
		},
		{
			"命运/外典（目录段命中）",
			"测试番剧 (2024)/Season 1/测试番剧 S01E01 1080p.命运/外典.mkv",
			"测试番剧 S01E01 1080p.命运/外典.mkv",
		},
		{
			"无匹配",
			"葬送的芙莉莲 (2023)/Season 1/葬送的芙莉莲 S01E28 1080p.mkv",
			"Sousou.no.Frieren.S01E28.2023.1080p.mkv",
		},
	}

	hits := 0
	for _, s := range samples {
		got, _, changed := rewrite.RewriteRelPath(s.target, s.src, nil, rules, cfg)
		if changed {
			hits++
			fmt.Printf("[命中] %s\n  前: %s\n  后: %s\n\n", s.name, s.target, got)
		} else {
			fmt.Printf("[未命中] %s\n  %s\n\n", s.name, s.target)
		}
	}
	fmt.Printf("样例 %d 条，命中 %d 条\n", len(samples), hits)

	comp := []string{"冰之城墙 (2026)/Season 2/冰之城墙 S02E15 1080p.简繁内封.SweetSub&LoliHouse.zh.ass"}
	_, comps, _ := rewrite.RewriteRelPath(
		"冰之城墙 (2026)/Season 2/冰之城墙 S02E15 1080p.简繁内封.SweetSub&LoliHouse.mkv",
		"Koori.no.Jouheki.S02E15.1080p.简繁内封.SweetSub&LoliHouse.mkv",
		comp, rules, cfg)
	if comps != nil {
		fmt.Printf("\n伴生字幕改写: %s\n            -> %s\n", comp[0], comps[0])
	}

	p := rewrite.New(cfg, rules)
	resp, _ := p.OnTransferRename(context.Background(), pluginsdk.TransferRenameRequest{
		RenderStr:  "葬送的芙莉莲 (2023)/Season 1/葬送的芙莉莲 S01E28 1080p.mkv",
		MediaType:  "电视剧",
		Category:   "日番",
		DryRun:     true,
		Stage:      "dry_run",
		RenameDict: map[string]any{"org_string": "Sousou.no.Frieren.S01E28.2023.1080p.ADE.mkv"},
	})
	fmt.Printf("\nOnTransferRename updated=%v source=%q updated_str=%q\n", resp.Updated, resp.Source, resp.UpdatedStr)
}
