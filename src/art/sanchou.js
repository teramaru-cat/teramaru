// 富士山の 山頂の たてものの 絵（新しい 版）。じっさいの 写真を 見て 描いた：
//   奥宮・郵便局：黒い 溶岩の 石づみの かべに、こげ茶の 金属の 低い 屋根。奥宮は 棟に 赤い 千木と かつお木、前に 石灯ろう。鳥居は 白木
//   頂上富士館：銀色の 大きな 金属の 屋根・えんじ色の 長い 看板・白っぽい かべ。両はしは 石づみ
//   銀明館：こげ茶の 波板の かべと 屋根、足もとに 石。いまは 休み（戸が しまって いる）
//   久須志神社：うすい 緑の かべ・白い 引き戸・まん中だけ 山がたの 屋根に 白い かざり・白い こま犬。右は おまもりの 窓口
//   東京屋（吉田口の 山小屋）：風で とばない ように 石を のせた 切妻の 屋根・石づみ・表が お店
// きまりは art/machi.js と 同じ。大きさ・当たり判定は 前の 絵（art/fuji.js）と 同じ
import { makeCanvas, shade } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { pen, stamp, hash, GLASS, SHINE, FRAME } from './machi.js';

const dk = (c) => shade(c, -0.45);
const ROCK = ['#73747c', '#82838a', '#686870'], GAP = '#44444c', ROOF = '#6a5048', ROOF_D = '#3c2c28', ROOF_R = '#554039', DARK = '#2e2624', WOOD = '#a87a50', ENJI = '#8a3e3a', CREAM = '#f6efe0';
const board = (R, x, y, w, h, col) => { R(x, y, w, h, dk(col)); R(x + 1, y + 1, w - 2, h - 2, col); };
// 石づみ：大きさの ちがう 石を だんごとに つむ。かどを 1ドット おとす
function stones(R, x, y, w, h, seed = 0, cols = ROCK) {
  R(x, y, w, h, GAP);
  for (let b = y + 1, j = 0; b < y + h - 1; j++) {
    const rh = Math.min(4 + (hash(j, seed) % 2), y + h - 1 - b);
    for (let a = x + 1, i = 0; a < x + w - 1; i++) {
      let sw = 5 + (hash(i * 7 + j, seed + 3) % 5); if (x + w - 1 - (a + sw) < 4) sw = x + w - 1 - a;
      const col = cols[hash(i, j * 5 + seed) % cols.length]; R(a, b, sw, rh, col);
      const k = hash(i + 9, j + seed) % 4; if (rh > 2) R(k % 2 ? a : a + sw - 1, k > 1 ? b : b + rh - 1, 1, 1, GAP);
      a += sw + 1;
    }
    b += rh + 1;
  }
}
// 屋根の 上の 石（ひとつずつ 大きさを かえる）
const pebbles = (R, x, w, y, seed) => { for (let a = x, i = 0; a < x + w - 3; i++) { const n = 3 + (hash(i, seed) % 3), t = 2 + (hash(i + 4, seed) % 2); R(a, y - t, n, t + 1, GAP); R(a + 1, y - t + 1, n - 2 || 1, t - 1, ROCK[i % 3]); R(a + 1, y - t, n - 2, 1, GAP); a += n + 1 + (hash(i, seed + 9) % 4); } };
// 看板（文字は まん中）。box：板の 色、text：文字の 色
function sign(x, R, label, cx, y, box, text, minW = 0) { const w = Math.max(minW, textWidth(label, 'small') + 8), W = w + (w % 2); board(R, cx - W / 2, y, W, 12, box); drawText(x, label, cx, y + 2, { font: 'small', color: text, align: 'center' }); }
const win = (R, x, y, w, h) => { R(x - 1, y - 1, w + 2, h + 2, dk('#b8b0a4')); R(x, y, w, h, FRAME); const p = (w - 3) >> 1; for (const a of [x + 1, x + w - 1 - p]) { R(a, y + 1, p, h - 2, GLASS); R(a + 1, y + 2, 1, 2, SHINE); } };
const lantern = (R, cx, b) => { const C = '#c2beb6', D = '#77736c'; for (const [w, t, h] of [[4, 27, 3], [6, 24, 2], [14, 22, 3], [8, 19, 6], [12, 13, 2], [8, 11, 7], [12, 4, 4]]) { R(cx - w / 2, b - t, w, h, D); R(cx - w / 2 + 1, b - t + (h > 2 ? 1 : 0), w - 2, h > 2 ? h - 1 : h, C); } R(cx - 2, b - 18, 4, 3, D); R(cx - 6, b - 1, 12, 1, D); };
const ribs = (R, x, y, w, h, step, col) => { for (let a = x; a < x + w; a += step) R(a, y, 1, h, col); };

