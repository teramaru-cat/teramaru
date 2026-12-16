// うえの（3-2）の 小物：動物園の さく・表門（看板の ある 入り口）・不忍池の スワンボート・ボート乗り場
// 大きさは 人（160cm が 29ドット → 1ドット 約5.5cm）に あわせる。

import { makeCanvas } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { tr, lang } from '../i18n/index.js';
import { pen } from './zoo.js';
import { makePerson } from './people.js';

const INK = '#2a1d17';
const rect = (x, X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };

// まわりに 1ドットの ふち（体と 外の さかいだけ）
function outline(c) {
  const x = c.getContext('2d');
  const { width: W, height: H } = c;
  const d = x.getImageData(0, 0, W, H).data;
  const A = (i, j) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 0;
  x.fillStyle = INK;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!A(i, j) && (A(i - 1, j) || A(i + 1, j) || A(i, j - 1) || A(i, j + 1))) x.fillRect(i, j, 1, 1);
  }
  return c;
}

// ---- 動物園の さく（緑の 鉄。高さ 18 = 約 1m。人は こえられない）。game/ueno.js が 辺ごとに 呼ぶ ----
// drawH(ctx, x0, yb, w, gap)：横の 辺（下の はしが yb）。drawV(ctx, x, top, h, gap)：たての 辺（はば 4 の 当たりの 左が x、1マスずつ）
// 柱は 8ドット おき（あいだ 約 33cm）で どこも 同じ。すき間は 描かない（2026-12-16 ユーザー：てらまるは 細いので 柱の あいだを すりぬける）。gap は 使わない
const FH = 18;
function posts(len) {
  const out = [];
  for (let v = 3; v < len - 1; v += 8) out.push(v);
  return out;
}
export function zooFenceProp() {
  const C = { post: '#2e4a38', postL: '#4e7a5a', rail: '#4e7a5a', railD: '#2e4a38' }; // 緑の 鉄
  return {
    drawH(ctx, x0, yb, w, gap) {
      const top = yb - FH;
      for (const x of posts(w)) {
        rect(ctx, x0 + x, top + 1, 2, FH - 1, C.post);
        rect(ctx, x0 + x, top + 1, 1, FH - 1, C.postL);
      }
      // よこ木：上と 下（どちらも つながる）
      rect(ctx, x0, top, w, 3, C.railD);
      rect(ctx, x0, top, w, 2, C.rail);
      rect(ctx, x0, yb - 5, w, 2, C.railD);
      rect(ctx, x0, yb - 5, w, 1, C.rail);
    },
    drawV(ctx, x, top, h, gap) {
      // よこから 見ると 柱が かさなって 1本の おびに 見える。上の よこ木は 柱の 高さぶん 上に
      for (const y of posts(h)) {
        rect(ctx, x + 1, top + y - FH + 3, 2, FH - 1, C.post);
        rect(ctx, x + 1, top + y - FH + 3, 1, FH - 1, C.postL);
      }
      rect(ctx, x + 1, top - FH + 2, 2, h, C.rail);
    },
  };
}

// ---- 表門：2本の 柱の 上に 大きな 看板「うえの どうぶつえん」（英語は UENO ZOO）。柱の あいだ 64 を くぐる ----
// 看板の 字は ことばで かわるので、ことばごとに 作って とっておく
const GATE = { W: 92, H: 66, open: 64 };
const GC = { pillar: '#c8b494', pillarD: '#a8946e', cap: '#7a6a52', board: '#fbf6e8', frame: '#3a7a4a', frameD: '#2a5a36', leaf: '#5aa04a', text: '#2a3a2a' };
function drawGate() {
  const { W, H, open } = GATE;
  const [c, x] = makeCanvas(W + 2, H + 2);
  const o = (X, Y, w, h, col) => rect(x, X + 1, Y + 1, w, h, col);
  const cx = W / 2;
  const pw = (W - open) / 2; // 柱の はば 14
  // 柱（石づくり。上に 帽子）
  for (const px of [0, W - pw]) {
    o(px + 1, 20, pw - 2, H - 20, GC.pillar);
    for (let y = 26; y < H; y += 6) o(px + 1, y, pw - 2, 1, GC.pillarD); // 石の めじ
    o(px, H - 3, pw, 3, GC.pillarD); // 台
    o(px, 18, pw, 3, GC.cap);
    // 柱の 動物の 足あと（かざり）
    o(px + 5, 34, 4, 3, GC.frame); o(px + 4, 32, 1, 1, GC.frame); o(px + 6, 31, 2, 1, GC.frame); o(px + 9, 32, 1, 1, GC.frame);
  }
  // 看板（緑の わくの 白い 板。上は ゆるい アーチ）
  const by = 2, bh = 17;
  for (let i = 0; i < W; i++) {
    const t = (i - cx) / cx;
    const up = Math.round(2 * (1 - t * t)); // まん中が 2 高い
    o(i, by - up, 1, bh + up, GC.frame);
    o(i, by - up + 2, 1, bh + up - 4, GC.board);
  }
  o(0, by + bh - 1, W, 1, GC.frameD);
  // 字（8×12 の 字）
  const text = tr('sign.uenozoo');
  const font = 'body';
  const tw = textWidth(text, font);
  // はしに 葉っぱの かざり（字に かからない ときだけ）
  if (tw < W - 22) for (const lx of [3, W - 8]) { o(lx, by + 5, 5, 3, GC.leaf); o(lx + 1, by + 4, 3, 5, GC.leaf); o(lx + 2, by + 8, 1, 2, GC.frameD); }
  drawText(x, text, 1 + Math.round(cx - tw / 2), by + 3, { font, color: GC.text });
  return outline(c);
}
export function zoomonProp() {
  const cache = {};
  return {
    get img() { const l = lang(); return (cache[l] ??= drawGate()); },
    ox: GATE.W / 2 + 1, oy: GATE.H + 1, solid: null,
  };
}

