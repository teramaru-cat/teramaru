// 店の 中（ショーウィンドウごしに 見える ところ。高さ 24ドット）：店ごとに ちがう 場面を 描く
// 売りものは 大きさ・数・あいだを そろえない（左右の 窓も ちがう もの）。食べ物屋は カウンターや 席、のれん。
// きまり：ベタ塗り・立体の 影なし。1ドット≒6cm（小さい ものは 見えるように すこし 大きめ）

import { shade } from '../core/renderer.js';
import { makeRng } from '../core/rng.js';

const H = 24;
const O = '#5a4034', WOOD = '#94694a', WOOD_L = '#c0946a', WHITE = '#fbf8f0', GREEN = '#5f9644', METAL = '#a8b0b8';

// 1つの 店の 窓。o：{ R(左から, 下から, はば, 高さ, 色), ww, side, rng }
export function shopInside(x, sign, x0, y0, ww, side, seed, b) {
  const rng = makeRng(seed + side * 977 + 5);
  x.save(); x.beginPath(); x.rect(x0, y0, ww, H); x.clip();
  // 下はしから 数える（yy：下から なんドット目が その 箱の 下か）
  const R = (xx, yy, w, h, col) => { x.fillStyle = col; x.fillRect(x0 + xx, y0 + H - yy - h, w, h); };
  const o = { R, ww, side, rng, b };
  (SCENES[sign] ?? SCENES.kiosk)(o);
  x.restore();
}

// ---- 部品 ----
const room = (o, wall, floor = WOOD) => { o.R(0, 0, o.ww, H, wall); o.R(0, 0, o.ww, 3, floor); };
const board = (o, y, x0 = 0, w = o.ww, col = WOOD) => o.R(x0, y, w, 2, col);
// 品物を 左から つめて ならべる。items：[はば, 描く(xx, y)]。つづけて 同じ ものは さけ、ときどき 売り切れの あきを つくる
function pack(o, y, items, { x0 = 1, x1 = o.ww - 1, gap = 2, empty = 0.12 } = {}) {
  let xx = x0 + o.rng.int(2), last = -1;
  while (xx < x1) {
    if (o.rng() < empty) { xx += 4 + o.rng.int(4); continue; }
    let k = o.rng.int(items.length);
    if (k === last && items.length > 1) k = (k + 1) % items.length;
    const [w, draw] = items[k];
    if (xx + w > x1) { const f = items.find((it) => xx + it[0] <= x1); if (f && xx + f[0] <= x1) f[1](xx, y); break; }
    draw(xx, y); last = k;
    xx += w + 1 + o.rng.int(gap);
  }
}
// ふちつきの 箱
const boxy = (o, w, h, col, label) => [w, (xx, y) => { o.R(xx, y, w, h, shade(col, -0.35)); o.R(xx + 1, y, w - 2, h - 1, col); if (label) o.R(xx + 1, y + 1, w - 2, Math.max(1, h >> 2), label); }];
const lamp = (o, xx, len, col) => { o.R(xx + 2, H - len, 1, len, O); o.R(xx + 1, H - len - 1, 3, 1, col); o.R(xx, H - len - 3, 5, 2, col); o.R(xx + 1, H - len - 4, 3, 1, '#fff0b0'); };
const chochin = (o, xx, col = '#d8483c') => { o.R(xx + 1, H - 2, 3, 2, O); o.R(xx, H - 8, 5, 6, col); o.R(xx + 1, H - 9, 3, 1, O); o.R(xx + 2, H - 7, 1, 4, WHITE); };
const noren = (o, col, len = 6) => { for (let xx = 0; xx < o.ww; xx += 8) { o.R(xx, H - len, 7, len, col); o.R(xx + 7, H - 2, 1, 2, col); } };
const stool = (o, xx, col) => { o.R(xx, 7, 5, 2, col); o.R(xx + 2, 1, 1, 6, O); o.R(xx + 1, 0, 3, 1, O); };
const bowl = (o, xx, y, col, food) => { o.R(xx, y + 2, 6, 1, food); o.R(xx, y + 1, 6, 1, col); o.R(xx + 1, y, 4, 1, col); };
const bottle = (o, xx, y, col, h = 5) => { o.R(xx, y, 2, h - 2, col); o.R(xx, y + h - 2, 1, 2, col); };
const menu = (o, xx, y, n) => { for (let i = 0; i < n; i++) { o.R(xx + i * 4, y + (i % 2), 3, 6 - (i % 2), WHITE); o.R(xx + i * 4 + 1, y + 2, 1, 3, O); } }; // かべの 短冊
// 客席の カウンター：台・いす（いすの 数は 窓の はばで きまる）
function counter(o, col, stoolCol, every = 11) {
  o.R(0, 3, o.ww, 7, shade(col, -0.2)); o.R(0, 10, o.ww, 2, col);
  for (let xx = 3 + o.side * 4; xx + 5 <= o.ww; xx += every) stool(o, xx, stoolCol);
}
const plant = (o, xx, y = 0) => { o.R(xx + 1, y, 5, 5, '#c4784e'); o.R(xx, y + 5, 7, 3, GREEN); o.R(xx + 1, y + 8, 2, 4, GREEN); o.R(xx + 4, y + 8, 2, 3, '#86b95e'); };
// 木箱に 山もり（まるい もの）：r1 つぶの 大きさ
function crate(o, xx, y, w, col, leaf, size = 3, rows = 2) {
  const n = Math.floor((w - 2) / size), pad = (w - n * size + 1) >> 1;
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) {
    const a = xx + pad + i * size + ((r * size) >> 1), b = y + 3 + r * (size - 1);
    o.R(a, b, size - 1, size - 1, (i + r) % 2 ? shade(col, 0.18) : col);
    if (leaf && r === rows - 1) o.R(a, b + size - 1, 1, 1, leaf);
  }
  o.R(xx, y, w, 4, O); o.R(xx + 1, y + 1, w - 2, 2, WOOD_L);
}

// ---- 店ごと ----
const food = (wall, col, stoolCol, extra) => (o) => { room(o, wall); counter(o, col, stoolCol); extra(o); };
const izakaya = (col) => (o) => {
  room(o, '#e8c890'); 
  if (o.side) { // 酒の たなと カウンター
    board(o, 14); pack(o, 16, [[2, (a, y) => bottle(o, a, y, '#4a7a4a', 6)], [2, (a, y) => bottle(o, a, y, '#8a5a34', 5)], [3, (a, y) => { o.R(a, y, 3, 4, '#e8e0d0'); o.R(a, y + 1, 3, 1, '#d8483c'); }]], { gap: 3 });
    counter(o, '#a87850', col, 12);
  } else { // 格子戸：木の たての 桟
    o.R(0, 0, o.ww, 8, WOOD); for (let a = 2; a < o.ww; a += 4) o.R(a, 8, 1, 16, WOOD); o.R(0, 14, o.ww, 1, WOOD);
  }
  noren(o, col, 5);
  if (!o.side) { chochin(o, 3); if (o.ww > 34) chochin(o, o.ww - 8); }
};
const night = (o) => { // バー・スナック：くらい 店内に びんの たな・グラス
  room(o, '#4a3c66', '#33284a');
  const glow = o.b.neon ?? '#f070c0';
  if (o.side) { board(o, 13, 3, o.ww - 6, glow); pack(o, 15, [[2, (a, y) => bottle(o, a, y, '#7ac0a0', 6)], [2, (a, y) => bottle(o, a, y, '#e0a050', 4)], [2, (a, y) => bottle(o, a, y, '#c87090', 5)]], { x0: 4, x1: o.ww - 4, gap: 3, empty: 0.2 }); counter(o, '#8a6a9a', glow, 13); }
  else { // ソファと テーブル
    lamp(o, (o.ww >> 1) - 2, 6, glow);
    o.R(2, 3, o.ww - 4, 5, '#a84a6a'); o.R(2, 8, o.ww - 4, 5, '#c0607e'); for (let a = 11; a < o.ww - 6; a += 10) o.R(a, 8, 1, 5, '#a84a6a');
    o.R((o.ww >> 1) - 6, 5, 12, 2, WOOD_L); o.R((o.ww >> 1) - 1, 0, 2, 5, O); o.R((o.ww >> 1) - 4, 7, 2, 3, '#f0d070'); o.R((o.ww >> 1) + 2, 7, 2, 4, '#a9d2e4');
  }
};

