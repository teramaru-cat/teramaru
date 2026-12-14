// 街の地図：みなみの うみべ（3-3。にっぽん たび）
// 上に お店と 道路、その下は ひろい すなはま（D）、いちばん 下が 海（U。入れない）。
// すなはまの 下の ほう（shore の r0〜r1）は なみうちぎわ：波が 満ちたり 引いたりして、水の ところは おそくなる（game/wave.js）。
// 海の家・ヤシの木・パラソル（絵は ヴィジュアル班）。屋台と シーサーは なし（2026-12-14 ユーザー）
// 地面：S=歩道 R=道路 D=すな U=海

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

export const UMIBE = {
  cols: 60,
  rows: 34,
  seed: 73,
  paint(g) {
    g.fill(0, 0, 59, 33, 'D');
    g.fill(0, 0, 59, 5, 'S'); // お店の 前の 歩道
    g.fill(0, 6, 59, 8, 'R'); // 道路
    g.fill(0, 9, 59, 9, 'S'); // 海がわの 歩道
    g.fill(0, 27, 59, 33, 'U'); // 海
  },
  shore: { r0: 21, r1: 27 }, // なみうちぎわ：波は r27（引いたとき）から r21（満ちたとき）まで 来る
  crosswalks: [
    { c: 14, r: 6, w: 2, h: 3, dir: 'v' },
    { c: 44, r: 6, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 7.5, c0: 0, c1: 59, skip: [-1, -1] },
  ],
  buildings: [
    { c: 2, r: 0, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#e07a5a' },
    { c: 16, r: 0, w: 8, h: 4, kind: 'shop', sign: 'kakigori', wall: '#f6f2ea', roof: '#e07a5a', awning: '#3a8ad0' },
    { c: 25, r: 0, w: 8, h: 4, kind: 'shop', sign: 'omiyage', wall: '#f0e4d0', roof: '#e07a5a', awning: '#f0a030' },
    // 海の 町らしい お店（2026-12-14 ユーザー：そば屋・2けんめの かき氷屋の かわりに サーフショップと 魚市場）
    { c: 34, r: 0, w: 7, h: 4, kind: 'shop', sign: 'surf', wall: '#e8f4f8', roof: '#3a8ad0', awning: '#f0c030' },
    { c: 42, r: 0, w: 8, h: 4, kind: 'shop', sign: 'kaisen', wall: '#f6f2ea', roof: '#2a5a8a', awning: '#2a5a8a' },
    { c: 51, r: 0, w: 8, h: 4, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
    // 海の家（すなはまに 3けん。2026-12-14 ユーザー：看板は「うみのいえ」。大きいので 左と 右で 別の ものを 売る）
    // stalls：左から じゅんに 売り場。shop＝前に 立つ お店の 人（targets.js の shop）、noren＝のれんに 書く もの（i18n の sign.<id>。絵は ヴィジュアル班）
    { c: 2, r: 12, w: 10, h: 4, kind: 'uminoie', sign: 'uminoie', stalls: [{ shop: 'yakisoba', noren: ['yakisoba'] }, { shop: 'kakigori', noren: ['kakigori'] }], wall: '#d8b888', roof: '#3a8ad0', awning: '#f6f2ea' },
    { c: 24, r: 16, w: 12, h: 4, kind: 'uminoie', sign: 'uminoie', stalls: [{ shop: 'karaage', noren: ['karaage', 'frank'] }, { shop: 'nomimono', noren: ['ramune', 'beer'] }], wall: '#d8b888', roof: '#e04040', awning: '#f6f2ea' },
    { c: 48, r: 12, w: 10, h: 4, kind: 'uminoie', sign: 'uminoie', stalls: [{ shop: 'sandal', noren: ['ukiwa', 'bisan'] }, { shop: 'ramen', noren: ['ramen'] }], wall: '#d8b888', roof: '#40a860', awning: '#f6f2ea' },
  ],
  props: [
    // 街灯（海がわの 歩道）
    ...[5, 20, 38, 54].map((c) => ({ type: 'streetLamp', ...at(c, 9), y: 9 * T + 12 })),
    // 自動販売機
    { type: 'vending', ...at(24, 4) },
    { type: 'vending', ...at(13, 10) },
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(15, 4), y: 4 * T + 12 },
    { type: 'scratch', ...at(50, 4), y: 4 * T + 12 },
    { type: 'scratch', ...at(29, 9), y: 9 * T + 12 },
    // 水飲み（すなはまの シャワーの つもり）
    { type: 'water', ...at(41, 4) },
    { type: 'water', ...at(12, 15) },
    { type: 'water', ...at(35, 14) },
    { type: 'water', ...at(58, 17) },
    // 猫砂
    { type: 'litter', ...at(0, 4) },
    { type: 'litter', ...at(58, 10) },
    { type: 'litter', ...at(22, 17) },
    // ベンチ（すなはまの 上の ほう）
    { type: 'bench', ...at(18, 11) },
    { type: 'bench', ...at(44, 11) },
    // ヤシの木（すなはまの 上の はし）
    ...[[3, 10], [11, 10], [26, 10], [40, 10], [49, 10], [56, 10]].map(([c, r]) => ({ type: 'palmTree', ...at(c, r) })),
    // パラソル（すなはま）
    ...[[7, 19, ''], [15, 14, 'B'], [23, 19, 'C'], [39, 18, ''], [45, 14, 'B'], [55, 19, 'C']].map(([c, r, v]) => ({ type: 'parasol' + v, ...at(c, r) })),
    // 自転車
    { type: 'bicycle', ...at(33, 10) },
    { type: 'bicycle', ...at(35, 10) },
  ],
  // ビーチチェアに ねころぶ 海水浴の人（パラソルの となり。てらまりんぐ できる）
  fixedTargets: [[10, 19, ''], [42, 18, 'B'], [52, 19, 'B']].map(([c, r, v]) => ({ id: 'sunbather' + v, ...at(c, r) })),
  start: at(30, 13),
  hospital: at(7, 5),
};
