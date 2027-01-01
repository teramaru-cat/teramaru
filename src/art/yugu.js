// 公園の 遊具の 絵（新しい 版）：ブランコ・ぞうの すべり台・砂場・ジャングルジム・土管・ふんすい
// きまりは art/machi.js と 同じ。大きさ・当たり判定（solid・reach）は 前の 絵と 同じ（1ドット 約5.5cm）

import { makeCanvas, shade } from '../core/renderer.js';
import { pen, stamp, FRAME } from './machi.js';

const dk = (c) => shade(c, -0.45), CHAIN = '#8a929c', CONC = '#c0bab0', CONC_D = '#8a8478';
const RED = '#dc6a5c', YEL = '#f0c450', BLUE = '#5a9cc8', GRN = '#6cb07a';
// だ円（先に 1ドットの でっぱりが 出ない）。wide=1 で よこに 1ドット 広い（まん中が 2ドット）
const el = (x, cx, cy, rx, ry, col, wide = 0) => { x.fillStyle = col; for (let d = -ry; d <= ry; d++) { const h = Math.floor(rx * Math.sqrt(1 - (d / (ry + 0.5)) ** 2) + 0.5); x.fillRect(cx - h, cy + d, h * 2 + 1 + wide, 1); } };
// 太さ t の ななめの 線（たてに 1だんずつ）
const leg = (R, x0, y0, x1, y1, t, col) => { for (let y = y0; y <= y1; y++) { const a = Math.round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)); R(a - 1, y, t + 2, 1, dk(col)); R(a, y, t, 1, col); } };
// 絵の 外がわに 1ドットの ふち（となりの 色の こい 色）
function edge(c) {
  const x = c.getContext('2d'), { width: W, height: H } = c, d = x.getImageData(0, 0, W, H).data;
  const at = (a, b) => { if (a < 0 || b < 0 || a >= W || b >= H) return null; const i = (b * W + a) * 4; return d[i + 3] ? [d[i], d[i + 1], d[i + 2]] : null; };
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    if (at(a, b)) continue;
    const n = at(a, b + 1) ?? at(a, b - 1) ?? at(a + 1, b) ?? at(a - 1, b);
    if (n) { x.fillStyle = `rgb(${n.map((v) => Math.round(v * 0.55)).join()})`; x.fillRect(a, b, 1, 1); }
  }
  return c;
}

// ---- ブランコ ---- 2人のり。足は 手前と おくの 2本ずつ
export function swingNew() {
  const [c, x] = makeCanvas(50, 42), R = pen(x);
  for (const s of [0, 1]) { const m = (v, t) => (s ? 50 - v - t : v); leg(R, m(7, 2), 3, m(9, 2), 36, 2, shade(BLUE, -0.15)); leg(R, m(6, 2), 3, m(2, 2), 40, 2, BLUE); R(m(1, 4), 39, 4, 2, CONC_D); R(m(8, 4), 36, 4, 2, CONC_D); }
  R(3, 1, 44, 4, dk(BLUE)); R(4, 2, 42, 2, BLUE); for (const a of [3, 44]) { R(a, 0, 3, 6, dk(YEL)); R(a + 1, 1, 1, 4, YEL); }
  [[14, RED], [27, YEL]].forEach(([a, col]) => { // くさりと いた
    for (const q of [a + 1, a + 7]) { R(q - 1, 4, 3, 2, dk(BLUE)); for (let y = 6; y < 28; y++) R(q, y, 1, 1, y % 3 ? CHAIN : '#c8ced4'); }
    R(a - 1, 28, 11, 4, dk(col)); R(a, 29, 9, 2, col);
  });
  return { img: c, ox: 25, oy: 40, solid: { w: 44, h: 3 } };
}

