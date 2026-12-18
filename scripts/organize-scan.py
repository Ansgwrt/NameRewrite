#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""AniUP 目录整理器 —— 补上 moviepilot-neo-go v1.0.5 缺失的「目录监控」。

扫描 MONITOR_DIRS（冒号分隔）下的视频文件，逐个走 /api/v1/transfer/manual 整理。
目标文件已存在则跳过（幂等），可安全地由 cron 反复调用。

环境变量：
  MP_API       默认 http://127.0.0.1:3333
  MP_TOKEN     API 令牌（X-API-KEY）
  MONITOR_DIRS 默认 /QBDL/AniUP，冒号分隔多个
  MIN_AGE_SEC  文件落地后至少静置多少秒才处理，默认 90
  LOG_FILE     默认 /moviepilot/config/logs/organize-scan.log
  STATE_FILE   已处理记录，默认 /moviepilot/config/organize-scan-state.json
  DRY=1        只预演不执行
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime

API = os.environ.get("MP_API", "http://127.0.0.1:3333")
TOKEN = os.environ.get("MP_TOKEN", "")
DIRS = [d for d in os.environ.get("MONITOR_DIRS", "/QBDL/AniUP").split(":") if d.strip()]
MIN_AGE = int(os.environ.get("MIN_AGE_SEC", "90"))
LOG = os.environ.get("LOG_FILE", "/moviepilot/config/logs/organize-scan.log")
STATE = os.environ.get("STATE_FILE", "/moviepilot/config/organize-scan-state.json")
DRY = os.environ.get("DRY", "0") == "1"

VIDEO_EXT = {".mkv", ".mp4", ".ts", ".m2ts", ".avi", ".mov", ".wmv", ".flv",
             ".rmvb", ".webm", ".mpg", ".mpeg", ".iso", ".m4v"}
SKIP_SUFFIX = (".part", ".tmp", ".!qb", ".downloading", ".aria2", ".crdownload")


def log(msg):
    # 只走 stdout：cron 那行已经 `>> LOG 2>&1`，这里再写一次同一文件会让每行出现两遍。
    # 手动调试时自己重定向即可：python3 organize-scan.py >> LOG 2>&1
    line = "%s %s" % (datetime.now().strftime("%Y-%m-%d %H:%M:%S"), msg)
    print(line, flush=True)


def call(path, body, timeout=600):
    req = urllib.request.Request(
        API + path,
        data=json.dumps(body).encode(),
        method="POST",
        headers={"X-API-KEY": TOKEN, "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def load_state():
    try:
        with open(STATE, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def save_state(st):
    try:
        tmp = STATE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(st, f, ensure_ascii=False, indent=1)
        os.replace(tmp, STATE)
    except Exception as e:
        log("  ! 状态写入失败: %s" % e)


def iter_videos(root):
    for dirpath, _dirnames, filenames in os.walk(root):
        for name in filenames:
            low = name.lower()
            if not low.endswith(tuple(VIDEO_EXT)):
                continue
            if low.endswith(SKIP_SUFFIX):
                continue
            p = os.path.join(dirpath, name)
            try:
                st = os.stat(p)
            except OSError:
                continue
            yield p, st


def main():
    if not TOKEN:
        log("! 未设置 MP_TOKEN")
        return 2
    state = load_state()
    total = done = skipped = failed = 0
    t_start = time.time()
    for root in DIRS:
        if not os.path.isdir(root):
            log("! 监控目录不存在: %s" % root)
            continue
        for path, st in iter_videos(root):
            total += 1
            age = time.time() - st.st_mtime
            if age < MIN_AGE:
                log("· 跳过（写入中，%.0fs）%s" % (age, path))
                skipped += 1
                continue
            sig = "%d:%d" % (st.st_size, int(st.st_mtime))
            if state.get(path) == sig:
                skipped += 1
                continue
            try:
                preview = call("/api/v1/transfer/manual", {
                    "path": path, "src_storage": "local",
                    "target_storage": "", "dry_run": True})
                items = ((preview.get("data") or {}).get("items") or [])
                if not items:
                    log("· 无法识别，跳过 %s" % path)
                    skipped += 1
                    continue
                dest_root = items[0].get("dest_root") or ""
                if DRY:
                    log("· [dry] %s -> %s" % (os.path.basename(path), dest_root))
                    skipped += 1
                    continue
                res = call("/api/v1/transfer/manual", {
                    "path": path, "src_storage": "local",
                    "target_storage": "", "dry_run": False})
                d = res.get("data") or {}
                if res.get("success") and d.get("status"):
                    log("+ 入库 %s -> %s" % (os.path.basename(path), d.get("media_rel_path")))
                    state[path] = sig
                    done += 1
                else:
                    log("! 整理失败 %s : %s" % (os.path.basename(path), res.get("message")))
                    failed += 1
            except urllib.error.HTTPError as e:
                body = ""
                try:
                    body = e.read().decode()[:200]
                except Exception:
                    pass
                log("! HTTP %s %s : %s" % (e.code, os.path.basename(path), body))
                failed += 1
            except Exception as e:
                log("! 异常 %s : %s" % (os.path.basename(path), e))
                failed += 1
    save_state(state)
    log("== 完成：扫描 %d，入库 %d，跳过 %d，失败 %d，用时 %.1fs ==" %
        (total, done, skipped, failed, time.time() - t_start))
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
