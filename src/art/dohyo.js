// どすこい よこづな（3-ボス）の 絵：てらまりんぐ画面の 土俵・つっぱりの 手・街の 地図の 土俵
// 大きさは 現実に あわせる：土俵の 輪は 直径 4.55m、たわらの 太さ 約20cm、しきり線は 長さ 90cm・あいだ 70cm。
// 土俵の 台は 6.7m 四方・高さ 60cm（街の 絵は 1ドット 約6cm）

import { makeCanvas, shade } from '../core/renderer.js';
import { INK, E } from './people.js';

const CLAY = '#c89a66'; // 土俵の 土（たわらの 外）
const JANOME = '#e8d6aa'; // たわらの すぐ 外の 砂（じゃのめ。ふむと 足あとが つく）
const SAND = '#dcbc8c'; // たわらの 中の 土
const STRAW = '#d8c47e'; // たわら
const STRAW_TIE = '#a8904a'; // たわらを しばる なわ
const LINE = '#f6f2ea'; // しきり線

// てらまりんぐ画面の 土俵（2ドット ます）。rx・ry は 遊びの 判定の だ円（BAL.yokozuna.dohyo）：
// たわらの 外がわの ふちが ちょうど この 線（ここから 外へ 出たら まけ）。絵は この 線より 外へ 出ない
export function drawDohyoFloor(ctx, cx, cy, rx, ry, W, H) {
  ctx.fillStyle = CLAY;
  ctx.fillRect(0, 0, W, H);
  const oval = (R1, R2, col) => {
    ctx.fillStyle = col;
    for (let y = -R2; y < R2; y += 2) {
      const hw = Math.round(Math.sqrt(Math.max(0, 1 - ((y + 1) / R2) ** 2)) * R1 / 2) * 2;
      ctx.fillRect(E(cx) - hw, E(cy) + y, hw * 2, 2);
    }
  };
  oval(rx + 14, ry + 8, JANOME); // じゃのめ（たわらの 外の 砂）
  oval(rx, ry, INK); // たわらの 外の ふち（＝ 判定の 線）
  oval(rx - 2, ry - 2, STRAW);
  // たわらを しばる なわ（よこ長の だ円に そって 等間隔に）
  ctx.fillStyle = STRAW_TIE;
  const n = 36;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const px = E(cx + Math.cos(a) * (rx - 8));
    const py = E(cy + Math.sin(a) * (ry - 4));
    ctx.fillRect(px - 1, py - 2, 2, 4);
  }
  oval(rx - 14, ry - 6, INK); // たわらの 内がわの ふち
  oval(rx - 16, ry - 8, SAND);
  // しきり線（よこ 90cm・あいだ 70cm。白）
  ctx.fillStyle = LINE;
  for (const dy of [-10, 10]) ctx.fillRect(E(cx) - 38, E(cy + dy) - 2, 76, 4);
}

