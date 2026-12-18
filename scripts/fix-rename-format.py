#!/usr/bin/env python3
"""把 webSource 加进重命名格式串（TV/MOVIE）。

背景：moviepilot-neo-go 的识别层把 LINETV / Cr / Baha 这类 WEB 源解析到
parsed.web_source，而默认格式串只在 releaseGroup 里体现（release_group_source
= ADWeb），于是 `LINETV.WEB-DL ... -ADWeb` 这种源名会丢掉 LINETV 前缀。

改法：在 customization 之后、releaseGroup 之前插入
    {% if webSource or releaseGroup %}.{% if webSource %}{{webSource}}{% endif %}{% if webSource and releaseGroup %}@{% endif %}{% if releaseGroup %}...{% endif %}{% endif %}
即渲染成 `1080p.LINETV@ADWeb` / `1080p.Cr@ADWeb` / `1080p.ADE`，与库里既有命名一致。

DB 的 systemconfig 里 `Env:TV_RENAME_FORMAT` / `Env:MOVIE_RENAME_FORMAT` 会覆盖
app.env，两处都改才不会再被盖回去。容器需要重启才重读。
"""
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import time

DB = "/moviepilot/config/user.db"
ENV = "/moviepilot/config/app.env"
CONTAINER = "moviepilot-neo"

SEP = (
    "{% if webSource or releaseGroup %}.{% if webSource %}{{webSource}}{% endif %}"
    "{% if webSource and releaseGroup %}@{% endif %}"
)

TV_NEW = (
    "{{title}} ({{year}})/Season {{season}}/{{title}} {{season_episode}} {{videoFormat}}"
    "{% if customization %}.{{customization}}{% endif %}"
    + SEP
    + "{% if releaseGroup %}{{releaseGroup | replace('XATX', '@')| replace('XHYPX', '-')}}{% endif %}{% endif %}{{fileExt}}"
)

MOVIE_NEW = (
    "{{title}} ({{year}})/{{title}} ({{year}}) - {{videoFormat}}"
    "{% if videoCodec %}.{{videoCodec}}{% endif %}"
    "{% if audioCodec %}.{{audioCodec}}{% endif %}"
    "{% if customization %}.{{customization}}{% endif %}"
    + SEP
    + "{% if releaseGroup %}{{releaseGroup}}{% endif %}{% endif %}{{fileExt}}"
)

KEYS = {"Env:TV_RENAME_FORMAT": TV_NEW, "Env:MOVIE_RENAME_FORMAT": MOVIE_NEW}


def run(cmd, check=True):
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if check and p.returncode != 0:
        print("命令失败:", cmd, p.stderr.strip())
        sys.exit(1)
    return p.stdout.strip()


def main():
    ts = time.strftime("%Y%m%d-%H%M%S")
    bak = "/tmp/user.db.bak-renameformat-%s" % ts
    shutil.copy2(DB, bak)
    print("备份:", bak, os.path.getsize(bak), "B")

    print("停止容器 ...")
    run("docker stop %s" % CONTAINER)
    time.sleep(2)

    conn = sqlite3.connect(DB)
    for k, v in KEYS.items():
        old = conn.execute("select value from systemconfig where key=?", (k,)).fetchone()
        if old:
            conn.execute("update systemconfig set value=? where key=?", (v, k))
            print("更新 DB 键", k, "旧长度", len(old[0]), "-> 新长度", len(v))
        else:
            conn.execute("insert into systemconfig (key,value) values (?,?)", (k, v))
            print("新增 DB 键", k)
    conn.commit()
    conn.close()

    # 同步 app.env（DB 键被删时的兜底），引号风格与现有一致：单引号 + 内部单引号转义
    if os.path.exists(ENV):
        shutil.copy2(ENV, "/tmp/app.env.bak-renameformat-%s" % ts)
        with open(ENV, "r", encoding="utf-8") as f:
            lines = f.readlines()
        out = []
        seen = set()
        for line in lines:
            m = re.match(r"^((?:TV|MOVIE)_RENAME_FORMAT)=", line)
            if m:
                key = m.group(1)
                val = TV_NEW if key == "TV_RENAME_FORMAT" else MOVIE_NEW
                escaped = val.replace("'", "\\'")
                out.append("%s='%s'\n" % (key, escaped))
                seen.add(key)
            else:
                out.append(line)
        for key, val in (("TV_RENAME_FORMAT", TV_NEW), ("MOVIE_RENAME_FORMAT", MOVIE_NEW)):
            if key not in seen:
                out.append("%s='%s'\n" % (key, val.replace("'", "\\'")))
        with open(ENV, "w", encoding="utf-8") as f:
            f.writelines(out)
        print("app.env 已同步：", ", ".join(sorted(seen)) or "（追加）")

    print("启动容器 ...")
    run("docker start %s" % CONTAINER)


if __name__ == "__main__":
    main()