// 奥宮
export function okumiyaNew(label) {
  const W = 160, H = 84, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2;
  // 屋根（低い 金属の 屋根）と 棟の 赤い 千木・かつお木
  for (let j = 0; j < 17; j++) { const d = 24 - j; R(d, 12 + j, W - d * 2, 1, ROOF_D); if (j) R(d + 1, 12 + j, W - d * 2 - 2, 1, ROOF); }
  for (let i = -9; i <= 9; i++) for (let j = 1; j < 16; j++) R(m - 1 + Math.round(i * (5.9 + j * 0.11)), 12 + j, 1, 1, ROOF_R);
  R(6, 28, W - 12, 3, ROOF_D); R(7, 29, W - 14, 1, '#8c6c60');
  const RD = '#c2483c', RK = '#6e241e';
  R(m - 22, 8, 44, 5, RK); R(m - 21, 9, 42, 3, RD); for (const a of [-14, -5, 3, 12]) { R(m + a - 1, 6, 4, 4, RK); R(m + a, 7, 2, 2, RD); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { R(m + s * (20 + (i >> 1)) - 1, 8 - i, 3, 1, RK); R(m + s * (20 + (i >> 1)), 8 - i, 1, 1, RD); }
  // 石の かべ・左右の 小さい 戸・まん中の 入口
  stones(R, 8, 31, W - 16, 45, 2);
  for (const a of [40, W - 52]) { R(a, 46, 12, 30, DARK); R(a + 1, 47, 10, 29, '#584038'); R(a + 8, 60, 1, 3, '#b8a060'); }
  R(m - 22, 42, 44, 34, DARK); R(m - 21, 43, 42, 33, '#7a5238'); R(m - 18, 46, 36, 30, '#2a211f');
  R(m - 18, 49, 36, 1, '#e8dcb0'); for (const a of [-13, -5, 4, 12]) { R(m + a, 50, 1, 2, CREAM); R(m + a + 1, 52, 1, 2, CREAM); } // しめなわと 紙
  R(m - 18, 62, 36, 1, WOOD); for (let a = m - 17; a < m + 18; a += 3) R(a, 63, 1, 13, WOOD); // 木の さく
  board(R, m - 11, 66, 22, 10, '#a8743e'); for (let a = m - 8; a < m + 8; a += 4) R(a, 68, 2, 1, '#5a3a20'); // さいせんばこ
  sign(x, R, label, m, 31, '#4a3a34', CREAM);
  // 前の 左右に 出た 石の かべ と 石の だん・石灯ろう
  for (const a of [0, W - 22]) { R(a, 29, 22, 4, ROOF_D); R(a + 1, 30, 20, 2, ROOF); stones(R, a, 33, 22, 49, a); pebbles(R, a + 1, 20, 29, a + 3); }
  R(22, 76, W - 44, 6, '#4e4a4a'); R(23, 77, W - 46, 4, '#a09a92'); ribs(R, 34, 77, W - 68, 4, 13, '#77716a');
  for (const a of [31, W - 31]) lantern(R, a, 82);
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 4, h: 22 } };
}

// 白木の 鳥居（奥宮・吉田口の 頂上）
export function toriiShiraki() {
  const [c, x] = makeCanvas(52, 48), R = pen(x), C = '#e6dac4', D = '#8a7a64', G = '#c6b698', ST = '#bcb8b0';
  for (const a of [10, 36]) { R(a, 8, 6, 40, D); R(a + 1, 8, 4, 40, C); R(a + 2, 22, 1, 8, G); R(a + 3, 32, 1, 7, G); R(a - 2, 42, 10, 6, '#726e68'); R(a - 1, 43, 8, 4, ST); }
  for (let d = 0; d < 26; d++) { const up = d > 22 ? 3 : d > 17 ? 2 : d > 11 ? 1 : 0; for (const a of [26 + d, 25 - d]) { const y = 4 - up; R(a, y, 1, 9, D); if (d < 25) { R(a, y + 1, 1, 7, C); R(a, y + 4, 1, 1, G); } } }
  R(6, 18, 40, 6, D); R(7, 19, 38, 4, C); for (const a of [7, 17, 33, 43]) R(a, 17, 2, 2, D); R(23, 11, 6, 8, D); R(24, 12, 4, 7, C);
  return { img: c, ox: 26, oy: 47, solid: null };
}

// 頂上富士館
export function fujikanNew(label) {
  const W = 96, H = 60, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, S = '#ccd2d4', SD = '#a2abb0', SK = '#6a747a';
  for (let j = 0; j < 24; j++) { const d = Math.round(13 - j * 0.56); R(d, j, W - d * 2, 1, SK); if (j) R(d + 1, j, W - d * 2 - 2, 1, j % 5 === 4 ? SD : S); } // 大きな 金属の 屋根（よこの 線）
  for (let i = -3; i <= 3; i++) for (let j = 1; j < 23; j++) R(m - 1 + Math.round(i * (11 + j * 0.15)), j, 1, 1, SD);
  R(0, 23, W, 2, SK);
  stones(R, 2, 25, W - 4, 33, 5);
  R(8, 36, W - 16, 22, '#77746c'); R(9, 36, W - 18, 22, '#e2ded2');
  for (const a of [11, W - 27]) { R(a, 40, 16, 18, '#8d8a82'); R(a + 1, 41, 14, 17, '#c6c6c0'); for (let b = 43; b < 58; b += 3) R(a + 1, b, 14, 1, '#aaaaa4'); } // シャッター
  R(m - 18, 39, 36, 19, DARK); for (const [a, w] of [[-17, 10], [7, 10]]) { R(m + a, 40, w, 18, '#7c5a40'); R(m + a + 1, 41, w - 2, 9, GLASS); R(m + a + 1, 45, w - 2, 1, '#7c5a40'); R(m + a + 4, 41, 1, 9, '#7c5a40'); R(m + a + 1, 52, w - 2, 5, '#9a7454'); } // 引き戸
  R(m - 7, 40, 14, 18, '#3c2e2a'); for (const [a, b, k] of [[-5, 43, '#d85a4a'], [-1, 44, '#f0c44c'], [3, 43, '#5a9cc8'], [-4, 50, '#e8dcb0'], [1, 51, '#6cb07a']]) R(m + a, b, 3, 4, k); // 中の おみやげ
  board(R, 5, 25, W - 10, 12, ENJI); drawText(x, label, m, 27, { font: 'small', color: CREAM, align: 'center' });
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 8, h: 14 } };
}

