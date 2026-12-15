// あさくさ（3-1）の 小物：かみなりもん・五重塔・常香炉（けむりは コマ切りかえ）・人力車（車輪は 2コマ）
// 大きさは 人（160cm が 29ドット → 1ドット 約5.5cm）に あわせる。門と 塔は 山門（96ドットはば）と ならぶ 大きさ

import { makeCanvas, fillCircle, fillEllipse } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';

const INK = '#2a1d17';
const RED = '#c8402a'; // 朱色の 柱（山門と 同じ）
const ROOF = '#4a4e58';
const ROOF_D = '#3a3e46';
const ROOF_L = '#6a6e78';
const GOLD = '#d8b048';
const WHITE = '#f6f2ea';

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

// かわらの 屋根（台形。下が ひろい。両はしの のきが 1ドット そり上がる）
function roof(x, cx, y, wTop, wBot, h) {
  for (let i = 0; i < h; i++) {
    const w = Math.round(wTop + ((wBot - wTop) * i) / (h - 1));
    rect(x, cx - Math.floor(w / 2), y + i, w, 1, i % 3 === 2 ? ROOF_D : ROOF);
  }
  // そり：のきの はしを 1ドット 上へ
  rect(x, cx - Math.floor(wBot / 2), y + h - 2, 2, 1, ROOF);
  rect(x, cx - Math.floor(wBot / 2) + wBot - 2, y + h - 2, 2, 1, ROOF);
  rect(x, cx - Math.floor(wTop / 2), y, wTop, 1, ROOF_L); // むね
}

// ---- かみなりもん ----
// 山門（宝蔵門）との ちがい：左右に 風神・雷神の 部屋（格子の 中に 像）、まん中に もっと 大きい ちょうちん（上下が 黒い 金具、「雷門」の 字）
export function kaminarimonProp() {
  const W = 96, H = 66;
  const [c, x] = makeCanvas(W + 2, H + 1);
  const o = (X, Y, w, h, col) => rect(x, X + 1, Y + 1, w, h, col);
  // 屋根
  for (let i = 0; i < 16; i++) {
    const k = Math.floor(12 * (1 - i / 15));
    o(k, i + 1, W - k * 2, 1, i % 4 === 3 ? ROOF_D : ROOF);
  }
  o(12, 0, W - 24, 2, ROOF_L); // むね
  o(10, 0, 3, 3, ROOF_D); o(W - 13, 0, 3, 3, ROOF_D); // むねの 両はしの かざり
  // はり（赤）と のきの 下の 白い かべ
  o(0, 17, W, 5, RED);
  o(2, 22, W - 4, 2, '#e8dcc8');
  // 左右の 部屋（x 0〜28 と 68〜96）。ほんものと 同じく 向かって 左に 雷神（赤・せなかに たいこの 輪）、右に 風神（緑・頭の 上に 風の ふくろ）
  for (const [rx, god] of [[0, 'raijin'], [68, 'fujin']]) {
    o(rx + 1, 24, 4, 42, RED); // 外の 柱
    o(rx + 23, 24, 4, 42, RED); // 内の 柱
    o(rx + 5, 24, 18, 4, RED); // 部屋の 上の はり
    o(rx + 5, 60, 18, 6, '#8a867e'); // 石の 台
    o(rx + 5, 28, 18, 32, '#4a3a34'); // 部屋の 中（暗い）
    const body = god === 'fujin' ? '#4a9a6a' : '#d8503a';
    if (god === 'fujin') { o(rx + 6, 29, 16, 4, '#f0f0e8'); o(rx + 6, 33, 2, 3, '#f0f0e8'); o(rx + 20, 33, 2, 3, '#f0f0e8'); }
    else { x.fillStyle = INK; for (const dx of [6, 10, 14, 18]) fillCircle(x, rx + 1 + dx + 1, 31, 2); x.fillStyle = GOLD; for (const dx of [6, 10, 14, 18]) fillCircle(x, rx + 1 + dx + 1, 31, 1); }
    o(rx + 11, 33, 6, 6, body);
    o(rx + 12, 35, 1, 1, INK); o(rx + 15, 35, 1, 1, INK); // 目
    o(rx + 8, 39, 12, 10, body);
    o(rx + 6, 40, 2, 6, body); o(rx + 20, 40, 2, 6, body); // うで
    o(rx + 9, 45, 10, 4, '#e8c860'); // こしぬの
    o(rx + 10, 49, 3, 11, body); o(rx + 15, 49, 3, 11, body);
  }
  // まん中の 大ちょうちん（上下に 黒い 金具）
  const lx = 48, top = 24, lh = 30, lw = 28;
  x.fillStyle = '#d84a3a';
  fillEllipse(x, lx + 1, top + 1 + Math.floor(lh / 2), Math.floor(lw / 2), Math.floor(lh / 2));
  rect(x, lx + 1 - Math.floor(lw / 2) + 1, top + 1 + 4, lw - 2, lh - 8, '#d84a3a');
  for (const yy of [7, 11, 22, 26]) o(lx - Math.floor(lw / 2) + 2, top + yy, lw - 4, 1, '#b8302a'); // ほね
  o(lx - 9, top, 18, 4, '#2a2a30'); // 上の 金具
  o(lx - 10, top + lh - 3, 20, 4, '#2a2a30'); // 下の 金具
  o(lx - 7, top + lh - 2, 14, 1, GOLD);
  // 「雷門」（黒い 字）
  const s = '雷門';
  drawText(x, s, lx + 1 - Math.floor(textWidth(s, 'small') / 2), top + 1 + 12, { font: 'small', color: INK });
  outline(c);
  return { img: c, ox: 49, oy: H, solid: null };
}

