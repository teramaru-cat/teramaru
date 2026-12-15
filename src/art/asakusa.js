// あさくさ（3-1）の 小物：かみなりもん・五重塔・常香炉（けむりは コマ切りかえ）・人力車（車輪は 2コマ）
// 大きさは 人（160cm が 29ドット → 1ドット 約5.5cm）に あわせる。門と 塔は 山門（96ドットはば）と ならぶ 大きさ

import { makeCanvas, fillCircle, fillEllipse } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { tr } from '../i18n/index.js';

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
  const lx = 48, top = 24, lh = 36, lw = 28;
  x.fillStyle = '#d84a3a';
  fillEllipse(x, lx + 1, top + 1 + Math.floor(lh / 2), Math.floor(lw / 2), Math.floor(lh / 2));
  rect(x, lx + 1 - Math.floor(lw / 2) + 1, top + 1 + 4, lw - 2, lh - 8, '#d84a3a');
  for (const yy of [5, 30]) o(lx - Math.floor(lw / 2) + 2, top + yy, lw - 4, 1, '#b8302a'); // ほね（字に かからない ところだけ）
  o(lx - 9, top, 18, 4, '#2a2a30'); // 上の 金具
  o(lx - 10, top + lh - 3, 20, 4, '#2a2a30'); // 下の 金具
  o(lx - 7, top + lh - 2, 14, 1, GOLD);
  // 「雷門」（黒い 字。ほんものと 同じ たて書き：雷の 下に 門）
  for (const [ch, dy] of [['雷', 6], ['門', 18]]) drawText(x, ch, lx + 1 - Math.floor(textWidth(ch, 'body') / 2), top + 1 + dy, { font: 'body', color: INK }); // 8×12 の 大きい 字（8×8 では 雷が つぶれる）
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
// かじ棒の 色（朱。黒い 道路の 上でも 見える）。車夫さんの 手前の かじ棒（people.js makeShafuRun）も 同じ 色
export const SHAFT = '#b04a32';
// お客さん（横から 見た 右むき。すわって ひざに ひざかけ）：着物の 女の人
const RIDER = { H: '#2a2a30', S: '#f2d2b8', K: '#e07a9a', O: '#e8c860', W: '#f6f2ea' };
function drawRider(R, x0, y0) {
  const { H, S, K, O, W } = RIDER;
  // 頭（車夫さんと 同じ 形の 横顔。うしろに おだんご）
  const head = [
    [[2, 6, H]], [[1, 8, H]], [[0, 8, H]], [[0, 4, H], [5, 8, S]], [[0, 3, H], [4, 9, S]],
    [[0, 2, H], [3, 9, S]], [[0, 1, H], [2, 10, S]], [[1, 1, H], [2, 9, S]], [[3, 9, S]], [[4, 7, S]],
  ];
  head.forEach((segs, dy) => segs.forEach(([a, b, col]) => R(x0 + a, y0 + dy, b - a + 1, 1, col)));
  R(x0 - 2, y0 + 1, 2, 3, H); // おだんご
  R(x0 + 7, y0 + 5, 1, 2, INK); // 目
  R(x0 + 6, y0 + 7, 1, 1, '#f4a8a0'); // ほっぺ
  R(x0 + 8, y0 + 8, 2, 1, '#a05a4a'); // 口
  // 体（着物）・帯・えり・ひざの 上の 手
  R(x0 + 1, y0 + 10, 6, 9, K);
  R(x0 + 1, y0 + 14, 6, 2, O);
  R(x0 + 6, y0 + 10, 1, 3, W);
  R(x0 + 3, y0 + 11, 3, 6, K); // そで
  R(x0 + 6, y0 + 16, 2, 1, S); // 手
}
// ride：お客さんを のせる（走って いる あいだの 絵。絵の 上を 11ドット 高く する）
export function jinrikishaProp(ride = false) {
  const UP = ride ? 11 : 0;
  const W = 54, H = 34 + UP, wx = 15, wy = 23 + UP, r = 10; // 車輪の 中心（地面は H-1）
  const BLACK = '#2a2a30', BLACK_L = '#4a4a52', CUSHION = '#c8402a';
  const frames = [0, 1].map((f) => {
    const [c, x] = makeCanvas(W + 2, H + 1);
    const [b, bx] = makeCanvas(W, H);
    const R = (X, Y, w, h, col) => rect(bx, X, Y + UP, w, h, col);
    // かじ棒（足おきの 先から ななめに 下がって、先に 横木）
    for (let i = 0; i < 24; i++) R(28 + i, 15 + Math.floor((i * 8) / 24), 1, 2, SHAFT);
    R(51, 21, 2, 4, SHAFT); // 横木（車夫さんが にぎる）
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
    if (ride) {
      drawRider(R, 9, -10);
      R(12, 7, 13, 3, CUSHION); // ひざかけ（ひざの 上から 前へ たれる）
    }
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
  const out = { img: frames[0], frames, ox: 54, oy: H - 1 };
  if (!ride) out.ride = jinrikishaProp(true); // 走る あいだは お客さんを のせた 絵（{ img, frames, ox, oy }）
  return out;
}

// ---- なかみせの お店（kind: 'nakamise'） ----
// 1けん ずつ 地図の 建物に する。すき間なく ならべると 長い お店の 列に なる
// b.face：'south'（前を 南へ むける。ふつうの 建物と 同じ 見え方）| 'east'・'west'（参道に むける。上から 屋根が 見え、のきの 下に 店先）
// 見た目：かわらの 屋根、朱色の 柱と のき、白い 看板（屋号）、赤い ちょうちん、のれん、台に ならべた 売りもの
const NK = { roof: '#4a4e58', roofD: '#3a3e46', roofL: '#6a6e78', eave: '#2e3138', red: '#c8402a', redD: '#9a3020', in: '#3a2a24', wood: '#a8784a', woodL: '#c89a68', board: '#fbf6e8', lamp: '#e04a3a' };
// 売りものの 色（台の 上に 1こ ずつ ならべる）
const GOODS = {
  dango: (R, x, y) => { R(x, y + 1, 5, 1, '#c8a060'); R(x, y, 1, 2, '#f4a0b8'); R(x + 2, y, 1, 2, '#fbf8f0'); R(x + 4, y, 1, 2, '#9ac870'); },
  senbei: (R, x, y) => { R(x, y, 4, 3, '#c88a48'); R(x + 1, y + 1, 2, 1, '#8a5a30'); },
  ningyoyaki: (R, x, y) => { R(x, y, 4, 3, '#e8b060'); R(x, y, 4, 1, '#a8683a'); },
  melonpan: (R, x, y) => { R(x + 1, y, 3, 1, '#f0dc80'); R(x, y + 1, 5, 2, '#f0dc80'); R(x + 2, y + 1, 1, 1, '#d0b050'); R(x, y + 2, 5, 1, '#d89848'); },
  ocha: (R, x, y) => { R(x, y, 3, 4, '#3a7a4a'); R(x, y, 3, 1, '#2a5a36'); R(x + 1, y + 2, 1, 1, '#e8dcc8'); },
  omiyage: (R, x, y, i) => { const c = ['#d84040', '#3a6ac8', '#e8c040', '#3a9a6a'][i % 4]; R(x, y, 4, 3, c); R(x, y + 1, 4, 1, '#fbf6e8'); },
  // 雷おこし：四角い うす茶の おこし（つぶつぶ）
  okoshi: (R, x, y) => { R(x, y, 5, 3, '#e0c088'); R(x + 1, y, 1, 1, '#c09858'); R(x + 3, y + 1, 1, 1, '#c09858'); R(x + 1, y + 2, 1, 1, '#c09858'); },
  // 揚げまん：茶色い まるい まんじゅう（上が こんがり）
  agemanju: (R, x, y) => { R(x + 1, y, 2, 1, '#8a5428'); R(x, y + 1, 4, 2, '#b07438'); R(x + 1, y + 1, 1, 1, '#d09a58'); },
  // てぬぐい：たたんだ 色ぬの（白い すじ）
  tenugui: (R, x, y, i) => { const c = ['#3a5a9a', '#d86a8a', '#3a8a5a', '#e8a040'][i % 4]; R(x, y, 4, 4, c); R(x, y + 1, 4, 1, '#fbf6e8'); R(x, y + 3, 4, 1, '#fbf6e8'); },
  // せんす：ひらいた おうぎ（上が ひろい。下に 黒い かなめ）
  sensu: (R, x, y, i) => { const c = ['#d84040', '#e8c040', '#3a6ac8', '#d86a8a'][i % 4]; R(x, y, 5, 1, c); R(x + 1, y + 1, 3, 1, c); R(x + 2, y + 1, 1, 1, '#fbf6e8'); R(x + 2, y + 2, 1, 2, '#3a2a24'); },
  // きもの：たたんだ きもの（えりの 白い V と 帯の 色）
  kimono: (R, x, y, i) => { const c = ['#d86a8a', '#3a5a9a', '#8a5ab0', '#3a8a7a'][i % 4]; R(x, y, 5, 4, c); R(x + 1, y, 1, 2, '#fbf6e8'); R(x + 3, y, 1, 2, '#fbf6e8'); R(x + 2, y + 2, 1, 1, '#fbf6e8'); R(x, y + 3, 5, 1, '#e8c860'); },
};
function shopSign(b) { return b.sign ? tr(`sign.${b.sign}`) : ''; }
export function drawNakamise(x, b, px, py, w, h) {
  const face = b.face ?? 'south';
  const goods = GOODS[b.sign] ?? GOODS.omiyage;
  const awn = b.awning ?? NK.red;
  if (face === 'south') {
    const R = (xx, yy, ww, hh, col) => { x.fillStyle = col; x.fillRect(px + xx, py + yy, ww, hh); };
    // 屋根（かわら）
    R(0, 0, w, 14, NK.roof);
    for (let yy = 3; yy < 12; yy += 3) R(0, yy, w, 1, NK.roofD);
    R(0, 0, w, 1, NK.roofL);
    R(0, 12, w, 2, NK.eave);
    // のき（朱）と 中
    R(0, 14, w, 4, NK.red);
    R(0, 18, w, h - 18, NK.in);
    R(0, 14, 3, h - 14, NK.red); R(w - 3, 14, 3, h - 14, NK.red); // 柱
    R(2, 14, 1, h - 14, NK.redD); R(w - 3, 14, 1, h - 14, NK.redD);
    // のれん（お店の 色。きれめ）
    R(4, 18, w - 8, 7, awn);
    for (let xx = 12; xx < w - 8; xx += 8) R(xx, 21, 1, 4, NK.in);
    // ちょうちん（左右）
    for (const lx of [5, w - 9]) { R(lx + 1, 18, 2, 1, NK.eave); R(lx, 19, 4, 6, NK.lamp); R(lx, 21, 4, 1, NK.redD); R(lx + 1, 25, 2, 1, NK.eave); }
    // 売りものの 台
    const ty = h - 7;
    R(4, ty, w - 8, 7, NK.wood); R(4, ty, w - 8, 1, NK.woodL);
    for (let i = 0, gx = 7; gx + 5 < w - 6; i++, gx += 7) goods(R, gx, ty - 4, i);
    // 看板（のきの まん中。白い 板に 黒い 字）
    const s = shopSign(b);
    if (s) {
      const tw = textWidth(s, 'small'), sw = tw + 6, sx = Math.floor((w - sw) / 2);
      R(sx - 1, 12, sw + 2, 12, NK.eave);
      R(sx, 13, sw, 10, NK.board);
      drawText(x, s, px + sx + 3, py + 14, { font: 'small', color: NK.in });
    }
    return;
  }
  // 参道に むける（east：右が 参道、west：左が 参道）。west は 左右 はんてん
  const flip = face === 'west';
  const R = (xx, yy, ww, hh, col) => { x.fillStyle = col; x.fillRect(flip ? px + w - xx - ww : px + xx, py + yy, ww, hh); };
  const rw = w - 22; // 屋根の はば（のこりが のきの 下の 店先）
  R(0, 0, rw, h, NK.roof);
  for (let xx = 3; xx < rw - 2; xx += 3) R(xx, 0, 1, h, NK.roofD); // かわらの すじ（参道に むかって 下がる）
  R(0, 0, 2, h, NK.roofL); // むね
  R(rw, 0, 2, h, NK.eave); // のき
  R(rw + 2, 0, 20, h, '#d8ccb4'); // 店先の 石だたみ
  R(rw + 2, 0, 3, h, awn); // のきに さがる のれん
  for (let yy = 6; yy < h; yy += 8) R(rw + 2, yy, 3, 1, NK.in);
  R(rw - 2, 0, 6, 4, NK.red); // 柱（となりの お店との さかい）
  // 売りものの 台（参道に そって たてに 長い）
  R(rw + 7, 6, 9, h - 10, NK.wood); R(rw + 7, 6, 1, h - 10, NK.woodL);
  for (let i = 0, gy = 9; gy + 4 < h - 5; i++, gy += 6) goods(R, rw + 9, gy, i);
  // ちょうちん
  R(rw + 18, 4, 3, 5, NK.lamp); R(rw + 18, 6, 3, 1, NK.redD);
  // 看板（のきから 南へ むけて さげる たての 白い 板。字は たて書き）
  const s = shopSign(b);
  if (s && /^[\x00-\x7f]*$/.test(s)) {
    // 英語などの 横書きの ことば：のきの 上に 横長の 板（屋根に かかって よい）。字は 左右 はんてん しない
    const tw = textWidth(s, 'small'), bw = tw + 6, bx = rw + 12 - bw; // 右はしを 店先に そろえる
    R(bx - 1, 1, bw + 2, 12, NK.eave);
    R(bx, 2, bw, 10, NK.board);
    drawText(x, s, (flip ? px + w - bx - bw : px + bx) + 3, py + 3, { font: 'small', color: NK.in });
  } else if (s) {
    const chars = [...s].slice(0, 4);
    const bx = rw - 6, bh = chars.length * 8 + 4;
    R(bx - 1, 5, 10, bh + 2, NK.eave);
    R(bx, 6, 8, bh, NK.board);
    chars.forEach((ch, i) => drawText(x, ch, (flip ? px + w - bx - 8 : px + bx) + 0, py + 8 + i * 8, { font: 'small', color: NK.in }));
  }
}
