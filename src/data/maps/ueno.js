// 街の地図：うえの（3-2）
// 上は 上野動物園（いけがきで かこむ。表門から 入る）。左が 西園（キリン・カバ・ハシビロコウ）、右が 東園（ゾウ・ゴリラ・トラ・ホッキョクグマ）。
// 動物は さく（pens）の 中。さくの 道に 向いた 辺の まん中に すき間が あって、てらまるは そこから 中に 入れる（game/town.js の makePens）。
// 動物園の 下は 公園：左に 不忍池（スワンボートが 行ったり 来たり。game/ueno.js）、まん中に 広場（絵を かく 人）、右に どうぶつびょういん（たおれた てらまるが 運ばれる）。
// 2026-12-16 ユーザー：動物園が メイン（パンダは もう いない）・不忍池と ボート。てらまるは さくの 中に 入っちゃう
// 2026-12-16 ユーザー：美術館は なし。表門は 上野動物園のような 看板の 門。さくの すき間は 柱の あいだを てらまるが 通れる ぶんだけ 広く（よこ木は つながった まま）。たおれた ときの ために どうぶつびょういんを 置く
// 地面：S=歩道 G=芝生 P=レンガ D=土 I=岩 W=池

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });

// さく：c, r, w, h は マス。gap は すき間の ある 辺（n 上・s 下・w 左・e 右）
const PENS = [
  { id: 'kirin', c: 1, r: 1, w: 12, h: 8, gap: 's' },
  { id: 'kaba', c: 15, r: 1, w: 11, h: 8, gap: 's' },
  { id: 'hashibirokou', c: 1, r: 12, w: 11, h: 8, gap: 'n' },
  { id: 'zou', c: 31, r: 1, w: 14, h: 8, gap: 's' },
  { id: 'gorilla', c: 48, r: 1, w: 14, h: 8, gap: 's' },
  { id: 'tora', c: 31, r: 12, w: 9, h: 8, gap: 'n' },
  { id: 'shirokuma', c: 47, r: 12, w: 13, h: 8, gap: 'n' },
];
const pen = (id) => PENS.find((p) => p.id === id);
// さくの 中の あたり（c, r は さくの 左上から）
const inPen = (id, c, r) => { const p = pen(id); return { x: (p.c + c) * T + 8, y: (p.r + r) * T + 10, pen: id }; };

const GATE = [40, 43]; // 表門（いけがきの あいだ）