// ---- 五重塔（本堂の 左。5つの 屋根。上に 金の 相輪） ----
export function gojunotoProp() {
  const W = 50, H = 118;
  const [c, x] = makeCanvas(W + 2, H + 1);
  const cx = 26;
  // 相輪（金の 輪 9つ）
  rect(x, cx - 1, 1, 2, 22, '#8a6a30');
  for (let i = 0; i < 9; i++) rect(x, cx - 3, 4 + i * 2, 6, 1, GOLD);
  fillCircle(x, cx - 1 + 1, 2, 2); x.fillStyle = GOLD; fillCircle(x, cx, 2, 1); // 宝珠
  rect(x, cx - 4, 22, 8, 2, '#8a6a30');
  // 5つの 層（上ほど 小さい）
  let y = 24;
  for (let t = 0; t < 5; t++) {
    const rw = 34 + t * 4; // 屋根の はば（いちばん下 50）
    const bw = rw - 16; // かべの はば
    roof(x, cx, y, rw - 12, rw, 5);
    y += 5;
    const bh = t === 4 ? 14 : 12;
    rect(x, cx - Math.floor(bw / 2), y, bw, bh, RED);
    rect(x, cx - Math.floor(bw / 2) + 2, y + 2, bw - 4, bh - 4, WHITE); // 白い かべ
    rect(x, cx - 1, y + 2, 2, bh - 4, RED); // まん中の 柱
    if (t === 4) rect(x, cx - 3, y + 4, 6, bh - 4, '#5a3a24'); // いちばん下は とびら
    else for (const dx of [-5, 3]) rect(x, cx + dx, y + 4, 2, 4, '#3a6a5a'); // まど（緑の れんじ）
    y += bh;
  }
  // 石の 台
  rect(x, cx - 22, y, 44, 4, '#a8a49c');
  rect(x, cx - 22, y + 3, 44, 1, '#8a867e');
  outline(c);
  return { img: c, ox: cx, oy: y + 4, solid: { w: 44, h: 16 } };
}

// ---- 常香炉（本堂の 前。大きな 青銅の 香炉。けむりは 3コマ） ----
const BRONZE = '#5a5e4a', BRONZE_D = '#43463a', BRONZE_L = '#7a7e62';
const SMOKE = '#e4e2dc';
function jokoroBase(x, oy) {
  // 屋根（小さい かわら屋根の 形の ふた）
  const cx = 13;
  rect(x, cx - 2, oy - 34, 4, 2, BRONZE_L); // てっぺんの 玉
  for (let i = 0; i < 5; i++) { const w = 8 + i * 4; rect(x, cx - w / 2, oy - 32 + i, w, 1, i === 4 ? BRONZE_D : BRONZE); }
  rect(x, cx - 12, oy - 28, 2, 1, BRONZE); rect(x, cx + 10, oy - 28, 2, 1, BRONZE); // のきの そり
  rect(x, cx - 12, oy - 27, 24, 1, BRONZE);
  // 柱 4本（すきまから けむりが 出る）
  for (const dx of [-9, -4, 2, 7]) rect(x, cx + dx, oy - 26, 2, 6, BRONZE_D);
  // 胴（まるい つぼ。ふちの 帯）
  rect(x, cx - 11, oy - 20, 22, 2, BRONZE_L);
  x.fillStyle = BRONZE;
  fillEllipse(x, cx, oy - 13, 11, 6);
  rect(x, cx - 11, oy - 16, 22, 4, BRONZE);
  rect(x, cx - 2, oy - 15, 4, 4, BRONZE_L); // まん中の もん
  // 足 3本（見えるのは 2本と まん中）
  for (const dx of [-9, -1, 7]) rect(x, cx + dx, oy - 7, 3, 4, BRONZE_D);
  // 石の 台
  rect(x, cx - 12, oy - 3, 24, 3, '#a8a49c');
  rect(x, cx - 12, oy - 1, 24, 1, '#8a867e');
}
// けむり：柱の すきまから 上へ ゆらゆら（コマごとに 形が かわる）
const SMOKE_FRAMES = [
  [[11, 0], [12, 1], [13, 2], [12, 3], [11, 4], [11, 5], [12, 6], [13, 7], [14, 8], [9, 3], [8, 5], [16, 4], [17, 6]],
  [[12, 0], [13, 1], [13, 2], [12, 3], [12, 4], [11, 5], [11, 6], [12, 7], [13, 8], [8, 2], [9, 4], [17, 3], [16, 5]],
  [[13, 0], [13, 1], [12, 2], [11, 3], [11, 4], [12, 5], [13, 6], [13, 7], [12, 8], [9, 1], [8, 3], [16, 2], [17, 4]],
];
export function jokoroProp() {
  const W = 26, H = 50, oy = 48;
  const frames = SMOKE_FRAMES.map((pts) => {
    const [c, x] = makeCanvas(W + 2, H + 1);
    // けむりは ふちなし（体の 外の さかいだけ 線。けむりは もやなので 線を つけない）
    const body = makeCanvas(W, H);
    jokoroBase(body[1], oy);
    outline(body[0]);
    x.drawImage(body[0], 1, 1);
    for (const [px, py] of pts) rect(x, px + 1, py + 5, 2, 2, SMOKE);
    return c;
  });
  return { img: frames[0], frames, ox: 14, oy: oy + 1, solid: { w: 20, h: 8 } };
}

