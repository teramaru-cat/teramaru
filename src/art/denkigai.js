// あきはばら（3-3）の 建物の 絵（新しい 版）：電気街の 高い ビル・小さな 店・駅。きまりと 部品は art/machi.js と 同じ
// ふちは こげ茶では なく その 色の こい 色。字は のばさない（大きい 字は body の 字）。店の 中は art/mise.js。当たり判定は 前の 絵と 同じ

import { shade } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { pen, stamp, hash, windowNew, GLASS, SHINE, FRAME, GROUND_SHADE } from './machi.js';
import { shopInside } from './mise.js';
import { girlArt, roboArt, TATE } from './akiba.js';

const METAL = '#a3acb8';
const dark = (c) => shade(c, -0.45);

// 1かいの 店先（高さ 36）：左右の ショーウィンドウ・まん中の 自動ドア・ひさし。ひさし：'shima'（しまの 布）| 'furiru'（まるい フリル）| 'ita'（色の 板）
export function storefront(x, b, px, w, bot, awn, door = GLASS) {
  const R = pen(x), cx = px + (w >> 1), top = bot - 36, WL = dark(b.wall), AL = shade(b.awning, -0.4);
  for (const s of [0, 1]) {
    const x0 = s ? cx + 11 : px + 5, ww = (s ? px + w - 5 : cx - 11) - x0;
    R(x0 - 1, top + 6, ww + 2, 26, WL);
    shopInside(x, b.sign, x0, top + 7, ww, s, hash(b.c, b.r), b);
  }
  // 自動ドア（2まい）
  R(cx - 9, bot - 29, 18, 29, WL); R(cx - 8, bot - 28, 16, 28, FRAME);
  for (const a of [cx - 7, cx + 1]) R(a, bot - 26, 6, 25, door);
  R(cx - 6, bot - 24, 3, 1, SHINE); R(cx - 6, bot - 23, 1, 3, SHINE);
  if (awn === 'ita') { R(px, top - 3, w, 8, AL); R(px + 1, top - 2, w - 2, 6, b.awning); R(px + 1, top + 2, w - 2, 2, shade(b.awning, 0.3)); return; }
  for (let xx = 0; xx < w; xx += 8) {
    const c = awn === 'shima' && (xx / 8) % 2 ? FRAME : b.awning, ww = Math.min(8, w - xx), a = px + xx;
    R(a, top - 3, ww, 9, AL); R(a, top - 2, ww, 7, c); R(a + 1, top + 5, Math.max(1, ww - 2), 2, c); R(a + 1, top + 7, Math.max(1, ww - 2), 1, AL); R(a, top + 5, 1, 2, AL); R(a + ww - 1, top + 5, 1, 2, AL);
    if (awn === 'furiru') R(a + 3, top + 4, 2, 2, FRAME);
  }
}