// 富士山頂郵便局
export function yubinkyokuNew(label) {
  const W = 96, H = 60, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, RD = '#c4504a';
  stones(R, 4, 9, W - 8, 49, 8);
  R(0, 6, W, 5, ROOF_D); R(1, 7, W - 2, 3, ROOF); ribs(R, 5, 7, W - 8, 3, 6, ROOF_R); pebbles(R, 3, W - 6, 6, 4);
  R(m - 13, 27, 26, 31, ROOF_D); R(m - 12, 28, 24, 30, '#7a5238'); R(m - 10, 30, 20, 28, '#3c2e2a'); // 入口。中に カウンター
  R(m - 10, 31, 20, 6, '#c89a64'); R(m - 8, 32, 4, 4, CREAM); R(m + 1, 32, 6, 4, CREAM); R(m - 10, 46, 20, 2, '#d8b080'); R(m - 10, 48, 20, 10, '#a8764a');
  R(m - 16, 24, 32, 4, ROOF_D); R(m - 15, 25, 30, 2, '#8c6c60');
  sign(x, R, label, m, 12, RD, '#ffffff', 40);
  R(m + 17, 29, 7, 24, '#8a7a64'); R(m + 18, 30, 5, 22, CREAM); for (let b = 32; b < 50; b += 4) { R(m + 19, b, 3, 1, DARK); R(m + 20, b + 1, 1, 2, DARK); } // たての 木の 札
  board(R, m + 27, 30, 15, 17, '#5a4844'); R(m + 28, 31, 13, 2, RD); for (let b = 35; b < 45; b += 2) R(m + 30, b, b % 4 === 3 ? 9 : 7, 1, CREAM); // ごあんない
  board(R, 11, 36, 13, 15, RD); R(13, 39, 9, 2, '#5a1e1a'); stamp(x, ['ttttt', '.....', 'ttttt', '..t..', '..t..'], 15, 43, { t: '#ffffff' }); R(15, 51, 5, 7, '#5a5660'); R(16, 51, 3, 7, '#8e8c96'); // ポスト
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 8, h: 14 } };
}

// 銀明館（いまは 休み）
export function ginmeikanNew(label) {
  const W = 96, H = 60, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, B = '#74584c', BD = '#3e2e28';
  for (let j = 0; j < 19; j++) { const d = 10 - Math.round(j * 0.55); R(d, j, W - d * 2, 1, BD); if (j) R(d + 1, j, W - d * 2 - 2, 1, '#85685a'); }
  for (let i = -8; i <= 8; i++) for (let j = 1; j < 18; j++) R(m - 1 + Math.round(i * (4.9 + j * 0.06)), j, 1, 1, '#6a5046');
  R(9, 5, W - 18, 1, '#c0bcb4'); R(0, 18, W, 3, BD); R(1, 19, W - 2, 1, '#c0bcb4'); // 雪どめの 棒
  R(4, 21, W - 8, 37, BD); R(5, 21, W - 10, 37, B); ribs(R, 7, 21, W - 14, 37, 4, '#614840'); // 波板の かべ
  R(m - 16, 34, 32, 24, BD); for (const [a, k] of [[-15, '#b0683c'], [0, '#8a6a54']]) { R(m + a, 35, 15, 23, k); R(m + a + 2, 37, 11, 1, shade(k, -0.25)); R(m + a + 2, 47, 11, 1, shade(k, -0.25)); } R(m - 3, 46, 2, 3, DARK); R(m + 1, 46, 2, 3, DARK); R(m - 3, 47, 6, 1, '#c8c4bc'); // さびた 戸と かんぬき
  for (const a of [13, W - 29]) { R(a, 30, 16, 12, BD); R(a + 1, 31, 14, 10, WOOD); R(a + 1, 34, 14, 1, '#82603c'); R(a + 1, 38, 14, 1, '#82603c'); } // 板で ふさいだ まど
  stones(R, 2, 47, 26, 11, 11, ['#7c6a68', '#6e6e76', '#8a5c50']); stones(R, W - 28, 47, 26, 11, 14, ['#7c6a68', '#6e6e76', '#8a5c50']);
  sign(x, R, label, m, 20, '#4a3a34', CREAM);
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 8, h: 14 } };
}