// つっぱりの 手（2ドット ます）。手のひらを こちらに 向けて 上から おしてくる。親ゆびは 内がわ。左右 はんてん
// 1ます 2ドット：はば 16ます（32ドット）。指は 4本（なか指が いちばん 長い）
const HAND = (() => {
  const w = 16, h = 16;
  const g = Array.from({ length: h }, () => Array(w).fill('.'));
  const tops = [4, 2, 1, 2]; // 小ゆび〜人さし指の 先の 行
  tops.forEach((t, f) => { for (let y = t; y < 7; y++) for (const x of [1 + 3 * f, 2 + 3 * f]) g[y][x] = 's'; });
  for (let y = 7; y < 15; y++) for (let x = 1; x <= 11; x++) g[y][x] = 's'; // 手のひら
  for (let y = 8; y < 12; y++) for (const x of [12, 13]) g[y][x] = 's'; // 親ゆび（内がわ）
  g[7][12] = 's';
  // ふち
  const add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] === 's')) add.push([x, y]);
  }
  for (const [x, y] of add) g[y][x] = 'o';
  return g;
})();
// つっぱり：画面に 出るのは うでと 手だけ。かたは 画面の 上の 外（よこづなの 本当の かたの ところ）。
// 大きさは 本物に あわせる：まわしの 上の はし〜地面 約80cm が 約110ドット（1cm 約1.4ドット）。
//   かたは まわしの 上 約70cm ＝ 画面の 上 約100ドット、かたはばは おなかと 同じ くらい（±60）
//   うで（かた〜手首）は 約65cm ＝ 約92ドット。手首は かたから この 長さより 先へは 行かない
//   立ったままでは 手が 画面に とどかないので、おすときは 前かがみ：かたが 画面の すぐ 上（shoulderY）まで 下りる（頭と かたは 画面の 外で 見えない）
//   その 先は おす 風の 線が てらまるの ところまで とどく。上の 体は おす ほうへ 少し よる（lean。足は うごかない）
export const TSUPPARI = { shoulderDX: 60, shoulderY: -40, reach: 92, lean: 70, arm: 26, wrist: 22 };
// k：0（おしはじめ。手は 画面の 上の 外）〜 1（のびきる）。t：時間（おす 風の 線を 下へ ながす）
export function drawTsuppari(ctx, x, k, look, bodyX, H, t = 0) {
  const T = TSUPPARI;
  const skin = look.skin;
  const X = E(x);
  const sy = T.shoulderY;
  // つっぱりは 片手ずつ（本物も 左右 かわりばんこ）。おす ところに 近い ほうの かたから 1本。体は その かたが おす ところの 上に くるように よる
  const side = X >= bodyX ? 1 : -1;
  const lean = Math.max(-T.lean, Math.min(T.lean, X - bodyX - side * T.shoulderDX));
  const hands = [side].map((side) => {
    const hx = X;
    const sx = E(bodyX + lean) + side * T.shoulderDX;
    const dx = Math.min(T.reach - 2, Math.abs(hx - sx));
    const ey = sy + Math.sqrt(T.reach ** 2 - dx ** 2); // 手首（のびきった とき）
    const wy = E(sy + 20 + k * (ey - sy - 20)); // 手首（いま）
    return { side, hx, sx, wy, hy: wy - 18 };
  });
  if (k > 0.5) {
    // おす 風：手の 下から 画面の 下まで、白い 線が 下へ ながれる
    ctx.fillStyle = '#f6f2ea';
    const y0 = Math.max(0, ...hands.map((h) => h.hy + 34));
    const ph = Math.floor(t * 30) * 4;
    for (const dx of [-26, -10, 8, 24]) for (let yy = y0 + ((ph + dx * 3) % 24 + 24) % 24; yy < H; yy += 24) ctx.fillRect(X + dx, yy, 2, Math.min(14, H - yy));
  }
  const arm = (sx, hx, ey, d, col, line) => {
    ctx.fillStyle = col;
    const len = ey - sy;
    const slope = Math.hypot(1, (hx - sx) / len); // ななめでも 見た目の 太さが かわらないように
    for (let yy = -4; yy < ey; yy += 2) {
      const u = (yy - sy) / len;
      const w = E((T.arm + (T.wrist - T.arm) * u) * slope) + d;
      const ax = E(sx + (hx - sx) * u);
      if (line) ctx.fillRect(ax + line * (w / 2 - 6), yy, 2, 2);
      else ctx.fillRect(ax - w / 2, yy, w, 2);
    }
  };
  for (const { side, hx, sx, wy, hy } of hands) {
    if (hy + 32 < -4) continue;
    if (wy > -4) {
      arm(sx, hx, wy, 4, INK);
      arm(sx, hx, wy, 0, skin);
      arm(sx, hx, wy, 0, shade(skin, -0.14), side);
    }
    HAND.forEach((r, j) => r.forEach((ch, i) => {
      if (ch === '.') return;
      const c = side < 0 ? i : 15 - i; // 右の かたの 手は はんてん（親ゆびは 体の 内がわ）
      ctx.fillStyle = ch === 'o' ? INK : skin;
      ctx.fillRect(hx - 16 + c * 2, hy + j * 2, 2, 2);
    }));
  }
  return hands;
}

