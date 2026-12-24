// 街の地図：富士山の 山頂（4-ボス コノハナノサクヤヒメ）
// 富士宮口の 登山道（下の まん中）を のぼりきった ところ。上の まん中は お鉢（火口。入れない）。
// 火口の 南に 奥宮（浅間大社の 奥宮）と まえの 鳥居、となりに 山小屋（頂上富士館）と 郵便局。
// 火口の 西の ふちを のぼった ところが 剣ヶ峰（3776m。日本で いちばん 高い ところ）。
// 着いたら 山頂を 歩きまわれる（時間は 止まっている）。剣ヶ峰に キラキラが 出ていて、そこへ 行くと サクヤヒメが あらわれ、てらまりんぐ画面で たたかう（game/sakuya.js）
// 地面：V=火山の 砂れき O=火口（入れない） N=石の 道

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
const COLS = 40;
const ROWS = 30;
const PEAK = at(7, 6); // 剣ヶ峰：サクヤヒメの あらわれる ところ（キラキラ）

export const OKUMIYA = {
  cols: COLS,
  rows: ROWS,
  seed: 88,
  paint(g) {
    g.fill(0, 0, COLS - 1, ROWS - 1, 'V');
    // お鉢（火口）：だ円に 近く
    g.fill(14, 0, 31, 9, 'O');
    g.fill(12, 1, 33, 7, 'O');
    g.fill(16, 10, 29, 10, 'O');
    // 登山道（下から）→ 奥宮の まえ → 西へ → 剣ヶ峰へ のぼる 道
    g.fill(19, 17, 21, ROWS - 1, 'N');
    g.fill(6, 16, 21, 17, 'N');
    g.fill(6, 5, 8, 15, 'N');
  },
  crosswalks: [],
  centerLines: [],
  buildings: [],
  props: [
    { type: 'okumiya', x: 20 * T + 8, y: 14 * T + 6 },
    { type: 'torii', ...at(20, 18) },
    { type: 'yamagoya', ...at(31, 15) }, // 頂上富士館
    { type: 'yubinkyoku', ...at(10, 13) }, // 富士山頂 郵便局
    { type: 'kengamine', ...at(7, 3) }, // 剣ヶ峰の 看板
    ...[[2, 20], [9, 25], [28, 22], [35, 19], [3, 9], [36, 8], [26, 27], [14, 21], [37, 27], [11, 4]].map(([c, r], i) => ({ type: i % 2 ? 'lavaRockS' : 'lavaRock', ...at(c, r) })),
  ],
  sakuya: PEAK,
  // けはい（game/sakuya.js）：てらまるが x, y の r 以内に 来ると、sx, sy に サクヤヒメが うっすら 見えて dx の 向きへ スッと きえる。じゅんばんに 1回ずつ
  glimpses: [
    { ...at(20, 19), r: 24, sx: 17 * T + 8, sy: 16 * T + 12, dx: -1, line: 'sakuya.glimpse1' }, // 鳥居を くぐると 奥宮の まえ（左よこ）に。西（剣ヶ峰の ほう）へ スッと
    { ...at(10, 16), r: 30, sx: 7 * T + 8, sy: 14 * T + 8, dx: 0, line: 'sakuya.glimpse2' }, // 剣ヶ峰への のぼり口に
  ],
  start: at(20, 27),
  hospital: at(20, 28),
};
