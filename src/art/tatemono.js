// 大きな 建物の 絵（新しい 版）：駅・お寺の 本堂・神社・海の家。きまりと 部品は art/machi.js と 同じ
// 当たり判定（建物の マスいっぱい）は 前の 絵と 同じ

import { shade } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { tr } from '../i18n/index.js';
import { pen, stamp, hash, windowNew, GLASS, SHINE, FRAME, GROUND_SHADE } from './machi.js';
import { shopInside } from './mise.js';

const INK = '#4a342a';

// ---- 駅 ----
// まん中に ガラスばりの 入口ホール（看板・時計・改札）、左右に 2かいだての 棟。1かいは きっぷうりば・ポスター・店の 窓
export function drawStationNew(x, b, T) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h;
  const WALL = '#ece4d6', WL = '#8a7f74', WS = '#d8cebd', ROOF = '#7b8492', RL = '#4c5462', RH = '#a3acb8', BLUE = '#3a5a9a';
  const hall = Math.min(176, w - 96), hx = cx - (hall >> 1), wingY = py + 14;
  R(px + 2, bot, w, 3, GROUND_SHADE);
  // 左右の 棟
  R(px, wingY, w, h - 14, WL); R(px + 1, wingY, w - 2, h - 15, WALL);
  R(px, wingY, w, 16, RL); R(px + 1, wingY + 1, w - 2, 14, ROOF); R(px + 1, wingY + 11, w - 2, 4, RH);
  for (let a = px + 12; a < px + w - 8; a += 16) R(a, wingY + 11, 1, 4, ROOF);
  const upY = wingY + 25, canopy = bot - 48;
  for (const s of [0, 1]) {
    const x0 = s ? hx + hall : px, x1 = s ? px + w : hx, ww = x1 - x0;
    // 2かい：2まい ずつ 組に した 窓と、あいだの 柱がた
    const n = Math.max(1, Math.floor(ww / 42)), step = ww / n;
    for (let i = 0; i < n; i++) {
      const a = Math.round(x0 + step * (i + 0.5));
      windowNew(R, a - 13, upY, 26, 18, WL, null);
      if (i) R(Math.round(x0 + step * i) - 1, wingY + 16, 3, canopy - wingY - 16, WS);
    }
    // 1かい：左は きっぷうりば、右は お店
    const gy = bot - 36, g0 = x0 + 8, gw = ww - 16;
    if (!s) {
      const m = Math.max(1, Math.floor((gw - 30) / 22));
      R(g0, gy, gw, 34, WL); R(g0 + 1, gy + 1, gw - 2, 32, '#dfe6ea');
      R(g0 + 1, gy + 1, gw - 2, 8, BLUE); for (let a = g0 + 6; a < g0 + gw - 14; a += 17) { R(a, gy + 4, 9, 1, '#f6f2ea'); R(a + 11, gy + 3, 3, 3, ['#6ab070', '#f0c040', '#e05a5a'][(a - g0) % 3]); } // ろせん図
      for (let i = 0; i < m; i++) { const a = g0 + 7 + i * 22; R(a, gy + 12, 15, 21, '#5a6470'); R(a + 1, gy + 13, 13, 19, '#b9c2ca'); R(a + 3, gy + 15, 9, 6, '#3f6f8f'); R(a + 4, gy + 16, 5, 1, '#a8e0c0'); R(a + 3, gy + 24, 4, 2, '#e8b040'); R(a + 9, gy + 24, 3, 1, '#4a4e58'); R(a + 3, gy + 28, 9, 2, '#4a4e58'); }
      const q = g0 + gw - 18; if (q > g0 + 7 + m * 22 - 4) { R(q, gy + 12, 13, 17, WL); R(q + 1, gy + 13, 11, 15, '#f4dcb0'); R(q + 1, gy + 13, 11, 6, '#8fc4dc'); R(q + 3, gy + 17, 7, 3, '#6f9a58'); R(q + 3, gy + 23, 7, 1, '#e05a4a'); }
    } else {
      const shops = ['bakery', 'books', 'cafe', 'omiyage'], m = Math.max(1, Math.floor(gw / 44)), sw = Math.floor(gw / m);
      for (let i = 0; i < m; i++) { const a = g0 + i * sw; R(a + 1, gy + 2, sw - 2, 31, WL); shopInside(x, shops[i % 4], a + 2, gy + 7, sw - 4, (i + 1) % 2, hash(b.c + i, b.r), b); const C = ['#e0703a', '#6a5aa0', '#2f8a5a', '#d8483c'][i % 4]; for (let k = 0; k < sw - 2; k += 6) R(a + 1 + k, gy, Math.min(6, sw - 2 - k), 7, (k / 6) % 2 ? FRAME : C); R(a + 1, gy + 7, sw - 2, 1, shade(C, -0.4)); }
    }
  }
  // のき（1かいの 上の ひさし）
  R(px, canopy, w, 8, RL); R(px + 1, canopy + 1, w - 2, 6, RH); R(px + 1, canopy + 5, w - 2, 2, ROOF);
  R(px + 1, bot - 3, w - 2, 2, '#b4aca0');
  // まん中の ホール：ゆるい 三角の 屋根（段は 4:1）
  for (let k = 0; k < 22; k++) { const half = Math.min((hall >> 1) + 6, 10 + k * 4); R(cx - half, py + k, half * 2, 1, RL); const inn = Math.min(half - 1, 10 + (k - 1) * 4); if (k > 0) R(cx - inn, py + k, inn * 2, 1, k < 3 ? RH : ROOF); }
  R(hx - 6, py + 22, hall + 12, 5, RL); R(hx - 5, py + 23, hall + 10, 3, RH);
  R(hx, py + 27, hall, h - 27, WL); R(hx + 1, py + 27, hall - 2, h - 28, FRAME);
  // 大きな ガラス
  const gx = hx + 10, gw = hall - 20, gy = py + 32, gh = 22;
  R(gx - 1, gy - 1, gw + 2, gh + 2, WL); R(gx, gy, gw, gh, GLASS);
  for (let a = gx + 6; a < gx + gw - 6; a += 24) { R(a, gy + 3, 4, 1, SHINE); R(a, gy + 4, 1, 4, SHINE); }
  for (let a = cx - 12; a > gx; a -= 24) R(a - 1, gy, 2, gh, FRAME);
  for (let a = cx + 12; a < gx + gw; a += 24) R(a - 1, gy, 2, gh, FRAME);
  R(gx, gy + 10, gw, 1, FRAME);
  // 丸い 時計（屋根の まん中）
  const clock = ['....ooooo....', '..oowwwwwoo..', '.owwwwowwwwo.', '.owwwwowwwwo.', 'owwwwwowwwwwo', 'owwwwwowwwwwo', 'owwwwwoooowwo', 'owwwwwwwwwwwo', 'owwwwwwwwwwwo', '.owwwwwwwwwo.', '.owwwwwwwwwo.', '..oowwwwwoo..', '....ooooo....'];
  stamp(x, clock, cx - 6, py + 6, { o: INK, w: FRAME });
  // 看板
  const sign = tr(`sign.${b.sign ?? 'station'}`), sw = textWidth(sign, 'body') + 28, sy = gy + gh + 4;
  R(cx - (sw >> 1), sy, sw, 17, shade(BLUE, -0.4)); R(cx - (sw >> 1) + 1, sy + 1, sw - 2, 15, BLUE);
  drawText(x, sign, cx - Math.floor(textWidth(sign, 'body') / 2), sy + 3, { font: 'body', color: '#ffffff' });
  // 入口と 改札（改札機 17ドット＝1m）
  const ew = hall - 32, ex = cx - (ew >> 1), ey = bot - 46;
  R(ex - 2, ey, ew + 4, 46, WL); R(ex, ey + 2, ew, 44, '#54606e'); R(ex, ey + 2, ew, 20, '#6a7886'); R(ex, bot - 8, ew, 8, '#a09a90');
  R(ex + 8, ey + 6, ew - 16, 8, '#2e3640'); // 発車あんない
  for (let a = ex + 12, i = 0; a + 14 < ex + ew - 10; a += 22, i++) { R(a, ey + 8, 9, 1, '#f0a040'); R(a, ey + 11, 6 + (i % 3) * 2, 1, '#8ad08a'); }
  const m = Math.floor((ew - 8) / 18), g0 = cx - (((m - 1) * 18 + 7) >> 1);
  for (let i = 0; i < m; i++) { const a = g0 + i * 18; R(a, bot - 19, 7, 18, '#3e4652'); R(a + 1, bot - 18, 5, 16, '#c4cad0'); R(a + 2, bot - 16, 3, 2, i % 3 === 2 ? '#e05a5a' : '#58b8e8'); if (i < m - 1) { R(a + 7, bot - 14, 3, 5, i % 3 === 2 ? '#e89090' : '#e8d070'); R(a + 15, bot - 14, 3, 5, i % 3 === 2 ? '#e89090' : '#e8d070'); } }
}

