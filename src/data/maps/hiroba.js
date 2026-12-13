// 街の地図：まよなかの ひろば（2-ボス）。夜（night: true）なので、あかりの ところだけ 明るい
// まん中の レンガの ひろばに おやおやおやぶん（oyabun）が 立っていて、こぶこぶこぶん 4人が ひろば（arena）の 中を にげまわる（game/oyabun.js）。
// おやぶんの 両がわに 街灯。てらまるは おやぶんの 前から はじまる。
// ひろばの まわりは バー・スナック・カラオケ。ひろばの 下は ラーメン屋と いざかや、その下に 道路と 病院。
// 本物の はんかがいらしく：木は 置かない。屋台は ラーメンと おでん、ベンチでは よっぱらいが ねている、店の 前には 光る 置き看板
// 地面：S=歩道 R=道路 P=レンガ

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const WALL = '#d8ccbc';
const DARK = '#4a3a3a';

export const HIROBA = {
  cols: 48,
  rows: 34,
  seed: 31,
  night: true,
  paint(g) {
    g.fill(0, 0, 47, 33, 'S');
    g.fill(5, 7, 42, 22, 'P'); // ひろば
    g.fill(0, 26, 47, 28, 'R'); // 道路
  },
  crosswalks: [
    { c: 8, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 38, r: 26, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 27.5, c0: 0, c1: 47, skip: [-1, -1] },
  ],
  buildings: [
    // 上
    { c: 1, r: 0, w: 8, h: 5, kind: 'shop', sign: 'bar', neon: '#40d8f0', wall: '#3a3a4a', roof: '#2a2a34', awning: '#6a3a8a' },
    { c: 10, r: 0, w: 8, h: 5, kind: 'shop', sign: 'snack', neon: '#f070c0', wall: '#4a3a4a', roof: '#2a2a34', awning: '#c84040' },
    { c: 19, r: 0, w: 10, h: 5, kind: 'apart', sign: 'hotel', wall: '#cfc8dc', roof: '#4a4a6a' },
    { c: 30, r: 0, w: 8, h: 5, kind: 'shop', sign: 'izakaya', wall: WALL, roof: DARK, awning: '#2a3a6a' },
    { c: 39, r: 0, w: 8, h: 5, kind: 'shop', sign: 'karaoke', neon: '#f8d040', wall: '#e8d8e8', roof: '#5a3a6a', awning: '#f070c0' },
    // ひろばの 下
    { c: 1, r: 23, w: 8, h: 2, kind: 'shop', sign: 'ramen', wall: WALL, roof: DARK, awning: '#c8302a' },
    { c: 39, r: 23, w: 8, h: 2, kind: 'shop', sign: 'izakaya', wall: WALL, roof: DARK, awning: '#2a3a6a' },
    // 道路の 下
    { c: 2, r: 29, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 17, r: 29, w: 8, h: 4, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
    { c: 34, r: 29, w: 11, h: 4, kind: 'shop', sign: 'snack', neon: '#80f080', wall: '#3a3a4a', roof: '#2a2a34', awning: '#2a6a4a' },
  ],
  props: [
    // おやぶんの 両がわの 街灯（こぶんの まわる 輪 よこ56・たて32 の 内がわ。輪の 上には おかない）
    { type: 'streetLamp', x: 24 * T + 8 - 26, y: 15 * T + 4 },
    { type: 'streetLamp', x: 24 * T + 8 + 26, y: 15 * T + 4 },
    // 見まわりの 輪の まわりの 街灯（くろい スーツが 見えるように）
    ...[[14, 11], [34, 11], [14, 20], [34, 20]].map(([c, r]) => ({ type: 'streetLamp', ...at(c, r), y: r * T + 12 })),
    // ひろばの すみの 街灯
    ...[[6, 8], [41, 8], [6, 21], [41, 21]].map(([c, r]) => ({ type: 'streetLamp', ...at(c, r), y: r * T + 12 })),
    // ちょうちん（ひろばの 上の はし）
    ...[11, 16, 31, 36].map((c) => ({ type: 'chochin', ...at(c, 7), y: 7 * T + 4 })),
    // 屋台（ひろばの 左右。見まわりの 輪の 外）
    { type: 'yataiRamen', ...at(9, 15) },
    { type: 'yataiOden', ...at(38, 15) },
    // ベンチ（ひろばの 下の はし）。2つでは よっぱらいが ねている（かざり）
    { type: 'bench', ...at(12, 21) },
    { type: 'benchSleeper', ...at(17, 21) },
    { type: 'bench', ...at(31, 21) },
    { type: 'benchSleeperB', ...at(36, 21) },
    // スナック・バーの 前の 光る 置き看板
    { type: 'standSignB', ...at(5, 5) },
    { type: 'standSign', ...at(14, 5) },
    { type: 'standSignB', ...at(43, 5) },
    // 自動販売機（光る）
    { type: 'vending', ...at(18, 6) },
    { type: 'vending', ...at(29, 6) },
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(1, 10), y: 10 * T + 12 },
    { type: 'scratch', ...at(46, 18), y: 18 * T + 12 },
    { type: 'scratch', ...at(23, 25), y: 25 * T + 12 },
    // 水飲み
    { type: 'water', ...at(2, 16) },
    { type: 'water', ...at(45, 12) },
    { type: 'water', ...at(14, 24) },
    { type: 'water', ...at(33, 24) },
    // 猫砂
    { type: 'litter', ...at(1, 6) },
    { type: 'litter', ...at(46, 24) },
    { type: 'litter', ...at(27, 32) },
    // 自転車
    { type: 'bicycle', ...at(29, 32) },
    { type: 'bicycle', ...at(31, 32) },
  ],
  oyabun: at(24, 15), // おやおやおやぶんの 立つ ところ（ひろばの まん中）
  arena: { c0: 5, r0: 7, c1: 42, r1: 22 }, // こぶんが にげまわる はんい（ひろばの レンガ。ここから 出ない）
  crowdOut: { rx: 150, ry: 80 }, // ふつうの 人は おやぶんの まわりの この だ円の 中には 入らない（外がわを 歩く）
  start: at(24, 20),
  hospital: at(7, 33),
};