// 東京屋（吉田口の 頂上の 山小屋。表は お店）
export function yamagoyaNew(label, cloth = '#4a86b0') {
  const W = 96, H = 60, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, T = '#8c9298', TD = '#4c545c';
  for (let j = 0; j < 17; j++) { const d = 7 - Math.round(j * 0.4); R(d, 4 + j, W - d * 2, 1, TD); if (j) R(d + 1, 4 + j, W - d * 2 - 2, 1, j % 6 === 5 ? '#747a82' : T); }
  for (const [b, s] of [[6, 1], [12, 2], [18, 3]]) pebbles(R, 8 - s, W - 14 + s * 2, b, s * 7); // 石を のせた 屋根
  R(0, 20, W, 3, TD); R(1, 21, W - 2, 1, '#b0866a');
  R(4, 23, W - 8, 35, '#5e4632'); R(5, 23, W - 10, 35, '#bc9468'); ribs(R, 9, 23, W - 16, 35, 8, '#a47e56');
  stones(R, 2, 40, 14, 18, 21, ['#7c5c56', '#6a5452', '#8a6a62']); stones(R, W - 16, 40, 14, 18, 24, ['#7c5c56', '#6a5452', '#8a6a62']);
  // お店の 窓口：のれん・たなの 品物・カウンター
  R(18, 33, 42, 25, '#4a3626'); R(19, 34, 40, 13, '#e8c68c'); for (let a = 19; a < 59; a += 8) { R(a, 33, 8, 5, dk(cloth)); R(a, 33, 7, 4, cloth); } R(38, 38, 2, 2, TD); R(37, 40, 4, 2, '#fff2b0');
  for (const [a, h, k] of [[21, 5, '#d85a4a'], [24, 5, '#5aa878'], [27, 5, '#d85a4a'], [43, 4, '#f0c44c'], [47, 6, '#f6efe0'], [51, 4, '#5a9cc8'], [55, 5, '#d85a4a']]) { R(a, 47 - h, 3, h, dk(k)); R(a, 47 - h, 2, h, k); }
  R(17, 47, 44, 3, '#5e4632'); R(18, 47, 42, 2, '#d8b080'); R(19, 50, 40, 8, '#8a6442'); for (const a of [23, 32, 41, 50]) { R(a, 51, 6, 6, CREAM); R(a + 1, 52, 4, 1, '#d85a4a'); R(a + 1, 54, 4, 1, '#9a8a78'); } // おしながき
  // 入口・金剛杖
  R(64, 33, 15, 25, '#4a3626'); R(65, 34, 13, 24, '#9a7048'); R(67, 36, 4, 9, GLASS); R(72, 36, 4, 9, GLASS); R(71, 34, 1, 24, '#4a3626'); R(69, 49, 1, 3, '#f0c44c'); R(73, 49, 1, 3, '#f0c44c');
  for (const [a, k] of [[81, '#d85a4a'], [84, '#f6efe0'], [87, '#d85a4a']]) { R(a, 32, 1, 26, '#e6cf98'); R(a + 1, 32, 3, 3, k); }
  sign(x, R, label, m, 21, CREAM, '#3a2a22');
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 8, h: 14 } };
}

// 久須志神社
export function kusushiNew(label) {
  const W = 160, H = 84, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, G = '#bccac0', GD = '#6c7c72', RR = '#94685a', RK = '#56382e';
  for (let j = 0; j < 15; j++) { const d = 12 - Math.round(j * 0.6); R(d, 18 + j, W - d * 2, 1, RK); if (j) R(d + 1, 18 + j, W - d * 2 - 2, 1, j % 5 === 4 ? '#7c5446' : RR); }
  for (const [b, s] of [[20, 1], [26, 2], [31, 3]]) pebbles(R, 11 - s * 2, W - 22 + s * 4, b, s * 5);
  R(2, 32, W - 4, 3, RK); R(3, 33, W - 6, 1, '#b08474');
  R(8, 35, W - 16, 47, GD); R(9, 35, W - 18, 46, G); for (const a of [34, W - 36]) R(a, 35, 2, 46, '#8fa096');
  // まん中の 山がたの 屋根と 白い かざり
  for (let j = 0; j < 22; j++) { const w = 4 + Math.round(j * 1.7); R(m - w - 3, 9 + j, w * 2 + 6, 1, RK); R(m - w - 2, 9 + j, w * 2 + 4, 1, RR); if (j > 4) { R(m - w + 5, 9 + j, w * 2 - 10, 1, G); } }
  stamp(x, ['....oooo....', '..oowwwwoo..', '.owwowwowwo.', 'owwwwwwwwwwo', 'owowwoowwowo', '.owwwwwwwwo.', '..oooooooo..'], m - 6, 3, { o: '#8a8a88', w: '#f6f4ee' });
  R(m - 43, 31, 86, 2, RK);
  // 白い 引き戸の 入口
  R(m - 25, 46, 50, 36, '#7a5048'); R(m - 24, 47, 48, 35, '#a87468'); R(m - 21, 50, 42, 32, '#2e2624');
  for (const a of [-21, 11]) { R(m + a, 50, 10, 32, '#e8e6dc'); for (let b = 52; b < 68; b += 6) { R(m + a + 1, b, 3, 4, GLASS); R(m + a + 5, b, 4, 4, GLASS); } R(m + a + 1, 71, 8, 1, '#bcb8ac'); }
  R(m - 11, 52, 22, 1, '#e8dcb0'); for (const a of [-8, 0, 7]) R(m + a, 53, 1, 3, CREAM); board(R, m - 10, 71, 20, 10, '#a8743e'); for (let a = m - 7; a < m + 7; a += 4) R(a, 73, 2, 1, '#5a3a20');
  sign(x, R, label, m, 35, '#f4f2ea', '#3a2a22');
  // 右：おまもりの 窓口、左：まど
  R(W - 33, 48, 23, 22, '#5a4436'); R(W - 32, 49, 21, 15, '#e0c48e'); for (const [a, b, k] of [[0, 0, '#d85a4a'], [4, 0, '#5a9cc8'], [8, 0, '#f0c44c'], [12, 0, '#d85a4a'], [16, 0, '#6cb07a'], [2, 6, '#f6efe0'], [7, 6, '#9a7ac8'], [13, 6, '#f6efe0']]) { R(W - 31 + a, 51 + b, 3, 4, k); R(W - 30 + a, 50 + b, 1, 1, CREAM); } R(W - 34, 64, 25, 3, '#5a4436'); R(W - 33, 64, 23, 2, '#c89a64'); R(W - 33, 67, 23, 14, '#9a7048');
  win(R, 13, 48, 18, 15);
  // 石づみと こま犬
  for (const a of [36, W - 54]) stones(R, a, 52, 18, 30, a, ['#5c5054', '#6c5c5c', '#54484c']);
  stones(R, 6, 68, 28, 14, 31, ['#5c5054', '#6c5c5c', '#54484c']);
  const dog = ['.oooo....', 'owwwwo...', 'owowwoo..', 'owwwwwwo.', '.oowwwwo.', '..owwwwo.', '..owowwwo', '..owowwwo', '.oooooooo'];
  for (const s of [0, 1]) { const a = s ? m + 29 : m - 42; board(R, a, 72, 13, 10, '#d8d4cc'); stamp(x, dog.map((r) => (s ? r : [...r].reverse().join(''))), a + 2, 64, { o: '#85827c', w: '#f4f2ec' }); }
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 4, h: 22 } };
}

