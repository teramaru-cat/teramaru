#!/usr/bin/env python3
"""NanoBanana などの「ドット絵ふう」画像を、本物の ドット絵に なおす。

  python3 tools/dotize.py 画像.png                 … 1ドットの 大きさを 自動で さがして 縮める
  python3 tools/dotize.py 画像.png --height 48     … 高さ 48ドットに する（自動が うまく いかない とき）
  --cell 8.5   1ドットが 画像の 何ピクセルか   --colors 12   色の 数   --keep-bg   背景を ぬかない
  --rows       ゲームの コードに はれる 文字の 表も 出す

出てくる もの（画像と 同じ 場所）：〇〇_dot.png（等倍・背景は 透明）、〇〇_dot_x8.png（8ばい。見る 用）、--rows で 〇〇_dot.js
やること：背景を ぬく → 格子に あわせて 1マス 1色（多数決）→ 色を へらす → ひとりぼっちの ドットを けす
"""
import argparse
from collections import Counter, deque
from pathlib import Path
from PIL import Image

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('image', type=Path)
ap.add_argument('--height', type=int)
ap.add_argument('--cell', type=float)
ap.add_argument('--colors', type=int, default=12)
ap.add_argument('--keep-bg', action='store_true')
ap.add_argument('--rows', action='store_true')
a = ap.parse_args()

im = Image.open(a.image).convert('RGBA')
W, H = im.size
px = im.load()


def near(p, q, t):
    return max(abs(p[i] - q[i]) for i in range(3)) <= t


# 背景：四すみの 色と つながって いる ところだけ 透明に（中の 白は のこす）
if not a.keep_bg:
    corners = [px[0, 0], px[W - 1, 0], px[0, H - 1], px[W - 1, H - 1]]
    bg = Counter(corners).most_common(1)[0][0]
    if bg[3] > 128:
        seen = bytearray(W * H)
        q = deque((x, y) for x in range(W) for y in (0, H - 1))
        q.extend((x, y) for y in range(H) for x in (0, W - 1))
        while q:
            x, y = q.popleft()
            if not (0 <= x < W and 0 <= y < H) or seen[y * W + x] or not near(px[x, y], bg, 40):
                continue
            seen[y * W + x] = 1
            px[x, y] = (0, 0, 0, 0)
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))

mask = im.getchannel('A').point(lambda v: 255 if v > 128 else 0)
box = mask.getbbox()
if not box:
    raise SystemExit('絵が 見つかりません（背景と 同じ 色？ --keep-bg を ためして ください）')
im = im.crop(box)
W, H = im.size
px = im.load()


# 格子：色が かわる 場所の 強さを 列・行ごとに 足して、いちばん よく そろう 間隔と ずれを さがす
def edges(vert):
    n, m = (W, H) if vert else (H, W)
    out = [0.0] * n
    for i in range(1, n):
        for j in range(0, m, 2):
            p, q = (px[i, j], px[i - 1, j]) if vert else (px[j, i], px[j, i - 1])
            out[i] += min(90, sum(abs(p[k] - q[k]) for k in range(4)))
    return out


def score(e, cell, off):
    """格子の 線の 上に ある 変わり目の わりあい − ぐうぜん のる わりあい"""
    total = sum(e) or 1
    hit = cnt = 0
    k = off
    while k < len(e):
        c = int(round(k))
        for d in (-1, 0, 1):
            if 0 <= c + d < len(e):
                hit += e[c + d]
                cnt += 1
        k += cell
    return hit / total - cnt / len(e)


ev, eh = edges(True), edges(False)
offs = lambda cell: [i * 0.5 for i in range(int(cell * 2))]
best = lambda e, cell: max((score(e, cell, o), o) for o in offs(cell))
if a.height:
    cell = H / a.height
elif a.cell:
    cell = a.cell
else:
    # 倍・半分の 間隔も 点が 出るので、いちばん 高い 点の 9割を こえる なかで いちばん 大きい 間隔
    top = min(64, min(W, H) / 6)
    cand = [4 + i * 0.25 for i in range(int((top - 4) * 4) + 1)] if top > 4 else []
    sc = [(best(ev, c)[0] + best(eh, c)[0], c) for c in cand]
    if not sc or max(sc)[0] < 0.3:
        raise SystemExit('ドットの 格子が 見つかりません。--height で 高さ（ドット数）を 指定して ください')
    m = max(sc)[0]
    peak = [c for s, c in sc if s >= m * 0.9]
    cell = max(peak)
    group = [(s, c) for s, c in sc if abs(c - cell) <= 1]
    cell = max(group)[1]
    # 半端な 倍率の ために、まわりを 細かく さがしなおす
    cell = max((best(ev, c)[0] + best(eh, c)[0], c) for c in (cell + i * 0.03 for i in range(-12, 13)))[1]
