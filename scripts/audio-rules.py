#!/usr/bin/env python3
"""NameRewrite 音轨标记规则：体检 / 修复（幂等，可重复执行）。

背景：ADE / 7³ACG 压制组的 2Audio、3Audio 标记要在「1080p.x265.2Audio.ADE」这个
位置——编码之后、压制组之前。历史上这组规则被存成过 plain（字面匹配正则串，
永不命中）、replacement 带尾随空格、条件写成 `!dst:2Audio`（源名本身含 2Audio
时首次就把自己锁死）等形态，导致音轨标记一直不落地。

本脚本按 pattern 形态（而不是下标）识别规则，所以插入位置变了也不会误伤。

用法：
    python3 audio-rules.py --check     # 只体检，退出码 0=正常 1=需要修复
    python3 audio-rules.py --apply     # 修复（会先备份到 /tmp）

环境变量：MP_API（默认 http://127.0.0.1:3333）、MP_TOKEN
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

API = os.environ.get("MP_API", "http://127.0.0.1:3333")
TOKEN = os.environ.get("MP_TOKEN", "H6KpQhxTCUZq4WAw")
BASE = API + "/api/v1/plugin/proxy/NameRewrite"

ADE = "ADE|7\u00b3ACG"  # 7³ACG
GROUP = r"(1080p|2160p)\.(%s)" % ADE


def req(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode() if body is not None else None
    r = urllib.request.Request(
        BASE + path,
        data=data,
        method=method,
        headers={"X-API-KEY": TOKEN, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(r, timeout=30) as resp:
            raw = resp.read()
            return resp.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:600]


WANTED = [
    {
        "enabled": True,
        "kind": "regex",
        "pattern": GROUP,
        "replacement": "${1}.x265.${2}",
        "note": "压制组补 x265",
    },
    {
        "enabled": True,
        "kind": "regex",
        "pattern": r"(1080p|2160p)\.(x265)\.(%s)" % ADE,
        "replacement": "${1}.${2}.2Audio.${3}",
        "when": r"src:2Audio && !dst:(1080p|2160p)\.x265\.2Audio",
        "note": "2Audio 落编码后",
    },
    {
        "enabled": True,
        "kind": "regex",
        "pattern": GROUP,
        "replacement": "${1}.2Audio.${2}",
        "when": r"src:2Audio && !dst:(1080p|2160p)\.2Audio",
        "note": "2Audio 无编码版",
    },
    {
        "enabled": True,
        "kind": "regex",
        "pattern": r"(1080p|2160p)\.(x265)\.(%s)" % ADE,
        "replacement": "${1}.${2}.3Audio.${3}",
        "when": r"src:3Audio && !dst:(1080p|2160p)\.x265\.3Audio",
        "note": "3Audio 落编码后",
    },
    {
        "enabled": True,
        "kind": "regex",
        "pattern": GROUP,
        "replacement": "${1}.3Audio.${2}",
        "when": r"src:3Audio && !dst:(1080p|2160p)\.3Audio",
        "note": "3Audio 无编码版",
    },
    {
        "enabled": True,
        "kind": "regex",
        "pattern": "AnimeF@ADE",
        "replacement": "Remux.2Audio.AnimeF@ADE",
        "when": "src:2Audio && !dst:Remux",
        "note": "AnimeF 2Audio",
    },
    {
        "enabled": True,
        "kind": "regex",
        "pattern": "AnimeF@ADE",
        "replacement": "Remux.3Audio.AnimeF@ADE",
        "when": "src:3Audio && !dst:Remux",
        "note": "AnimeF 3Audio",
    },
]

# 这些形态一律视为「历史残留」，修复时整条删掉
LEGACY_PATTERNS = {
    r"\.(%s)(\.[A-Za-z0-9]{2,4})?$" % ADE,  # plain 单条合并版
    "AnimeF@ADE",  # 只有 replacement 带尾随空格时才删，见 is_legacy
}


def is_legacy(r):
    """只针对音轨相关规则：别的规则即使带尾随空格也不要动用户的。"""
    pat = r.get("pattern") or ""
    rep = r.get("replacement") or ""
    if "ADE" not in pat and "AnimeF" not in pat and "\u00b3ACG" not in pat:
        return False
    if pat in LEGACY_PATTERNS and r.get("kind") == "plain":
        return True
    if pat == GROUP and r.get("kind") == "plain":
        return True  # 字面匹配正则串，永不命中
    if rep.endswith(" ") and ("Audio" in rep or "Remux" in rep):
        return True  # 尾随空格会让输出多一个空格
    return False


def wanted_signature(r):
    return (
        r.get("kind"),
        r.get("pattern"),
        (r.get("replacement") or "").rstrip(),
        (r.get("when") or "").strip(),
    )


def main():
    mode = "--apply" if "--apply" in sys.argv else "--check"

    code, payload = req("GET", "/config")
    if code != 200:
        print("读取配置失败: %s %s" % (code, payload))
        return 2
    cfg = payload.get("data") or {}
    rules = cfg.get("rules") or []

    have = {wanted_signature(r) for r in rules}
    missing = [w for w in WANTED if wanted_signature(w) not in have]
    legacy = [r for r in rules if is_legacy(r)]

    print("总规则 %d 条；缺失规范规则 %d 条；历史残留 %d 条" % (len(rules), len(missing), len(legacy)))
    for w in missing:
        print("  缺失: %s => %s  when=%s" % (w["pattern"], w["replacement"], w.get("when")))
    for r in legacy:
        print("  残留: [%s] %r => %r" % (r.get("kind"), r.get("pattern"), r.get("replacement")))

    if not missing and not legacy:
        print("OK 音轨规则处于规范形态")
        return 0
    if mode == "--check":
        return 1

    stamp = int(time.time())
    dump = "/tmp/nr-cfg-before-audio-fix-%d.json" % stamp
    with open(dump, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
    print("已备份当前配置 → %s" % dump)

    kept = [r for r in rules if not is_legacy(r)]
    # 新规则插在第一条压制组补 x265 规则的位置，保持「编码归一 → 音轨」的先后
    idx = next(
        (i for i, r in enumerate(kept) if (r.get("pattern") or "") == GROUP),
        None,
    )
    if idx is None:
        idx = 0
    kept = [r for r in kept if (r.get("pattern") or "") != GROUP]
    idx = min(idx, len(kept))
    out = kept[:idx] + WANTED + kept[idx:]

    body = {
        "enabled": cfg.get("enabled", True),
        "media_types": cfg.get("media_types", ["tv", "movie"]),
        "categories": cfg.get("categories", []),
        "apply_to_companions": cfg.get("apply_to_companions", True),
        "rules": out,
    }
    code, res = req("POST", "/config", body)
    if code != 200 or not res.get("success"):
        print("写入失败: %s %s" % (code, res))
        return 2
    c2, st = req("GET", "/stats")
    print("写入成功；stats=%s" % st.get("data"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
