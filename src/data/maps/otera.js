// 街の地図：あさくさ（3-1。まえの おてらどおり）
// 上は お寺の けいだい（玉砂利）。まん中に 本堂、右（東）に 神社と 鳥居（ほんものの 浅草神社と 同じ がわ）、左に 池（ふちで 水が のめる）。
// ほんものと 同じ ならび：道路 → かみなりもん → なかみせ（参道の 両がわの お店）→ 山門（宝蔵門）→ 常香炉 → 本堂。本堂の 左に 五重塔。
// いちばん下を 道路が 横切り、人力車が 行ったり 来たり する（rickshaw。game/asakusa.js）。その下に 病院と お店。
// 2026-12-16 ユーザー：かみなりもん・人力車・五重塔と 常香炉・外国からの 観光客・人形焼き・メロンパン を 入れる
// 地面：S=歩道 R=道路 G=芝生 J=玉砂利 I=石だたみ W=池

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

export const OTERA = {
  cols: 60,
  rows: 34,
  seed: 22,
  paint(g) {
    g.fill(0, 0, 59, 33, 'S');
    g.fill(4, 0, 55, 11, 'J'); // けいだい
    g.fill(6, 3, 12, 7, 'W'); // 池
    g.fill(27, 8, 32, 25, 'I'); // 参道（本堂 → 道路）
    g.fill(0, 26, 59, 28, 'R'); // 道路
  },
  crosswalks: [
    { c: 28, r: 26, w: 4, h: 3, dir: 'v' },
    { c: 8, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 50, r: 26, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 27.5, c0: 0, c1: 59, skip: [27, 32] },
  ],
  buildings: [
    { c: 22, r: 0, w: 16, h: 8, kind: 'temple' }, // 本堂
    { c: 46, r: 1, w: 7, h: 5, kind: 'shrine' }, // 神社（浅草神社。本堂の 東どなり）
    // なかみせ（ほんものの ならび方。2026-12-16 ユーザー 案A）：参道の 両がわに 4×3 の お店を すき間なく つなげ、どれも 参道を むく（face。絵は art/asakusa.js）。
    // お店の 人は 参道の はし（店先の 前）に 立つ（target.js の shopSpots）。看板は たて書きで 4字まで
    ...[['ningyoyaki', '#c8402a'], ['okoshi', '#e0a030'], ['senbei', '#c87a3a'], ['omiyage', '#7a4a9a']].map(([sign, awning], i) => ({ c: 23, r: 13 + i * 3, w: 4, h: 3, kind: 'nakamise', face: 'east', sign, awning })),
    ...[['agemanju', '#8a5a3a'], ['dango', '#d86a8a'], ['tenugui', '#3a5a9a'], ['sensu', '#3a8a5a']].map(([sign, awning], i) => ({ c: 33, r: 13 + i * 3, w: 4, h: 3, kind: 'nakamise', face: 'west', sign, awning })),
    // その 外がわの お店（南を むく）
    { c: 14, r: 13, w: 4, h: 3, kind: 'nakamise', sign: 'kimono', awning: '#d86a8a' },
    { c: 18, r: 13, w: 4, h: 3, kind: 'nakamise', sign: 'ocha', awning: '#3a8a5a' },
    { c: 38, r: 13, w: 4, h: 3, kind: 'nakamise', sign: 'senbei', awning: '#c87a3a' },
    { c: 42, r: 13, w: 4, h: 3, kind: 'nakamise', sign: 'omiyage', awning: '#3a5a9a' },
    { c: 14, r: 19, w: 4, h: 3, kind: 'nakamise', sign: 'omiyage', awning: '#7a4a9a' },
    { c: 18, r: 19, w: 4, h: 3, kind: 'nakamise', sign: 'melonpan', awning: '#e8a040' },
    { c: 38, r: 19, w: 4, h: 3, kind: 'nakamise', sign: 'dango', awning: '#d86a8a' },
    { c: 42, r: 19, w: 4, h: 3, kind: 'nakamise', sign: 'ocha', awning: '#3a8a5a' },
    // 道路の 下
    { c: 2, r: 29, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 16, r: 29, w: 8, h: 4, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#5a8a5a', awning: '#3aa060' },
    { c: 36, r: 29, w: 8, h: 4, kind: 'shop', sign: 'cafe', wall: '#e8d5c4', roof: '#6b4a3a', awning: '#2f8a5a' },
    { c: 47, r: 29, w: 10, h: 4, kind: 'apart', sign: 'hotel', wall: '#dcd8e8', roof: '#6a6a8a' },
  ],
  props: [
    // 山門（宝蔵門。参道を またぐ。くぐれる）と 神社の 鳥居
    { type: 'sanmon', x: 30 * T, y: 12 * T + 12 },
    // かみなりもん（参道の 入り口。くぐれる）
    { type: 'kaminarimon', x: 30 * T, y: 25 * T + 12 },
    // 五重塔（本堂の 左）と 常香炉（本堂の 前。けむりは コマ切りかえ）
    { type: 'gojunoto', x: 17 * T + 8, y: 8 * T + 8 },
    { type: 'jokoro', x: 30 * T, y: 10 * T + 8 },
    { type: 'torii', x: 49 * T + 8, y: 8 * T + 4 },
    // 灯ろう（参道の 両がわ）
    ...[[25, 9], [34, 9]].map(([c, r]) => ({ type: 'tourou', ...at(c, r) })),
    ...[[47, 7], [51, 7]].map(([c, r]) => ({ type: 'tourou', ...at(c, r) })),
    // けいだいの 木
    ...[[3, 1], [14, 2], [41, 1], [54, 2], [53, 9], [16, 10], [42, 10], [5, 10]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // 参道の そばの ベンチ（みせの 前）
    { type: 'bench', ...at(22, 10) },
    { type: 'bench', ...at(40, 9) },
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(11, 12), y: 12 * T + 12 },
    { type: 'scratch', ...at(48, 12), y: 12 * T + 12 },
    { type: 'scratch', ...at(12, 25), y: 25 * T + 12 },
    { type: 'scratch', ...at(47, 25), y: 25 * T + 12 },
    // 水飲み（池の ふちでも のめる）
    { type: 'water', ...at(21, 7) }, // 本堂の 横の 手水
    { type: 'water', ...at(6, 18) },
    { type: 'water', ...at(53, 18) },
    { type: 'water', ...at(30, 32) },
    // 猫砂
    { type: 'litter', ...at(2, 4) },
    { type: 'litter', ...at(57, 12) },
    { type: 'litter', ...at(4, 24) },
    { type: 'litter', ...at(55, 24) },
    // なかみせの 外がわ（歩道の 木と 植木ばち）
    ...[[3, 14], [9, 16], [3, 20], [50, 14], [56, 16], [50, 21]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    ...[[12, 18], [47, 18]].map(([c, r]) => ({ type: 'flowerpot', ...at(c, r) })),
    // 自動販売機・自転車
    { type: 'vending', ...at(6, 24) }, // 横断歩道の 前は あける
    { type: 'vending', ...at(53, 24) },
    { type: 'bicycle', ...at(26, 32) },
    { type: 'bicycle', ...at(34, 32) },
  ],
  // 人力車（車夫さんは fixedTargets の shafu）：道路の まん中を x0〜x1 で 行ったり 来たり、かみなりもんの 前 stopX で 止まる
  rickshaw: { y: 27 * T + 10, x0: 4 * T, x1: 56 * T, stopX: 30 * T + 40 },
  fixedTargets: [
    { id: 'shafu', x: 4 * T, y: 27 * T + 10 },
    // 常香炉の まわりで けむりを あびている 人
    { id: 'grandma', x: 30 * T - 28, y: 10 * T + 10 },
    { id: 'kankokyakuB', x: 30 * T + 28, y: 10 * T + 10 },
    // かみなりもんの 左右の 部屋の 像（てらまりんぐ できる。1回 メロメロに したら おわり）。門の 絵の 部屋は 空
    { id: 'raijin', x: 30 * T - 32, y: 25 * T + 5 },
    { id: 'fujin', x: 30 * T + 32, y: 25 * T + 5 },
  ],
  start: { x: 30 * T, y: 26 * T + 10 }, // かみなりもんの 手前（門の 絵より 前に 描かれる ところ）から 歩きはじめる
  hospital: at(7, 33),
};