// 看板の 左右の しるし（店ごと。左右 おなじ）
const ICON = {
  robot: [['....a....', '.ooooooo.', '.owwwwwo.', 'owkkkkkwo', 'owkekekwo', 'owkkkkkwo', '.owwwwwo.', '.ooooooo.'], { a: '#5ad8f0', o: '#7a8a9a', w: FRAME, k: '#2c3a4c', e: '#5ad8f0' }],
  maidcafe: [['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], { h: '#f06090' }],
  parts: [['.l.l.l.', 'kkkkkkk', 'kwkkkkk', 'kkkkkkk', '.l.l.l.'], { l: '#e8d070', k: '#2c4a3a', w: FRAME }],
  junk: [['..ooo..', '.o...o.', 'oo.o.oo', 'o.ooo.o', 'oo.o.oo', '.o...o.', '..ooo..'], { o: '#b8502a' }],
  pc: [['ooooooooo', 'obbbbbbbo', 'obwwbbbbo', 'obbbbbbbo', 'ooooooooo', '...ooo...', '.ooooooo.'], { o: FRAME, b: '#2a4a7a', w: '#a9d2e4' }],
  anime: [['...s...', '...s...', 'sssssss', '.sssss.', '..sss..', '.ss.ss.', '.s...s.'], { s: '#fff0a0' }],
};
// 店ごとの 看板の 色（地・字）と ひさし
const LOOK = {
  robot: ['#33475f', '#ffffff', 'ita'], maidcafe: ['#fff6fa', '#d8487e', 'furiru'], parts: ['#3f8a50', '#ffffff', 'shima'],
  junk: ['#f4d050', '#b8342a', 'shima'], pc: ['#2f6cab', '#ffffff', 'ita'], anime: ['#e0628f', '#ffffff', 'ita'],
};

export function drawAkibaShopNew(x, b, label, T = 16) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h;
  const [bg, fg, awn] = LOOK[b.sign], WL = dark(b.wall), RL = dark(b.roof);
  R(px + 2, bot, w, 3, GROUND_SHADE);
  R(px, py, w, h, WL); R(px + 1, py, w - 2, h - 1, b.wall);
  R(px, py, w, 5, RL); R(px + 1, py + 1, w - 2, 3, b.roof); // 屋上の ふち
  R(px + 1, bot - 4, w - 2, 3, '#b4aca0');
  // 看板：しるし・店の 名前・しるし
  const [rows, pal] = ICON[b.sign], iw = rows[0].length, tw = textWidth(label, 'body'), sw = Math.min(w - 8, Math.max(w >> 1, tw + iw * 2 + 24)), sx = cx - (sw >> 1), sy = py + 6, sh = 17;
  R(sx, sy, sw, sh, dark(bg)); R(sx + 1, sy + 1, sw - 2, sh - 2, bg);
  if (b.sign === 'maidcafe') for (let a = sx + 2; a < sx + sw - 3; a += 4) { R(a, sy + 1, 2, 1, '#f4b0c8'); R(a, sy + sh - 2, 2, 1, '#f4b0c8'); }
  drawText(x, label, cx - Math.floor(tw / 2), sy + 3, { font: 'body', color: fg });
  const iy = sy + ((sh - rows.length) >> 1), gap = Math.max(3, Math.floor((sw - tw) / 4 - iw / 2));
  if (tw + iw * 2 + 8 <= sw) { stamp(x, rows, sx + gap, iy, pal); stamp(x, rows, sx + sw - gap - iw, iy, pal); }
  // 2かいの 窓（5マスの 高さの 店だけ）
  if (h >= 80) { const n = Math.floor((w - 12) / 26), step = (w - 12) / n, cur = { maidcafe: '#f8c0d4', anime: '#fbe0ea', parts: '#e4dcc4' }[b.sign] ?? null; for (let i = 0; i < n; i++) windowNew(R, Math.round(px + 6 + step * (i + 0.5) - 8), py + 27, 16, 10, WL, cur); }
  storefront(x, b, px, w, bot, awn, b.sign === 'maidcafe' ? '#fbdce8' : GLASS);
}

// 縦長の 看板（はば 10）
function tate(x, sx, sy, word) {
  const [, bg, fg] = TATE.find((t) => t[0] === word), ch = [...word], h = ch.length * 9 + 3, R = pen(x), latin = /^[A-Z]+$/.test(word);
  R(sx, sy, 10, h, bg === '#ffffff' ? '#9a94a0' : dark(bg)); R(sx + 1, sy + 1, 8, h - 2, bg === '#ffffff' ? FRAME : bg);
  ch.forEach((c, i) => drawText(x, c, sx + 1 + (latin ? 1 : 0), sy + 2 + i * 9, { font: 'small', color: fg }));
}
// ビルごとの かべの ならび（'' は 窓）。1つの ビルで 同じ ことばは つかわない。ならびも ビルごとに かえる
const WALLS = {
  denki: ['でんき', 'PC', '', 'ゲーム', 'DVD', 'パーツ', '', 'CD', 'ホビー'],
  pc: ['', 'パーツ', 'PC', 'ゲーム', '', 'DVD', 'でんき', 'CD'],
  anime: ['アニメ', 'CD', 'カード', '', 'ゲーム', 'DVD', 'ドール', 'トレカ', '', 'ホビー', 'プラモ'],
  figure: ['プラモ', '', 'ドール', 'ホビー', 'カード', '', 'トレカ', 'アニメ', '', 'ゲーム', 'CD'],
};
export function drawTowerNew(x, b, label, T = 16) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h, WL = dark(b.wall);
  R(px + 2, bot, w, 3, GROUND_SHADE);
  R(px, py, w, h, WL); R(px + 1, py, w - 2, h - 1, b.wall);
  R(px, py, w, 4, dark(b.roof)); R(px + 1, py + 1, w - 2, 2, b.roof);
  R(px + 1, bot - 4, w - 2, 3, '#b4aca0');
  // 屋上の 大きな 看板
  const bx = px + 5, by = py + 3, bw = w - 10, bh = 23, tw = textWidth(label, 'body');
  const art = { anime: '#fbeeb0', figure: '#bfe0f4' }[b.sign], bg = art ?? b.roof;
  R(bx, by, bw, bh, dark(b.roof)); R(bx + 1, by + 1, bw - 2, bh - 2, FRAME); R(bx + 2, by + 2, bw - 4, bh - 4, bg);
  if (art) { // 絵は 左右に 1まい ずつ、まん中に 名前
    x.save(); x.beginPath(); x.rect(bx + 2, by + 2, bw - 4, bh - 4); x.clip();
    for (const [a, hair] of [[bx + 5, '#f07aa4'], [bx + bw - 35, '#8492e0']]) if (b.sign === 'anime') girlArt(x, a, by + 1, 30, bh + 2, hair); else roboArt(x, a, by + 1, 30, bh - 1);
    x.restore();
    R(cx - (tw >> 1) - 5, by + 4, tw + 10, 15, dark(b.roof)); R(cx - (tw >> 1) - 4, by + 5, tw + 8, 13, FRAME);
    drawText(x, label, cx - Math.floor(tw / 2), by + 6, { font: 'body', color: shade(b.roof, -0.2) });
  } else {
    R(bx + 2, by + 4, bw - 4, 1, shade(bg, 0.35)); R(bx + 2, by + bh - 5, bw - 4, 1, shade(bg, 0.35));
    drawText(x, label, cx - Math.floor(tw / 2), by + 6, { font: 'body', color: '#ffffff' });
    for (const d of [-1, 1]) for (const k of [0, 1]) { const a = cx + d * ((tw >> 1) + 12 + k * 9) - 2; if (a > bx + 4 && a + 5 < bx + bw - 4) { R(a, by + 9, 5, 5, '#f4d050'); R(a + 1, by + 10, 3, 3, bg); } }
  }
  // かべ：窓と 縦の 看板
  const plan = WALLS[b.sign], y0 = py + 28, len = plan.reduce((n, k) => n + (k ? 10 : 14), 0), gap = (w - 8 - len) / (plan.length + 1);
  let a = px + 4 + gap;
  for (const q of plan) {
    const X = Math.round(a);
    if (q) tate(x, X, y0, q); else windowNew(R, X + 1, y0 + 6, 12, 14, WL, null);
    a += (q ? 10 : 14) + gap;
  }
  storefront(x, b, px, w, bot, 'ita');
}