export const UENO = {
  cols: 64,
  rows: 38,
  seed: 31,
  pens: PENS,
  paint(g) {
    g.fill(0, 0, 63, 37, 'G');
    // 動物園の 中の 道
    g.fill(0, 9, 63, 11, 'P');
    g.fill(27, 0, 29, 20, 'P');
    g.fill(40, 12, 43, 21, 'P'); // 表門へ
    g.fill(13, 12, 26, 20, 'P'); // 西園の 休けい所
    g.fill(0, 0, 63, 0, 'P');
    // さくの 中の 地面
    g.fill(16, 1, 25, 8, 'D'); // カバ
    g.fill(19, 3, 23, 6, 'W');
    g.fill(4, 15, 7, 17, 'W'); // ハシビロコウの 水べ
    g.fill(31, 1, 44, 8, 'D'); // ゾウ
    g.fill(40, 2, 43, 4, 'W');
    g.fill(47, 12, 59, 19, 'I'); // ホッキョクグマの 岩場
    g.fill(52, 14, 57, 17, 'W');
    // 公園
    g.fill(0, 22, 63, 24, 'P'); // いけがきの 前の 道
    g.fill(0, 25, 25, 34, 'P'); // 不忍池の まわり
    g.fill(1, 26, 22, 33, 'W'); // 不忍池
    g.fill(26, 22, 45, 34, 'P'); // 広場
    g.fill(48, 29, 63, 30, 'P'); // どうぶつびょういんの 前
    g.fill(0, 35, 63, 37, 'S'); // 下の 歩道（駅の ほう）
  },
  crosswalks: [],
  centerLines: [],
  buildings: [
    { c: 50, r: 25, w: 11, h: 4, kind: 'hospital', sign: 'doubutsubyouin', wall: '#fafafa', roof: '#7ab88a' }, // どうぶつびょういん（たおれた ときに 運ばれる）
    { c: 15, r: 13, w: 4, h: 3, kind: 'shop', sign: 'kiosk', wall: '#f4f0e6', roof: '#c86a3a', awning: '#e8a040' }, // 西園の 売店
  ],
  props: [
    // 動物園の いけがき（表門の ところだけ あいている）と 表門
    ...Array.from({ length: 64 }, (_, c) => c).filter((c) => c < GATE[0] || c > GATE[1]).map((c) => ({ type: 'hedge', x: c * T + 8, y: 21 * T + 12 })),
    { type: 'zoomon', x: 42 * T, y: 21 * T + 12 },
    // 不忍池の ボート乗り場
    { type: 'boatDock', x: 23 * T, y: 30 * T + 8 },
    // 動物園の 木
    ...[[14, 4], [26, 6], [46, 4], [62, 4], [30, 15], [44, 18], [62, 16], [12, 19], [25, 19]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // さくの 中の 木（キリンは 高い 木の 葉を たべる）
    ...[[3, 3], [10, 2], [50, 3], [58, 6], [33, 14], [38, 17]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    // 公園の 木
    ...[[2, 24], [24, 25], [27, 33], [44, 25], [48, 26], [62, 26], [47, 32], [62, 32], [33, 36], [20, 36]].map(([c, r]) => ({ type: 'tree', ...at(c, r) })),
    { type: 'fountain', x: 36 * T, y: 28 * T + 8 }, // 広場の ふんすい
    // ベンチ
    ...[[17, 18], [22, 18], [31, 31], [41, 31], [8, 10], [55, 10], [54, 31]].map(([c, r]) => ({ type: 'bench', ...at(c, r) })),
    // 爪とぎ
    { type: 'scratch', ...at(26, 12), y: 12 * T + 12 },
    { type: 'scratch', ...at(45, 12), y: 12 * T + 12 },
    { type: 'scratch', ...at(26, 25), y: 25 * T + 12 },
    { type: 'scratch', ...at(46, 30), y: 30 * T + 12 },
    // 水飲み（池・さくの 中の 水べでも のめる）
    { type: 'water', ...at(20, 12) },
    { type: 'water', ...at(46, 10) },
    { type: 'water', ...at(30, 25) },
    { type: 'water', ...at(52, 35) },
    // 猫砂
    { type: 'litter', ...at(14, 20) },
    { type: 'litter', ...at(62, 20) },
    { type: 'litter', ...at(2, 35) },
    { type: 'litter', ...at(62, 35) },
    // 自動販売機
    { type: 'vending', ...at(24, 13) },
    { type: 'vending', ...at(39, 24) },
  ],
  // 不忍池の スワンボート（game/ueno.js）：y の 高さを x0〜x1 で 行ったり 来たり
  boats: [
    { x0: 3 * T, x1: 20 * T, y: 28 * T, speed: 12 },
    { x0: 4 * T, x1: 21 * T, y: 31 * T + 4, speed: 9 },
  ],
  fixedTargets: [
    // 動物（さくの 中だけを うろうろ。1回 メロメロに したら おわり）
    { id: 'kirin', ...inPen('kirin', 6, 4) },
    { id: 'kaba', ...inPen('kaba', 2, 6) },
    { id: 'hashibirokou', ...inPen('hashibirokou', 7, 4) },
    { id: 'zou', ...inPen('zou', 5, 5) },
    { id: 'gorilla', ...inPen('gorilla', 7, 5) },
    { id: 'tora', ...inPen('tora', 5, 4) },
    { id: 'shirokuma', ...inPen('shirokuma', 2, 5) },
    // 飼育員さん（動物園の 中の 道を ゆっくり）
    { id: 'shiikuin', x: 21 * T, y: 10 * T + 10 },
    { id: 'shiikuin', x: 46 * T, y: 15 * T + 10 },
    // 広場で 不忍池の 絵を かく 人
    { id: 'gaka', x: 27 * T, y: 29 * T + 10 },
  ],
  start: { x: 36 * T, y: 36 * T }, // 駅の ほう（下の 歩道）から 歩きはじめる
  hospital: at(55, 30), // どうぶつびょういんの 前
};