// ---- スワンボート（長さ 2.6m → 46ドット、首の 高さ 2m）：白い 白鳥の 形。中に 2人（街の 人と 同じ 絵の 上半分）。右向き、水の ゆれ 2コマ ----
const SW = { W: '#f8f6f0', S: '#d8d4ca', B: '#f0a030', K: '#2a2a30', R: '#e8eef2' };
// 乗って いる 2人（デートの ふたり。うしろの 席が 女の人、前の 席が 男の人）
const RIDERS = [
  { skin: '#f6d8c0', hair: '#6a3a24', longHair: true, top: '#f08aa8', bottom: '#f6f2ea', legs: '#f6d8c0', shoes: '#f6f2ea', garment: 'coat' },
  { skin: '#f0c8a0', hair: '#2a2420', male: true, top: '#5a9ad8', bottom: '#4a5a7a', legs: '#4a5a7a', shoes: '#2a2a30', garment: 'coat' },
];
let riderImgs = null;
function swanFrame(f) {
  const W = 50, H = 40;
  const [c, x] = makeCanvas(W + 2, H + 2);
  const { R, F } = pen(x, 1);
  const b = f ? 1 : 0; // ゆれ
  riderImgs ??= RIDERS.map((l) => makePerson(l));
  F([[1, 19 + b], [3, 15 + b], [8, 18 + b], [9, 26 + b], [4, 28 + b]], SW.W); // しっぽ
  // 乗って いる 人（上半分だけ。下は 船に かくれる）
  riderImgs.forEach((img, i) => x.drawImage(img, 0, 0, img.width, 16, Math.round([17, 30][i] - img.width / 2), 5 + b, img.width, 16));
  F([[3, 24 + b], [9, 21.5 + b], [38, 21.5 + b], [45, 24 + b], [44, 31 + b], [38, 36 + b], [12, 36 + b], [5, 32 + b]], SW.W); // 船
  R(6, 33 + b, 36, 1, SW.S);
  // 羽（船の よこで ふわっと 上がる）
  F([[9, 26 + b], [12, 21 + b], [19, 19.5 + b], [27, 21 + b], [31, 25 + b], [26, 30 + b], [13, 31 + b]], SW.W);
  for (const [fx, fy, fw] of [[14, 23, 9], [12, 26, 14], [14, 28, 10]]) R(fx, fy + b, fw, 1, SW.S); // 羽の すじ
  // 首と 頭
  F([[36, 25 + b], [37.5, 17 + b], [39, 10 + b], [40, 5 + b], [43.5, 5 + b], [42.8, 10 + b], [43, 15 + b], [44.5, 20 + b], [45, 25 + b]], SW.W); // 首（むねから すっと 立つ）
  F([[39.5, 4 + b], [41, 1 + b], [44.5, 0.5 + b], [47, 2.5 + b], [46.5, 5 + b], [43, 6 + b]], SW.W); // 頭
  R(47, 2 + b, 3, 2, SW.B); R(49, 3 + b, 1, 1, SW.B); // くちばし
  R(46, 2 + b, 1, 2, SW.K);
  R(44, 2 + b, 1, 1, INK); // 目
  outline(c);
  // 水の わ（ふちの 外）
  x.fillStyle = SW.R;
  for (const [rx, ry, rw] of [[1, 38, 8], [36, 38, 10], [16, 39, 12]]) x.fillRect(rx + (f ? 1 : 0) + 1, ry + 1, rw, 1);
  return c;
}
export function swanBoatProp() {
  const frames = [swanFrame(0), swanFrame(1)];
  return { img: frames[0], frames, ox: 25, oy: 38, solid: null };
}

// ---- ボート乗り場：池に つき出した 木の さん橋（はば 40）と 水の 中の 柱、白鳥の 絵の 小さな 看板 ----
export function boatDockProp() {
  const W = 48, H = 24;
  const [c, x] = makeCanvas(W + 2, H + 2);
  const o = (X, Y, w, h, col) => rect(x, X + 1, Y + 1, w, h, col);
  const WOOD = '#c89a62', WOOD_D = '#a07444', WOOD_L = '#dcb47c', POST = '#6a4a2c';
  // さん橋（上から 見た 板。左の 池へ のびる。板は のびる 向きに 直角に ならぶ）
  o(0, 8, 40, 12, WOOD);
  for (let i = 3; i < 40; i += 3) o(i, 8, 1, 12, WOOD_D);
  o(0, 8, 40, 1, WOOD_L);
  o(0, 20, 40, 1, WOOD_D); // 手前の あつみ
  for (const px of [0, 12, 24]) { o(px, 21, 2, 3, POST); o(px, 6, 2, 2, POST); } // 柱の 頭（奥）と 水の 中の 柱（手前）
  // 岸がわの ふみだん
  o(40, 10, 6, 10, WOOD_D); o(40, 10, 6, 1, WOOD_L);
  // 看板（白鳥の 絵）
  o(W - 10, 0, 10, 8, '#fbf6e8'); o(W - 6, 8, 2, 4, POST);
  o(W - 8, 4, 5, 2, '#5a8ad0'); o(W - 4, 1, 1, 4, '#5a8ad0'); o(W - 3, 1, 1, 1, SW.B);
  return { img: outline(c), ox: 30, oy: 21, solid: null, under: true };
}