// 街の 地図の 土俵（たかさ 60cm の 台。上は 6.7m 四方を ななめ上から 見る）。人や 猫は いつも その 前（under）
// 置く ところ（x, y）は 輪の まん中（よこづなの 立つ ところ）
export function dohyoProp() {
  const W = 116, TD = 78, FH = 10, H = TD + FH + 2;
  const cx = W / 2, cy = 1 + TD / 2;
  const [c, x] = makeCanvas(W, H);
  const P = (px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
  // 台（上の 面・前の 面）
  P(1, 1, W - 2, TD, CLAY);
  P(1, TD + 1, W - 2, FH, '#a87a4a');
  for (const yy of [TD + 4, TD + 7]) P(1, yy, W - 2, 1, '#986a3e'); // 前の 面の 土の 段
  // ふみだわら（前の まん中の だん）
  P(cx - 8, TD + 1, 16, FH, STRAW); P(cx - 8, TD + 5, 16, 1, STRAW_TIE);
  // 四角の たわら（上の 面の ふち）
  P(3, 3, W - 6, 3, STRAW); P(3, TD - 4, W - 6, 3, STRAW); P(3, 3, 3, TD - 4, STRAW); P(W - 6, 3, 3, TD - 4, STRAW);
  // 輪：じゃのめ → たわら → 中の 土
  const rx = 38, ry = 26;
  const inE = (px, py, a, b) => ((px + 0.5 - cx) / a) ** 2 + ((py + 0.5 - cy) / b) ** 2 <= 1;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    let col = null;
    if (inE(px, py, rx - 4, ry - 3)) col = SAND;
    else if (inE(px, py, rx - 3, ry - 2)) col = INK;
    else if (inE(px, py, rx - 1, ry - 1)) col = STRAW;
    else if (inE(px, py, rx, ry)) col = INK;
    else if (inE(px, py, rx + 4, ry + 3)) col = JANOME;
    if (col) P(px, py, 1, 1, col);
  }
  // しきり線（90cm＝15ドット、あいだ 70cm を ななめ上から 見て 8ドット）
  for (const dy of [-4, 4]) P(cx - 7, cy + dy, 14, 1, LINE);
  // まわりの ふち
  x.fillStyle = INK;
  x.fillRect(0, 0, W, 1); x.fillRect(0, H - 1, W, 1); x.fillRect(0, 0, 1, H); x.fillRect(W - 1, 0, 1, H);
  x.fillRect(1, TD + 1, W - 2, 1); // 上の 面と 前の 面の さかい
  return { img: c, ox: cx, oy: cy, solid: null, under: true };
}