// ---- 人力車（横から 見た 右むき。からっぽ。かじ棒が 右へ のびる。車輪の スポークは 2コマ） ----
// 大きさ：車輪 1.1m → 20ドット、座席の 高さ 約1m、ぜんぶの 長さ 約2.8m → 54ドット
// 座席は 車輪の 上に 高く のり、うしろに たたんだ 幌。かじ棒は 足おきから 前へ ななめに 下がる
export function jinrikishaProp() {
  const W = 54, H = 34, wx = 15, wy = 23, r = 10; // 車輪の 中心（地面は H-1）
  const BLACK = '#2a2a30', BLACK_L = '#4a4a52', CUSHION = '#c8402a';
  const frames = [0, 1].map((f) => {
    const [c, x] = makeCanvas(W + 2, H + 1);
    const [b, bx] = makeCanvas(W, H);
    const R = (X, Y, w, h, col) => rect(bx, X, Y, w, h, col);
    // かじ棒（足おきの 先から ななめに 下がって、先に 横木）
    for (let i = 0; i < 24; i++) R(28 + i, 15 + Math.floor((i * 8) / 24), 1, 2, '#3a2a24');
    R(51, 21, 2, 4, '#3a2a24'); // 横木（車夫さんが にぎる）
    // たたんだ 幌（せもたれの うしろに まるく）
    R(1, 3, 3, 9, BLACK); R(2, 1, 4, 3, BLACK); R(4, 0, 3, 2, BLACK);
    R(2, 4, 1, 1, BLACK_L); R(2, 8, 1, 1, BLACK_L);
    // せもたれ（黒い わくに 赤い ぬの）
    R(4, 2, 5, 12, BLACK); R(6, 3, 3, 9, CUSHION);
    // 座席の 箱と 赤い ざぶとん。前に 赤い ひざかけが たれる
    R(6, 11, 18, 5, BLACK);
    R(8, 9, 16, 2, CUSHION);
    R(21, 9, 4, 8, CUSHION);
    R(6, 16, 20, 1, GOLD); // 金の ふち
    // 足おき（前に つき出た 板）と どろよけ
    R(24, 15, 6, 2, BLACK);
    R(26, 11, 2, 4, BLACK); // 前の かざり板
    outline(b);
    x.drawImage(b, 1, 0);
    // 車輪（黒い わ・赤い スポーク・金の じく）。座席の 手前に かさなる。わの 内がわは すけて 地面が 見える（ふちの 線は つけない）
    const P = (X, Y, col) => rect(x, X + 1, Y, 1, 1, col);
    for (let k = 0; k < 64; k++) {
      const a = (Math.PI * 2 * k) / 64;
      for (const rr of [r, r - 1]) P(Math.round(wx + Math.cos(a) * rr), Math.round(wy + Math.sin(a) * rr), BLACK);
    }
    const n = 8;
    for (let k = 0; k < n; k++) {
      const a = (Math.PI * 2 * k) / n + (f ? Math.PI / n : 0);
      for (let t = 2; t < r - 1; t++) P(Math.round(wx + Math.cos(a) * t), Math.round(wy + Math.sin(a) * t), CUSHION);
    }
    rect(x, wx, wy - 1, 3, 3, GOLD);
    return c;
  });
  return { img: frames[0], frames, ox: 54, oy: H - 1 };
}
