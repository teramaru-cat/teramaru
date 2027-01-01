// 街の地図：くいだおれ どおり（3-2。にっぽん たび）
// 食べものやさんが ぎっしり ならぶ 大どおり（レンガの 歩行者天国）。人が とても 多い。
// 大どおりの 下を 川（W。入れない）が 横に ながれ、橋が 2本。川の 下にも お店、その下に 道路と 病院。
// たこやき屋・お好み焼き屋の 前に お店の 人が 立つ。あめちゃんの おばちゃん（rules.obachan）が うろうろしている。
// 地面：S=歩道 R=道路 P=レンガ W=川

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const WALL = '#e8dcc8';

export const KUIDAORE = {
  cols: 60,
  rows: 34,
  seed: 57,
  paint(g) {
    g.fill(0, 0, 59, 33, 'S');
    g.fill(0, 6, 59, 13, 'P'); // 大どおり
    g.fill(0, 16, 59, 18, 'W'); // 川
    g.fill(13, 15, 16, 19, 'P'); // 橋
    g.fill(42, 15, 45, 19, 'P');
    g.fill(0, 26, 59, 28, 'R'); // 道路
  },
  crosswalks: [
    { c: 14, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 43, r: 26, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 27.5, c0: 0, c1: 59, skip: [-1, -1] },
  ],
  buildings: [
    // 大どおりの 上：食べものやさんが ぎっしり
    { c: 0, r: 0, w: 7, h: 5, kind: 'shop', sign: 'takoyaki', wall: WALL, roof: '#8a3a2a', awning: '#d84030' },
    { c: 8, r: 0, w: 8, h: 5, kind: 'shop', sign: 'okonomiyaki', wall: '#f0e0c0', roof: '#4a3a30', awning: '#3a6ab0' },
    { c: 17, r: 0, w: 7, h: 5, kind: 'shop', sign: 'kushikatsu', wall: WALL, roof: '#3a3a3a', awning: '#e0a020' },
    { c: 25, r: 0, w: 8, h: 5, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: '#3a3a3a', awning: '#c8302a' },
    { c: 34, r: 0, w: 7, h: 5, kind: 'shop', sign: 'takoyaki', wall: WALL, roof: '#8a3a2a', awning: '#f08030' },
    { c: 42, r: 0, w: 8, h: 5, kind: 'shop', sign: 'udon', wall: '#f0e8d8', roof: '#4a4a40', awning: '#2a5a8a' },
    { c: 51, r: 0, w: 8, h: 5, kind: 'shop', sign: 'okonomiyaki', wall: '#f0e0c0', roof: '#4a3a30', awning: '#c84040' },
    // 川の 下の お店
    { c: 1, r: 20, w: 9, h: 4, kind: 'shop', sign: 'omiyage', wall: '#f0e4d0', roof: '#5a4a3a', awning: '#d84030' },
    { c: 19, r: 20, w: 8, h: 4, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
    { c: 29, r: 20, w: 9, h: 4, kind: 'shop', sign: 'game', wall: '#e8e0f0', roof: '#4a3a6a', awning: '#e04a3a' },
    { c: 48, r: 20, w: 10, h: 4, kind: 'shop', sign: 'cafe', wall: '#f0e8dc', roof: '#5a4a3a', awning: '#5a8a4a' },
    // 道路の 下
    { c: 2, r: 29, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 18, r: 29, w: 9, h: 4, kind: 'apart', wall: '#d0ccc4', roof: '#706860' },
    { c: 32, r: 29, w: 8, h: 4, kind: 'apart', sign: 'hotel', wall: '#cfc8dc', roof: '#4a4a6a' },
    { c: 46, r: 29, w: 11, h: 4, kind: 'apart', wall: '#e0d8c8', roof: '#6a5a4a' },
  ],
  props: [
    // ちょうちん（大どおりの 下の はし。お店の 人の じゃまに ならないよう 川がわ）
    ...[3, 10, 19, 28, 33, 39, 49, 57].map((c) => ({ type: 'chochin', ...at(c, 13), y: 13 * T + 4 })),
    // 立て看板（お店の 前）
    { type: 'standSign', ...at(7, 6) },
    { type: 'standSignB', ...at(33, 6) },
    { type: 'standSign', ...at(50, 6) },
    // 街灯（川ぞい・道路ぞい）
    ...[6, 24, 36, 54].map((c) => ({ type: 'streetLamp', ...at(c, 14), y: 14 * T + 12 })),
    ...[8, 26, 40, 56].map((c) => ({ type: 'streetLamp', ...at(c, 25), y: 25 * T + 12 })),
    // 自動販売機
    { type: 'vending', ...at(24, 5) },
    { type: 'vending', ...at(11, 23) },
    { type: 'vending', ...at(45, 22) },
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(16, 5), y: 5 * T + 12 },
    { type: 'scratch', ...at(50, 5), y: 5 * T + 12 },
    { type: 'scratch', ...at(28, 25), y: 25 * T + 12 },
    { type: 'scratch', ...at(59, 25), y: 25 * T + 12 },
    // 水飲み
    { type: 'water', ...at(33, 5) },
    { type: 'water', ...at(2, 14) },
    { type: 'water', ...at(46, 19) },
    { type: 'water', ...at(15, 32) },
    // 猫砂
    { type: 'litter', ...at(41, 5) },
    { type: 'litter', ...at(58, 14) },
    { type: 'litter', ...at(12, 20) },
    { type: 'litter', ...at(44, 32) },
    // ベンチ（川ぞい）
    { type: 'bench', ...at(30, 14) },
    { type: 'bench', ...at(36, 19) },
    // たこやきの 屋台（大どおり。たこやき屋さんが 前に 立つ）
    { type: 'yataiTakoyaki', ...at(46, 9) },
    // 橋の らんかん（橋の 左右の はし。川の 上下を おおう。絵は 足もとが 下の まん中）
    ...[13 * T - 3, 17 * T + 3, 42 * T - 3, 46 * T + 3].map((x) => ({ type: 'bridgeRail', x, y: 19 * T + 8 })),
    // 自転車
    { type: 'bicycle', ...at(28, 32), x: 28 * T }, // 左へ よせて、右を 通れるように
    { type: 'bicycle', ...at(30, 32), x: 30 * T },
  ],
  start: at(30, 10),
  hospital: at(7, 33),
};