// ---- ぞうの すべり台 ---- 鼻が すべる ところ。うしろの はしごから のぼる
export function slideNew() {
  const [c, x] = makeCanvas(56, 46), R = pen(x), G = '#93b8d4', GD = '#7aa2c2', IN = '#f2cc60';
  // はしご（右）と 手すり
  for (const d of [0, 5]) for (let y = 10; y < 44; y++) R(44 + Math.round((y - 10) * 0.12) + d, y, 2, 1, RED);
  for (let y = 14; y < 42; y += 5) R(46 + Math.round((y - 10) * 0.12), y, 4, 2, FRAME);
  R(33, 4, 13, 2, RED); for (const a of [33, 38, 44]) R(a, 4, 2, 9, RED);
  // からだ・足
  el(x, 34, 22, 12, 11, G); R(25, 24, 7, 20, G); R(37, 24, 7, 20, G); R(32, 30, 5, 3, G);
  // 頭の 上から 鼻の 先まで すべる（curve は すべる 面の 高さ）
  const P = [[2, 40], [5, 39], [8, 34], [11, 26], [14, 18], [18, 13], [24, 10], [34, 9]];
  const curve = (a) => { const i = P.findIndex((p) => a <= p[0]); if (i < 1) return P[0][1]; const [p, q] = [P[i - 1], P[i]]; return Math.round(p[1] + ((q[1] - p[1]) * (a - p[0])) / (q[0] - p[0])); };
  el(x, 24, 20, 9, 9, G);
  for (let a = 3; a <= 17; a++) R(a, curve(a), 1, Math.min(a < 11 ? 8 : 12, 43 - curve(a)), G);
  for (let a = 18; a <= 34; a++) R(a, curve(a), 1, 8, G);
  for (let a = 2; a <= 34; a++) { const y = curve(a); x.clearRect(a, 0, a < 33 ? 1 : 0, y - 1); R(a, y - 1, 1, Math.max(3, curve(a - 1) - y + 2), IN); }
  edge(c);
  // 耳・目・つめ
  el(x, 31, 20, 5, 6, dk(G)); el(x, 31, 20, 4, 5, GD); el(x, 31, 20, 2, 3, '#e8b4bc');
  R(21, 17, 2, 3, '#3f4a58'); R(21, 17, 1, 1, FRAME);
  for (const a of [26, 29, 38, 41]) R(a, 42, 2, 2, FRAME);
  return { img: c, ox: 28, oy: 44, solid: { w: 46, h: 4 } };
}

// ---- 砂場 ---- 丸太の わく・砂の お城・バケツ・シャベル・型で ぬいた ほし（上を 歩ける）
export function sandboxNew() {
  const [c, x] = makeCanvas(50, 30), R = pen(x), W = '#b98a5c', D = dk(W), S = '#ecd8a8', SD = '#d6bc84', SL = dk(S);
  R(2, 3, 46, 24, S);
  for (let a = 0; a < 50; a += 5) for (const y of [0, 24]) { R(a, y + 1, 5, 5, D); R(a + 1, y, 3, 6, D); R(a + 1, y + 1, 3, 4, W); R(a + 2, y + 2, 1, 1, '#dcb484'); } // 丸太の 頭
  for (const a of [0, 45]) for (let y = 5; y < 24; y += 5) { R(a, y, 5, 5, D); R(a + 1, y + 1, 3, 3, W); R(a + 2, y + 2, 1, 1, '#dcb484'); }
  for (const [a, y, n] of [[7, 20, 4], [22, 21, 3], [37, 8, 4], [24, 8, 3], [9, 8, 3]]) { R(a, y, n, 1, SD); R(a + 1, y + 1, n, 1, SD); }
  stamp(x, ['.......r.......', '.......rr......', '.......k.......', '.....k.kk.k....', '.....kkkkkk....', '.....ksssssk...', '..k.kksssskk.k.', '..kkkksssskkkk.', '..kssssskssssk.', '..kssssskkssssk', '.kssssskkksssk.', '.kssssskkksssk.', '.kkkkkkkkkkkkk.'].map((r) => r.padEnd(15, '.').slice(0, 15)), 9, 8, { r: RED, k: '#b89658', s: '#f6e6be' });
  // バケツ・シャベル・ほし
  R(30, 9, 8, 1, CHAIN); R(30, 10, 8, 7, dk(BLUE)); R(31, 11, 6, 5, BLUE); R(31, 11, 6, 1, S); R(33, 13, 2, 2, YEL);
  R(27, 20, 6, 1, dk(RED)); R(26, 19, 1, 3, dk(RED)); R(33, 18, 5, 5, dk(RED)); R(34, 19, 3, 3, RED);
  stamp(x, ['..s..', '.sss.', 'sssss', '.sss.', '.s.s.'], 40, 15, { s: SD });
  return { img: c, ox: 25, oy: 27, solid: null };
}

