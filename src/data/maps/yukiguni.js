// 街の地図：ゆきの きたぐに（3-1。にっぽん たび の はじめ）
// 一面の 雪（Y）の 町。まん中を 雪かきした 道路が 十字に とおる。
// 左下に こおった 池（Z。上を 歩くと つるつる すべる）、ほかにも 歩道の ところどころが こおっている。
// 屋根に 雪の つもった 家（roof が 白）と、ホテル・おみやげ屋さん・ラーメン屋さん。
// 地面：Y=雪 Z=こおり R=道路 S=歩道

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const SNOW = '#f4f6fa'; // 雪の つもった 屋根

export const YUKIGUNI = {
  cols: 60,
  rows: 34,
  seed: 41,
  paint(g) {
    g.fill(0, 0, 59, 33, 'Y');
    g.fill(0, 16, 59, 18, 'R'); // 横の 道路
    g.fill(28, 0, 30, 33, 'R'); // たての 道路
    g.fill(0, 15, 27, 15, 'S'); // 道路ぞいの 歩道（雪かき ずみ）
    g.fill(31, 15, 59, 15, 'S');
    g.fill(0, 19, 27, 19, 'S');
    g.fill(31, 19, 59, 19, 'S');
    g.fill(4, 22, 17, 28, 'Z'); // こおった 池
    g.fill(35, 9, 41, 10, 'Z'); // こおった 歩道
    g.fill(44, 21, 53, 22, 'Z');
    g.fill(18, 6, 22, 7, 'Z');
  },
  crosswalks: [
    { c: 26, r: 16, w: 2, h: 3, dir: 'v' },
    { c: 31, r: 16, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 17.5, c0: 0, c1: 59, skip: [27, 31] },
  ],
  buildings: [
    // 上：ホテル・おみやげ屋さん・ラーメン屋さん・カフェ・コンビニ
    { c: 2, r: 1, w: 10, h: 5, kind: 'apart', sign: 'hotel', wall: '#e8dcc8', roof: SNOW },
    { c: 14, r: 1, w: 8, h: 4, kind: 'shop', sign: 'omiyage', wall: '#f0e4d0', roof: SNOW, awning: '#c84040' },
    { c: 33, r: 1, w: 8, h: 4, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: SNOW, awning: '#c8302a' },
    { c: 43, r: 1, w: 7, h: 4, kind: 'shop', sign: 'cafe', wall: '#f0e8dc', roof: SNOW, awning: '#5a8a4a' },
    { c: 52, r: 1, w: 7, h: 4, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: SNOW, awning: '#3a8ad0' },
    // 雪の 家
    { c: 2, r: 9, w: 6, h: 5, kind: 'home', wall: '#e8d8c0', roof: SNOW },
    { c: 10, r: 9, w: 6, h: 5, kind: 'home', wall: '#d8e0e8', roof: SNOW },
    { c: 44, r: 9, w: 6, h: 5, kind: 'home', wall: '#f0e0c8', roof: SNOW },
    { c: 52, r: 9, w: 6, h: 5, kind: 'home', wall: '#e0d0c0', roof: SNOW },
    // 下
    { c: 33, r: 23, w: 8, h: 4, kind: 'shop', sign: 'omiyage', wall: '#f0e4d0', roof: SNOW, awning: '#2a5a8a' },
    { c: 21, r: 23, w: 6, h: 5, kind: 'home', wall: '#e8d8c0', roof: SNOW },
    { c: 2, r: 29, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: SNOW },
    { c: 44, r: 27, w: 7, h: 5, kind: 'home', wall: '#d8e0e8', roof: SNOW },
    { c: 52, r: 27, w: 7, h: 5, kind: 'home', wall: '#f0e0c8', roof: SNOW },
  ],
  props: [
    // 木（雪の 町の 針葉樹のつもり。絵は ヴィジュアル班）
    // 木は ぜんぶ 雪を かぶる：針葉樹（snowTree）と 葉の ない 落葉樹（snowTreeBare）を まぜる
    ...[[24, 2], [26, 6], [23, 11], [36, 13], [41, 6], [19, 21], [2, 20], [16, 32], [25, 31], [42, 30], [57, 21]].map(([c, r], i) => ({ type: i % 3 === 1 ? 'snowTreeBare' : 'snowTree', ...at(c, r) })),
    // 雪だるま
    ...[[24, 8], [56, 23], [19, 25]].map(([c, r]) => ({ type: 'snowman', ...at(c, r) })),
    // ベンチ（こおった 池の ほとり）
    { type: 'bench', ...at(9, 21) },
    { type: 'bench', ...at(13, 29) },
    // バス停・街灯
    { type: 'busStop', ...at(22, 14), y: 14 * T + 12 },
    ...[[8, 14], [40, 14], [50, 20], [10, 20]].map(([c, r]) => ({ type: 'streetLamp', ...at(c, r), y: r * T + 12 })),
    // 自動販売機
    { type: 'vending', ...at(12, 6) },
    { type: 'vending', ...at(42, 24) },
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(1, 14), y: 14 * T + 12 },
    { type: 'scratch', ...at(33, 14), y: 14 * T + 12 },
    { type: 'scratch', ...at(57, 20), y: 20 * T + 12 },
    { type: 'scratch', ...at(20, 30), y: 30 * T + 12 },
    // 水飲み
    { type: 'water', ...at(24, 9) },
    { type: 'water', ...at(55, 15) },
    { type: 'water', ...at(18, 26) },
    { type: 'water', ...at(37, 30) },
    // 猫砂
    { type: 'litter', ...at(0, 8) },
    { type: 'litter', ...at(58, 7) },
    { type: 'litter', ...at(31, 31) },
    // あまざけの 屋台（バス停の 左上。あまざけ屋さんが 前に 立つ）
    { type: 'yataiAmazake', ...at(19, 11) },
    // おでんの 屋台（おでん屋台の おやじが 前に 立つ）
    { type: 'yataiOden', ...at(36, 21) },
    // 自転車
    { type: 'bicycle', ...at(42, 15) },
  ],
  start: at(24, 20),
  hospital: at(7, 33),
};