const SCENES = {
  ramen: food('#f4dcb0', '#c8483c', '#d8483c', (o) => {
    if (o.side) { o.R(3, 12, 11, 7, METAL); o.R(2, 18, 13, 1, '#7c868e'); o.R(6, 20, 1, 3, WHITE); o.R(10, 19, 1, 3, WHITE); if (o.ww > 28) bowl(o, 20, 12, '#d8483c', '#f0d080'); if (o.ww > 40) menu(o, o.ww - 13, 14, 3); } // 大なべと ゆげ
    else { menu(o, 3, 14, Math.min(4, Math.floor(o.ww / 11))); bowl(o, o.ww - 12, 12, WHITE, '#f0d080'); o.R(o.ww - 4, 12, 2, 4, '#c8302a'); }
  }),
  udon: food('#f0e4cc', '#b88a5a', '#2a5a8a', (o) => { noren(o, '#2a5a8a', 5); if (o.side) { bowl(o, 5, 12, '#2a5a8a', WHITE); if (o.ww > 30) { o.R(16, 12, 12, 1, O); o.R(17, 13, 4, 2, '#e8b050'); o.R(23, 13, 3, 3, '#e8b050'); } } else { o.R(5, 12, 10, 4, WOOD_L); o.R(6, 16, 8, 1, WHITE); if (o.ww > 34) bowl(o, 25, 12, WHITE, '#e8c878'); } }),
  okonomiyaki: (o) => { // 鉄板の テーブル席
    room(o, '#f0d4a8'); const n = o.ww > 44 && o.side ? 2 : 1, w = Math.floor(o.ww / n);
    for (let i = 0; i < n; i++) { const a = i * w + (w >> 1); o.R(a - 9, 8, 18, 2, '#4a4a52'); o.R(a - 1, 0, 2, 8, O); if (i || !o.side) { o.R(a - 4, 10, 8, 2, '#a8643a'); o.R(a - 3, 12, 5, 1, '#6a3a24'); } else { o.R(a - 6, 10, 4, 2, '#d9984e'); o.R(a + 2, 10, 5, 1, '#86b95e'); } o.R(a - 13, 3, 3, 9, '#c84040'); o.R(a + 10, 3, 3, 9, '#c84040'); lamp(o, a - 2, 3, '#e0a020'); }
  },
  takoyaki: (o) => { // 焼き台：たこやきの 列と 舟の いれもの
    room(o, '#f8dcb0', '#d8483c'); o.R(0, 3, o.ww, 6, '#d8483c'); o.R(0, 9, o.ww, 3, '#4a4a52');
    if (!o.side) { for (let a = 2; a + 3 < o.ww; a += 4) if (o.rng() > 0.15) { o.R(a, 11, 3, 2, '#d08a48'); o.R(a + 1, 13, 1, 1, '#8a4a2a'); } chochin(o, (o.ww >> 1) - 2); } 
    else { o.R(3, 12, 13, 2, '#e8d0a0'); for (let a = 4; a < 15; a += 4) { o.R(a, 14, 3, 2, '#d08a48'); o.R(a, 16, 2, 1, '#7a3a24'); } if (o.ww > 28) { bottle(o, 21, 12, '#7a3a24', 6); bottle(o, 25, 12, '#f0d070', 5); } if (o.ww > 36) menu(o, o.ww - 9, 15, 2); }
  },
  kushikatsu: food('#f4dcb0', '#b88a5a', '#e0a020', (o) => { if (o.side) { o.R(3, 12, 12, 2, METAL); for (let i = 0; i < 4; i++) o.R(4 + i * 3, 14, 2, 3 + (i % 2), '#d9984e'); if (o.ww > 26) o.R(19, 12, 5, 3, '#7a3a24'); } else menu(o, 3, 15, Math.min(5, Math.floor(o.ww / 7))); noren(o, '#e0a020', 3); }),
  yakitori: izakaya('#b83a34'), oden: izakaya('#2a5a8a'), izakaya: izakaya('#3a4a7a'),
  bar: night, snack: night,
  karaoke: (o) => { // 画面と マイク・ソファ
    room(o, '#6a4a88', '#4a3466'); const a = o.ww >> 1;
    if (o.side) { o.R(a - 10, 9, 20, 13, O); o.R(a - 9, 10, 18, 11, '#7ac0e8'); o.R(a - 6, 12, 12, 1, WHITE); o.R(a - 4, 14, 6, 1, '#f8d040'); o.R(a - 1, 3, 2, 6, O); }
    else { o.R(3, 3, o.ww - 6, 5, '#d85a90'); o.R(3, 8, o.ww - 6, 5, '#f07aa8'); o.R(a, 5, 1, 9, METAL); o.R(a - 1, 14, 3, 3, '#f8d040'); }
  },
  game: (o) => { // ゲームの 台（色・画面が ちがう）
    room(o, '#5a5088', '#403868'); const C = ['#e04a3a', '#3a8ad0', '#f0c020', '#6ab070']; let k = o.rng.int(4), i = 0;
    for (let a = 2; a + 10 <= o.ww; i++, k++) { const h = [19, 16, 21][(i + o.side) % 3], c = C[k % 4]; o.R(a, 0, 10, h, shade(c, -0.4)); o.R(a + 1, 0, 8, h - 1, c); o.R(a + 2, h - 8, 6, 5, ['#2a2a44', '#7ae0d0', '#2a2a44'][k % 3]); o.R(a + 3, h - 6, 2 + (k % 3), 1, '#f8f0a0'); o.R(a + 2, h - 11, 2, 1, WHITE); o.R(a + 6, h - 11, 1, 1, '#f8d040'); a += 11 + (i % 2) * 3; }
  },
  cafe: (o) => { // 席・ランプ／ケーキの ケースと コーヒーの 道具
    room(o, '#ecd8bc');
    if (!o.side) {
      const n = o.ww > 50 ? 2 : 1, w = Math.floor(o.ww / n);
      for (let i = 0; i < n; i++) { const a = i * w + (w >> 1); lamp(o, a - 2, 4 + i * 2, '#2f8a5a'); o.R(a - 6, 9, 12, 1, WOOD); o.R(a, 1, 1, 8, O); o.R(a - 2, 0, 5, 1, O); for (const q of i ? [-11] : [-11, 9]) { o.R(a + q + (q < 0 ? 0 : 1), 6, 1, 8, WOOD); o.R(a + q - (q < 0 ? 0 : 1), 5, 3, 1, WOOD); o.R(a + q, 0, 1, 5, WOOD); o.R(a + q + 1, 0, 1, 5, WOOD); } o.R(a - 3 + i * 2, 10, 3, 2, WHITE); if (!i) { o.R(a + 2, 10, 3, 1, '#d9984e'); o.R(a + 2, 11, 2, 1, '#ee8098'); } }
    } else {
      o.R(0, 0, o.ww, 11, WOOD); o.R(2, 3, Math.min(20, o.ww - 4), 7, '#e4f2f4'); // ケース
      o.R(3, 3, 4, 3, '#f6d8a0'); o.R(3, 6, 4, 1, '#ee8098'); o.R(9, 3, 3, 4, '#8a5a3a'); if (o.ww > 20) { o.R(14, 3, 6, 2, '#f0c040'); o.R(16, 5, 2, 1, WHITE); }
      if (o.ww > 30) { o.R(25, 11, 8, 8, METAL); o.R(26, 13, 6, 3, O); o.R(28, 13, 2, 1, WHITE); }
      if (o.ww > 42) { o.R(37, 17, o.ww - 39, 5, O); o.R(39, 19, o.ww - 44, 1, WHITE); } // 黒板の メニュー
      else o.R(3, 15, 11, 6, O), o.R(5, 18, 6, 1, WHITE);
    }
  },
  bakery: (o) => { // かごの 食パン・フランスパン・まるパン・クロワッサン
    room(o, '#fae8c8'); board(o, 11);
    const loaf = [7, (a, y) => { o.R(a, y, 7, 4, '#b0703a'); o.R(a, y + 4, 3, 1, '#b0703a'); o.R(a + 4, y + 4, 3, 1, '#b0703a'); o.R(a + 1, y + 1, 5, 2, '#f0d098'); }];
    const bun = [4, (a, y) => { o.R(a, y, 4, 2, '#d9984e'); o.R(a + 1, y + 2, 2, 1, '#d9984e'); }];
    const melon = [5, (a, y) => { o.R(a, y, 5, 3, '#ecc860'); o.R(a + 1, y + 3, 3, 1, '#ecc860'); o.R(a + 2, y, 1, 4, '#d0a040'); }];
    const croi = [6, (a, y) => { o.R(a, y, 2, 2, '#c07a3c'); o.R(a + 4, y, 2, 2, '#c07a3c'); o.R(a + 1, y + 1, 4, 2, '#dc9a50'); }];
    const basket = [10, (a, y) => { for (let i = 0; i < 4; i++) { o.R(a + 1 + i * 2, y + 3, 2, 5 + (i % 2) * 2, i % 2 ? '#c88444' : '#dca060'); } o.R(a, y, 10, 4, WOOD_L); o.R(a, y + 2, 10, 1, WOOD); }];
    if (o.side) { pack(o, 13, [melon, croi, bun], { gap: 3 }); basket[1](2, 3); pack(o, 3, [bun, loaf], { x0: 15 }); }
    else { pack(o, 13, [loaf, croi, loaf], { gap: 3 }); pack(o, 3, [melon, bun, croi, bun], { x1: o.ww - 12 }); basket[1](o.ww - 11, 3); }
  },
  market: (o) => { // 山もりの 木箱（はばと 高さが ちがう）・大きな やさい・値札
    room(o, '#e4f0e4', '#b8c4b8');
    const big = [[10, (a, y) => { o.R(a, y, 10, 5, '#4a8a44'); o.R(a + 1, y + 5, 8, 2, '#4a8a44'); o.R(a + 3, y, 1, 7, '#2f6a34'); o.R(a + 6, y, 1, 7, '#2f6a34'); }], [8, (a, y) => { o.R(a, y, 8, 5, '#a8d080'); o.R(a + 1, y + 5, 6, 1, '#a8d080'); o.R(a + 3, y, 1, 4, WHITE); }], [9, (a, y) => { for (let i = 0; i < 3; i++) { o.R(a + i * 3, y, 2, 6 - i, WHITE); o.R(a + i * 3, y + 6 - i, 2, 3, GREEN); } }]]; // すいか・キャベツ・だいこん
    const cr = [[16, 'tomato', '#e05a4a', GREEN, 3, 3], [12, 'mikan', '#f0a030', null, 3, 4], [19, 'potato', '#c09060', null, 4, 2], [10, 'nasu', '#7a5a9a', GREEN, 4, 2], [15, 'apple', '#c83a44', GREEN, 4, 3]].map(([w, , c, l, z, n]) => [w, (a, y) => crate(o, a, y, w, c, l, z, n)]);
    pack(o, 3, o.side ? cr : [...big, cr[1], cr[3]], { gap: 3, empty: 0 });
    if (o.side) { board(o, 16, 0, o.ww, METAL); pack(o, 18, [boxy(o, 4, 6, '#f6f2ea', '#5a9ac8'), boxy(o, 6, 4, '#e8a040'), boxy(o, 3, 5, '#e05a4a', WHITE)], { gap: 4, empty: 0.25 }); }
    else for (let a = 4; a + 9 < o.ww; a += 19) { o.R(a, 16, 10, 6, '#e04a3a'); o.R(a + 2, 18, 4, 2, '#fff0a0'); o.R(a + 7, 18, 1, 2, WHITE); } // とくばいの はり紙
  },
  konbini: (o) => {
    room(o, '#eef4f4', '#c4ccd0');
    if (!o.side) { // 雑誌の たな と はり紙
      const C = ['#e05a5a', '#5a9ac8', '#f0c040', '#ee8098', '#6ab070']; let k = o.rng.int(5);
      for (let a = 1; a + 4 < o.ww; a += 5, k += 2) { o.R(a, 5, 4, 5 + (k % 2), C[k % 5]); o.R(a + 1, 8, 2, 1, WHITE); }
      o.R(0, 3, o.ww, 3, METAL); o.R(4, 14, 9, 8, '#f0c040'); o.R(6, 17, 5, 3, WHITE); if (o.ww > 34) { o.R(19, 15, 13, 6, '#e05a5a'); o.R(21, 17, 7, 1, WHITE); }
    } else { // 飲みものの れいぞうこ と レジ
      const f = Math.min(24, o.ww - 4); o.R(1, 0, f, 22, METAL); o.R(2, 2, f - 2, 19, '#d4eef6');
      for (const y of [2, 9, 15]) { pack(o, y + 1, [[2, (a, q) => bottle(o, a, q, '#5a9a5a', 5)], [2, (a, q) => bottle(o, a, q, '#e0883a', 5)], [3, (a, q) => o.R(a, q, 3, 3, '#5a80c8')], [2, (a, q) => bottle(o, a, q, '#ffffff', 4)]], { x0: 2, x1: f - 1, gap: 2, empty: 0.15 }); o.R(2, y, f - 2, 1, METAL); } o.R(f >> 1, 2, 1, 19, METAL);
      if (o.ww > 38) { o.R(f + 4, 0, o.ww - f - 5, 9, '#5a9ac8'); o.R(f + 6, 9, 7, 5, O); o.R(f + 7, 11, 5, 2, '#a8e0c0'); }
    }
  },
  pharmacy: (o) => {
    room(o, '#eef6f8', '#c4d4dc');
    if (!o.side) { o.R(3, 3, 9, 14, '#f0c040'); o.R(5, 9, 5, 5, WHITE); o.R(7, 5, 1, 2, WHITE); pack(o, 3, [boxy(o, 7, 5, '#5a9ac8', WHITE), boxy(o, 4, 8, '#6ab070', WHITE), boxy(o, 9, 4, '#ee8098')], { x0: 15 }); board(o, 13, 15, o.ww - 15, METAL); pack(o, 15, [[2, (a, y) => bottle(o, a, y, '#8a5a34', 5)], boxy(o, 5, 3, '#e05a4a')], { x0: 16, gap: 4 }); }
    else { board(o, 12, 0, o.ww, METAL); pack(o, 14, [boxy(o, 3, 6, '#6ab0d0', WHITE), boxy(o, 6, 3, '#f0a030'), [3, (a, y) => { o.R(a, y, 3, 4, WHITE); o.R(a, y + 4, 3, 1, '#5a9ac8'); }]], { gap: 3, empty: 0.2 }); pack(o, 3, [boxy(o, 11, 7, '#d8eef4', '#5a9ac8'), boxy(o, 6, 5, '#ee8098', WHITE)], { gap: 3 }); }
  },
  books: (o) => { // 背の 高さ・あつさ・たおれた 本、表紙を 見せる 平台
    room(o, '#f0dcb8'); const C = ['#c85a5a', '#5a80b8', '#e8c860', '#5a9a78', '#8a6ab0', '#e0a050', WHITE, '#6a4a3a'];
    const row = (y, x0, x1) => { let a = x0, last = -1; while (a < x1) { const v = o.rng(); if (v < 0.09 && a + 8 < x1) { o.R(a, y, 7, 2, C[1]); o.R(a + 1, y + 2, 6, 1, C[2]); a += 8; continue; } if (v < 0.16) { a += 3; continue; } let k = o.rng.int(8); if (k === last) k = (k + 3) % 8; last = k; const w = 1 + o.rng.int(3); o.R(a, y, Math.min(w, x1 - a), 5 + o.rng.int(3), C[k]); a += w; } };
    board(o, 13); row(15, 1, o.ww - 1);
    if (o.side) { board(o, 3); row(5, 1, o.ww - 1); } else { o.R(0, 0, o.ww, 5, WOOD_L); let k = 0; for (let a = 2; a + 6 <= o.ww; a += 8 + (k % 2) * 2, k++) { const c = C[(k * 3 + 1) % 8]; o.R(a, 5, 6, 7, shade(c, -0.3)); o.R(a, 5, 5, 7, c); o.R(a + 1, 9, 3, 1, k % 2 ? O : '#fff6e0'); } }
  },
  flowers: (o) => { // 高さの ちがう バケツの 花・はち植え
    room(o, '#e8f2e4', '#c8b8a0'); const C = ['#ee8098', '#f4d45a', '#b898dc', WHITE, '#e05a5a', '#f0a060'];
    // 花の たば：花は 3×3（まん中に しん）を かさねて こんもり。バケツごとに 1つの 色
    let k = o.rng.int(6);
    const bunch = (a, w, h, pot) => {
      const c = C[k++ % 6], eye = c === '#f4d45a' ? '#a8643a' : '#f4d45a';
      o.R(a + 1, 5, w - 2, h, GREEN);
      for (let i = 0, q = a - 1; q + 3 <= a + w + 1; i++, q += 3) for (const up of [0, 4]) { if (up && (q < a || q + 3 > a + w)) continue; const y = 4 + h + up - (i % 2); o.R(q, y, 3, 3, c); o.R(q + 1, y + 1, 1, 1, eye); }
      o.R(a, 1, w, 5, pot); o.R(a, 5, w, 1, shade(pot, -0.25));
    };
    const plan = o.side ? [[8, 8], [6, 3], [10, 5], [7, 9]] : [[10, 3], [7, 8], [6, 5], [9, 9]];
    let a = 2;
    for (const [w, h] of plan) { if (a + w + 1 > o.ww) break; bunch(a, w, h, ['#8fb0c0', '#c4784e', METAL][k % 3]); a += w + 3; }
    if (a + 7 < o.ww) plant(o, a, 1);
  },
  fish: (o) => { // 氷の 台に 大きさの ちがう 魚・いか・かに
    room(o, '#dcecf2', '#a8c0cc'); o.R(0, 0, o.ww, 5, '#5a90b0'); o.R(0, 5, o.ww, 2, WHITE); board(o, 14, 0, o.ww, WHITE);
    const fish = (w, h, c) => [w, (a, y) => { o.R(a + 3, y, w - 4, h, c); o.R(a + 2, y + 1, w - 2, Math.max(1, h - 2), c); o.R(a, y, 1, h, c); o.R(a + 1, y + 1, 1, Math.max(1, h - 2), c); o.R(a + 4, y, w - 6, 1, '#e8eef4'); o.R(a + w - 2, y + h - 2, 1, 1, O); }];
    const ika = [9, (a, y) => { o.R(a, y + 1, 6, 2, '#f8e4e0'); o.R(a + 1, y, 2, 4, '#f8e4e0'); o.R(a + 6, y, 3, 1, '#e8b8b8'); o.R(a + 6, y + 3, 3, 1, '#e8b8b8'); }];
    const kani = [9, (a, y) => { o.R(a + 2, y + 1, 5, 3, '#d8483c'); o.R(a, y + 3, 2, 2, '#d8483c'); o.R(a + 7, y + 3, 2, 2, '#d8483c'); o.R(a + 1, y, 1, 2, '#d8483c'); o.R(a + 7, y, 1, 2, '#d8483c'); }];
    pack(o, 7, o.side ? [fish(17, 5, '#6f9cc0'), kani] : [fish(11, 4, '#e07868'), ika, fish(9, 3, '#7a94a8')], { gap: 3, empty: 0 });
    if (o.side) menu(o, 3, 16, Math.min(5, Math.floor(o.ww / 8))); else pack(o, 16, [fish(8, 3, '#5a7a9a'), boxy(o, 6, 4, '#e8a040', WHITE), ika], { gap: 5, empty: 0.2 });
  },
  kakigori: (o) => { // 氷の けずり機と シロップ／かき氷
    room(o, '#dff0f6', '#a8c8d8'); o.R(0, 3, o.ww, 6, '#5aa0d0'); board(o, 9, 0, o.ww, WHITE); const C = ['#e83a4a', '#5ac040', '#3a9ae8', '#f0c030'];
    if (!o.side) { o.R(4, 11, 9, 2, '#c83a3a'); o.R(4, 11, 2, 11, '#c83a3a'); o.R(4, 20, 9, 2, '#c83a3a'); o.R(8, 16, 5, 4, '#a8dcf0'); o.R(8, 13, 4, 2, WHITE); for (let i = 0; 18 + i * 5 + 3 < o.ww; i++) bottle(o, 18 + i * 5, 11, C[i % 4], [8, 6, 7][i % 3]); }
    else for (let a = 4, i = 0; a + 8 < o.ww; i++, a += 11 + (i % 2) * 3) { o.R(a + 1, 11, 6, 3, '#a9d2e4'); o.R(a, 14, 8, 2, WHITE); o.R(a + 1, 16, 6, 2, C[i % 4]); o.R(a + 2, 18, 4, 1 + (i % 2), C[i % 4]); }
  },
  omiyage: (o) => { // おかしの 箱の 山・まねきねこ・こけし・ちょうちん
    room(o, '#f8e4c4'); board(o, 13);
    const kokeshi = [4, (a, y) => { o.R(a, y, 4, 5, '#d8483c'); o.R(a, y + 5, 4, 3, '#f4d4b0'); o.R(a, y + 7, 4, 1, O); }];
    const neko = [7, (a, y) => { o.R(a, y, 6, 8, WHITE); o.R(a, y + 8, 1, 1, WHITE); o.R(a + 5, y + 8, 1, 1, WHITE); o.R(a + 6, y + 5, 1, 4, WHITE); o.R(a, y + 4, 6, 1, '#d8483c'); o.R(a + 1, y + 6, 1, 1, O); o.R(a + 4, y + 6, 1, 1, O); o.R(a + 2, y + 1, 2, 2, '#f0c040'); }];
    const pile = [11, (a, y) => { o.R(a, y, 11, 3, '#5a80b8'); o.R(a + 1, y + 3, 9, 3, '#e8a0b0'); o.R(a + 1, y + 6, 8, 2, '#f0c860'); o.R(a + 4, y, 2, 8, WHITE); }];
    pack(o, 3, o.side ? [pile, boxy(o, 8, 5, '#6ab070', WHITE)] : [neko, pile, kokeshi], { gap: 3, empty: 0 });
    pack(o, 15, o.side ? [kokeshi, boxy(o, 9, 4, '#d8483c', WHITE), boxy(o, 5, 6, '#e8c860')] : [boxy(o, 7, 5, '#b898dc', WHITE), boxy(o, 4, 3, '#e07858')], { gap: 4, empty: 0.2 });
  },
  surf: (o) => { // Tシャツ・浮き輪
    room(o, '#e4f4f8', '#d8c090'); o.R(0, 21, o.ww, 1, O); const C = ['#f0c030', '#40b8d8', '#f07080', WHITE];
    for (let a = 2, i = o.side; a + 9 < o.ww; i++, a += 12) { o.R(a, 17, 9, 3, C[i % 4]); o.R(a + 2, 11, 5, 9, C[i % 4]); o.R(a + 3, 15, 3, 1, i % 2 ? '#3a8ad0' : WHITE); }
    pack(o, 3, [[7, (a, y) => { o.R(a + 1, y, 5, 7, '#e05a5a'); o.R(a, y + 1, 7, 5, '#e05a5a'); o.R(a + 2, y + 2, 3, 3, '#e4f4f8'); o.R(a + 3, y, 1, 2, WHITE); o.R(a + 3, y + 5, 1, 2, WHITE); }], boxy(o, 8, 4, '#3a8ad0', WHITE)], { gap: 5 });
  },
  kiosk: (o) => { // 新聞・おかし・飲みもの
    room(o, '#f4ecd8');
    if (!o.side) { for (let a = 2, i = 0; a + 4 < o.ww; a += 6, i++) { o.R(a, 5, 4, 8 - (i % 2) * 2, WHITE); o.R(a + 1, 9, 2, 1, O); } o.R(0, 3, o.ww, 4, '#5a80b8'); board(o, 14); pack(o, 16, [boxy(o, 6, 4, '#e05a4a', WHITE), boxy(o, 3, 6, '#f0c040'), boxy(o, 5, 3, '#6ab070')], { gap: 4, empty: 0.2 }); }
    else { board(o, 11); pack(o, 13, [[2, (a, y) => bottle(o, a, y, '#5a9a5a', 6)], [2, (a, y) => bottle(o, a, y, '#e0883a', 6)], [3, (a, y) => o.R(a, y, 3, 4, '#5a80c8')]], { gap: 3 }); pack(o, 3, [[7, (a, y) => { o.R(a, y, 7, 4, WOOD_L); o.R(a + 1, y + 4, 2, 2, '#e05a4a'); o.R(a + 4, y + 4, 2, 1, '#f0c040'); }], boxy(o, 5, 6, '#ee8098', WHITE)], { gap: 3, empty: 0 }); }
  },
};
SCENES.kaisen = SCENES.fish;