// ---- ジャングルジム ---- 下 2だんは 3つ、いちばん上は まん中だけ。おくの 棒は うすい 色
export function jungleGymNew() {
  const [c, x] = makeCanvas(42, 44), R = pen(x), N = 11;
  const bar = (a, y, w, h, col) => { R(a - 1, y - 1, w + 2, h + 2, dk(col)); R(a, y, w, h, col); };
  const rig = (ox, oy, v, hz, joint) => {
    for (const [i, top] of [[0, 1], [1, 0], [2, 0], [3, 1]]) bar(ox + i * N, oy + top * N, 2, (3 - top) * N + 2, v);
    for (const [j, a, n] of [[0, 1, 1], [1, 0, 3], [2, 0, 3]]) { const col = hz[j]; bar(ox + a * N, oy + j * N, n * N + 2, 2, col); }
    if (joint) for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (j || i === 1 || i === 2) R(ox + i * N, oy + j * N, 2, 2, joint);
  };
  const pale = (k) => shade(k, 0.25);
  // おく
  for (const [i, top] of [[0, 1], [1, 0], [2, 0], [3, 1]]) R(5 + i * N, 1 + top * N, 1, (3 - top) * N, pale(BLUE));
  R(5 + N, 1, N, 1, pale(RED)); R(5, 1 + N, 3 * N, 1, pale(YEL)); R(5, 1 + 2 * N, 3 * N, 1, pale(GRN));
  rig(2, 6, BLUE, [RED, YEL, GRN], FRAME);
  return { img: c, ox: 19, oy: 41, solid: { w: 34, h: 5 } };
}

// ---- 土管 ---- 3本つみ。口の ふち・中は くらく、おくに むこうの 明かり。根もとに 草
export function pipesNew() {
  const [c, x] = makeCanvas(50, 42), R = pen(x);
  const disc = (a, b, r, col, w = 0) => el(x, a, b, r, r, col, w);
  for (const [a, b] of [[13, 27], [36, 27]]) { disc(a, b, 12, CONC_D); disc(a, b, 11, CONC); disc(a, b, 8, CONC_D); disc(a, b, 7, '#57545c'); disc(a, b, 3, '#77747c'); }
  for (const [r, col] of [[12, CONC_D], [11, CONC], [8, CONC_D], [7, '#57545c'], [3, '#77747c']]) disc(24, 12, r, col, 1);
  // ひび・つぎはぎ
  for (const [p, q] of [[4, 20], [5, 21], [5, 22], [6, 23]]) R(p, q, 1, 1, CONC_D); for (const [p, q] of [[43, 33], [44, 32], [44, 31], [45, 30]]) R(p, q, 1, 1, CONC_D);
  for (const a of [0, 20, 27, 44]) stamp(x, ['.g..g.', 'g.g.gg', 'gggggg', '.gggg.'], a, 37, { g: '#5f9644' });
  return { img: c, ox: 25, oy: 39, solid: { w: 42, h: 8 } };
}

