// 街の地図：あきはばら（3-3）
// 上の 左に あきはばら駅。まん中を 中央通り（道路）が 横切り、両がわに 大きな 看板の 電気街の ビル（でんき・パソコン・アニメ・フィギュア）。
// 中央通りの 下の ならびに ゲームセンター・ロボットの 店・メイドカフェ・パーツの 店。その 前の 通りに クレーンゲーム（game/akiba.js・scenes/crane.js）と
// 店番の ロボット。下の 通りは 小さい パーツ屋・ジャンク屋が ならぶ 裏通り。いちばん 下に 道路と 病院。
// 2026-12-20 ユーザー：メイドさん・コスプレの 人、ゲームセンター、ロボットの 店、電気街と 看板。しかけは クレーンゲーム
// 地面：S=歩道 R=道路 P=タイル

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

const WALL = '#d8d4cc';

export const AKIHABARA = {
  cols: 60,
  rows: 34,
  seed: 41,
  paint(g) {
    g.fill(0, 0, 59, 33, 'S');
    g.fill(0, 8, 59, 10, 'R'); // 中央通り
    g.fill(0, 18, 59, 21, 'P'); // ゲームセンターの 前の 通り
    g.fill(0, 26, 59, 28, 'R'); // 下の 道路
  },
  crosswalks: [
    { c: 6, r: 8, w: 2, h: 3, dir: 'v' },
    { c: 29, r: 8, w: 2, h: 3, dir: 'v' },
    { c: 52, r: 8, w: 2, h: 3, dir: 'v' },
    { c: 9, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 29, r: 26, w: 2, h: 3, dir: 'v' },
    { c: 49, r: 26, w: 2, h: 3, dir: 'v' },
  ],
  centerLines: [
    { dir: 'h', r: 9.5, c0: 0, c1: 59, skip: [-1, -1] },
    { dir: 'h', r: 27.5, c0: 0, c1: 59, skip: [-1, -1] },
  ],
  buildings: [
    // 中央通りの 上：駅と 電気街の 大きい ビル（tower：かべ いっぱいに 縦長の 看板が ならぶ 高い ビル。アニメの 絵の 大きな 看板も。2026-12-22 ユーザー）
    { c: 1, r: 0, w: 11, h: 6, kind: 'station', sign: 'akibaEki' },
    { c: 13, r: 0, w: 10, h: 6, kind: 'shop', tower: true, sign: 'denki', wall: '#f4f0e8', roof: '#c83a3a', awning: '#e04a3a' },
    { c: 24, r: 0, w: 9, h: 6, kind: 'shop', tower: true, sign: 'pc', wall: '#e8eef4', roof: '#2a5a9a', awning: '#3a8ad0' },
    { c: 34, r: 0, w: 12, h: 6, kind: 'shop', tower: true, sign: 'anime', wall: '#fff0f4', roof: '#d85a8a', awning: '#f080a8' },
    { c: 47, r: 0, w: 12, h: 6, kind: 'shop', tower: true, sign: 'figure', wall: '#f8f4e0', roof: '#e8a030', awning: '#f0c040' },
    // 中央通りの 下：ゲームセンター・ロボットの 店・メイドカフェ・パーツの 店（前の 通りに クレーンゲームと ロボット）
    { c: 1, r: 13, w: 13, h: 5, kind: 'shop', sign: 'game', neon: '#f8d040', wall: '#3a3a5a', roof: '#2a2a44', awning: '#e04a3a' },
    { c: 16, r: 13, w: 10, h: 5, kind: 'shop', sign: 'robot', wall: '#e4e8ec', roof: '#5a6a7a', awning: '#7a8a9a' },
    { c: 28, r: 13, w: 10, h: 5, kind: 'shop', sign: 'maidcafe', wall: '#fff4f8', roof: '#e890b0', awning: '#f0a0c0' },
    { c: 40, r: 13, w: 9, h: 5, kind: 'shop', sign: 'parts', wall: WALL, roof: '#3a6a4a', awning: '#4a9a5a' },
    { c: 50, r: 13, w: 9, h: 5, kind: 'shop', sign: 'konbini', wall: '#f4f4f0', roof: '#3a6aa0', awning: '#3a8ad0' },
    // 裏通り：小さい パーツ屋・ジャンク屋
    { c: 2, r: 22, w: 6, h: 4, kind: 'shop', sign: 'junk', wall: WALL, roof: '#5a4a3a', awning: '#8a6a3a' },
    { c: 9, r: 22, w: 6, h: 4, kind: 'shop', sign: 'parts', wall: WALL, roof: '#3a6a4a', awning: '#4a9a5a' },
    { c: 16, r: 22, w: 7, h: 4, kind: 'shop', sign: 'game', wall: '#e8e0f0', roof: '#4a3a6a', awning: '#7a5ab0' },
    { c: 33, r: 22, w: 6, h: 4, kind: 'shop', sign: 'junk', wall: WALL, roof: '#5a4a3a', awning: '#8a6a3a' },
    { c: 40, r: 22, w: 8, h: 4, kind: 'shop', sign: 'ramen', wall: '#f5e6c8', roof: '#3a3a3a', awning: '#c8302a' },
    { c: 49, r: 22, w: 9, h: 4, kind: 'shop', sign: 'pc', wall: '#e8eef4', roof: '#2a5a9a', awning: '#3a8ad0' },
    // 道路の 下
    { c: 2, r: 29, w: 11, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8fb8c8' },
    { c: 16, r: 29, w: 8, h: 4, kind: 'apart', wall: '#d0ccc4', roof: '#706860' },
    { c: 36, r: 29, w: 9, h: 4, kind: 'shop', sign: 'anime', wall: '#fff0f4', roof: '#d85a8a', awning: '#f080a8' },
    { c: 47, r: 29, w: 10, h: 4, kind: 'apart', wall: '#cfc8dc', roof: '#4a4a6a' },
  ],
  props: [
    // ゲームセンターの 前の クレーンゲーム（3だい。ふれると あそべる。絵は 3しゅるいを まぜて。alt は 絵が ない ときの かわり）
    ...[[3, 'craneGame'], [7, 'craneGameB'], [11, 'craneGameC']].map(([c, art]) => ({ type: 'craneGame', art, alt: 'vending', ...at(c, 18), y: 18 * T + 14 })),
    // アニメの 店の 前の ガチャガチャの ならび（ふれると 1回 まわせる。絵は 6しゅるい）
    ...[36, 37, 38, 39, 40, 41].map((c, i) => ({ type: 'gacha', art: i ? `gacha${i + 1}` : 'gacha', alt: 'vending', ...at(c, 6), y: 6 * T + 12 })),
    // 街路樹（中央通りぞい）
    ...[[3, 7], [18, 7], [21, 7], [57, 7], [12, 11], [35, 11], [47, 11]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // 街灯（下の 道路ぞい）
    ...[5, 21, 40, 56].map((c) => ({ type: 'streetLamp', ...at(c, 25), y: 25 * T + 12 })),
    // 自動販売機
    { type: 'vending', ...at(26, 18) },
    { type: 'vending', ...at(39, 18) },
    { type: 'vending', ...at(24, 6) },
    { type: 'vending', ...at(30, 25) },
    // ベンチ
    ...[[44, 20], [55, 20], [24, 20]].map(([c, r]) => ({ type: 'bench', ...at(c, r) })),
    // 爪とぎ（電柱）
    { type: 'scratch', ...at(12, 7), y: 7 * T + 12 },
    { type: 'scratch', ...at(46, 7), y: 7 * T + 12 },
    { type: 'scratch', ...at(27, 25), y: 25 * T + 12 }, // ビルの あいだの せまい すきまには おかない（ふさがって とおれなくなる）
    { type: 'scratch', ...at(32, 25), y: 25 * T + 12 },
    // 水飲み
    { type: 'water', ...at(33, 7) },
    { type: 'water', ...at(58, 19) },
    { type: 'water', ...at(25, 24) },
    // 猫砂
    { type: 'litter', ...at(0, 20) },
    { type: 'litter', ...at(59, 12) },
    { type: 'litter', ...at(58, 33) },
  ],
  fixedTargets: [
    // 店番の ロボット（ロボットの 店の 前。1回 メロメロに したら おわり）
    { id: 'robo', x: 21 * T, y: 18 * T + 12 },
    // メイドカフェの 前で ビラを くばる メイドさん・中央通りの 歩道の メイドさん
    { id: 'maid', x: 33 * T, y: 19 * T },
    { id: 'maidB', x: 44 * T, y: 7 * T + 8 },
  ],
  start: { x: 7 * T, y: 7 * T }, // 駅の 前から 歩きはじめる
  hospital: at(7, 33),
};
