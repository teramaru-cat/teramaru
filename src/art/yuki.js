// ゆきの きたぐにの 小物の 絵（新しい 版）：雪の 木・雪だるま
// きまりは art/machi.js と 同じ。足もとの 当たり判定は 前の 絵と 同じ（1ドット 約5.5cm）

import { makeCanvas } from '../core/renderer.js';
import { makeRng } from '../core/rng.js';
import { pen } from './machi.js';

const SNOW = '#fafcff', SNOW_D = '#d3dfeb', SNOW_L = '#8499b0', LEAF = '#4b8a5c', LEAF_D = '#38704a', LEAF_L = '#234a34', BARK = '#8a6244', BARK_D = '#4e3526';
const isSnow = (d, i) => d[i] > 200 && d[i + 2] > 225; // 雪の ドットか
// 絵の 外がわに 1ドットの ふち（雪の まわりは 青い 灰色、ほかは line）
function edge(c, line, snow = SNOW_L) {
  const x = c.getContext('2d'), { width: W, height: H } = c, d = x.getImageData(0, 0, W, H).data;
  const at = (a, b) => (a >= 0 && b >= 0 && a < W && b < H && d[(b * W + a) * 4 + 3] > 0 ? (b * W + a) * 4 : -1);
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    if (at(a, b) >= 0) continue;
    const n = [at(a, b + 1), at(a + 1, b), at(a - 1, b), at(a, b - 1)].filter((i) => i >= 0); if (!n.length) continue;
    x.fillStyle = n.every((i) => isSnow(d, i)) ? snow : line; x.fillRect(a, b, 1, 1);
  }
  return c;
}
const mound = (R, cx, y, w) => { R(cx - w + 2, y - 1, w * 2 - 2, 1, SNOW_D); R(cx - w, y, w * 2 + 2, 1, SNOW_D); }; // 根もとの 雪

// もみの木：4だんの 葉。だんごとに 雪が つもり、葉の 先は ぎざぎざ
export function snowTreeNew() {
  const W = 46, H = 66, [c, x] = makeCanvas(W, H), R = pen(x), m = 22;
  R(m - 2, 46, 6, 20, BARK_D); R(m - 1, 46, 4, 19, BARK); mound(R, m, 65, 7);
  for (const [t, h, w] of [[36, 17, 21], [24, 17, 17], [13, 15, 13], [3, 13, 8]]) {
    const [k, q] = makeCanvas(W, H), P = pen(q);
    for (let a = 0; a <= w; a++) {
      const u = a / w, top = t + Math.round(h * 0.8 * u ** 0.9), low = Math.max(top + 1, t + h - 3 + Math.round(2 * u) - [0, 1, 3, 1][(a + 1) % 4]);
      const s = Math.min(low - 1, top + 3 + [0, 1, 2, 2, 1, 0][a % 6] + (a < 3 ? 2 : 0));
      for (const e of [m - a, m + 1 + a]) { P(e, top, 1, low - top + 1, LEAF); P(e, top, 1, Math.max(1, s - top), SNOW); if (s - top > 2) P(e, s - 1, 1, 1, SNOW_D); }
      if (a % 5 === 3 && low - s > 3) for (const e of [m - a, m + 1 + a]) P(e, s + 2, 1, 2, LEAF_D);
    }
    x.drawImage(edge(k, LEAF_L), 0, 0);
  }
  return { img: c, ox: m + 1, oy: H - 1, solid: { w: 8, h: 4 } };
}
function branchTree(W, H, seed, { trunk, col, line, w0, split }) {
  const [c, x] = makeCanvas(W, H), R = pen(x), rng = makeRng(seed), m = W / 2 - 1, [k, q] = makeCanvas(W, H), P = pen(q);
  const grow = (a, b, ang, len, w) => {
    let px = a, py = b;
    for (let i = 0; i <= len; i++) { px = a + Math.cos(ang) * i; py = b + Math.sin(ang) * i - (i / len) ** 2 * 2; P(Math.round(px - w / 2 + 0.5), Math.round(py - w / 2 + 0.5), w, w, col); }
    if (len < 7) return;
    for (const s of [-1, 1]) grow(px, py, ang + s * (0.38 + rng.int(3) * 0.08) + (-Math.PI / 2 - ang) * 0.12, len * (0.66 + rng.int(3) * 0.05), Math.max(1, w - 1));
  };
  for (const [y, ang, len, w] of split) for (const s of ang === 0 ? [0] : [-1, 1]) grow(m + 0.5, y, -Math.PI / 2 + s * ang, len, w);
  P(m - w0 / 2 + 1, trunk, w0, H - trunk - 1, col); P(m - w0 / 2, H - 4, w0 + 2, 3, col);
  // 枝の 上に 雪
  const d = q.getImageData(0, 0, W, H).data, on = (a, b) => b >= 0 && d[(b * W + a) * 4 + 3] > 0;
  for (let b = 1; b < trunk; b++) for (let a = 0; a < W; a++) if (on(a, b) && !on(a, b - 1)) P(a, b - 1, 1, on(a, b + 1) ? 2 : 1, SNOW);
  x.drawImage(edge(k, line), 0, 0); mound(R, m, H - 1, 7);
  return { c, R, m };
}
// 葉の おちた 木：枝が ひろがり、枝の 上に 雪
export function snowTreeBareNew() {
  const { c, R, m } = branchTree(52, 66, 5, { trunk: 40, col: BARK, line: BARK_D, w0: 6, split: [[46, 0.95, 12, 3], [41, 0.42, 12, 3], [39, 0, 11, 3]] });
  for (const [a, y] of [[-1, 48], [2, 53], [0, 57]]) R(m + a, y, 1, 3, '#6e4c34');
  return { img: c, ox: m + 1, oy: 65, solid: { w: 6, h: 4 } };
}

// ---- 雪だるま ---- 小さな 2つの 玉・点の 目・ほそい にんじん・まっすぐな 枝の 手・赤い バケツ
const MAN_L = '#56667c', COAL = '#2f2d34', TWIG = '#6a4a2a', RED = '#d84a3a', RED_D = '#7e241c';
const ball = (R, cx, cy, r, cut = 0) => { for (let d = -r; d <= r - cut; d++) { const h = Math.floor(Math.sqrt((r + 0.35) ** 2 - d * d)); R(cx - h, cy + d, h * 2 + 1, 1, SNOW); } };
export function snowmanNew() {
  const [c, x] = makeCanvas(23, 25), R = pen(x), [k, q] = makeCanvas(23, 25), P = pen(q);
  ball(P, 11, 17, 6, 1); P(6, 21, 11, 2, SNOW); ball(P, 11, 9, 4); P(6, 22, 11, 1, SNOW_D); x.drawImage(edge(k, MAN_L, MAN_L), 0, 0);
  R(1, 13, 5, 1, TWIG); R(17, 13, 5, 1, TWIG); for (const a of [0, 22]) R(a, 12, 1, 1, TWIG); for (const a of [2, 20]) R(a, 12, 1, 1, TWIG);
  R(7, 1, 9, 5, RED_D); R(8, 2, 7, 3, RED); R(9, 8, 1, 1, COAL); R(13, 8, 1, 1, COAL); R(10, 10, 3, 1, '#f08a30'); R(11, 16, 1, 1, COAL); R(11, 19, 1, 1, COAL);
  return { img: c, ox: 11, oy: 23, solid: { w: 12, h: 4 } };
}