// 海の家の 売り場（木の 小屋の 中。art/tatemono.js）
const hut = (o, col) => { room(o, '#e6cc9c', '#b8885a'); for (let a = 7; a < o.ww; a += 12) o.R(a, 3, 1, 21, '#d6b884'); o.R(0, 3, o.ww, 7, col); o.R(0, 10, o.ww, 2, WOOD_L); };
Object.assign(SCENES, {
  yakisoba: (o) => { // 鉄板に やきそばの 山・ヘラ・ソース
    hut(o, '#c8603a'); const w = Math.min(38, o.ww - 18); o.R(3, 12, w, 3, '#4a4a52');
    for (const [a, n] of [[6, 13], [23, 9]]) if (a + n < w + 2) { o.R(a, 15, n, 2, '#b8743a'); o.R(a + 2, 17, n - 4, 1, '#d09050'); o.R(a + 3, 16, 2, 1, '#86b95e'); o.R(a + n - 4, 15, 2, 1, '#e05a4a'); }
    o.R(w - 2, 15, 1, 5, METAL); o.R(w - 3, 15, 3, 1, METAL);
    bottle(o, w + 6, 12, '#7a3a24', 7); bottle(o, w + 10, 12, '#e05a4a', 5);
  },
  karaage: (o) => { // あげなべ・からあげの 山・フランクフルト
    hut(o, '#e0a040'); o.R(3, 12, 15, 5, METAL); o.R(4, 16, 13, 2, '#e8b840'); o.R(6, 18, 3, 1, '#b86a2a'); o.R(12, 18, 3, 1, '#b86a2a');
    o.R(22, 12, 18, 1, WHITE); for (const [q, y] of [[23, 13], [27, 13], [31, 13], [35, 13], [25, 15], [29, 15], [33, 15], [28, 17]]) o.R(q, y, 4, 2, (q + y) % 3 ? '#c07a34' : '#a8602a');
    for (let q = 45, i = 0; q + 3 < o.ww; q += 5 + (i % 2), i++) { o.R(q + 1, 12, 1, 3, WOOD); o.R(q, 14, 3, 6 - (i % 2), '#c8503a'); o.R(q + 1, 15, 1, 3, '#f0c040'); }
  },
  nomimono: (o) => { // 氷の たらいに ラムネ・ビールの ジョッキ・サーバー
    hut(o, '#4a90c0'); o.R(3, 12, 25, 5, '#c0d4dc'); for (let q = 5, i = 0; q < 26; q += 4 + (i % 2), i++) bottle(o, q, 15, i % 3 ? '#7ad0d8' : '#6ab070', 7 - (i % 2)); o.R(3, 12, 25, 4, METAL); o.R(4, 16, 23, 1, WHITE);
    for (let q = 33, i = 0; q + 7 < o.ww - 12; q += 9, i++) { o.R(q, 12, 5, 6, '#f0b030'); o.R(q, 18 - (i % 2), 5, 2, WHITE); o.R(q + 5, 13, 2, 1, WHITE); o.R(q + 6, 13, 1, 4, WHITE); o.R(q + 5, 16, 2, 1, WHITE); }
    o.R(o.ww - 11, 12, 8, 9, '#e8ecec'); o.R(o.ww - 9, 21, 4, 1, O); o.R(o.ww - 8, 16, 2, 4, '#f0c040');
  },
  sandal: (o) => { // うきわ・ビーサン・バケツと スコップ
    hut(o, '#58a890'); const C = ['#e05a5a', '#3a8ad0', '#f0c020', '#ee8098'];
    for (const [q, c] of [[4, C[0]], [17, C[2]]]) { o.R(q + 2, 12, 7, 11, c); o.R(q, 14, 11, 7, c); o.R(q + 1, 13, 9, 9, c); o.R(q + 4, 15, 3, 5, '#e6cc9c'); o.R(q + 3, 16, 5, 3, '#e6cc9c'); o.R(q + 4, 12, 3, 2, WHITE); o.R(q + 4, 21, 3, 2, WHITE); o.R(q, 16, 2, 3, WHITE); o.R(q + 9, 16, 2, 3, WHITE); }
    for (let q = 32, i = 0; q + 7 < o.ww - 12; q += 9, i++) { for (const d of [0, 4]) { o.R(q + d, 12, 3, 6, C[(i + 1) % 4]); o.R(q + d + 1, 15, 1, 2, WHITE); } }
    const q = o.ww - 11; o.R(q, 12, 7, 6, C[1]); o.R(q - 0, 17, 7, 1, WHITE); o.R(q + 1, 19, 5, 1, O); o.R(q, 18, 1, 1, O); o.R(q + 6, 18, 1, 1, O);
  },
});

