// 街の地図：富士宮口 五合目（かくしステージ gogome。4-ボス コノハナノサクヤヒメの まえ。時間なし）
// じっさい：標高 2400m、富士スカイラインの 終点。レストハウスは 2021年 3月の 火事の あと とりこわされ、いまは バス停の そばの ユニットハウスが 仮の 売店（2026年 夏の 写真を 見て 描いた）。登山口は すぐ そば（上＝北が 山頂）。
// 地面は 赤茶の 火山の 砂れき（V）。いちばん 上が 山の しゃめん、登山道（N）が ジグザグに のぼる。
// まん中に 石の 広場と 仮の 売店・仮設トイレ、その下に スカイラインの 道路（R）と バス停。下へ 道路が くだっていく。
// 登山者（リュックの 人）を メロメロに すると、リュックに 入れて もらえて 山頂へ（scenes/climb.js）
// 地面：V=火山の 砂れき N=石の 道 R=道路

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

export const GOGOME = {
  cols: 40,
  rows: 30,
  seed: 77,
  paint(g) {
    g.fill(0, 0, 39, 29, 'V');
    // 登山道（ジグザグ）
    g.fill(19, 8, 21, 12, 'N');
    g.fill(12, 6, 21, 7, 'N');
    g.fill(12, 3, 13, 5, 'N');
    g.fill(12, 2, 27, 3, 'N');
    g.fill(26, 0, 27, 1, 'N');
    g.fill(4, 13, 35, 17, 'N'); // 広場
    g.fill(0, 19, 39, 21, 'R'); // スカイラインの 終点（よこ）
    g.fill(17, 22, 21, 29, 'R'); // 山を くだる 道路
    g.fill(4, 18, 35, 18, 'S'); // 道路ぞいの 歩道
  },
  crosswalks: [],
  centerLines: [{ dir: 'h', r: 20.5, c0: 0, c1: 39, skip: [-1, -1] }, { dir: 'v', c: 19.5, r0: 22, r1: 29, skip: [-1, -1] }],
  buildings: [
    { c: 2, r: 24, w: 9, h: 4, kind: 'hospital', sign: 'hospital', wall: '#fafafa', roof: '#8a4a3a' },
  ],
  props: [
    { type: 'resthouse', art: 'kasetsuBaiten', x: 11 * T + 8, y: 17 * T + 4 }, // いまは 仮の 売店（ユニットハウス）。?art=old では 前の レストハウス
    { type: 'kasetsuToilet', x: 33 * T, y: 13 * T + 8 }, // 仮設トイレ
    { type: 'tozanguchi', ...at(23, 12) },
    { type: 'busStop', ...at(30, 18) },
    { type: 'bench', ...at(30, 15) },
    { type: 'bench', ...at(34, 15) },
    { type: 'vending', x: 226, y: 283 }, // 自動販売機は 売店の 前だけ
    { type: 'vending', x: 248, y: 283 },
    { type: 'water', ...at(25, 16) },
    { type: 'water', ...at(36, 23) },
    { type: 'litter', ...at(2, 14) },
    { type: 'litter', ...at(33, 26) },
    { type: 'scratch', ...at(27, 13), y: 13 * T + 12 },
    { type: 'scratch', ...at(28, 24), y: 24 * T + 12 },
    // 溶岩の 岩
    ...[[3, 3], [8, 9], [30, 6], [35, 10], [5, 23], [12, 26], [26, 27], [37, 28], [24, 9], [1, 11]].map(([c, r], i) => ({ type: i % 2 ? 'lavaRockS' : 'lavaRock', ...at(c, r) })),
  ],
  start: at(20, 22),
  hospital: at(6, 28),
};