// ---- 大相撲の 会場（館内）----
// つり屋根：土俵の 上に つるした 神明づくりの 屋根（はば 約10m）。のきの 下に むらさきの 水引まく、4すみに ふさ。
// 前から 見て 左が 白ぶさ・右が 赤ぶさ（手前）、奥の 黒ぶさ・青ぶさは 少し 内がわ。
// 置く ところ（x, y）は 土俵の 輪の まん中と 同じ。絵は 土俵の 上の 空中（よこづなの 頭より 上）に 出る
const FUSA = { white: '#f6f2ea', red: '#d0402e', black: '#2a2a30', blue: '#2e7a5a' };
export function tsuriyaneProp() {
  const W = 132, H = 96;
  const [c, x] = makeCanvas(W, H);
  const P = (px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
  const ROOF = '#4a4038', ROOF_L = '#5e5248', WOOD = '#b08a5a', MAKU = '#6a3a8a';
  const cx = W / 2;
  // ふさ（ひもと 房）。奥の 2つを 先に
  const fusa = (fx, top, len, col) => {
    P(fx - 1, top, 3, len, INK); P(fx, top, 1, len, col);
    P(fx - 3, top + len, 7, 12, INK); P(fx - 2, top + len + 1, 5, 10, col);
    P(fx - 3, top + len + 2, 7, 1, INK); // むすび目
  };
  fusa(16, 44, 22, FUSA.black); fusa(W - 17, 44, 22, FUSA.blue);
  fusa(5, 50, 28, FUSA.white); fusa(W - 6, 50, 28, FUSA.red);
  // 屋根（なだらかな 三角を 前から。千木と かつおぎ）
  for (let y = 0; y < 34; y++) {
    const hw = Math.min(cx - 1, 18 + Math.round(y * 1.45));
    P(cx - hw - 1, 12 + y, hw * 2 + 2, 1, INK);
    P(cx - hw, 12 + y, hw * 2, 1, y % 4 === 3 ? ROOF : ROOF_L);
  }
  P(1, 45, W - 2, 3, INK); P(2, 46, W - 4, 1, WOOD); // のき
  // 千木（屋根の 両はしで 交差する 木）・かつおぎ（むねの 上の 丸太）
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { P(cx + s * (14 - i) - 1, 3 + i, 3, 2, INK); P(cx + s * (14 - i), 3 + i, 1, 1, WOOD); }
  P(cx - 19, 10, 38, 4, INK); P(cx - 18, 11, 36, 2, WOOD); // むね
  for (const dx of [-12, -4, 4, 12]) { P(cx + dx - 2, 6, 5, 5, INK); P(cx + dx - 1, 7, 3, 3, WOOD); }
  // 水引まく（むらさき。まん中と 両はしが 少し たれる）
  P(4, 48, W - 8, 9, INK);
  P(5, 48, W - 10, 8, MAKU);
  for (const mx of [cx - 32, cx, cx + 32]) { P(mx - 5, 56, 10, 3, INK); P(mx - 4, 56, 8, 2, MAKU); }
  // 前の ふさを もう一度 上に（まくの 前に たれる）
  fusa(5, 50, 28, FUSA.white); fusa(W - 6, 50, 28, FUSA.red);
  // 水引まくの 下が よこづなの 頭の すぐ 上。手前の ふさは 土俵の 台の 奥の すみに たれる
  return { img: c, ox: cx, oy: 109, solid: null };
}

// ますせき：たたみ 1.3m 四方を 低い パイプで かこみ、ざぶとん 4まい（1ドット 約6cm → 22×15）。人や 猫は その 前（under）
export function masuProp(zabuton = '#8a3a5a') {
  const W = 24, H = 17;
  const [c, x] = makeCanvas(W, H);
  const P = (px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
  P(0, 0, W, H, INK);
  P(1, 1, W - 2, H - 2, '#b8b4ac'); // パイプ
  P(2, 2, W - 4, H - 4, '#c8b884'); // たたみ
  for (const [zx, zy] of [[3, 3], [13, 3], [3, 9], [13, 9]]) { P(zx, zy, 8, 5, INK); P(zx + 1, zy, 6, 4, zabuton); }
  return { img: c, ox: W / 2, oy: H / 2, solid: null, under: true };
}

// ざぶとん（てらまるが 勝ったら 観客が 投げる）：くるくる 回る 4コマ。本物 55cm 四方・あつさ 10cm（街の 絵は 9×9・あつさ 2）
// Z おもて  D よこの あつみ  x まん中の とじ糸  o ふち。drawZabuton の scale は 1（地図）か 2（てらまりんぐ画面）
const ZABUTON_FRAMES = [
  [ // ひらたく（上から）
    '.ooooooooo.',
    'oZZZZZZZZZo',
    'oZZZZZZZZZo',
    'oZZZZxZZZZo',
    'oZZZZZZZZZo',
    'oDDDDDDDDDo',
    '.ooooooooo.',
  ],
  [ // ななめ（ひし形）
    '.....o.....',
    '....oZo....',
    '...oZZZo...',
    '..oZZZZZo..',
    '.oZZZxZZZo.',
    '..oZZZZZo..',
    '...oDZDo...',
    '....oDo....',
    '.....o.....',
  ],
  [ // よこから（うすい）
    '.ooooooooo.',
    'oDDDDDDDDDo',
    'oDDDDDDDDDo',
    '.ooooooooo.',
  ],
  [ // ななめ（反対がわ）
    '...oooooooo',
    '..oZZZZZZZo',
    '.oZZZxZZZo.',
    'oZZZZZZZo..',
    'oDDDDDDDo..',
    '.ooooooo...',
  ],
];
export function drawZabuton(ctx, x, y, frame, col = '#7a3a8a', scale = 1) {
  const rows = ZABUTON_FRAMES[((frame % 4) + 4) % 4];
  const pal = { o: INK, Z: col, D: shade(col, -0.3), x: '#f0d070' };
  const w = rows[0].length, h = rows.length;
  const X = Math.round(x - (w * scale) / 2), Y = Math.round(y - (h * scale) / 2);
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(X + i * scale, Y + j * scale, scale, scale); } }));
}
