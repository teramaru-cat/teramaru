// 街の地図：よるの はんかがい（2-3）。夜（night: true）なので、あかりの ところだけ 明るい
// まん中を レンガの 大通り（歩行者天国）が 横切り、屋台と ちょうちんが ならぶ。
// 上は いざかや・バー・カラオケと、せまい 横丁の 小さい お店。下も お店、その下に 道路と 病院。
// ネオンの 看板（neon：光る 色）は 夜に 明るく 光る。
// 地面：S=歩道 R=道路 P=レンガ

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const WALL = '#d8ccbc';
const DARK = '#4a3a3a';

export const HANKAGAI = {
  cols: 60,
  rows: 34,
  seed: 23,
  night: true,
  paint(g) {
    g.fill(0, 0, 59, 33, 'S');
    g.fill(0, 13, 59, 18, 'P'); // 大通り
    g.fill(0, 26, 59, 28, 'R'); // 道路
  },
  crosswalks: [
    { c: 9, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 29, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 49, r: 26, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 27.5, c0: 0, c1: 59, skip: [-1, -1] },
  ],
  buildings: [
    // 上の 大きい お店
    { c: 1, r: 0, w: 8, h: 6, kind: 'shop', sign: 'bar', neon: '#40d8f0', wall: '#3a3a4a', roof: '#2a2a34', awning: '#6a3a8a' },
    { c: 10, r: 0, w: 9, h: 6, kind: 'shop', sign: 'karaoke', neon: '#f070c0', wall: '#e8d8e8', roof: '#5a3a6a', awning: '#f070c0' },
    { c: 20, r: 0, w: 8, h: 6, kind: 'shop', sign: 'izakaya', wall: WALL, roof: DARK, awning: '#2a3a6a' },
    { c: 29, r: 0, w: 7, h: 6, kind: 'shop', sign: 'snack', neon: '#f8d040', wall: '#4a3a4a', roof: '#2a2a34', awning: '#c84040' },
    { c: 37, r: 0, w: 10, h: 6, kind: 'apart', sign: 'hotel', wall: '#cfc8dc', roof: '#4a4a6a' },
    { c: 48, r: 0, w: 11, h: 6, kind: 'shop', sign: 'izakaya', wall: WALL, roof: DARK, awning: '#8a2a2a' },
    // 横丁（小さい お店が 1マスの すき間で ならぶ）
    { c: 3, r: 8, w: 6, h: 4, kind: 'shop', sign: 'yakitori', wall: WALL, roof: DARK, awning: '#c84040' },
    { c: 10, r: 8, w: 6, h: 4, kind: 'shop', sign: 'oden', wall: WALL, roof: DARK, awning: '#2a5a8a' },
    { c: 17, r: 8, w: 6, h: 4, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: '#3a3a3a', awning: '#c8302a' },
    { c: 27, r: 8, w: 6, h: 4, kind: 'shop', sign: 'snack', neon: '#f070c0', wall: '#4a3a4a', roof: '#2a2a34', awning: '#6a3a8a' },
    { c: 34, r: 8, w: 6, h: 4, kind: 'shop', sign: 'yakitori', wall: WALL, roof: DARK, awning: '#c84040' },
    { c: 41, r: 8, w: 6, h: 4, kind: 'shop', sign: 'bar', neon: '#80f080', wall: '#3a3a4a', roof: '#2a2a34', awning: '#2a6a4a' },
    { c: 48, r: 8, w: 6, h: 4, kind: 'shop', sign: 'oden', wall: WALL, roof: DARK, awning: '#2a5a8a' },
    // 大通りの 下
    { c: 1, r: 20, w: 9, h: 4, kind: 'shop', sign: 'game', neon: '#f8d040', wall: '#3a3a5a', roof: '#2a2a44', awning: '#e04a3a' },
    { c: 12, r: 20, w: 8, h: 4, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
    { c: 21, r: 20, w: 8, h: 4, kind: 'shop', sign: 'izakaya', wall: WALL, roof: DARK, awning: '#2a3a6a' },
    { c: 32, r: 20, w: 8, h: 4, kind: 'shop', sign: 'karaoke', neon: '#40d8f0', wall: '#e8d8e8', roof: '#5a3a6a', awning: '#40a0d0' },
    { c: 41, r: 20, w: 7, h: 4, kind: 'shop', sign: 'snack', neon: '#f070c0', wall: '#4a3a4a', roof: '#2a2a34', awning: '#c84040' },
    { c: 49, r: 20, w: 9, h: 4, kind: 'shop', sign: 'yakitori', wall: WALL, roof: DARK, awning: '#c84040' },
    // 道路の 下
    { c: 2, r: 29, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 16, r: 29, w: 8, h: 4, kind: 'apart', wall: '#d0ccc4', roof: '#706860' },
    { c: 36, r: 29, w: 8, h: 4, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: '#3a3a3a', awning: '#c8302a' },
    { c: 47, r: 29, w: 10, h: 4, kind: 'apart', sign: 'hotel', wall: '#cfc8dc', roof: '#4a4a6a' },
  ],
  props: [
    // 大通りの 屋台
    ...[[12, 16], [22, 16], [46, 16]].map(([c, r]) => ({ type: 'yatai', ...at(c, r) })),
    // ちょうちん（大通りの 上と 下の はし）
    ...[5, 19, 25, 37, 43, 55].map((c) => ({ type: 'chochin', ...at(c, 13), y: 13 * T + 4 })),
    ...[8, 22, 34, 50].map((c) => ({ type: 'chochin', ...at(c, 18), y: 18 * T + 14 })),
    // 街灯（道路ぞい）
    ...[4, 20, 40, 56].map((c) => ({ type: 'streetLamp', ...at(c, 25), y: 25 * T + 12 })),
    // 自動販売機（光る）
    { type: 'vending', ...at(24, 12) },
    { type: 'vending', ...at(57, 12) },
    { type: 'vending', ...at(34, 25) }, // 横断歩道の 前は あける
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(1, 7), y: 7 * T + 12 },
    { type: 'scratch', ...at(47, 6), y: 6 * T + 8 }, // バーと おでん屋の あいだの 道を ふさがない ところ
    { type: 'scratch', ...at(11, 25), y: 25 * T + 12 },
    { type: 'scratch', ...at(46, 25), y: 25 * T + 12 },
    // 水飲み
    { type: 'water', ...at(25, 7) },
    { type: 'water', ...at(55, 15) },
    { type: 'water', ...at(3, 16) },
    { type: 'water', ...at(31, 24) },
    // 猫砂
    { type: 'litter', ...at(25, 10) },
    { type: 'litter', ...at(58, 24) },
    { type: 'litter', ...at(0, 11) },
    { type: 'litter', ...at(14, 32) },
    // 自転車
    { type: 'bicycle', ...at(31, 32) },
    { type: 'bicycle', ...at(33, 32) },
  ],
  start: at(30, 15),
  hospital: at(7, 33),
};