// ---- ふんすい ---- 石づみの まるい 池・まん中の 皿・水は 2コマ
export function fountainNew() {
  const frames = [0, 1].map((f) => {
    const [c, x] = makeCanvas(56, 50), R = pen(x), E = (b, rx, ry, col) => el(x, 28, b, rx, ry, col), W = '#6ab4de', WL = '#a4d6ee', WD = '#4a92c2', SP = '#d2eefa';
    // 池：外の 石づみ・ふち・水
    E(37, 27, 11, CONC_D); E(36, 26, 11, '#a8a296'); E(33, 27, 11, CONC_D); E(33, 26, 10, '#d4cec2'); E(33, 22, 8, CONC_D); E(33, 21, 7, W);
    for (const d of [5, 14, 21]) for (const a of [28 + d, 27 - d]) R(a, d > 20 ? 40 : d > 10 ? 43 : 45, 1, d > 20 ? 3 : 3, CONC_D); // 石の つぎめ
    for (let a = 11; a < 46; a++) { const y = 33 - Math.round(7 * Math.sqrt(1 - ((a - 28) / 21) ** 2)); R(a, y, 1, 2, WD); } // おくの 水の ふち
    for (const [d, y, n] of f ? [[9, 36, 5], [14, 33, 3]] : [[11, 35, 5], [7, 38, 4]]) { R(28 + d, y, n, 1, WL); R(28 - d - n + 1, y, n, 1, WL); }
    // 柱と 皿
    R(24, 20, 9, 15, CONC_D); R(25, 20, 7, 14, '#d4cec2'); R(23, 33, 11, 3, CONC_D); R(24, 33, 9, 2, '#d4cec2');
    E(18, 13, 3, CONC_D); E(18, 12, 2, '#a8a296'); E(17, 12, 2, '#d4cec2'); E(16, 11, 1, CONC_D); E(16, 10, 1, W);
    // 皿から こぼれる 水
    for (const d of [8, 11]) for (let y = 19; y < 35 - (d > 9 ? 2 : 0); y++) { const on = (y + f * 2 + d) % 4 < 3; if (on) { R(28 + d, y, 1, 1, SP); R(28 - d, y, 1, 1, SP); } }
    // ふき上げる 水（左右 おなじ 弧）
    R(27, 4 + f, 3, 13 - f, SP); R(28, 3 + f, 1, 13, '#ffffff');
    for (const [d, y] of f ? [[2, 5], [3, 4], [4, 4], [5, 5], [6, 7], [7, 9], [7, 11], [8, 13]] : [[2, 4], [3, 3], [4, 3], [5, 4], [6, 6], [7, 8], [8, 10], [8, 12]]) { R(28 + d, y, 1, 2, SP); R(28 - d, y, 1, 2, SP); }
    for (const [d, y] of f ? [[10, 7], [4, 1]] : [[11, 9], [5, 0]]) { R(28 + d, y, 1, 1, SP); R(28 - d, y, 1, 1, SP); }
    for (const d of [8, 11]) { R(27 + d, 36 - (d > 9 ? 2 : 0), 3, 1, SP); R(27 - d, 36 - (d > 9 ? 2 : 0), 3, 1, SP); }
    return c;
  });
  return { img: frames[0], frames, ox: 28, oy: 46, solid: { w: 48, h: 18 }, reach: { dy: -10, rx: 29, ry: 15 } };
}

// ---- ベンチ ---- 上から 見おろす 向きで、すわる ところに 奥行きを つける
// flat：町の 置物（せもたれなし。木の 板と コンクリートの 台）
// paw：公園の、てらまりんぐの 相手（水色の にくきゅう）。アップも 同じ デザイン（足の あいだを てらまるが とおるので 高い）
const WOOD = '#c48a54', SEAT = '#dca874', SKY = '#86bcd8', SKYL = '#aed8ea', PIPE = '#e4e6e4';
// 左 はんぶん（右は はんてん）。d：板の ふち w：板 s：すわる 面 k・i：足 e：おくの 足
const ROWS = {
  flat: ['.ddddddddddddd', 'dsssssssssssss', 'dsssssssssssss', 'dwwwwwwwwwwwww', 'dsssssssssssss', 'dsssssssssssss', 'dwwwwwwwwwwwww', 'dwwwwwwwwwwwww', '.ddddddddddddd', '...kiiiik.....', '...kiiiik.....', '...kiiiik.....', '...kkkkkk.....'],
  paw: ['..dddddddddddd', '.dwwwwwwwwwwpw', 'dwwwwwwwwwpwpw', 'dwwwwwwwwwpwww', 'dwwwwwwwwwwwpp', 'dwwwwwwwwwwppp', '.dwwwwwwwwwwpp', '.ddddddddddddd', 'dsssssssssssss', 'dsssssssssssss', 'dsssssssssssss', 'dwwwwwwwwwwwww', '.ddddddddddddd', '...kikek......', '...kikek......', '...kikkk......', '...kkk........'],
};
const PALS = {
  flat: { d: dk(WOOD), w: WOOD, s: SEAT, k: CONC_D, i: CONC },
  paw: { d: dk(SKY), w: SKY, s: SKYL, p: '#fff8ec', k: dk(PIPE), i: PIPE, e: shade(PIPE, -0.2) },
};
export function benchNew(style = 'flat') {
  const rows = ROWS[style], [c, x] = makeCanvas(28, rows.length);
  stamp(x, rows.map((r) => r + [...r].reverse().join('')), 0, 0, PALS[style]);
  return { img: c, ox: 14, oy: rows.length - 1, solid: { w: 26, h: 5 } };
}
// アップ（1ドット＝2）。far：おくの 足
const E2 = (v) => Math.round(v / 2) * 2;
const flat2 = (ctx, x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(E2(x), E2(y), w, h); };
const ink2 = (ctx, x, y, w, h, col, cut = 0) => { // cut：かどを おとす
  flat2(ctx, x - 2 + cut, y - 2, w + 4 - cut * 2, h + 4, dk(col)); if (cut) flat2(ctx, x - 2, y - 2 + cut, w + 4, h + 4 - cut * 2, dk(col));
  flat2(ctx, x + cut, y, w - cut * 2, h, col); if (cut) flat2(ctx, x, y + cut, w, h - cut * 2, col);
};
export function drawBenchLeg(ctx, x, fy, top, far) { ink2(ctx, x - 2, top, 4, fy - top - 2, far ? shade(PIPE, -0.2) : PIPE); }
export function drawBenchBody(ctx, x, gy) {
  const P = '#fff8ec';
  ink2(ctx, x - 64, gy - 102, 128, 32, SKY, 4);
  flat2(ctx, x - 6, gy - 86, 12, 8, P); flat2(ctx, x - 4, gy - 88, 8, 2, P); flat2(ctx, x - 4, gy - 78, 8, 2, P); // にくきゅう
  for (const [a, y] of [[-12, -90], [8, -90], [-6, -96], [2, -96]]) flat2(ctx, x + a, gy + y, 4, 6, P);
  ink2(ctx, x - 66, gy - 66, 132, 18, SKYL, 2); flat2(ctx, x - 66, gy - 52, 132, 4, SKY);
}

