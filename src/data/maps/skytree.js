// 街の地図：スカイツリーの ふもと（3-ボスの まえ。かくしステージ skytree）
// どすこい よこづなの まえに ここで 少し あそぶ（時間なし）。上の まん中が スカイツリーの 足もとの ビル（skytree）。
// その 入口（gate）に ふれると「のぼろう」→ てんぼうだい（scenes/tenbo.js）で 国技館が 見えて → ワープして 土俵へ。
// 2026-12-23 ユーザー：時間なし・入口で のぼる。人は 観光客・カメラの 人・家族・子ども・会社員・学生
// 2026-12-24 ユーザー：ソラマチてきに（見くらべで 案A・かべ 1）。上が 北。ならびの 順と 向きは 本物（OpenStreetMap）に あわせた（きょりは ちぢめて ある）：
//   タワーの 西に ソラマチ ウエストヤード、東に イーストヤード（東の はしの 地下に 押上駅 → 入口）。
//   南は 道 1本を はさんで 北十間川（川ぞいに 木）、タワーの すこし 東に 歩く人の 橋「おしなり橋」。川の むこうは 病院と 家。
//   広場に キッチンカー 2台（たいやき・ソフトクリーム。前に お店の 人）、おしなり橋の 上に タワーを とる カメラの 人。
//   おみやげやさんの 前に ガチャガチャ（ミニスカイツリー）。食べあるきは areas.js の drops
// 地面：S=歩道 R=道路 P=タイル W=川

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const SOLA = { kind: 'shop', sola: true, wall: '#d8dce0', roof: '#8aa0b8', awning: '#8ab0d8' };

export const SKYTREE = {
  cols: 48,
  rows: 36,
  seed: 63,
  paint(g) {
    g.fill(0, 0, 47, 35, 'S');
    g.fill(0, 9, 47, 18, 'P'); // スカイツリーの 前の 広場
    g.fill(0, 21, 47, 23, 'R'); // 道路
    g.fill(0, 26, 47, 28, 'W'); // 北十間川
    g.fill(27, 25, 29, 29, 'P'); // おしなり橋（タワーの すこし 東）
  },
  bridges: [{ c0: 27, c1: 29, r0: 26, r1: 28 }], // てすり（town.js）
  crosswalks: [
    { c: 8, r: 21, w: 2, h: 3, dir: 'v' },
    { c: 27, r: 21, w: 3, h: 3, dir: 'v' }, // おしなり橋へ
  ],
  centerLines: [
    { dir: 'h', r: 22.5, c0: 0, c1: 47, skip: [-1, -1] },
  ],
  buildings: [
    // ソラマチ ウエストヤード（西）・スカイツリーの 足もと・イーストヤード（東）
    { ...SOLA, c: 0, r: 0, w: 17, h: 8, doors: [{ c: 1, w: 6, sign: 'omiyage', awning: '#e8985a' }, { c: 9, w: 6, sign: 'sweets', awning: '#e890b0' }] },
    { c: 17, r: 0, w: 14, h: 8, kind: 'shop', skytree: true, sign: 'skytree', wall: '#eef2f6', roof: '#6a8ab0', awning: '#8ab0d8' },
    { ...SOLA, c: 31, r: 0, w: 17, h: 8, doors: [{ c: 32, w: 6, sign: 'melonpan', awning: '#e8c060' }, { c: 40, w: 6, sign: 'omiyage', awning: '#6a8ac8' }] },
    // 川の むこう
    { c: 2, r: 30, w: 11, h: 5, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 16, r: 30, w: 8, h: 5, kind: 'apart', wall: '#e8e4dc', roof: '#706860' },
    { c: 33, r: 30, w: 6, h: 5, kind: 'apart', wall: '#cfc8dc', roof: '#4a4a6a' },
    { c: 41, r: 30, w: 6, h: 5, kind: 'apart', wall: '#d8d0c4', roof: '#7a6a5a' },
  ],
  // スカイツリーの 入口：ここに ふれると のぼる（play.checkGate → scenes/tenbo.js）
  gate: { x: 24 * T, y: 8 * T + 10, r: 14 },
  props: [
    // おみやげやさんの 前の ガチャガチャ（ふれると 1回。ミニスカイツリー〈おとしもの〉が 出ることも。play.checkGacha）
    ...[3, 4, 5, 41, 42, 43].map((c, i) => ({ type: 'gacha', art: i ? `gacha${i + 1}` : 'gacha', prize: 'minitree', ...at(c, 8), y: 8 * T + 12 })),
    // キッチンカー（前に お店の 人：targets.js の taiyakiya・softcreamya）
    { type: 'yataiTaiyaki', ...at(10, 14) },
    { type: 'yataiSoftcream', ...at(37, 14) },
    // 木と ベンチ（広場）
    ...[[1, 10], [16, 10], [31, 10], [46, 10], [1, 17], [46, 17]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    ...[[6, 12], [42, 12], [18, 16], [30, 16]].map(([c, r]) => ({ type: 'bench', ...at(c, r) })),
    // 押上駅の 入口（イーストヤードの 東の はし）
    { type: 'subway', ...at(44, 18), y: 18 * T + 14 },
    // 街灯（道路ぞい）と 爪とぎ（電柱）
    ...[5, 20, 35].map((c) => ({ type: 'streetLamp', ...at(c, 20), y: 20 * T + 12 })),
    { type: 'scratch', ...at(14, 20), y: 20 * T + 12 },
    { type: 'scratch', ...at(8, 24), y: 24 * T + 12 },
    // 川ぞいの 木
    ...[3, 12, 20, 36, 44].map((c) => ({ type: 'tree', ...at(c, 24), y: 24 * T + 14 })),
    // 水飲み・猫砂
    { type: 'water', ...at(14, 9) },
    { type: 'water', ...at(33, 9) },
    { type: 'water', ...at(25, 24) },
    { type: 'litter', ...at(0, 9) },
    { type: 'litter', ...at(47, 29) },
  ],
  // おしなり橋の 上で タワーを とる カメラの 人
  fixedTargets: [
    { id: 'hashicamera', x: 28 * T + 8, y: 27 * T + 12 },
  ],
  start: { x: 24 * T, y: 13 * T }, // 広場（上に スカイツリーの 入口）
  hospital: at(7, 35),
};
