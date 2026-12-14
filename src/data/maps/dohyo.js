// 街の地図：おまつりの どひょう（3-ボス どすこい よこづな）
// 神社の けいだい（玉砂利）。上に 神社、下に 鳥居。まん中に 土俵（いまは 砂の 四角で かり。絵は ヴィジュアル班）。
// たたかいは はじめから てらまりんぐ画面の 中（game/yokozuna.js）。この 地図は ズームインの 前に 見えるだけ
// 地面：J=玉砂利 D=砂 I=石だたみ

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

export const DOHYO = {
  cols: 30,
  rows: 18,
  seed: 63,
  paint(g) {
    g.fill(0, 0, 29, 17, 'J');
    g.fill(13, 5, 16, 17, 'I'); // 鳥居から 神社への 石だたみ
    g.fill(11, 7, 18, 12, 'D'); // 土俵（かり）
  },
  crosswalks: [],
  centerLines: [],
  buildings: [
    { c: 11, r: 0, w: 8, h: 5, kind: 'shrine' },
  ],
  props: [
    { type: 'torii', x: 15 * T, y: 16 * T + 4 },
    ...[[9, 6], [20, 6], [9, 13], [20, 13]].map(([c, r]) => ({ type: 'tourou', ...at(c, r) })),
    ...[[2, 2], [6, 1], [24, 1], [27, 3], [2, 9], [27, 10], [3, 15], [26, 15]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    ...[12, 14, 16, 18].map((c) => ({ type: 'chochin', ...at(c, 6), y: 6 * T + 4 })),
  ],
  yokozuna: at(15, 9), // よこづなの 立つ ところ（土俵の まん中）
  start: at(15, 11),
  hospital: at(15, 16),
};