// なかみせの 店先（うしろの たな＋前の 台。art/nakamise.js）。台の 高さ 8ドット、たなは 15ドット目
const stand = (o, wall, cloth) => { room(o, wall, '#b8a890'); o.R(0, 0, o.ww, 8, shade(cloth, -0.3)); o.R(0, 1, o.ww, 5, cloth); o.R(0, 7, o.ww, 2, WOOD_L); board(o, 16); };
const jar = (o, col) => [6, (a, y) => { o.R(a, y, 6, 5, '#cfe6ea'); o.R(a + 1, y, 4, 4, col); o.R(a + 1, y + 5, 4, 1, O); }];
const tin = (o, w, h, col) => [w, (a, y) => { o.R(a, y, w, h, col); o.R(a, y + h - 1, w, 1, shade(col, -0.35)); o.R(a + 1, y + 1, w - 2, 2, WHITE); }];
const pileOf = (o, w, col, dark, rows) => [w, (a, y) => { for (let r = 0; r < rows; r++) for (let i = 0; i * 4 + 3 <= w - r * 4; i++) { o.R(a + r * 2 + i * 4, y + r * 2, 3, 2, (i + r) % 3 ? col : dark); } }];
Object.assign(SCENES, {
  dango: (o) => { // さらに くしだんご（三色・みたらし）・のぼり
    stand(o, '#f8e0d4', '#d86a8a');
    const kushi = (cs) => [13, (a, y) => { o.R(a, y, 13, 1, WHITE); for (let i = 0; i < 3; i++) { const b = a + 1 + i * 4; o.R(b + 1, y + 1, 1, 9 - (i % 2), WOOD); cs.forEach((c, k) => o.R(b, y + 2 + k * 2 + (i % 2 ? 0 : 1), 3, 2, c)); } }];
    const san = kushi(['#9ac870', WHITE, '#f4a0b8']), mita = kushi(['#c88438', '#e0a858', '#c88438']);
    pack(o, 9, o.side ? [mita, san] : [san, mita, san], { gap: 4, empty: 0 });
    pack(o, 18, [tin(o, 7, 4, '#d86a8a'), tin(o, 4, 5, '#9ac870')], { gap: 6, empty: 0.2 });
  },
  senbei: (o) => { // ガラスの びん・大きな せんべい・やき網
    stand(o, '#f4e0bc', '#c87a3a');
    const big = [8, (a, y) => { o.R(a + 1, y, 6, 7, '#c88a48'); o.R(a, y + 1, 8, 5, '#c88a48'); o.R(a + 2, y + 1, 4, 5, '#4a3a34'); }];
    if (o.side) { o.R(2, 9, 20, 2, '#4a4a52'); for (const [a, c] of [[3, '#e0b070'], [9, '#c88a48'], [15, '#e0b070']]) o.R(a, 11, 5, 2, c); pack(o, 9, [big, jar(o, '#c88a48')], { x0: 25, empty: 0 }); }
    else pack(o, 9, [jar(o, '#c88a48'), big, jar(o, '#4a6a4a'), jar(o, '#e0b070')], { gap: 3, empty: 0 });
    pack(o, 18, [jar(o, '#e0b070'), tin(o, 9, 4, '#c8402a'), jar(o, '#a86a34')], { gap: 4, empty: 0.15 });
  },
  melonpan: (o) => { // 山もりの メロンパン・トレイ・紙ぶくろ
    stand(o, '#fbeccc', '#e8a040');
    const pan = (a, y) => { o.R(a, y, 8, 2, '#d89848'); o.R(a, y + 2, 8, 2, '#f0d878'); o.R(a + 1, y + 4, 6, 1, '#f0d878'); o.R(a + 2, y + 2, 1, 3, '#d0b050'); o.R(a + 5, y + 2, 1, 3, '#d0b050'); };
    const heap = [26, (a, y) => { for (const [d, e] of [[0, 0], [9, 0], [18, 0], [5, 4], [14, 4]]) pan(a + d, y + e); }];
    const bag = [6, (a, y) => { o.R(a, y, 6, 7, WHITE); o.R(a + 2, y + 2, 2, 2, '#e8a040'); }];
    if (o.side) { heap[1](4, 9); bag[1](34, 9); bag[1](42, 9); } else { bag[1](3, 9); pan(13, 9); pan(13, 13); heap[1](25, 9); }
    pack(o, 18, [[8, pan], tin(o, 5, 5, '#5a9a78')], { gap: 5, empty: 0.2 });
  },
  ocha: (o) => { // 茶づつ・きゅうす・ゆのみ
    stand(o, '#eee8cc', '#3a8a5a');
    const kyusu = [10, (a, y) => { o.R(a, y, 7, 5, '#8a4a34'); o.R(a + 1, y + 5, 5, 1, '#8a4a34'); o.R(a + 3, y + 6, 1, 1, O); o.R(a + 7, y + 2, 3, 2, '#8a4a34'); }];
    const yunomi = [4, (a, y) => { o.R(a, y, 4, 4, '#5a80a8'); o.R(a, y + 2, 4, 1, WHITE); }];
    const sack = [7, (a, y) => { o.R(a, y, 7, 7, '#86a860'); o.R(a + 1, y + 7, 5, 1, '#5a7a44'); o.R(a + 2, y + 2, 3, 3, WHITE); }];
    pack(o, 9, o.side ? [sack, yunomi, kyusu] : [kyusu, yunomi, tin(o, 5, 7, '#3a7a4a'), yunomi], { gap: 3, empty: 0 });
    pack(o, 18, [tin(o, 4, 5, '#3a7a4a'), tin(o, 5, 4, '#c8402a'), tin(o, 4, 6, '#d8b048'), tin(o, 5, 5, '#2f5a6a')], { gap: 2 });
  },
  kimono: (o) => { // かけた きもの・たたんだ 反物・帯
    room(o, '#f4e4dc', '#b8a890'); o.R(2, 22, o.ww - 4, 1, O);
    const C = [['#d86a8a', '#f4d45a'], ['#3a5a9a', '#e8a0b0'], ['#8a5ab0', '#f0c860']];
    for (let a = 4, i = 0; a + 17 < o.ww; a += 21, i++) { const [c, obi] = C[(i + o.side) % 3]; o.R(a, 13, 17, 8, c); o.R(a + 4, 3, 9, 18, c); o.R(a + 4, 11, 9, 3, obi); o.R(a + 7, 17, 1, 4, WHITE); o.R(a + 9, 17, 1, 4, WHITE); o.R(a + 8, 15, 1, 3, WHITE); for (const [d, e] of [[2, 15], [14, 17], [6, 6], [10, 4]]) o.R(a + d, e, 2, 1, WHITE); }
    o.R(0, 0, o.ww, 3, WOOD); pack(o, 3, [[6, (a, y) => { o.R(a, y, 6, 2, '#5a9a88'); o.R(a, y + 2, 6, 1, WHITE); }], [5, (a, y) => { o.R(a, y, 5, 2, '#e8a040'); o.R(a, y + 2, 5, 2, '#c85a6a'); }]], { gap: 6, empty: 0.2 });
  },
});

