import json, urllib.request, urllib.error, time

K = "H6KpQhxTCUZq4WAw"
BASE = "http://127.0.0.1:3333/api/v1/plugin/proxy/NameRewrite"

def req(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode() if body is not None else None
    r = urllib.request.Request(BASE + path, data=data, method=method,
                               headers={"X-API-KEY": K, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=30) as resp:
            return resp.status, json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:600]

# 现网被 trial 覆盖成单条规则，从原始 dump 复原
base = json.load(open("/tmp/cfg.json"))
base = base.get("data") or base
rules = base["rules"]
print("base rules:", len(rules))

head = rules[:5]
tail = rules[9:]
for r in tail:
    rep = r.get("replacement")
    if isinstance(rep, str) and rep != rep.rstrip():
        r["replacement"] = rep.rstrip()

NEW = [
  dict(enabled=True, kind="regex", note="编码归一",
       pattern=r"(1080p|2160p)\.(ADE|7³ACG)",
       replacement="${1}.x265.${2}"),
  dict(enabled=True, kind="regex", note="音轨 2Audio",
       pattern=r"(1080p|2160p)\.(x265)\.(ADE|7³ACG)",
       replacement="${1}.${2}.2Audio.${3}",
       when=r"src:2Audio && !dst:(1080p|2160p)\.x265\.2Audio"),
  dict(enabled=True, kind="regex", note="音轨 2Audio",
       pattern=r"(1080p|2160p)\.(ADE|7³ACG)",
       replacement="${1}.2Audio.${2}",
       when=r"src:2Audio && !dst:(1080p|2160p)\.2Audio"),
  dict(enabled=True, kind="regex", note="音轨 3Audio",
       pattern=r"(1080p|2160p)\.(x265)\.(ADE|7³ACG)",
       replacement="${1}.${2}.3Audio.${3}",
       when=r"src:3Audio && !dst:(1080p|2160p)\.x265\.3Audio"),
  dict(enabled=True, kind="regex", note="音轨 3Audio",
       pattern=r"(1080p|2160p)\.(ADE|7³ACG)",
       replacement="${1}.3Audio.${2}",
       when=r"src:3Audio && !dst:(1080p|2160p)\.3Audio"),
]

cfg = dict(base)
cfg["rules"] = head + NEW + tail
code, res = req("POST", "/config", cfg)
print("POST /config ->", code, json.dumps(res, ensure_ascii=False)[:300] if isinstance(res, dict) else res)
print("total rules:", len(cfg["rules"]))

CASES = [
  ("[ADE] 葬送的芙莉莲 - 01 [1080p].mkv", None),
  ("[ADE] 葬送的芙莉莲 - 01 [1080p][2Audio].mkv", None),
  ("[ADE] 葬送的芙莉莲 - 01 [1080p.3Audio].mkv", None),
  ("[7³ACG] 葬送的芙莉莲 - 01 [1080p][2Audio].mkv", None),
  ("[ADE] 葬送的芙莉莲 - 01 [1080p.x265.2Audio.ADE].mkv", None),
  ("[ADE] 葬送的芙莉莲 - 01 [2160p][3Audio].mkv", None),
]
for src, _ in CASES:
    code, res = req("POST", "/preview", dict(rel_path="/tmp/" + src, source_name=src,
                                            media_type="tv", category="日番"))
    if code == 200:
        d = res.get("data") or res
        print(" %-52s -> %s" % (src, d.get("rel_path") or d))
    else:
        print(" %-52s -> HTTP %s %s" % (src, code, res))