if a.height:
    ox = oy = 0.0
else:
    ox, oy = best(ev, cell)[1], best(eh, cell)[1]
    ox -= cell if ox > cell * 0.25 else 0
    oy -= cell if oy > cell * 0.25 else 0

nw = max(1, round((W - ox) / cell))
nh = a.height or max(1, round((H - oy) / cell))
# 先に 色を へらしてから、マスの まん中 6割の 多数決で 1色を えらぶ（ふちの ぼけを ひろわない）
flat = Image.new('RGB', (W, H), (255, 255, 255))
flat.paste(im, mask=im.getchannel('A').point(lambda v: 255 if v > 128 else 0))
q = flat.quantize(a.colors + 1, Image.Quantize.MEDIANCUT).convert('RGB').load()
grid = []
for j in range(nh):
    row = []
    for i in range(nw):
        x0, y0 = ox + i * cell, oy + j * cell
        cnt = Counter()
        for y in range(int(y0 + cell * 0.2), max(int(y0 + cell * 0.2) + 1, int(y0 + cell * 0.8))):
            for x in range(int(x0 + cell * 0.2), max(int(x0 + cell * 0.2) + 1, int(x0 + cell * 0.8))):
                if 0 <= x < W and 0 <= y < H:
                    cnt[q[x, y] if px[x, y][3] > 128 else None] += 1
        row.append(cnt.most_common(1)[0][0] if cnt else None)
    grid.append(row)

# にた 色を まとめる（多い ほうへ）
use = Counter(c for r in grid for c in r if c)
rep = {}
for c, _ in use.most_common():
    rep[c] = next((k for k in rep.values() if near(k, c, 14)), c)
grid = [[rep.get(c) for c in r] for r in grid]


# ひとりぼっちの ドット：まわり 8つに 同じ 色が なく、4つの となりが 3つ以上 同じ 色なら その 色に。
# 目の 光の ように 明るさが 大きく ちがう ドットは 意味が あるので のこす
def lum(c):
    return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]


at = lambda j, i: grid[j][i] if 0 <= j < nh and 0 <= i < nw else None
fix = []
for j in range(nh):
    for i in range(nw):
        c = grid[j][i]
        if c and all(at(j + dj, i + di) != c for dj in (-1, 0, 1) for di in (-1, 0, 1) if dj or di):
            k, n = Counter([at(j - 1, i), at(j + 1, i), at(j, i - 1), at(j, i + 1)]).most_common(1)[0]
            if n >= 3 and (k is None or abs(lum(k) - lum(c)) < 70):
                fix.append((j, i, k))
for j, i, k in fix:
    grid[j][i] = k

out = Image.new('RGBA', (nw, nh))
out.putdata([(*c, 255) if c else (0, 0, 0, 0) for r in grid for c in r])
stem = a.image.with_name(a.image.stem + '_dot')
out.save(f'{stem}.png')
out.resize((nw * 8, nh * 8), Image.Resampling.NEAREST).save(f'{stem}_x8.png')
cols = [c for c, _ in Counter(c for r in grid for c in r if c).most_common()]
if a.rows:
    names = 'oabcdefghijklmnpqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    if len(cols) > len(names):
        raise SystemExit('色が 多すぎます。--colors を へらして ください')
    key = dict(zip(cols, names))
    js = '// art/sprites.js の makeSprite(rows, pal) に そのまま わたせる\nexport const pal = {\n'
    js += ''.join(f"  {n if n.isalpha() else repr(n)}: '#{c[0]:02x}{c[1]:02x}{c[2]:02x}',\n" for c, n in key.items())
    js += '};\nexport const rows = [\n' + ''.join("  '" + ''.join(key.get(c, '.') for c in r) + "',\n" for r in grid) + '];\n'
    Path(f'{stem}.js').write_text(js, encoding='utf8')
print(f'{nw}×{nh} ドット・{len(cols)}色（1ドット＝{cell:.2f}ピクセル、けした ドット {len(fix)}）→ {stem}.png')