// ---- お寺・神社 ----
const RED = '#c8482f', RED_D = '#8a2f22', TILE_C = '#59606c', TILE_D = '#474d58', TILE_L = '#7c8492', TILE_O = '#30353e', GOLD = '#d8b048', STONE = '#c2beb4', STONE_L = '#8e8a80', PLASTER = '#f4ecdc';
// 入母屋の 屋根：上は 切妻（たてに 近い 線）、とちゅうから 四方へ 広がって、のき先が そり上がる。かわらは たての すじ（本瓦）
function irimoya(R, px, py, w, h, top, mid) {
  const m = Math.round(h * 0.46);
  for (let k = 0; k < h; k++) {
    let ins;
    if (k < m) ins = top - Math.floor((k * (top - mid)) / m);
    else { const t = (k - m) / (h - 1 - m); ins = Math.round((mid - 5) * (1 - t) ** 1.45); } // 下ほど ゆるく 広がる
    const a = px + ins, q = px + w - ins;
    R(a, py + k, q - a, 1, TILE_C); R(a, py + k, 1, 1, TILE_O); R(q - 1, py + k, 1, 1, TILE_O);
    if (k > 5 && k < h - 5) { const c = px + (w >> 1); for (let d = 3; d < (q - a) / 2 - 2; d += 6) { R(c + d, py + k, 1, 1, TILE_D); R(c - d - 1, py + k, 1, 1, TILE_D); } }
    if (k < m && k > 4) { R(a + 1, py + k, 3, 1, TILE_L); R(q - 4, py + k, 3, 1, TILE_L); } // 切妻の はし（くだりむね）
  }
  R(px + mid - 5, py + m, w - (mid - 5) * 2, 1, TILE_D);
  // 大むねと しび（両はしの かざり）
  R(px + top - 4, py, w - top * 2 + 8, 6, TILE_O); R(px + top - 3, py + 1, w - top * 2 + 6, 2, TILE_L); R(px + top - 3, py + 4, w - top * 2 + 6, 1, TILE_L);
  // のき先（丸い かわらが ならぶ）と そり
  R(px, py + h - 5, w, 5, TILE_O); R(px + 1, py + h - 4, w - 2, 2, TILE_L); for (let a = px + 4; a < px + w - 3; a += 6) R(a, py + h - 4, 2, 2, TILE_D);
  for (const [a, n] of [[px, 8], [px + w - 8, 8]]) R(a, py + h - 6, n, 1, TILE_O);
}
// ---- 門と 塔の 屋根（小さい 版。本堂と 同じ 色・同じ かわらの すじ） ----
// kind：'kirizuma'＝切妻造（雷門。大むねが のきと ほぼ 同じ 長さ）／'irimoya'＝入母屋造（宝蔵門。とちゅうから 四方へ 広がる）
export function gateRoof(x, px, py, w, h, kind) {
  const R = pen(x), cx = px + (w >> 1), iri = kind === 'irimoya', top = iri ? 17 : 5, mid = iri ? 13 : 2, m = Math.round((h - 4) * 0.55);
  for (let k = 0; k < h; k++) {
    const ins = !iri ? Math.round(top * (1 - k / (h - 1)) ** 1.3) : k < m ? top - Math.floor((k * (top - mid)) / m) : Math.round((mid - 2) * (1 - (k - m) / (h - 1 - m)) ** 1.45);
    const a = px + ins, q = px + w - ins;
    R(a, py + k, q - a, 1, TILE_C); R(a, py + k, 1, 1, TILE_O); R(q - 1, py + k, 1, 1, TILE_O);
    for (let d = 3; d < (q - a) / 2 - 4; d += 6) { R(cx + d, py + k, 1, 1, TILE_D); R(cx - d - 1, py + k, 1, 1, TILE_D); }
    if (!iri || k < m) { R(a + 1, py + k, 2, 1, TILE_L); R(q - 3, py + k, 2, 1, TILE_L); } // くだりむね
  }
  if (iri) R(px + mid - 2, py + m, w - (mid - 2) * 2, 1, TILE_D);
  // 大むねと 両はしの かざり
  R(px + top - 2, py, w - top * 2 + 4, 4, TILE_O); R(px + top - 1, py + 1, w - top * 2 + 2, 2, TILE_L);
  for (const a of [px + top - 2, px + w - top - 1]) R(a, py - 2, 3, 3, TILE_O);
  eaves(R, px, py + h - 4, w, 4);
}
// のき先：丸い かわらの ならびと、両はしの そり
function eaves(R, px, y, w, n) {
  const cx = px + (w >> 1);
  R(px, y, w, n, TILE_O); R(px + 1, y + 1, w - 2, n - 2, TILE_L);
  for (let d = 2; d < (w >> 1) - 3; d += 6) { R(cx + d, y + 1, 2, n - 2, TILE_D); R(cx - d - 2, y + 1, 2, n - 2, TILE_D); }
  R(px, y - 1, 4, 1, TILE_O); R(px + w - 4, y - 1, 4, 1, TILE_O);
}
// 五重塔の 1かい分の 屋根（四角い 塔なので 大むねは なし）。はば w、高さ 8
export function towerRoof(x, cx, y, w) {
  const R = pen(x), px = cx - (w >> 1), In = [9, 7, 5, 3, 2];
  In.forEach((ins, k) => {
    R(px + ins, y + k, w - ins * 2, 1, k ? TILE_C : TILE_O);
    if (!k) return;
    for (let d = 3; d < (w >> 1) - ins - 2; d += 6) { R(cx + d, y + k, 1, 1, TILE_D); R(cx - d - 1, y + k, 1, 1, TILE_D); }
    R(px + ins, y + k, 1, 1, TILE_O); R(px + w - ins - 1, y + k, 1, 1, TILE_O);
  });
  eaves(R, px, y + 5, w, 3);
}
// 赤い 大ちょうちん（上下に 黒い 金具）。text は たて書き
function bigLantern(R, x, cx, y, w, h, text) {
  for (let j = 0; j < h; j++) { const e = Math.min(j, h - 1 - j), ins = e < 2 ? 4 - e : e < 5 ? 2 : e < 8 ? 1 : 0; R(cx - (w >> 1) + ins, y + j, w - ins * 2, 1, RED_D); if (e) R(cx - (w >> 1) + ins + 1, y + j, w - ins * 2 - 2, 1, '#d8483a'); }
  R(cx - (w >> 1) + 5, y - 1, w - 10, 3, '#33302e'); R(cx - (w >> 1) + 5, y + h - 2, w - 10, 3, '#33302e'); R(cx - (w >> 1) + 7, y + h - 1, w - 14, 1, GOLD);
  [...text].forEach((ch, i) => drawText(x, ch, cx - Math.floor(textWidth(ch, 'body') / 2), y + 2 + i * 12, { font: 'body', color: '#2a1d17' }));
}
// 本堂（temple）：浅草寺の 観音堂。入母屋造・間口 34.5m・高さ 29.4m、向拝の まん中に「志ん橋」の 大ちょうちん（高さ 4.5m。間口との 比で 描く）
//   https://www.senso-ji.jp/guide/guide04.html
// 神社（shrine）：浅草神社の 拝殿の 形＝入母屋造・本瓦葺・正面 7間・向拝 3間
export function drawTempleNew(x, b, T) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h, shrine = b.kind === 'shrine';
  const roofH = Math.round(h * (shrine ? 0.52 : 0.54)), baseH = shrine ? 6 : 12, wallY = py + roofH, fl = bot - baseH;
  const side = shrine ? 5 : 10, bays = 7, step = (w - side * 2 - 4) / bays, post = (i) => Math.round(px + side + step * i);
  R(px + 2, bot, w, 3, GROUND_SHADE);
  // 石の 台（きだん）
  R(px + 2, fl, w - 4, baseH, STONE_L); R(px + 3, fl + 1, w - 6, baseH - 2, STONE);
  if (!shrine) for (let a = px + 14; a < px + w - 6; a += 16) R(a, fl + 1, 1, baseH - 2, STONE_L);
  // かべ：白い しっくい、下は 朱の 格子戸
  R(px + side, wallY, w - side * 2, fl - wallY, PLASTER);
  for (let i = 0; i < bays; i++) {
    const a = post(i) + 4, ww = post(i + 1) - a, mid = i >= 2 && i <= 4, y0 = wallY + (shrine ? 9 : 14);
    if (mid) { R(a, wallY + 5, ww, fl - wallY - 5, '#4a332a'); continue; }
    R(a, y0, ww, fl - y0, RED_D); for (let q = a + 1; q < a + ww - 1; q += 3) R(q, y0 + 1, 2, fl - y0 - 2, '#a83a28');
    R(a, y0 + ((fl - y0) >> 1), ww, 1, RED_D); R(a, y0 + ((fl - y0) >> 1) - 1, ww, 1, GOLD);
  }
  // おくの 金色の かざり
  const L = post(2) + 4, Q = post(5);
  R(L, wallY + 5, Q - L, fl - wallY - 5, '#4a332a');
  if (!shrine) { R(L, wallY + 12, Q - L, 2, GOLD); for (let a = L + 6; a < Q - 6; a += 12) { R(a, wallY + 14, 3, 5, GOLD); R(a, wallY + 21, 3, 1, '#f4d88a'); } }
  // 柱・ぬき（横木）・組みもの
  for (let i = 0; i <= bays; i++) if (i < 3 || i > 4) { // まん中の 3間は 柱を 立てず おくを 見せる
    R(post(i), wallY, 4, fl - wallY, RED); R(post(i), fl - 2, 4, 2, STONE_L); }
  R(px + side, wallY, w - side * 2, 5, RED); R(px + side, wallY + 4, w - side * 2, 1, RED_D);
  for (let i = 0; i <= bays; i++) { R(post(i) - 2, wallY + 1, 8, 2, GOLD); }
  // 手すり（高欄）：まん中の 階段の 外がわ
  const sw = shrine ? 40 : 108, sL = cx - (sw >> 1), sR = cx + (sw >> 1);
  for (const [a, q] of [[px + 3, sL], [sR, px + w - 3]]) { const y = fl - (shrine ? 6 : 9); R(a, y, q - a, 2, RED); R(a, y + 4, q - a, 1, RED); for (let k = a; k < q; k += 10) R(k, y, 2, fl - y, RED); R(q - 2, y - 2, 2, fl - y + 2, RED); R(a, y - 0, 2, fl - y, RED); }
  // 階段
  const n = baseH / 3; for (let i = 0; i < n; i++) { R(sL - i, fl + i * 3, sw + i * 2, 3, STONE_L); R(sL - i, fl + i * 3, sw + i * 2, 2, i % 2 ? '#d2cec4' : '#dedad0'); }
  irimoya(R, px, py, w, roofH, shrine ? 26 : 56, shrine ? 21 : 44);
  // 向拝（まん中の はり出し）：もう 1段 前の のき
  const kw = Q - L + 24, ky = wallY - 9;
  R(cx - (kw >> 1), ky, kw, 11, TILE_O); R(cx - (kw >> 1) + 1, ky + 1, kw - 2, 7, TILE_C); for (let d = 3; d < kw / 2 - 2; d += 6) { R(cx + d, ky + 1, 1, 7, TILE_D); R(cx - d - 1, ky + 1, 1, 7, TILE_D); } R(cx - (kw >> 1) + 1, ky + 8, kw - 2, 2, TILE_L);
  for (const a of [cx - (kw >> 1) + 8, cx + (kw >> 1) - 12]) { R(a, wallY + 2, 4, bot - wallY - 3, RED); R(a, wallY + 2, 1, bot - wallY - 3, RED_D); R(a + 3, wallY + 2, 1, bot - wallY - 3, RED_D); R(a - 1, bot - 3, 6, 3, STONE_L); }
  // おさいせん箱
  const bw = shrine ? 20 : 54, bh = shrine ? 9 : 9, by = fl - bh + (shrine ? 2 : 1);
  R(cx - (bw >> 1), by, bw, bh, '#4a2f22'); R(cx - (bw >> 1) + 1, by + 1, bw - 2, bh - 2, '#9a683e'); for (let a = cx - (bw >> 1) + 3; a < cx + (bw >> 1) - 2; a += 3) R(a, by + 1, 1, 3, '#5f3f2a');
  if (shrine) { // すずと ひも、しめなわと 紙垂
    R(cx - 22, wallY + 6, 44, 3, '#a88a4a'); R(cx - 21, wallY + 6, 42, 2, '#e4cf90'); for (const d of [-17, -9, 6, 14]) { R(cx + d, wallY + 9, 2, 2, FRAME); R(cx + d + 1, wallY + 11, 2, 2, FRAME); R(cx + d, wallY + 13, 2, 2, FRAME); }
    R(cx - 1, wallY + 12, 2, by - wallY - 14, '#d84a4a'); stamp(x, ['.ooo.', 'ogggo', 'ogggo', 'ogogo', '.ooo.'], cx - 2, wallY + 8, { o: '#8a6a20', g: '#f0c848' });
  } else bigLantern(R, x, cx, wallY + 1, 28, 39, '志ん橋');
}

