// 街の地図：うらの あきち（1-ボス ボスねこ）
// 商店街のうらの空き地。まん中に土管（ボスねこの なわばり）、まわりは草っぱら。上は お店と家、まわりは歩道。
// ほかのステージより少しせまくして、ボスねこと てらまるが同じ人を とりあう。
// 地面：S=歩道 G=草っぱら D=むき出しの土（歩ける）

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

export const AKICHI = {
  cols: 44,
  rows: 26,
  seed: 47,
  paint(g) {
    g.fill(0, 0, 43, 25, 'S');
    g.fill(2, 7, 41, 23, 'G'); // 空き地
    g.fill(15, 9, 29, 13, 'D'); // 土管のまわりの土
    g.fill(8, 17, 13, 20, 'D');
    g.fill(32, 16, 37, 19, 'D');
  },
  crosswalks: [],
  centerLines: [],
  buildings: [
    { c: 1, r: 0, w: 8, h: 5, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 10, r: 0, w: 6, h: 5, kind: 'shop', sign: 'ramen', wall: '#f5e0c0', roof: '#a03a2a', awning: '#e05040' },
    { c: 17, r: 0, w: 6, h: 5, kind: 'house', wall: '#efe3c8', roof: '#6a5a4a' },
    { c: 24, r: 0, w: 8, h: 5, kind: 'apart', wall: '#e0dcd4', roof: '#807870' },
    { c: 33, r: 0, w: 5, h: 5, kind: 'shop', sign: 'fish', wall: '#e8f0f4', roof: '#3a6a9a', awning: '#4a90d0' },
    { c: 39, r: 0, w: 4, h: 5, kind: 'house', wall: '#f0e4d8', roof: '#8a4a3a' },
  ],
  props: [
    // まん中の土管
    { type: 'pipes', x: 22 * T, y: 12 * T + 4 },
    // 空き地のふちの木
    ...[[3, 9], [40, 9], [3, 22], [40, 22], [12, 23], [31, 8], [26, 22]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(9, 6), y: 6 * T + 12 },
    { type: 'scratch', ...at(35, 6), y: 6 * T + 12 },
    { type: 'scratch', ...at(21, 24), y: 24 * T + 12 },
    // 水飲み
    { type: 'water', ...at(6, 14) },
    { type: 'water', ...at(38, 13) },
    { type: 'water', ...at(18, 21) },
    // 猫砂
    { type: 'litter', ...at(5, 19) },
    { type: 'litter', ...at(36, 21) },
    { type: 'litter', ...at(16, 8) },
    { type: 'litter', ...at(29, 15) },
    // 道の小物
    { type: 'vending', ...at(16, 5), y: 5 * T + 14 },
    { type: 'bicycle', ...at(30, 6) },
    { type: 'flowerpot', ...at(23, 6) },
  ],
  start: at(17, 16),
  boss: at(24, 16), // ボスねこの はじめの場所（はじめのセリフのとき画面に入るように）
  hospital: at(5, 6),
};