// ---- つめとぎの 柱 ---- 下に 麻ひもを まいて ある（ひもの 高さは てらまるが のびて とどく ところ）
const ROPE = '#e6cf98', ROPE_D = '#c4a468';
function rope(R, cx, y, h) { // まん中 cx（2ドットの 左がわ）・はば 8
  const D = dk(ROPE);
  R(cx - 4, y, 10, h, D); R(cx - 3, y - 1, 8, h + 2, D); R(cx - 3, y, 8, h, ROPE);
  for (let j = 2; j < h; j += 3) R(cx - 3, y + j, 8, 1, ROPE_D);
  for (const [a, b, n] of [[-1, 4, 4], [1, 3, 5], [3, 5, 4]]) R(cx + a, y + b, 1, n, D); // つめの あと
  for (const [a, b] of [[-5, 5], [6, 9], [-5, h - 3]]) R(cx + a, y + b, 1, 2, ROPE_D); // ほつれ
}
// コンクリートの 電柱：うで木と がいし・変圧器・番号の 札
export function scratchNew() {
  const [c, x] = makeCanvas(28, 72), R = pen(x), b = (a, y, w, h, col) => { R(a, y, w, h, dk(col)); R(a + 1, y + 1, w - 2, h - 2, col); }, ST = '#8e98a4', WH = '#f4f2ea', P = '#c4c0b6';
  b(11, 0, 6, 72, P);
  for (const [y, w] of [[5, 26], [12, 20]]) { for (const d of [w / 2 - 3, w / 2 - 8]) for (const a of [14 + d, 12 - d]) { R(a - 1, y - 4, 4, 4, dk(WH)); R(a, y - 3, 2, 3, WH); } b(14 - w / 2, y, w, 3, ST); }
  for (const a of [3, 17]) { b(a, 19, 8, 12, ST); R(a + 1, 22, 6, 1, dk(ST)); R(a + 3, 17, 2, 2, dk(ST)); }
  for (const [a, y] of [[9, 36], [17, 40], [9, 44], [17, 48]]) R(a, y, 2, 1, dk(ST)); // 足場の ボルト
  R(12, 35, 4, 8, '#4a86b8'); R(13, 37, 2, 1, WH); R(13, 39, 2, 1, WH);
  rope(R, 13, 53, 16);
  return { img: c, ox: 14, oy: 71, solid: { w: 6, h: 4 } };
}
