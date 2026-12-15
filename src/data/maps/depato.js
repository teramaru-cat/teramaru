// 街の地図：デパート（2-2。高級デパートの 1フロア。2026-12-16 ユーザー）
// 館内。床は つるつるの 石（M）。上の かべぞいに ブランドの お店が 6けん（服・バッグ・コスメ・ほうせき・くつ・とけい）。
// まん中に エスカレーター（ぶつかる）、その 左右に しまの お店（コスメの カウンター・ほうせきの ショーケース）。
// 下の まん中に 入り口と あんない カウンター、左下に 休けい スペース（ベンチと ウォーターサーバー）。
// お店の 前や 通路に マネキン（fixedTargets。人 そっくりだけど てらまりんぐ しても メロメロに ならない）。
// 絵は ヴィジュアル班（art/depato.js：床・お店・エスカレーター・ウォーターサーバー・はしら）。人は まだ かり
// 地面：M=石の床 X=かべ

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
const COLS = 44;
const ROWS = 26;

// 高級な お店の 色（かべ・屋根・のき）
const BRAND = { wall: '#f6f2ea', roof: '#2a2a32' };

export const DEPATO = {
  cols: COLS,
  rows: ROWS,
  seed: 31,
  paint(g) {
    g.fill(0, 0, COLS - 1, ROWS - 1, 'M');
    g.fill(0, 0, COLS - 1, 0, 'X'); // 上の かべ
    g.fill(0, ROWS - 1, 18, ROWS - 1, 'X'); // 下の かべ（まん中は 入り口）
    g.fill(25, ROWS - 1, COLS - 1, ROWS - 1, 'X');
  },
  crosswalks: [],
  centerLines: [],
  buildings: [
    // 上の かべぞいの お店（前は 6だんめ）
    { c: 1, r: 1, w: 7, h: 5, kind: 'boutique', sign: 'fuku', ...BRAND, awning: '#2a2a32' },
    { c: 8, r: 1, w: 7, h: 5, kind: 'boutique', sign: 'bag', ...BRAND, awning: '#8a6a3a' },
    { c: 15, r: 1, w: 7, h: 5, kind: 'boutique', sign: 'cosme', ...BRAND, awning: '#d88aa0' },
    { c: 22, r: 1, w: 7, h: 5, kind: 'boutique', sign: 'hoseki', ...BRAND, awning: '#3a5a8a' },
    { c: 29, r: 1, w: 7, h: 5, kind: 'boutique', sign: 'kutsu', ...BRAND, awning: '#6a3a3a' },
    { c: 36, r: 1, w: 7, h: 5, kind: 'boutique', sign: 'tokei', ...BRAND, awning: '#4a4a52' },
    // しまの お店（前は 15だんめ）。かべぞいとは べつの お店（brand：看板の 名前 sign.<brand>。sign は しなものの しゅるい）
    { c: 5, r: 11, w: 8, h: 4, kind: 'island', sign: 'cosme', brand: 'cosmeB', ...BRAND, awning: '#b8a0d0' },
    { c: 31, r: 11, w: 8, h: 4, kind: 'island', sign: 'hoseki', brand: 'hosekiB', ...BRAND, awning: '#2f5a4a' },
    // あんない カウンター（入り口の 上）
    { c: 19, r: 19, w: 6, h: 2, kind: 'annai', sign: 'annai', ...BRAND, awning: '#3a5a8a' },
  ],
  props: [
    // エスカレーター（横から 見た 形。左下から 右上へ のぼる。ぶつかる）
    { type: 'escalator', x: 22 * T, y: 15 * T + 12 },
    // かざりの 植木ばち
    ...[[1, 8], [42, 8], [14, 11], [29, 11], [1, 18], [42, 18], [17, 23], [26, 23]].map(([c, r]) => ({ type: 'flowerpot', ...at(c, r) })),
    // 休けい スペース（左下・右下）
    { type: 'bench', ...at(5, 21) },
    { type: 'bench', ...at(9, 21) },
    { type: 'bench', ...at(35, 21) },
    { type: 'bench', ...at(39, 21) },
    // 水のみ（ウォーターサーバー。手前の 水ざらで のむ）
    { type: 'waterServer', ...at(3, 23) },
    { type: 'waterServer', ...at(41, 23) },
    { type: 'waterServer', ...at(22, 9) },
    // 爪とぎ（白い 石の はしら。下に 麻ひも）
    { type: 'pillar', ...at(15, 17), y: 17 * T + 12 },
    { type: 'pillar', ...at(28, 17), y: 17 * T + 12 },
    // 猫砂
    { type: 'litter', ...at(1, 13) },
    { type: 'litter', ...at(42, 13) },
    { type: 'litter', ...at(13, 24) },
    { type: 'litter', ...at(30, 24) },
  ],
  // マネキン：お店の 前と 通路（ずっと 同じ ところ）。水うり：ウォーターサーバーの 横（game/mizuuri.js）
  fixedTargets: [
    { id: 'uketsuke', x: 22 * T, y: 21 * T + 12 }, // あんない カウンターの 前（いつも いる）
    { id: 'mizuuri', x: 3 * T + 8 + 20, y: 23 * T + 8 },
    { id: 'mizuuriB', x: 41 * T + 8 - 20, y: 23 * T + 8 },
    { id: 'mizuuri', x: 22 * T + 8 + 20, y: 9 * T + 8 },
    { id: 'mannequin', ...at(3, 7) },
    { id: 'mannequinB', ...at(12, 7) },
    { id: 'mannequin', ...at(33, 7) },
    { id: 'mannequinB', ...at(40, 7) },
    { id: 'mannequinB', ...at(7, 16) },
    { id: 'mannequin', ...at(36, 16) },
  ],
  rescuer: 'uketsuke', // 病院は ないので、たおれたら あんないの おねえさんが たすけて くれる（play.js の faint。2026-12-16 ユーザー）
  start: at(22, 23),
  hospital: at(22, 24),
};
