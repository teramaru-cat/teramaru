// 街の地図：富士山の 山頂 奥宮（4-ボス コノハナノサクヤヒメ）
// 富士宮口の 登山道を のぼりきった ところ。上（北）は お鉢（火口）、まん中に 奥宮の やしろ、まえに 鳥居、左右に 山小屋。
// たたかいは はじめから てらまりんぐ画面の 中（game/sakuya.js）。この 地図は ズームインの 前に 見えるだけ
// 地面：V=火山の 砂れき O=火口（入れない） N=石の 道

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
const COLS = 30;
const ROWS = 18;
const SAKUYA = at(15, 10); // サクヤヒメの 立つ ところ（奥宮の まえ）

export const OKUMIYA = {
  cols: COLS,
  rows: ROWS,
  seed: 88,
  paint(g) {
    g.fill(0, 0, COLS - 1, ROWS - 1, 'V');
    g.fill(0, 0, COLS - 1, 1, 'O'); // お鉢（火口）
    g.fill(0, 2, 6, 2, 'O');
    g.fill(23, 2, COLS - 1, 2, 'O');
    g.fill(13, 9, 17, ROWS - 1, 'N'); // 参道（登山道から）
  },
  crosswalks: [],
  centerLines: [],
  buildings: [],
  props: [
    { type: 'okumiya', x: 15 * T + 8, y: 8 * T + 6 },
    { type: 'yamagoya', ...at(4, 9) },
    { type: 'yamagoya', ...at(26, 9) },
    { type: 'torii', ...at(15, 13) },
    ...[[2, 14], [8, 16], [22, 15], [27, 13], [10, 4], [20, 4]].map(([c, r], i) => ({ type: i % 2 ? 'lavaRockS' : 'lavaRock', ...at(c, r) })),
  ],
  sakuya: SAKUYA,
  start: at(15, 15),
  hospital: at(15, 16),
};