// あきはばら（art/denkigai.js）：でんき・パソコン・アニメ・フィギュア・ロボット・メイドカフェ・パーツ・ジャンク
const SCREEN = '#33475f';
const tv = (o, w, h, col) => [w, (a, y) => { o.R(a, y + 2, w, h, SCREEN); o.R(a + 1, y + 3, w - 2, h - 2, col); o.R(a + 1, y + 3, w - 2, (h - 2) >> 1, shade(col, -0.2)); o.R(a + (w >> 1) - 2, y, 4, 2, SCREEN); }];
const laptop = (o, col) => [10, (a, y) => { o.R(a + 1, y + 1, 8, 6, SCREEN); o.R(a + 2, y + 2, 6, 4, col); o.R(a, y, 10, 1, METAL); }];
const towerPc = (o, col, lit) => [6, (a, y) => { o.R(a, y, 6, 10, shade(col, -0.35)); o.R(a + 1, y + 1, 4, 8, col); o.R(a + 2, y + 6, 2, 2, lit); o.R(a + 2, y + 2, 2, 1, WHITE); }];
const figure = (o, hair, dress) => [5, (a, y) => { o.R(a, y, 5, 1, O); o.R(a + 1, y + 1, 1, 2, '#f4d4b0'); o.R(a + 3, y + 1, 1, 2, '#f4d4b0'); o.R(a, y + 3, 5, 2, dress); o.R(a + 1, y + 5, 3, 1, dress); o.R(a, y + 6, 5, 4, hair); o.R(a + 1, y + 6, 3, 2, '#f8dcc4'); }];
const robo = (o, col, big) => { const w = big ? 9 : 5; return [w, (a, y) => { if (big) { o.R(a + 2, y, 2, 3, SCREEN); o.R(a + 5, y, 2, 3, SCREEN); o.R(a + 1, y + 3, 7, 4, col); o.R(a, y + 3, 1, 3, METAL); o.R(a + 8, y + 3, 1, 3, METAL); o.R(a + 1, y + 8, 7, 5, col); o.R(a + 2, y + 9, 5, 2, SCREEN); o.R(a + 3, y + 10, 1, 1, '#5ad8f0'); o.R(a + 5, y + 10, 1, 1, '#5ad8f0'); o.R(a + 4, y + 13, 1, 2, METAL); } else { o.R(a + 1, y, 1, 1, SCREEN); o.R(a + 3, y, 1, 1, SCREEN); o.R(a + 1, y + 1, 3, 2, col); o.R(a, y + 3, 5, 3, col); o.R(a + 1, y + 4, 1, 1, SCREEN); o.R(a + 3, y + 4, 1, 1, SCREEN); } }]; };
const roboDog = (o, col) => [9, (a, y) => { o.R(a + 1, y, 1, 2, SCREEN); o.R(a + 5, y, 1, 2, SCREEN); o.R(a + 1, y + 2, 5, 3, col); o.R(a, y + 4, 1, 3, col); o.R(a + 5, y + 4, 4, 4, col); o.R(a + 6, y + 5, 3, 1, SCREEN); o.R(a + 5, y + 8, 1, 1, SCREEN); }];
const poster = (o, bg, hair, w = 11) => [w, (a, y) => { const m = a + (w >> 1); o.R(a, y, w, 14, shade(bg, -0.3)); o.R(a + 1, y + 1, w - 2, 12, bg); o.R(m - 3, y + 3, 7, 7, hair); o.R(m - 3, y + 10, 2, 1, hair); o.R(m + 2, y + 10, 2, 1, hair); o.R(m - 2, y + 3, 5, 4, '#f8dcc4'); o.R(m - 1, y + 5, 1, 1, O); o.R(m + 1, y + 5, 1, 1, O); }];
Object.assign(SCENES, {
  denki: (o) => { // テレビ・せんたくき・れいぞうこ・せんぷうき
    room(o, '#f6f0e2', '#c4ccd0');
    const wash = [9, (a, y) => { o.R(a, y, 9, 10, METAL); o.R(a + 1, y + 1, 7, 8, WHITE); o.R(a + 2, y + 2, 5, 4, SCREEN); o.R(a + 3, y + 3, 3, 2, '#a9d2e4'); }];
    const fridge = [8, (a, y) => { o.R(a, y, 8, 17, METAL); o.R(a + 1, y + 1, 6, 9, WHITE); o.R(a + 1, y + 11, 6, 5, WHITE); o.R(a + 2, y + 5, 1, 3, METAL); }];
    const fan = [7, (a, y) => { o.R(a + 1, y, 5, 1, '#5a80b8'); o.R(a + 3, y + 1, 1, 5, METAL); o.R(a + 1, y + 6, 5, 7, '#5a80b8'); o.R(a, y + 7, 7, 5, '#5a80b8'); o.R(a + 1, y + 7, 5, 5, '#d6edf6'); o.R(a + 3, y + 9, 1, 1, '#5a80b8'); }];
    if (o.side) pack(o, 3, [fridge, wash, fan], { gap: 4, empty: 0 });
    else { board(o, 11, 0, o.ww, METAL); pack(o, 13, [tv(o, 15, 9, '#7ac0e8'), tv(o, 11, 7, '#8ac878')], { gap: 4, empty: 0 }); pack(o, 3, [boxy(o, 8, 5, '#e8a040', WHITE), boxy(o, 5, 6, '#5a80b8', WHITE), boxy(o, 10, 4, '#d86a5a', WHITE)], { gap: 4 }); }
  },
  pc: (o) => { // ノートパソコン・モニター・本体・キーボードの 箱
    room(o, '#e8f0f6', '#b8c4d0'); board(o, 12, 0, o.ww, METAL); board(o, 1, 0, o.ww, METAL);
    if (o.side) { pack(o, 14, [laptop(o, '#7ac0e8'), laptop(o, '#8ad0a8')], { gap: 4, empty: 0 }); pack(o, 3, [boxy(o, 12, 4, '#5a80b8', WHITE), boxy(o, 6, 7, '#e8a040', WHITE), boxy(o, 8, 5, '#d86a5a')], { gap: 3, empty: 0.1 }); }
    else { pack(o, 3, [tv(o, 12, 7, '#7ac0e8'), towerPc(o, '#4a5464', '#e05a8a'), tv(o, 9, 6, '#b898dc'), towerPc(o, '#e4e8ec', '#58b8e8')], { gap: 3, empty: 0 }); pack(o, 14, [boxy(o, 9, 5, '#5a80b8', WHITE), boxy(o, 5, 7, '#6ab070', WHITE)], { gap: 5, empty: 0.2 }); }
  },
  anime: (o) => { // ポスター／まんがの たなと アクリルスタンド
    room(o, '#fdf0f2', '#d8a8b8');
    if (!o.side) pack(o, 7, [poster(o, '#fbeeb0', '#f07aa4'), poster(o, '#cfe6f4', '#8492e0', 13), poster(o, '#f6d4e0', '#e8a040')], { gap: 4, empty: 0 });
    else { board(o, 13); pack(o, 15, [figure(o, '#f07aa4', '#5a80b8'), boxy(o, 7, 5, '#b898dc', WHITE), figure(o, '#8492e0', '#f0c040')], { gap: 4, empty: 0.1 }); const C = ['#e87a9a', '#5a80b8', '#f0c860', '#6ab0a0', WHITE]; let a = 1, k = o.rng.int(5); while (a + 2 < o.ww) { const n = 3 + o.rng.int(4); for (let i = 0; i < n && a + 2 < o.ww; i++, a += 2) { o.R(a, 3, 2, 7 + (k % 2), C[k % 5]); o.R(a + 1, 3, 1, 7 + (k % 2), shade(C[k % 5], -0.2)); o.R(a, 7, 1, 1, k % 5 === 4 ? O : WHITE); } a += 1 + o.rng.int(3); k += 1 + o.rng.int(3); } }
  },
  figure: (o) => { // ガラスの ケース（たな 2だん）に フィギュア・ロボット・箱
    room(o, '#dcecf4', '#a8b8c4'); board(o, 12, 0, o.ww, METAL);
    const a = figure(o, '#f07aa4', '#fbf8f0'), b = figure(o, '#e8b040', '#5a80b8'), c = figure(o, '#6aa0a8', '#d86a5a');
    pack(o, 14, o.side ? [robo(o, '#e8c040'), a, boxy(o, 8, 7, '#b898dc', WHITE), c] : [b, boxy(o, 6, 8, '#e8a040', WHITE), a], { gap: 4, empty: 0.1 });
    pack(o, 3, o.side ? [b, c, boxy(o, 10, 6, '#6ab070', WHITE)] : [c, robo(o, '#d86a5a'), robo(o, '#7ab0d8'), boxy(o, 9, 7, '#f0c860', WHITE)], { gap: 4, empty: 0.1 });
  },
  robot: (o) => { // 大きい ロボット・ロボットの 犬・小さい ロボット・道具
    room(o, '#e0eef4', '#a8b8c4');
    if (!o.side) { pack(o, 3, [robo(o, WHITE, true), roboDog(o, '#e8c040'), robo(o, '#7ab0d8', true), robo(o, '#d86a5a')], { gap: 5, empty: 0 }); }
    else { board(o, 12, 0, o.ww, METAL); pack(o, 14, [robo(o, '#e8a040'), roboDog(o, WHITE), robo(o, '#7ab0d8')], { gap: 5, empty: 0 }); pack(o, 3, [boxy(o, 9, 6, '#5a80b8', WHITE), boxy(o, 6, 4, '#e8a040'), roboDog(o, '#b0b8c4')], { gap: 5, empty: 0.1 }); }
  },
  maidcafe: (o) => { // レースの カーテン・テーブルの オムライス／パフェと ケーキの カウンター
    room(o, '#f6cfdd', '#d898b0');
    if (!o.side) { const n = o.ww > 50 ? 2 : 1, w = Math.floor(o.ww / n); for (let i = 0; i < n; i++) { const m = i * w + (w >> 1); lamp(o, m - 2, 2, '#f080a8'); o.R(m - 8, 9, 16, 1, WHITE); for (let q = 0; q < 16; q += 4) { o.R(m - 8 + q, 6, 3, 3, WHITE); } o.R(m - 1, 0, 2, 6, '#c87898'); if (i) { o.R(m - 3, 10, 5, 2, '#a9d2e4'); o.R(m - 3, 12, 5, 2, '#f4a0b8'); o.R(m - 1, 14, 2, 1, '#d84a5a'); } else { o.R(m - 5, 10, 9, 1, '#a9d2e4'); o.R(m - 4, 11, 7, 3, '#f4c840'); o.R(m - 2, 12, 3, 1, '#d84a3a'); } for (const d of [-14, 11]) { o.R(m + d, 0, 3, 13, '#e890b0'); } } }
    else { o.R(0, 0, o.ww, 9, '#f4b0c8'); for (let a = 0; a < o.ww; a += 6) o.R(a, 6, 5, 2, WHITE); o.R(0, 9, o.ww, 2, WHITE);
      const parfait = [5, (a, y) => { o.R(a + 1, y, 3, 1, '#a9d2e4'); o.R(a + 1, y + 1, 3, 3, '#f4a0b8'); o.R(a, y + 4, 5, 2, WHITE); o.R(a + 1, y + 6, 3, 1, WHITE); o.R(a + 2, y + 7, 1, 1, '#d84a5a'); }], cake = [7, (a, y) => { o.R(a, y, 7, 1, '#a9d2e4'); o.R(a + 1, y + 1, 5, 2, '#f8e0a8'); o.R(a + 1, y + 3, 5, 1, '#ee8098'); o.R(a + 3, y + 4, 2, 1, '#d84a5a'); }], cup = [6, (a, y) => { o.R(a, y, 5, 3, WHITE); o.R(a + 5, y + 1, 1, 1, WHITE); o.R(a + 1, y + 3, 3, 1, '#a8643a'); }];
      pack(o, 11, [parfait, cake, cup], { gap: 5, empty: 0 }); if (o.ww > 30) { o.R(o.ww - 15, 17, 12, 5, '#3f5f50'); o.R(o.ww - 13, 19, 7, 1, WHITE); } }
  },
  parts: (o) => { // 小さい 引き出しの かべ・基板・コードの たば
    room(o, '#ece4d0', '#a8a090'); const C = ['#5a80b8', '#e8a040', '#6ab070', '#d86a5a', '#c8c0b0'];
    const green = [10, (a, y) => { o.R(a, y, 10, 7, '#3f8a50'); o.R(a + 2, y + 2, 3, 3, '#2c4a3a'); o.R(a + 6, y + 4, 2, 2, '#e8d070'); o.R(a + 6, y + 1, 3, 1, '#e8d070'); }], coil = [7, (a, y) => { const c = C[o.rng.int(4)]; o.R(a + 1, y, 5, 7, c); o.R(a, y + 1, 7, 5, c); o.R(a + 2, y + 2, 3, 3, '#ece4d0'); }];
    if (o.side) { const n = Math.floor((o.ww - 2) / 6); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const a = ((o.ww - n * 6 + 1) >> 1) + i * 6, y = 8 + r * 5; o.R(a, y, 5, 4, '#b8b0a0'); if (o.rng() > 0.2) o.R(a + 1, y + 1, 3, 2, C[o.rng.int(5)]); } o.R(0, 3, o.ww, 4, WOOD_L); o.R(0, 6, o.ww, 1, WOOD); }
    else { board(o, 11); pack(o, 13, [coil, green], { gap: 4, empty: 0 }); pack(o, 3, [boxy(o, 9, 5, '#c8c0b0', '#e8a040'), green, boxy(o, 5, 6, '#5a80b8', WHITE)], { gap: 4, empty: 0.1 }); }
  },
  junk: (o) => { // ふるい モニター・キーボード・コードの はこ（ねふだつき）
    room(o, '#e4d8c0', '#a09078');
    const crt = [13, (a, y) => { o.R(a + 3, y, 7, 2, '#a89c84'); o.R(a, y + 2, 13, 10, '#a89c84'); o.R(a + 1, y + 3, 11, 8, '#d8ceb8'); o.R(a + 2, y + 5, 9, 5, SCREEN); o.R(a + 3, y + 8, 3, 1, '#7a98b0'); }];
    const keys = [12, (a, y) => { o.R(a, y, 12, 4, '#a89c84'); for (let i = 1; i < 11; i += 2) { o.R(a + i, y + 2, 1, 1, WHITE); o.R(a + i, y + 1, 1, 1, WHITE); } }];
    const cords = [11, (a, y) => { o.R(a + 1, y + 5, 3, 3, SCREEN); o.R(a + 5, y + 5, 2, 4, '#d86a5a'); o.R(a + 8, y + 5, 2, 2, '#5a80b8'); o.R(a, y, 11, 6, WOOD); o.R(a + 1, y + 1, 9, 4, WOOD_L); o.R(a + 3, y + 1, 5, 3, '#f4d050'); o.R(a + 4, y + 2, 3, 1, '#b8342a'); }];
    board(o, 15); if (o.side) { pack(o, 3, [cords, crt], { gap: 4, empty: 0 }); pack(o, 17, [keys, boxy(o, 6, 4, '#8a94a0')], { gap: 4, empty: 0 }); } else { pack(o, 3, [crt, cords], { gap: 4, empty: 0 }); pack(o, 17, [boxy(o, 7, 5, '#8a94a0', WHITE), keys], { gap: 5, empty: 0.1 }); }
  },
});
// ソラマチの スイーツの 店（art/solamachi.js）
SCENES.sweets = (o) => { // ホールケーキ・ショートケーキ・シュークリーム・マカロン
  room(o, '#fbe8dc', '#d8a8a0');
  const hole = [12, (a, y) => { o.R(a, y, 12, 1, '#a9d2e4'); o.R(a + 5, y - 2, 2, 2, '#a9d2e4'); o.R(a + 1, y + 1, 10, 5, WHITE); o.R(a + 1, y + 3, 10, 1, '#ee8098'); for (const d of [2, 5, 8]) o.R(a + d, y + 6, 2, 2, '#d84a5a'); }];
  const short = [6, (a, y) => { o.R(a, y, 6, 2, '#f4d088'); o.R(a, y + 2, 6, 1, WHITE); o.R(a, y + 3, 6, 1, '#f4d088'); o.R(a, y + 4, 6, 1, WHITE); o.R(a + 2, y + 5, 2, 2, '#d84a5a'); }];
  const choux = [6, (a, y) => { o.R(a, y, 6, 2, '#d89848'); o.R(a, y + 2, 6, 1, WHITE); o.R(a + 1, y + 3, 4, 2, '#d89848'); }];
  const maca = [4, (a, y) => { ['#f4a0b8', '#9ac870', '#c8a0dc'].forEach((c, i) => { o.R(a, y + i * 2, 4, 2, c); o.R(a + 1, y + i * 2, 2, 1, WHITE); }); }];
  o.R(0, 0, o.ww, 5, '#e890b0'); o.R(0, 5, o.ww, 1, WHITE); board(o, 14);
  if (o.side) { pack(o, 6, [short, choux, maca], { gap: 3, empty: 0 }); pack(o, 16, [boxy(o, 7, 5, '#e890b0', WHITE), boxy(o, 5, 4, '#9ac8b8', WHITE)], { gap: 4, empty: 0.1 }); }
  else { hole[1](3, 8); pack(o, 6, [short, maca, choux], { x0: 18, gap: 3, empty: 0 }); pack(o, 16, [choux, maca, boxy(o, 8, 5, '#f0c860', WHITE)], { gap: 4, empty: 0.1 }); }
};
