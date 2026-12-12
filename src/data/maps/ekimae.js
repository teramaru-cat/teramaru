// 街の地図：えきまえ（2-1）
// 上に 駅（まん中に 改札）。駅の前は レンガの 広場で、バス停が ならぶ。
// 広場の下は バスの ロータリー（まん中の 島は 芝生と 時計）。その下を 大きい道路が 横切る。
// 左右に コンビニ・ホテル・カフェ・くすりやさん、いちばん下に 病院・マンション・お店。
// 地面：S=歩道 R=道路 G=芝生 P=レンガ

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

export const EKIMAE = {
  cols: 60,
  rows: 34,
  seed: 21,
  paint(g) {
    g.fill(0, 0, 59, 33, 'S');
    g.fill(12, 8, 47, 11, 'P'); // 駅前の 広場
    g.fill(16, 12, 43, 20, 'R'); // ロータリー
    g.fill(20, 14, 39, 18, 'G'); // まん中の 島
    g.fill(28, 21, 31, 21, 'R'); // ロータリーから 大きい道路へ
    g.fill(0, 22, 59, 24, 'R'); // 大きい道路
  },
  crosswalks: [
    { c: 10, r: 22, w: 2, h: 3, dir: 'v' },
    { c: 48, r: 22, w: 2, h: 3, dir: 'v' },
    { c: 25, r: 22, w: 2, h: 3, dir: 'v' },
    { c: 33, r: 22, w: 2, h: 3, dir: 'v' },
    { c: 28, r: 12, w: 4, h: 2, dir: 'h' }, // 広場 → 島
  ],
  centerLines: [
    { dir: 'h', r: 23.5, c0: 0, c1: 59, skip: [24, 35] },
  ],
  buildings: [
    { c: 14, r: 0, w: 32, h: 8, kind: 'station' },
    { c: 2, r: 1, w: 9, h: 7, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#5a8a5a', awning: '#3aa060' },
    { c: 48, r: 1, w: 6, h: 7, kind: 'shop', sign: 'cafe', wall: '#e8d5c4', roof: '#6b4a3a', awning: '#2f8a5a' },
    { c: 54, r: 1, w: 5, h: 7, kind: 'shop', sign: 'kiosk', wall: '#f0e8d0', roof: '#a05a3a', awning: '#e0a030' },
    { c: 1, r: 13, w: 9, h: 7, kind: 'apart', sign: 'hotel', wall: '#dcd8e8', roof: '#6a6a8a' },
    { c: 50, r: 13, w: 9, h: 7, kind: 'shop', sign: 'pharmacy', wall: '#eef4f8', roof: '#2a6aaa', awning: '#2aa0d0' },
    { c: 2, r: 26, w: 11, h: 7, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 15, r: 26, w: 10, h: 8, kind: 'apart', wall: '#e0dcd4', roof: '#807870' },
    { c: 34, r: 26, w: 7, h: 8, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: '#3a3a3a', awning: '#c8302a' },
    { c: 43, r: 26, w: 8, h: 8, kind: 'shop', sign: 'market', wall: '#f0f0e8', roof: '#4a8a4a', awning: '#e04a3a' },
    { c: 52, r: 26, w: 7, h: 8, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
  ],
  props: [
    // バス停（広場の いちばん下）
    ...[18, 24, 35, 41].map((c) => ({ type: 'busStop', ...at(c, 11), y: 11 * T + 14 })),
    // 島の 時計と 木
    { type: 'clockPole', ...at(29, 16), x: 30 * T, y: 16 * T + 12 },
    ...[[22, 15], [37, 15], [24, 17], [35, 17]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // 歩道の 木
    ...[[13, 13], [46, 13], [13, 19], [46, 19]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // 広場の ベンチ・花
    { type: 'bench', ...at(14, 9) },
    { type: 'bench', ...at(45, 9) },
    { type: 'flowerpot', ...at(20, 8), y: 8 * T + 4 },
    { type: 'flowerpot', ...at(39, 8), y: 8 * T + 4 },
    // 自動販売機・自転車
    { type: 'vending', ...at(12, 6) },
    { type: 'vending', ...at(47, 6), x: 48 * T - 7 },
    { type: 'bicycle', ...at(5, 10) },
    { type: 'bicycle', ...at(7, 10) },
    { type: 'bicycle', ...at(52, 10) },
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(11, 21), y: 21 * T + 12 },
    { type: 'scratch', ...at(48, 21), y: 21 * T + 12 },
    { type: 'scratch', ...at(20, 25), y: 26 * T },
    { type: 'scratch', ...at(46, 25), y: 26 * T },
    // 水飲み
    { type: 'water', ...at(16, 9) },
    { type: 'water', ...at(43, 9) },
    { type: 'water', ...at(5, 21) },
    { type: 'water', ...at(55, 21) },
    { type: 'water', ...at(30, 25) },
    // 猫砂
    { type: 'litter', ...at(2, 10) },
    { type: 'litter', ...at(57, 10) },
    { type: 'litter', ...at(13, 25) },
    { type: 'litter', ...at(47, 25) },
  ],
  start: at(30, 10),
  hospital: at(7, 33),
};