// ---- 富士宮口 五合目 ----
// 仮の 売店（レストハウスは 2021年の 火事の あと とりこわされた。いまは バス乗り場の ユニットハウスが 売店と 休憩所）。
// 写真の とおり 6つ ならんだ 箱：左から かべ・まど・かべ・休憩所の 入口・まど・売店の 入口。平らな 灰色の 屋根、木目の 茶色の かべ、こげ茶の 鉄の 柱
export function kasetsuBaiten(label) {
  const U = 38, N = 6, W = U * N + 1, H = 70, [c, x] = makeCanvas(W, H), R = pen(x), m = W >> 1;
  const F = '#64483e', FD = '#3a2824', P = '#b47844', PD = '#94602f', T = '#b2b8ba', TL = '#8e9698', IN = '#2e2a2c';
  R(0, 0, W, 17, '#5c6468'); R(1, 1, W - 2, 15, T); R(1, 15, W - 2, 1, TL);
  for (let i = 0; i < N; i++) { const a = i * U; if (i) R(a - 1, 1, 3, 15, '#7a5a4e'); R(a + 13, 1, 1, 15, TL); R(a + 25, 1, 1, 15, TL); } // 屋根の 板と つぎ目
  R(0, 16, W, 5, FD); R(1, 17, W - 2, 3, F);
  R(0, 21, W, 42, FD); R(0, 62, W, 4, FD); R(1, 63, W - 2, 2, F);
  for (let i = 0; i < N; i++) { const a = i * U; R(a + 3, 21, U - 5, 41, P); R(a + 13, 21, 1, 41, PD); R(a + 25, 21, 1, 41, PD); } // 木目の かべ
  for (let i = 0; i <= N; i++) { const a = Math.max(0, i * U - 1); R(a, 17, i && i < N ? 4 : 3, 48, FD); R(a + 1, 17, i && i < N ? 2 : 1, 48, F); } // 鉄の 柱
  for (const a of [2, 36, 74, 110, 150, 188, W - 9]) { R(a, 66, 8, 4, '#85827c'); R(a + 1, 66, 6, 3, '#cfccc4'); } // 下の コンクリートの ブロック
  const window = (a, w) => { R(a, 30, w, 17, FD); R(a + 1, 31, w - 2, 15, GLASS); R(a + 2, 32, 1, 4, SHINE); R(a + (w >> 1), 31, 1, 15, FD); R(a + (w >> 1) + 2, 32, 1, 4, SHINE); };
  window(U + 6, 27);
  // 休憩所：黒っぽい 札・あいた 戸と ガラスの 戸・中の 長い つくえ
  const door = (a) => { R(a, 32, 31, 30, FD); R(a + 1, 33, 29, 29, IN); R(a + 15, 33, 15, 29, F); R(a + 17, 35, 12, 13, GLASS); R(a + 18, 36, 1, 3, SHINE); R(a + 17, 51, 12, 9, '#523a32'); };
  const r = U * 3 + 4; door(r); R(r + 1, 48, 14, 2, '#b88a58'); R(r + 3, 50, 1, 12, '#8a8a8c'); R(r + 7, 52, 5, 2, '#d8643c'); R(r + 9, 54, 1, 8, '#8a8a8c');
  board(R, r + 2, 23, 27, 8, '#4c4640'); R(r + 5, 25, 15, 1, '#d8c870'); R(r + 5, 27, 19, 1, CREAM); R(r + 22, 25, 2, 1, '#d8c870');
  // まど（中に 品物）と 換気の 箱
  const v = U * 4 + 6; window(v, 27); for (const [d, h, k] of [[2, 4, '#d8574a'], [5, 6, '#4a90c8'], [9, 5, '#f0c040'], [15, 6, '#4a90c8'], [19, 4, '#6ab070'], [22, 5, '#d8574a']]) R(v + d, 46 - h, 2, h, k); R(v + 3, 22, 9, 7, '#8f887c'); R(v + 4, 23, 7, 5, '#e2dccc');
  // 売店：白い 看板・あいた 戸から 見える たなと 金剛杖・はり紙
  const s = U * 5 + 4; door(s); R(s + 1, 33, 14, 1, '#fff2b0');
  for (const b of [41, 48]) { R(s + 1, b, 14, 1, '#8a8a8c'); } for (const [d, b, h, k] of [[2, 41, 4, '#f0c040'], [5, 41, 5, '#d8574a'], [9, 41, 3, '#e8935a'], [12, 41, 5, '#6ab070'], [5, 48, 4, '#4a90c8'], [8, 48, 5, '#4a90c8'], [12, 48, 4, '#f6efe0']]) R(s + d, b - h, 2, h, k);
  for (const d of [1, 3]) R(s + d, 43, 1, 19, '#e6cf98'); R(s + 1, 52, 5, 10, '#a83c34'); R(s + 8, 54, 6, 8, '#b88a58'); R(s + 8, 56, 6, 1, '#8a6442');
  R(s + 19, 37, 5, 7, '#ffffff'); R(s + 20, 38, 3, 1, '#d8574a'); R(s + 20, 40, 3, 1, '#8a8a8c'); R(s + 20, 42, 2, 1, '#8a8a8c'); R(s + 25, 40, 3, 5, '#f6e070');
  board(R, U * 5 + 1, 21, 37, 12, '#f8f6f0'); drawText(x, label, U * 5 + 20, 23, { font: 'small', color: '#6a3a28', align: 'center' });
  for (const a of [r, s]) { R(a, 64, 18, 4, '#6a4c30'); R(a + 1, 65, 16, 1, '#d0a468'); R(a + 1, 66, 16, 1, '#b88a58'); } // 木の ふみ台
  return { img: c, ox: m, oy: H - 2, solid: { w: W - 4, h: 24 } };
}