// ---- 海の家 ----
// トタンの 屋根に 看板を 立て、のき下に ひもの はた。前は ひらいて いて 売り場が 見える（場面は art/mise.js）。左右の はしに よしず
export function drawUminoieNew(x, b, T) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h;
  const RL = shade(b.roof, -0.45), RT = shade(b.roof, -0.16), RH = shade(b.roof, 0.3), POST = '#94694a', PL = '#5a4034', DECK = '#c0946a';
  const roofH = 20, inY = py + roofH + 2, deckY = bot - 7;
  R(px + 2, bot, w, 3, GROUND_SHADE);
  // 屋根：波がたの トタン（まい目ごとに つぎめ）
  R(px, py, w, roofH, RL); R(px + 1, py + 1, w - 2, roofH - 2, b.roof);
  for (let a = px + 4; a < px + w - 1; a += 4) R(a, py + 1, 1, roofH - 5, RT);
  R(px + 1, py + 9, w - 2, 1, RT); R(px + 1, py + 1, w - 2, 1, RH);
  for (let a = 0; a < w; a += 4) { R(px + a, py + roofH - 3, 4, 3, RL); R(px + a, py + roofH - 3, 3, 2, RH); } // なみなみの はし
  // 中
  R(px, inY - 2, w, deckY - inY + 2, PL);
  const stalls = b.stalls ?? [], n = Math.max(1, stalls.length), sw = Math.floor(w / n);
  stalls.forEach((st, i) => {
    const x0 = px + i * sw + (i ? 2 : 12), x1 = px + (i + 1) * sw - (i === n - 1 ? 12 : 2);
    R(x0, inY, x1 - x0, 14, '#c8a878'); // のれんの うしろの かべ
    shopInside(x, st.shop, x0, deckY - 24, x1 - x0, st.shop === 'ramen' ? 1 : 0, hash(b.c + i, b.r), b);
  });
  // 柱（丸太）と 床（板）
  for (let i = 0; i <= n; i++) { const a = i === n ? px + w - 4 : i ? px + i * sw - 2 : px; R(a, inY - 2, 4, deckY - inY + 2, PL); R(a + 1, inY - 2, 2, deckY - inY + 2, POST); }
  R(px, deckY, w, 7, PL); R(px + 1, deckY + 1, w - 2, 5, DECK); R(px + 1, deckY + 3, w - 2, 1, '#a87c56'); for (let a = px + 14; a < px + w - 4; a += 18) { R(a, deckY + 1, 1, 2, '#a87c56'); R(a + 9, deckY + 4, 1, 2, '#a87c56'); }
  // よしず（ひもで 3か所 あむ）
  for (const a of [px + 3, px + w - 13]) { R(a, inY, 10, deckY - inY, '#8a6c38'); for (let k = 0; k < 10; k += 2) R(a + k, inY, 1, deckY - inY - (k % 4 ? 1 : 0), '#dcc080'); for (const d of [4, 15, 27]) R(a, inY + d, 10, 1, '#8a6c38'); }
  // のれん：売り場ごと。1まいに 1つの 品
  const NC = shade(b.roof, -0.08), NL = shade(b.roof, -0.45);
  stalls.forEach((st, si) => {
    const words = (st.noren ?? []).map((id) => tr(`sign.${id}`)), tws = words.map((t) => textWidth(t, 'small')), x0 = px + si * sw + (si ? 2 : 13), x1 = px + (si + 1) * sw - (si === n - 1 ? 13 : 2);
    let pad = 8; const sum = () => tws.reduce((a, t) => a + t + pad, 0) + (words.length - 1);
    while (pad > 2 && sum() > x1 - x0) pad--;
    let nx = Math.min(Math.floor((x0 + x1 - sum()) / 2), x1 - sum()); // 入りきらない ときは よしずの 前へ（柱には かけない）
    R(x0, inY, x1 - x0, 1, POST); // さお
    words.forEach((t, i) => { const nw = tws[i] + pad; R(nx, inY, nw, 12, NL); R(nx + 1, inY + 1, nw - 2, 10, NC); drawText(x, t, nx + (pad >> 1), inY + 2, { font: 'small', color: '#ffffff' }); nx += nw + 1; });
  });
  // 屋根の 上の 看板（木の わく。左右に 貝と ヒトデ）
  if (b.sign) {
    const s = tr(`sign.${b.sign}`), gw = textWidth(s, 'small') + 34, a = cx - (gw >> 1);
    R(a, py + 2, gw, 14, PL); R(a + 1, py + 3, gw - 2, 12, '#fff6e0'); drawText(x, s, a + 17, py + 5, { font: 'small', color: INK });
    stamp(x, ['...s...', '...s...', 'sssssss', '.sssss.', '..sss..', '.ss.ss.', '.s...s.'], a + 5, py + 5, { s: '#f0904a' });
    stamp(x, ['..ppp..', '.pqpqp.', 'pqpqpqp', 'pqpqpqp', '.pqpqp.', '..ppp..', '..ppp..'], a + gw - 12, py + 5, { p: '#f0a8b8', q: '#d87a90' });
  }
}
