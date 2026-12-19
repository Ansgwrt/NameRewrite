import json, sqlite3, sys, shutil, time
DB='/moviepilot/config/user.db'
bak='/tmp/user.db.bak-ident-%d' % int(time.time())
shutil.copy2(DB, bak)
print('backup ->', bak)

con=sqlite3.connect(DB)
row=con.execute("select value from systemconfig where key='CustomIdentifiers'").fetchone()
items=json.loads(row[0])
print('before:', len(items))

marker='============== Anime =============='
if marker not in items:
    print('FATAL: marker missing'); sys.exit(1)

add = [
  "# Toaru_ITEM 缩写标题 -> 某暗部的少女共栖 (issue #111)",
  r"(?i)\[KTXP\]\[Toaru[ _]ITEM\]\[(\d{1,3})(?:v\d)?\] => [KTXP].某暗部的少女共栖.S01E\1.{[tmdbid=284580;type=tv]}",
  "# [12_60] 季集_总集 -> 只取季集 (issue #111)",
  r"(?i)(\[Kusuriya no Hitorigoto S3\])\[(\d{1,3})_(\d{1,4})\] => \1[\2]",
]
idx = items.index(marker) + 1
# 幂等：先移除旧的同名规则
items = [x for x in items if 'Toaru' not in x and 'issue #111' not in x]
idx = items.index(marker) + 1
items[idx:idx] = add
con.execute("update systemconfig set value=? where key='CustomIdentifiers'", (json.dumps(items, ensure_ascii=False),))
con.commit(); con.close()
print('after:', len(items))
for a in add: print('  +', a[:100])