// 仮設トイレ（みどりの わくに 白い 戸。高さ 約240cm）
export function kasetsuToilet(n = 5) {
  const U = 16, W = U * n + 1, H = 46, [c, x] = makeCanvas(W, H), R = pen(x), G = '#3c7c70', GD = '#1f4a42';
  for (let i = 0; i < n; i++) {
    const a = i * U; R(a, 1, U + 1, 41, GD); R(a + 1, 2, U - 1, 39, G); R(a + 1, 0, U - 1, 2, '#8d918e'); R(a + 1, 1, U - 1, 1, '#e8eae4');
    R(a + 2, 7, 13, 34, GD); R(a + 3, 8, 11, 33, '#dfe1da'); R(a + 7, 3, 3, 3, '#d8574a');
    R(a + 5, 14, 7, 8, '#9cc860'); R(a + 6, 15, 5, 6, '#ffffff'); R(a + 7, 16, 3, 1, '#8a8a8c'); R(a + 7, 18, 3, 1, '#8a8a8c');
    R(a + 4, 25, 3, 4, '#8a8e8c'); R(a + 5, 26, 1, 1, i === 1 || i === 4 ? '#d8574a' : '#4a90c8'); // あいて いるか（青）・つかって いるか（赤）
    R(a + 1, 41, U - 1, 5, '#5c6062'); R(a + 2, 42, U - 3, 2, '#a4a8a8'); R(a + 2, 44, U - 3, 1, '#85898a');
  }
  return { img: c, ox: W >> 1, oy: H - 1, solid: { w: W - 2, h: 12 } };
}

// 登山口の 看板：こげ茶の 板 2まいに 白い 文字、丸太の 柱（五合目の「富士山表口五合目・標高 2400M」）
export function tozanguchiNew(line1, line2) {
  const w1 = textWidth(line1, 'small') + 12, w2 = textWidth(line2, 'small') + 12, W = Math.max(48, w1, w2) + (Math.max(48, w1, w2) % 2), H = 40, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, B = '#5c4c48', L = '#a08a74';
  for (const a of [m - 24, m + 19]) { R(a, 8, 5, 32, dk(L)); R(a + 1, 8, 3, 31, L); R(a + 2, 30, 1, 4, '#86705c'); R(a + 1, 36, 1, 3, '#86705c'); }
  for (const [y, t, w] of [[0, line1, W], [15, line2, w2 + (w2 % 2)]]) {
    const a = m - w / 2; R(a, y, w, 13, dk(B)); R(a + 1, y + 1, w - 2, 11, B); // 板と 木目
    for (let i = a + 3, k = 0; i < a + w - 8; i += 9 + (hash(k, y) % 8), k++) R(i, y + (k % 2 ? 1 : 11), 4 + (hash(k, y + 5) % 4), 1, '#4c3e3c');
    drawText(x, t, m, y + 2, { font: 'small', color: '#f4f0e6', align: 'center' });
  }
  return { img: c, ox: m, oy: 39, solid: { w: W - 4, h: 4 } };
}

