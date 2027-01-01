// みなみの うみべの 小物の 絵（新しい 版）：ヤシの木・パラソル
// きまりは art/machi.js と 同じ。足もとの 当たり判定は 前の 絵と 同じ（1ドット 約5.5cm）

import { makeCanvas, shade } from '../core/renderer.js';
import { pen, stamp } from './machi.js';

const dk = (c) => shade(c, -0.45);
const LEAF = '#5fae52', LEAF_B = '#478a42', LEAF_L = '#8fcb6a', LINE = '#2a5a34', LINE_B = '#234a2e';
// 絵の 外がわに 1ドットの ふち
function edge(c, col) {
  const x = c.getContext('2d'), { width: W, height: H } = c, d = x.getImageData(0, 0, W, H).data;
  const on = (a, b) => a >= 0 && b >= 0 && a < W && b < H && d[(b * W + a) * 4 + 3] > 0;
  x.fillStyle = col;
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) x.fillRect(a, b, 1, 1);
  return c;
}
// 羽の ような 葉 1まい：(x0, y0) から s の 向き（-1 左・1 右）へ。len よこの 長さ・up 上がる 高さ・down 先の たれる 深さ・hang 小さい 葉の 長さ
function frond(W, H, x0, y0, s, len, up, down, hang, back) {
  const [c, x] = makeCanvas(W, H), R = pen(x), col = back ? LEAF_B : LEAF, ys = [];
  for (let i = 0; i <= len; i++) { const t = i / len; ys.push(Math.round(y0 - up * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) + (up + down) * t ** 2.4)); }
  const X = (i) => (s < 0 ? x0 - i : x0 + 1 + i);
  for (let i = 0; i <= len; i++) {
    const t = i / len, full = Math.max(1, Math.round(hang * Math.sin(Math.PI * (0.18 + 0.74 * t)))), n = i % 3 === 2 ? Math.max(1, full - 3) : full; // ぎざぎざ
    R(X(i), ys[i], 1, n + 1, col); if (t > 0.1 && t < 0.85 && i % 3 !== 2) R(X(i), ys[i] - 1, 1, 1, col);
    if (i && Math.abs(ys[i] - ys[i - 1]) > 1) R(X(i), Math.min(ys[i], ys[i - 1]), 1, Math.abs(ys[i] - ys[i - 1]), col);
  }
  if (!back) for (let i = 1; i < len - 2; i++) R(X(i), ys[i], 1, 1, LEAF_L); // まん中の すじ
  return edge(c, back ? LINE_B : LINE);
}
// まん中に 立つ 葉（左右 おなじ。はばは 偶数）。cx：まん中 2ドットの 左がわ
function spear(W, H, cx, top, h) {
  const [c, x] = makeCanvas(W, H), R = pen(x);
  for (let j = 0; j < h; j++) { const full = Math.round(5 * Math.sin(Math.PI * (0.1 + (0.8 * j) / h))), n = j % 3 === 0 ? Math.max(0, full - 2) : full; R(cx - n, top + j, 2 + n * 2, 1, LEAF); }
  R(cx, top + 2, 2, h - 3, LEAF_L);
  return edge(c, LINE);
}
// ココヤシ：ほそく しなる みき・大きく たれる 葉・実
export function palmNew() {
  const W = 58, H = 74, [c, x] = makeCanvas(W, H), R = pen(x), B = '#b48a5c', D = dk(B);
  const tx = (y) => 28 - Math.round(5 * Math.sin(((H - 1 - y) / 56) * Math.PI * 0.5) ** 2 - 5); // 根もとは 右、上は まん中
  for (let y = 17; y < H; y++) { const f = y > H - 4 ? 1 : 0; R(tx(y) - 2 - f, y, 6 + f * 2, 1, D); R(tx(y) - 1 - f, y, 4 + f * 2, 1, B); }
  for (let y = 24; y < H - 3; y += 5) R(tx(y) - 1, y, 4, 1, shade(B, -0.22));
  R(tx(H - 1) - 3, H - 1, 8, 1, D);
  for (const a of [[16, 9, 2, 5], [24, 3, 10, 6]]) for (const s of [-1, 1]) x.drawImage(frond(W, H, 28, 14, s, ...a, true), 0, 0);
  x.drawImage(spear(W, H, 28, 1, 16), 0, 0);
  for (const a of [[26, 9, 9, 7], [17, 2, 17, 6]]) for (const s of [-1, 1]) x.drawImage(frond(W, H, 28, 14, s, ...a, false), 0, 0);
  for (const [a, b] of [[24, 18], [30, 18], [27, 21]]) stamp(x, ['.oo.', 'obbo', 'obbo', '.oo.'], a, b, { o: '#4e3422', b: '#8f6238' });
  return { img: c, ox: tx(H - 1) + 1, oy: H - 1, solid: { w: 8, h: 4 } };
}

// ---- パラソル ---- c1・c2：しまの 色。ぼうの 根もとは 砂を もって ある
const POLE = '#f2eee2', SAND = '#d4b87c';
function parasolPole(R, cx, y, h) { // cx：まん中 2ドットの 左がわ
  R(cx - 1, y, 4, h, dk(POLE)); R(cx, y, 2, h, POLE);
  const b = y + h; R(cx - 3, b - 3, 8, 1, '#a88c54'); R(cx - 5, b - 2, 12, 2, '#a88c54'); R(cx - 2, b - 2, 6, 1, SAND); R(cx - 4, b - 1, 10, 1, SAND);
}
export const PARASOL_COLORS = { parasol: ['#e0665a', '#fbf4e6'], parasolB: ['#4a98cc', '#fbf4e6'], parasolC: ['#5fae7c', '#f4cc5c'] };
// よこから 見た 形：7まいの 布・なみの 形の すそ
export function parasolNew(id = 'parasol') {
  const [c1, c2] = PARASOL_COLORS[id];
  const W = 46, H = 46, [c, x] = makeCanvas(W, H), R = pen(x), L = 19;
  parasolPole(R, 22, 14, H - 14);
  const [k, q] = makeCanvas(W, H), P = pen(q);
  for (let b = 3; b <= L + 2; b++) for (let a = 0; a < W; a++) {
    const h = 21.5 * Math.sqrt(1 - Math.min(1, Math.max(0, (L - b) / (L - 2))) ** 2), d = a + 0.5 - W / 2; if (Math.abs(d) > h) continue;
    const th = (Math.asin(Math.max(-1, Math.min(1, d / h))) / Math.PI + 0.5) * 7, n = Math.min(6, Math.floor(th)), f = th - n;
    if (b > L - 1 + Math.round(3 * Math.sin(Math.PI * f))) continue; // すその なみ
    P(a, b, 1, 1, n % 2 ? c2 : c1);
  }
  edge(k, dk(c1)); x.drawImage(k, 0, 0); R(22, 0, 2, 3, dk(c1));
  return { img: c, ox: W / 2, oy: H - 1, solid: { w: 4, h: 3 } };
}
