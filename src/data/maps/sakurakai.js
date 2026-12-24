// 街の地図：奥宮の 奥の 桜の せかい（4-ボス コノハナノサクヤヒメ。2026-12-25 ユーザー）
// 山頂の 奥宮（maps/okumiya.js）に てらまるが 入ると ここへ。ほんものの 本殿の 中では なく、サクヤヒメが つくった ふしぎな 場所。
// 下（はじまり）から 上の サクヤヒメまで まっすぐ のびる 石の 参道（I）。まわりは 花びらの じゅうたん（H）と 桜の 木・灯ろう・鳥居。
// 参道の とちゅうで 桜の 人型（さくらびと）が じゃまを する。桜の かべ（walls）は ゴロニャンで しか こわせない（game/sakuya.js）。サクヤヒメに たどりつけば 勝ち。
// 地面：H=花びらの じゅうたん I=石の 参道

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
const COLS = 28;
const ROWS = 46;
const MIDC = 13.5; // 参道の まん中（13 と 14 の あいだ）

export const SAKURAKAI = {
  cols: COLS,
  rows: ROWS,
  seed: 31,
  paint(g) {
    g.fill(0, 0, COLS - 1, ROWS - 1, 'H');
    g.fill(12, 7, 15, ROWS - 1, 'I'); // 参道
    g.fill(8, 2, 19, 6, 'I'); // 姫の たつ 石だたみ
  },
  crosswalks: [],
  centerLines: [],
  buildings: [],
  props: [
    { type: 'sakuraTreeBig', x: MIDC * T, y: 4 * T + 8 }, // 姫の うしろの 大きな 桜
    // 参道の 両がわに 灯ろう（左右 そろえる）
    ...[10, 16, 22, 28, 34, 40].flatMap((r) => [{ type: 'tourou', ...at(10, r) }, { type: 'tourou', ...at(17, r) }]),
    // 鳥居（参道を くぐる）
    ...[37, 25, 13].map((r) => ({ type: 'torii', x: MIDC * T, y: r * T + 8 })),
    // 桜の 木（両がわ。左右 そろえる）
    ...[2, 7, 12, 17, 22, 27, 32, 37, 42].flatMap((r, i) => {
      const o = i % 2 ? 1 : 0;
      return [{ type: 'sakuraTree', ...at(3 + o * 3, r) }, { type: 'sakuraTree', ...at(24 - o * 3, r) }];
    }),
    ...[5, 15, 25, 35].flatMap((r) => [{ type: 'sakuraTree', ...at(1, r) }, { type: 'sakuraTree', ...at(26, r) }]),
  ],
  sakuya: { x: MIDC * T, y: 5 * T + 8 }, // サクヤヒメの たつ ところ（大きな 桜の まえ）
  path: { x0: 12 * T, x1: 16 * T }, // 参道（さくらびとは この まわりに あらわれる）
  walls: [31 * T, 19 * T, 9 * T], // 桜の かべ（よこ いっぱい。ゴロニャンで しか こわせない。鳥居の すぐ 上。下から じゅんに）
  start: { x: MIDC * T, y: 43 * T + 8 },
  hospital: { x: MIDC * T, y: 45 * T + 8 },
};