// 溶岩の 岩：ごつごつの 黒っぽい 岩（red は 赤茶の 岩）。小さい あなと ひびが ある
const ROCKS = {
  big: [['......ooooo...........', '....oobbbbboo.........', '...obbbbpbbbbo..ooo...', '..obbpbbbbbbcbooabbo..', '..obbbbbbcbcbbbbbbbbo.', '.obbabbbbbcbbbbbpbbbo.', '.obbbbbbbcbbbpbbbbabbo', 'obpbbbpbbcbbbbbbbbbbbo', 'obbbbbbbcbbabbbbcbbbbo', 'obbabbbbcbbbbbbcbbpbbo', 'obbbbbbbbbbbpbbcbbbbbo', 'obbbpbbbbbbbbbbbbbbbo.', '.ooobbbboobbbbbooobbo.', '....oooo..ooooo...oo..'],
    ['.............oooo.....', '..........ooobbbbo....', '.........obbbbpbbbo...', '...ooo..obbbbbbbbbbo..', '..obbbooobbabbbbcbbo..', '.obbpbbbbcbbbbbcbbbbo.', '.obbbbbbcbbbpbbcbbabo.', 'obbbabbbcbbbbbbbbbbbo.', 'obbbbbbbbcbbbbabbbpbbo', 'obpbbbbabbcbbbbbbbbbbo', 'obbbbbbbbbcbbpbbbcbbbo', '.obbbbpbbbbbbbbbcbbbbo', '.oobbbbbooobbbbbbboobo', '...ooooo...ooooooo..o.']],
  small: [['....oooo......', '..oobbbbo.....', '.obbbpbbboo...', '.obabbbcbbbo..', 'obbbbbcbbpbbo.', 'obpbbbcbbbbbo.', 'obbbbbbbbabbbo', '.obboobbbbbbo.', '..oo..oooooo..'],
    ['.......ooo....', '.....oobbbo...', '..ooobbbpbbo..', '.obbbbbcbbbbo.', '.obpbbcbbabbo.', 'obbbbbcbbbbbbo', 'obbabbbbbpbbbo', 'obbbbbbboobbo.', '.ooooooo..oo..']],
};
export function lavaRockNew(size) {
  const pal = (b) => ({ o: shade(b, -0.5), b, c: shade(b, -0.28), p: shade(b, -0.28), a: shade(b, 0.2) });
  const make = (rows, b) => { const [c, x] = makeCanvas(rows[0].length, rows.length); stamp(x, rows, 0, 0, pal(b)); return { img: c, ox: rows[0].length >> 1, oy: rows.length - 1, solid: { w: rows[0].length - 2, h: 4 } }; };
  const variants = [make(ROCKS[size][0], '#645458'), make(ROCKS[size][1], '#7a4c46')];
  return { ...variants[0], variants };
}

// 剣ヶ峰の 石碑：黒い 石の 四角い 柱が 丸い 石に のっている。本物の 大きさ（人の 背くらい）なので、「日本最高峰富士山剣ヶ峰」の うち「剣ヶ峰」だけ（2027-01-01 ユーザー）。右の 小さい 白い 柱は 三角点の しるし
export function sekihiNew() {
  const tall = 30, W = 40, H = tall + 6, [c, x] = makeCanvas(W, H), R = pen(x), m = W / 2, S = '#56585c', D = '#26282c';
  for (const [y, w] of [[0, 16], [1, 20], [2, 22], [3, 24], [4, 24], [5, 22]]) { R(m - w / 2, H - 6 + y, w, 1, '#55504c'); if (y && y < 5) R(m - w / 2 + 1, H - 6 + y, w - 2, 1, '#9a938b'); } R(m - 8, H - 3, 3, 1, '#7d766f'); R(m + 5, H - 2, 3, 1, '#7d766f');
  R(m - 4, 0, 8, 1, D); R(m - 6, 1, 12, tall + 1, D); R(m - 4, 1, 8, 1, '#8c9094'); R(m - 5, 2, 10, tall - 1, S); R(m - 5, 2, 10, 1, '#74787c');
  [...'剣ヶ峰'].forEach((ch, i) => drawText(x, ch, m, 4 + i * 9, { font: 'small', color: '#eceadf', align: 'center' }));
  R(m + 14, H - 11, 5, 11, '#77736c'); R(m + 15, H - 10, 3, 9, '#f2f0ea'); R(m + 16, H - 8, 1, 2, '#55504c'); R(m + 16, H - 5, 1, 2, '#55504c');
  return { img: c, ox: m, oy: H - 1, solid: { w: 22, h: 6 } };
}

