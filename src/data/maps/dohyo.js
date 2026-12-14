// 街の地図：すもうの かいじょう（3-ボス どすこい よこづな）
// 館内。床は 板（F）、いちばん 上は かべ（X）。まん中に 土俵と つり屋根、まわりに ますせき（絵は ヴィジュアル班の art/dohyo.js）。
// 土俵の まわり・左右の 花道（土俵の 高さ）・下の 通路は あけて、のこりに ますせきを すきまなく ならべる。
// たたかいは はじめから てらまりんぐ画面の 中（game/yokozuna.js）。この 地図は ズームインの 前に 見えるだけ
// 地面：F=板の床 X=かべ

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
const COLS = 30;
const ROWS = 18;
const RING = at(15, 9); // 土俵の 輪の まん中（よこづなの 立つ ところ）

// ますせき（24×17）を ならべる。x, y は prop の まん中
const MASU = [];
for (let y = 24; y < ROWS * T - 8; y += 17) {
  for (let px = 4; px < COLS * T - 20; px += 24) {
    const cx = px + 12;
    const cy = y + 8;
    if (Math.abs(cx - RING.x) < 96 && Math.abs(cy - RING.y) < 80) continue; // 土俵の まわり
    if (Math.abs(cy - RING.y) < 14) continue; // 花道（左右）
    if (cy > RING.y && Math.abs(cx - RING.x) < 26) continue; // 下の 通路
    MASU.push({ x: px + 12, y: y + 8.5 });
  }
}

export const DOHYO = {
  cols: COLS,
  rows: ROWS,
  seed: 63,
  paint(g) {
    g.fill(0, 0, COLS - 1, ROWS - 1, 'F');
    g.fill(0, 0, COLS - 1, 0, 'X'); // かべ
  },
  crosswalks: [],
  centerLines: [],
  buildings: [],
  props: [
    ...MASU.map((m) => ({ type: 'masu', ...m })),
    { type: 'dohyo', ...RING }, // 土俵（x, y は 輪の まん中）
    { type: 'tsuriyane', ...RING }, // つり屋根（土俵と 同じ ところ）
  ],
  masu: MASU, // ますせき（観客の 席。game/yokozuna.js）
  yokozuna: RING,
  start: at(15, 11),
  hospital: at(15, 16),
};