// 駅（電気街口）：高架の 線路の 下。かべは 広告、駅の 名前は 入口の 上の 看板だけ
export function drawAkibaStationNew(x, b, label, T = 16) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h;
  const LINE = '#5c6470', WALL = '#e4ded2', WL = '#8a7f74';
  R(px + 2, bot, w, 3, GROUND_SHADE);
  // 電車（銀色に 緑の 線）。建物の はばで 切る
  x.save(); x.beginPath(); x.rect(px, py, w, 15); x.clip();
  R(px, py, w, 15, LINE); R(px, py + 1, w, 12, '#d4dae0'); R(px, py + 2, w, 1, '#e8edf0');
  for (let q = cx - 129; q < px + w; q += 64) {
    for (const d of [6, 38]) { R(q + d, py + 4, 11, 5, '#5f7486'); R(q + d + 1, py + 5, 3, 1, GLASS); }
    for (const d of [21, 53]) { R(q + d, py + 2, 7, 11, '#bcc4cc'); R(q + d + 1, py + 4, 5, 5, '#5f7486'); R(q + d + 3, py + 2, 1, 11, '#9aa4ae'); }
    R(q + 63, py, 2, 15, LINE);
  }
  R(px, py + 10, w, 2, '#6ab04c'); x.restore();
  // 高架の はり
  R(px, py + 14, w, 9, LINE); R(px + 1, py + 15, w - 2, 7, METAL); R(px + 1, py + 15, w - 2, 2, '#c4cad0'); for (let q = cx - 80; q < px + w; q += 16) if (q > px + 2) R(q, py + 18, 1, 4, '#8a94a0');
  // かべと はしら
  R(px, py + 23, w, h - 23, WL); R(px + 1, py + 23, w - 2, h - 24, WALL);
  for (const q of [px, px + w - 9]) { R(q, py + 23, 9, h - 23, WL); R(q + 1, py + 23, 7, h - 24, '#b8b4ac'); }
  R(px + 9, bot - 4, w - 18, 3, '#b4aca0');
  // 広告 3まい
  const ay = py + 26, ah = 26, aw = Math.floor((w - 26 - 8) / 3), a0 = cx - ((aw * 3 + 8) >> 1);
  [['girl', '#fbeeb0', '#f07aa4'], ['robo', '#bfe0f4'], ['girl', '#dcecc8', '#8492e0']].forEach(([kind, bg, hair], i) => {
    const q = a0 + i * (aw + 4);
    R(q, ay, aw, ah, dark(bg)); R(q + 1, ay + 1, aw - 2, ah - 2, bg);
    x.save(); x.beginPath(); x.rect(q + 1, ay + 1, aw - 2, ah - 2); x.clip();
    const right = i === 0; // 絵の がわを 左右で かえる（まん中の ロボットは まん中）
    if (kind === 'robo') { roboArt(x, q + (aw >> 1) - 14, ay + 2, 28, ah - 2); for (const d of [3, aw - 9]) { R(q + d, ay + 6, 6, 3, '#3f74ac'); R(q + d, ay + 11, 6, 2, '#5f7486'); R(q + d, ay + 19, 6, 3, '#f0c040'); } }
    else { girlArt(x, right ? q + aw - 28 : q, ay + 1, 28, ah, hair); const t = right ? q + 4 : q + aw - 18; R(t, ay + 5, 14, 3, hair); R(t, ay + 10, 10, 2, '#8a7f74'); R(t, ay + 18, 12, 4, '#dc5a4e'); }
    x.restore();
  });
  // 駅の 名前
  const tw = textWidth(label, 'small'), sy = ay + ah + 1, gy = sy + 13;
  // 入口（くらい 中に 発車あんない・改札機）
  const ew = 82, ex = cx - (ew >> 1);
  R(ex - 2, sy + 4, ew + 4, bot - sy - 4, WL); R(ex, sy + 6, ew, bot - sy - 6, '#54606e'); R(ex, bot - 6, ew, 6, '#a09a90');
  R(cx - (tw >> 1) - 7, sy, tw + 14, 13, '#233458'); R(cx - (tw >> 1) - 6, sy + 1, tw + 12, 11, '#3a5a9a');
  drawText(x, label, cx - Math.floor(tw / 2), sy + 3, { font: 'small', color: '#ffffff' });
  R(ex + 9, gy + 2, ew - 18, 6, '#2e3640'); for (let q = ex + 12, i = 0; q + 10 < ex + ew - 9; q += 15, i++) { R(q, gy + 3, 7, 1, '#f0a040'); R(q, gy + 6, 5 + (i % 3) * 2, 1, '#8ad08a'); }
  const m = 4, g0 = cx - (((m - 1) * 18 + 7) >> 1);
  for (let i = 0; i < m; i++) { const q = g0 + i * 18; R(q, bot - 17, 7, 16, '#3e4652'); R(q + 1, bot - 16, 5, 14, '#c4cad0'); R(q + 2, bot - 14, 3, 2, i === 2 ? '#e05a5a' : '#58b8e8'); if (i < m - 1) { R(q + 7, bot - 12, 3, 4, '#e8d070'); R(q + 15, bot - 12, 3, 4, '#e8d070'); } }
  // 両わきの 売店
  for (const s of [0, 1]) { const q = s ? ex + ew + 5 : px + 12, ww = (s ? px + w - 12 : ex - 5) - q; R(q - 1, bot - 30, ww + 2, 28, WL); shopInside(x, s ? 'omiyage' : 'bakery', q, bot - 27, ww, s, 7 + s, b); R(q, bot - 29, ww, 3, s ? '#d8706a' : '#e0a050'); }
}
