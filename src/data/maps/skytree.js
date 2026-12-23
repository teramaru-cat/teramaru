// 街の地図：スカイツリーの ふもと（3-ボスの まえ。かくしステージ skytree）
// どすこい よこづなの まえに ここで 少し あそぶ（時間なし）。上の まん中が スカイツリーの 足もとの ビル（skytree：絵は ヴィジュアル班）。
// その 入口（gate）に ふれると「のぼろう」→ てんぼうだい（scenes/tenbo.js）で 国技館が 見えて → ワープして 土俵へ。
// 両がわに ソラマチのような お店、まん中は ひろい 広場。下に お店の ならびと 道路、いちばん 下に 病院。
// 2026-12-23 ユーザー：時間なし・入口で のぼる。人は 観光客・カメラの 人・家族・子ども・会社員・学生
// 2026-12-24 ユーザー：ソラマチてきに 楽しく → 食べあるき（areas.js の drops）と おみやげの ガチャ
// 地面：S=歩道 R=道路 P=タイル

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const WALL = '#e8e4dc';

export const SKYTREE = {
  cols: 48,
  rows: 32,
  seed: 63,
  paint(g) {
    g.fill(0, 0, 47, 31, 'S');
    g.fill(0, 9, 47, 17, 'P'); // スカイツリーの 前の 広場
    g.fill(0, 24, 47, 26, 'R'); // 道路
  },
  crosswalks: [
    { c: 8, r: 24, w: 2, h: 3, dir: 'v' },
    { c: 23, r: 24, w: 2, h: 3, dir: 'v' },
    { c: 39, r: 24, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 25.5, c0: 0, c1: 47, skip: [-1, -1] },
  ],
  buildings: [
    // スカイツリーの 足もと（skytree：ヴィジュアル班が タワーを 描く。いまは かりの お店）
    { c: 17, r: 0, w: 14, h: 8, kind: 'shop', skytree: true, sign: 'skytree', wall: '#eef2f6', roof: '#6a8ab0', awning: '#8ab0d8' },
    // 両がわの お店（ソラマチ のような ならび）
    { c: 2, r: 2, w: 7, h: 6, kind: 'shop', sign: 'omiyage', wall: '#f8f0e0', roof: '#c8784a', awning: '#e8985a' },
    { c: 10, r: 2, w: 6, h: 6, kind: 'shop', sign: 'cafe', wall: '#f4ece0', roof: '#7a5a3a', awning: '#a87a4a' },
    { c: 32, r: 2, w: 6, h: 6, kind: 'shop', sign: 'melonpan', wall: '#f8f4e0', roof: '#c8a040', awning: '#e8c060' },
    { c: 39, r: 2, w: 7, h: 6, kind: 'shop', sign: 'omiyage', wall: '#f0f4f8', roof: '#4a6a9a', awning: '#6a8ac8' },
    // 広場の 下の お店の ならび
    { c: 2, r: 18, w: 8, h: 5, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: '#3a3a3a', awning: '#c8302a' },
    { c: 12, r: 18, w: 7, h: 5, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
    { c: 28, r: 18, w: 8, h: 5, kind: 'shop', sign: 'cafe', wall: '#fff4f8', roof: '#e890b0', awning: '#f0a0c0' },
    { c: 38, r: 18, w: 8, h: 5, kind: 'shop', sign: 'bakery', wall: '#f8f0e0', roof: '#a86a3a', awning: '#d89a5a' },
    // 道路の 下
    { c: 3, r: 27, w: 11, h: 5, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 17, r: 27, w: 8, h: 5, kind: 'apart', wall: WALL, roof: '#706860' },
    { c: 28, r: 27, w: 8, h: 5, kind: 'apart', wall: '#cfc8dc', roof: '#4a4a6a' },
    { c: 38, r: 27, w: 8, h: 5, kind: 'apart', wall: '#d8d0c4', roof: '#7a6a5a' },
  ],
  // スカイツリーの 入口：ここに ふれると のぼる（play.checkGate → scenes/tenbo.js）
  gate: { x: 24 * T, y: 8 * T + 10, r: 14 },
  props: [
    // 街路樹（広場の まわり）
    ...[[1, 10], [16, 10], [31, 10], [46, 10], [1, 16], [46, 16]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // ベンチ
    ...[[6, 13], [12, 13], [36, 13], [42, 13]].map(([c, r]) => ({ type: 'bench', ...at(c, r) })),
    // おみやげやさんの 前の ガチャガチャ（ふれると 1回。ミニスカイツリー〈おとしもの〉が 出ることも。play.checkGacha）。2026-12-24 ユーザー
    ...[3, 4, 5, 42, 43, 44].map((c, i) => ({ type: 'gacha', art: i ? `gacha${i + 1}` : 'gacha', prize: 'minitree', ...at(c, 8), y: 8 * T + 12 })),
    // 自動販売機
    { type: 'vending', ...at(10, 8) },
    { type: 'vending', ...at(37, 8) },
    // 街灯（道路ぞい）
    ...[5, 21, 34, 44].map((c) => ({ type: 'streetLamp', ...at(c, 23), y: 23 * T + 12 })),
    // 爪とぎ（電柱。ひろい 歩道に）
    { type: 'scratch', ...at(22, 23), y: 23 * T + 12 },
    { type: 'scratch', ...at(15, 28), y: 28 * T + 12 },
    // 水飲み
    { type: 'water', ...at(20, 15) },
    { type: 'water', ...at(27, 22) },
    // 猫砂
    { type: 'litter', ...at(0, 20) },
    { type: 'litter', ...at(47, 21) },
  ],
  start: { x: 24 * T, y: 15 * T }, // 広場の まん中から（上に スカイツリーの 入口）
  hospital: at(8, 31),
};