// 旧富士山測候所（いまは 人の いない 観測所）：溶岩の 石がきの 上に、銀色の 波板の たてもの・レーダーの あった まるい 台・こげ茶の 低い たてもの・白い アンテナ
export function sokkojoNew() {
  const W = 104, H = 72, [c, x] = makeCanvas(W, H), R = pen(x), S = '#bcc0c0', SD = '#9aa0a2', SK = '#5a6064', B = '#6a4e46', BK = '#38282a';
  // レーダーの あった まるい 台（上は 平ら）
  for (const [y, h, w] of [[0, 1, 30], [1, 2, 38], [3, 17, 42]]) R(75 - w / 2, y, w, h, SK);
  R(61, 1, 28, 1, '#8e9496'); R(57, 2, 36, 1, '#8e9496'); R(55, 4, 40, 4, S); R(55, 8, 40, 6, '#4e4648'); R(55, 14, 40, 6, SD); for (let a = 61; a < 94; a += 7) { R(a, 4, 1, 4, SD); R(a, 8, 1, 6, '#6e6668'); R(a, 14, 1, 6, SK); }
  // 銀色の 波板の たてもの・太陽電池・戸
  R(50, 18, 52, 36, SK); R(51, 19, 50, 35, S); for (let a = 53; a < 101; a += 3) R(a, 21, 1, 33, SD); R(50, 18, 52, 3, SK); R(51, 19, 50, 1, '#dfe2e0');
  R(84, 26, 14, 16, '#24344c'); R(85, 27, 12, 14, '#3f68a0'); for (const a of [88, 92]) R(a + 1, 27, 1, 14, '#6e94c0'); for (const b of [31, 36]) R(85, b, 12, 1, '#6e94c0');
  R(60, 35, 12, 19, SK); R(61, 36, 10, 18, '#8a9094'); R(63, 38, 6, 5, GLASS); R(68, 46, 1, 2, '#3a3e42');
  // こげ茶の 低い たてもの・えんとつ・ならんだ 太陽電池
  R(16, 32, 35, 22, BK); R(17, 33, 33, 21, B); R(15, 30, 36, 3, SK); R(16, 31, 34, 1, '#dfe2e0'); ribs(R, 20, 34, 28, 6, 4, '#573e38');
  for (const a of [21, 31, 41]) { R(a, 24, 2, 7, SK); R(a - 1, 23, 4, 3, SK); R(a, 24, 2, 1, '#dfe2e0'); }
  R(18, 41, 31, 9, '#24344c'); for (let i = 0; i < 5; i++) { R(19 + i * 6, 42, 5, 3, '#3f68a0'); R(19 + i * 6, 46, 5, 3, '#3f68a0'); }
  // 白い アンテナ（鉄の 足の 上）
  for (let j = 0; j < 15; j++) { const d = 3 - Math.floor(j / 5); R(d, 31 + j, 14 - d * 2, 1, '#8a8e92'); if (j && j < 14) R(d + 1, 31 + j, 12 - d * 2, 1, '#f2f3f0'); }
  R(1, 46, 2, 8, SK); R(11, 46, 2, 8, SK); R(1, 49, 12, 1, SK); for (let i = 0; i < 4; i++) { R(3 + i, 46 + i, 1, 1, SK); R(10 - i, 46 + i, 1, 1, SK); }
  stones(R, 0, 53, W, 18, 41, ['#5e5256', '#6e5852', '#544a50', '#7a5650']);
  return { img: c, ox: W / 2, oy: H - 2, solid: { w: W - 4, h: 16 } };
}

// 火口の ふちの 峰：赤茶の 砂れきの 山に、黒い 溶岩の がけと 灰色の 石。seed で ひとつずつ 形が ちがう
export function dakeNew(big, seed) {
  const W = big ? 72 : 50, H = big ? 38 : 27, [c, x] = makeCanvas(W, H), R = pen(x), side = hash(seed, 1) % 2 ? 1 : -1;
  const px = W / 2 + side * (hash(seed, 2) % (big ? 8 : 5)), B = '#804a3c', K = '#4c4046', O = '#3e2622', top = [];
  for (let a = 0, jag = 0, left = 0; a < W; a++) {
    if (!left--) { left = 1 + (hash(a, seed + 3) % 4); jag = (hash(a, seed + 4) % 4) - 1; }
    const t = a < px ? (px - a) / px : (a - px) / (W - px); top[a] = Math.max(0, Math.min(H - 2, Math.round((H - 4) * (t < 0.14 ? t * 0.4 : t - 0.084) * 1.09 + (t > 0.9 ? 1 : jag))));
  }
  for (let a = 0; a < W; a++) { const y = top[a], n = Math.max(top[a - 1] ?? H - 1, top[a + 1] ?? H - 1, y + 1); R(a, y, 1, H - y, B); R(a, y, 1, n - y, O); }
  // 黒い 溶岩の がけ（上の ほう。片がわへ のびる）と たての ひび
  for (let a = 2; a < W - 2; a++) { const d = (a - px) * side, len = W * 0.3; if (d < -W * 0.1 || d > len) continue; const y = Math.max(top[a - 1], top[a + 1], top[a] + 1), h = Math.max(0, Math.round((H * 0.34) * (1 - Math.max(0, d) / len * 0.6)) + (hash(a >> 1, seed + 6) % 4) - 1); const e = Math.min(H - 5, y + h); if (e <= y) continue; R(a, y, 1, e - y, hash(a, seed + 8) % 4 ? K : O); if (hash(a, seed + 9) % 3 === 0) R(a, y + 1, 1, 2, '#6a5c62'); }
  // ちらばる 石・赤い 砂れき
  for (let i = 0; i < (big ? 46 : 24); i++) { const a = 3 + (hash(i, seed + 11) % (W - 7)), y = 4 + (hash(i, seed + 12) % (H - 6)), t = Math.max(top[a - 1], top[a], top[a + 1], top[a + 2]); if (y < t + Math.round(H * 0.3)) continue; const k = i % 4; if (k === 0) { R(a, y, 3, 2, O); R(a, y, 2, 1, '#8c8284'); } else R(a, y, k === 1 ? 2 : 1, 1, ['', '#a0604c', '#5e362e', '#9a8c8a'][k]); }
  for (let a = 3 + (hash(seed, 14) % 6); a < W - 7; a += 9 + (hash(a, seed + 13) % 13)) { const n = 3 + (hash(a, seed + 15) % 3); R(a, H - 3, n, 3, O); R(a + 1, H - 2, n - 2, 1, '#7a6c6e'); R(a, H - 3, 1, 1, B); } // すその 石
  return { img: c, ox: W / 2, oy: H - 1, solid: { w: big ? 56 : 36, h: 8 } };
}
