// 街の 小物の 絵（新しい 版）：屋台・キッチンカー・ガチャガチャ・クレーンゲーム・自販機・ポスト・自転車・バス停・街灯・時計・電気の 看板・ちょうちん・灯ろう・鳥居
// きまりは art/machi.js と 同じ：ベタ塗り・立体の 影なし・ふちは その 色の こい 色。大きさは 人（160cm＝29ドット、1ドット 約5.5cm）に あわせる
// 当たり判定（solid）は 前の 絵と 同じ。夜の 明かり（light）は 街灯と 電気の 看板だけ、背が 高く なった 分 上へ

import { makeCanvas, shade, fillCircle } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { pen, stamp, GLASS, SHINE, FRAME } from './machi.js';

const dk = (c) => shade(c, -0.45), WOOD = '#b07c50', WOOD_L = '#d0a070', POLE = '#5c6c7c', STEEL = '#b8c0c8';
const kit = (w, h) => { const [c, x] = makeCanvas(w, h), R = pen(x); return { c, x, R, B: (a, b, ww, hh, col) => { R(a, b, ww, hh, dk(col)); R(a + 1, b + 1, ww - 2, hh - 2, col); } }; };
// かどを 1ドット おとした 箱
const round = (R, a, b, w, h, col) => { const D = dk(col); R(a + 1, b, w - 2, h, D); R(a, b + 1, w, h - 2, D); R(a + 1, b + 1, w - 2, h - 2, col); };
// しまの 日よけ（まるい すそ）。n まいの しま（奇数なら 左右 おなじ 色で おわる）
function awning(R, a, y, n, sw, h, col) {
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? FRAME : col, D = dk(col), q = a + i * sw;
    R(q, y, sw, h, D); R(q, y + 1, sw, h - 2, c); R(q + 1, y + h - 1, sw - 2, 2, c); R(q + 1, y + h + 1, sw - 2, 1, D); R(q, y + h - 1, 1, 2, D); R(q + sw - 1, y + h - 1, 1, 2, D);
  }
  R(a, y, 1, h, dk(col)); R(a + n * sw - 1, y, 1, h, dk(col));
}
const lantern = (R, cx, y, col = '#e0503e') => { const D = dk(col); R(cx - 1, y, 3, 1, '#4a4048'); R(cx - 2, y + 1, 5, 9, D); R(cx - 3, y + 2, 7, 7, D); R(cx - 1, y + 1, 3, 9, col); R(cx - 2, y + 2, 5, 7, col); R(cx - 2, y + 4, 5, 1, shade(col, -0.2)); R(cx - 2, y + 6, 5, 1, shade(col, -0.2)); R(cx - 1, y + 10, 3, 1, '#4a4048'); };

// ---- 屋台 ---- 台の 上に 店ごとの 食べもの。左右に 車輪と ちょうちん
const FOOD = {
  yakitori: (R) => { R(13, 30, 28, 3, '#4e525c'); for (let i = 0; i < 6; i++) { const a = 15 + i * 4; R(a, 27, 3, 1, '#b8743a'); R(a, 28, 3, 1, '#8ab060'); R(a, 29, 3, 2, '#c8843e'); R(a + 1, 25, 1, 2, WOOD_L); } },
  ramen: (R) => { for (const a of [13, 32]) { R(a, 28, 9, 1, '#f0d080'); R(a, 29, 9, 2, '#d8483c'); R(a + 2, 31, 5, 2, '#d8483c'); R(a + 1, 28, 2, 1, '#8ab060'); R(a + 6, 28, 2, 1, FRAME); } R(25, 28, 4, 5, '#8a9098'); R(25, 27, 4, 1, '#5c6470'); },
  oden: (R) => { R(12, 29, 30, 4, '#8a9098'); R(13, 29, 28, 1, '#d8a860'); R(15, 27, 5, 2, FRAME); R(22, 27, 3, 2, '#d09040'); R(22, 26, 3, 1, '#d09040'); R(27, 27, 4, 2, '#7a7480'); R(33, 27, 2, 2, '#f0e0b8'); R(36, 27, 3, 2, '#d09040'); },
  amazake: (R) => { round(R, 22, 25, 10, 8, '#c86048'); R(21, 24, 12, 1, '#7a4a3a'); for (const a of [13, 37]) { R(a, 29, 5, 4, '#5a80a8'); R(a, 29, 5, 1, FRAME); } },
  takoyaki: (R) => { for (const a of [12, 28]) { R(a, 31, 14, 2, '#e8d0a0'); for (let i = 0; i < 3; i++) { R(a + 1 + i * 4, 28, 4, 3, '#d08a48'); R(a + 1 + i * 4, 28, 3, 1, '#7a3a24'); R(a + 2 + i * 4, 27, 1, 1, '#8ab060'); } } },
  kakigori: (R) => { [['#e85a64'], ['#6ac060'], ['#58a8e0']].forEach(([c], i) => { const a = 13 + i * 11; R(a + 1, 31, 4, 2, GLASS); R(a, 29, 6, 2, FRAME); R(a, 27, 6, 2, c); R(a + 1, 26, 4, 1, c); }); },
};
export function yataiNew(style, Y) {
  const { c, x, R, B } = kit(54, 48), ch = [...Y.word], cloth = Y.noren === '#f6f2ea' || Y.noren === '#ffffff' ? Y.mark : Y.noren;
  R(6, 9, 42, 25, '#f2d8a8'); R(6, 9, 42, 2, '#d8b480'); // おくの 明るい かべ
  for (const a of [4, 46]) { R(a, 9, 4, 27, dk(WOOD)); R(a + 1, 9, 2, 27, WOOD); }
  // のれん：1まいに 1字（まん中に そろえる）
  const nx = 27 - Math.floor(ch.length * 9 / 2);
  ch.forEach((t, i) => { const a = nx + i * 9; R(a, 11, 9, 12, dk(Y.noren)); R(a + (i ? 0 : 1), 11, 8, 11, Y.noren); R(a + 8, 15, 1, 8, dk(Y.noren)); drawText(x, t, a + 1, 12, { font: 'small', color: Y.mark }); });
  (FOOD[style] ?? FOOD.yakitori)(R);
  // 台：板ばりと 店の 色の 帯
  B(1, 33, 52, 12, WOOD); R(0, 32, 54, 3, dk(WOOD)); R(1, 33, 52, 1, WOOD_L);
  for (let d = 4; d < 25; d += 8) { R(27 + d, 36, 1, 8, shade(WOOD, -0.2)); R(26 - d, 36, 1, 8, shade(WOOD, -0.2)); }
  for (const q of [10, 43]) { x.fillStyle = '#5a4034'; fillCircle(x, q, 42, 5); x.fillStyle = WOOD_L; fillCircle(x, q, 42, 3); R(q, 39, 1, 7, '#5a4034'); R(q - 3, 42, 7, 1, '#5a4034'); }
  awning(R, 0, 0, 9, 6, 8, cloth);
  lantern(R, 3, 11); lantern(R, 50, 11);
  return { img: c, ox: 27, oy: 47, solid: { w: 50, h: 10 }, light: { dy: -20, r: 38 } };
}

// ---- キッチンカー ---- まるい 車体（上は 店の 色、下は 白）・外へ 出した 日よけ・屋根の 上に 大きな 品物
const ROOF_TOP = {
  taiyaki: [['...oooooo...oo', '..oggggggo.ogo', '.oggwggdggoggo', 'oggwkggdgdgggo', 'ogggggdgdggggo', '.oggggggggoggo', '..ogggggo..ogo', '...ooooo....oo'], { o: '#8a5a28', g: '#e0a050', d: '#b87a34', w: FRAME, k: '#4a342a' }],
  softcream: [['.....o.....', '....owo....', '...owwwo...', '..owwwwwo..', '..ossssso..', '.owwwwwwwo.', '.osssssssso', '.occccccco.', '..ocdcdco..', '..occdcco..', '...ocdco...', '....oco....'], { o: '#a88878', w: FRAME, s: '#f4dce4', c: '#e4ac64', d: '#c88a44' }],
};
export function kitchenCarNew(body, label, kind) {
  const tw = textWidth(label, 'small'), [rows, pal] = ROOF_TOP[kind], iw = rows[0].length, total = iw + 2 + tw + 8, wide = total > 66, up = wide ? rows.length - 6 : 0, W = Math.max(66, (tw + 9) & ~1); // wide：名前が 長いとき、かざりは 看板の 上に 立てる
  const { c, x, R } = kit(W, 62 + up), D = dk(body), LOW = '#fbf4e8', deep = shade(body, -0.3);
  x.translate((W - 66) >> 1, up);
  // 車体：荷台と 運転席が つづいた まるい 形
  R(18, 20, 46, 33, D); R(17, 21, 48, 31, D); R(18, 21, 46, 31, body);
  R(5, 31, 14, 22, D); R(3, 34, 3, 18, D); R(7, 27, 12, 5, D); R(9, 24, 10, 4, D); R(12, 22, 7, 3, D);
  R(13, 23, 6, 2, body); R(10, 25, 9, 3, body); R(8, 28, 11, 4, body); R(6, 32, 13, 20, body); R(4, 35, 3, 17, body);
  R(4, 44, 14, 8, LOW); R(18, 44, 46, 8, LOW); R(4, 43, 60, 1, deep); // 下の 白い ところと 帯
  // 運転席の まど・ライト・ドアの とって
  R(8, 29, 9, 9, D); R(11, 27, 6, 3, D); R(9, 30, 7, 7, GLASS); R(12, 28, 4, 3, GLASS); R(10, 32, 3, 1, SHINE); R(10, 33, 1, 2, SHINE);
  R(3, 38, 3, 4, D); R(3, 39, 2, 2, '#f8e8a0'); R(14, 40, 3, 1, D);
  // 売り場：明るい 中と 品物
  R(22, 26, 38, 15, D); R(23, 27, 36, 13, '#f6e2bc'); R(23, 27, 36, 2, '#dcbc88');
  if (kind === 'taiyaki') { R(25, 36, 13, 4, '#4e525c'); for (const a of [26, 32]) { R(a, 34, 5, 2, '#e0a050'); R(a + 5, 33, 1, 4, '#e0a050'); R(a + 1, 34, 1, 1, '#4a342a'); } for (const a of [42, 50]) { R(a, 35, 6, 4, FRAME); R(a + 1, 33, 4, 3, '#e0a050'); R(a + 2, 36, 2, 1, '#d8705a'); } }
  else { [[26, FRAME], [33, '#f4b0c4'], [40, '#b88a60']].forEach(([a, s]) => { R(a + 1, 31, 2, 1, s); R(a, 32, 4, 1, s); R(a, 33, 4, 2, s); R(a + 1, 35, 2, 4, '#e4ac64'); }); R(48, 32, 9, 7, '#8a9098'); R(49, 33, 7, 4, STEEL); R(50, 37, 1, 2, FRAME); R(54, 37, 1, 2, FRAME); }
  R(20, 40, 42, 3, D); R(21, 41, 40, 1, FRAME); // カウンター
  awning(R, 20, 21, 7, 6, 5, deep);
  // タイヤ
  for (const q of [14, 51]) { x.fillStyle = D; fillCircle(x, q, 54, 7); x.fillStyle = '#4a4a54'; fillCircle(x, q, 54, 6); x.fillStyle = FRAME; fillCircle(x, q, 54, 3); x.fillStyle = body; fillCircle(x, q, 54, 1); }
  // 屋根の 上：品物の 大きな かざりと 看板
  const a0 = wide ? 33 - (iw >> 1) : Math.min(66 - total, 41 - (total >> 1)), sx = wide ? 33 - ((tw + 8) >> 1) : a0 + iw + 2;
  stamp(x, rows, a0, wide ? 7 - rows.length : 20 - rows.length, pal);
  R(sx, 6, tw + 8, 12, D); R(sx + 1, 7, tw + 6, 10, FRAME); drawText(x, label, sx + 4, 8, { font: 'small', color: shade(body, -0.4) }); R(sx + 4, 18, 2, 2, D); R(sx + tw + 2, 18, 2, 2, D);
  return { img: c, ox: W >> 1, oy: 60 + up, solid: { w: 60, h: 8 } };
}

// ---- ガチャガチャ ---- 2れつ×2だん。だいごとに 本体の 色が ちがう。まるい カプセル・まわす ダイヤル・出口
const BODY = ['#e0707c', '#5a9fc8', '#ecc04c', '#74b07c', '#a88ccc', '#e8935a'], CAP = ['#f080a8', '#f0c040', '#6ab8e8', '#80c870', '#c090dc', '#f09050'];
export function gachaNew(seed = 0) {
  const { c, R } = kit(16, 33);
  for (let t = 0; t < 2; t++) for (let i = 0; i < 2; i++) {
    const a = i * 8, y = t * 15 + 1, col = BODY[(seed * 2 + i + t * 3) % 6], D = dk(col);
    R(a, y, 8, 15, D); R(a + 1, y + 1, 6, 13, col);
    R(a + 1, y + 1, 6, 7, '#e2f1f6'); // とうめいの ケース
    for (const [p, q, k] of [[0, 5, 0], [2, 5, 1], [4, 5, 2], [1, 3, 3], [3, 3, 4], [0, 1, 5]]) R(a + 1 + p, y + 1 + q, 2, 2, CAP[(seed + k * 5 + i * 2 + t) % 6]);
    R(a + 5, y + 2, 1, 2, '#ffffff');
    R(a + 1, y + 9, 4, 4, FRAME); R(a + 2, y + 10, 2, 2, D); // ダイヤル
    R(a + 5, y + 10, 2, 3, D); // 出口
  }
  R(0, 31, 16, 2, '#6a7078');
  return { img: c, ox: 8, oy: 32, solid: { w: 15, h: 5 } };
}

// ---- クレーンゲーム ---- 光る 看板・明るい ガラスの 中の アームと ねこの ぬいぐるみ・ボタンの 台・とりだし口
export function craneGameNew({ frame, frameL, sign }) {
  const { c, x, R } = kit(20, 38), D = dk(frame), S = dk(sign), IN = '#5a5084';
  R(2, 0, 16, 8, S); R(1, 1, 18, 7, S); R(2, 1, 16, 6, sign); for (const a of [3, 6, 12, 15]) R(a, 2, 2, 1, FRAME); // 電球
  stamp(x, ['.ff.', 'f..f', 'f..f'], 8, 3, { f: frame });
  R(0, 7, 20, 31, D); R(1, 8, 18, 29, frame); R(1, 8, 18, 1, frameL);
  R(2, 10, 16, 15, D); R(3, 11, 14, 13, IN); R(3, 11, 14, 1, STEEL);
  R(12, 12, 1, 3, STEEL); R(11, 15, 3, 1, '#f0c848'); R(10, 16, 1, 2, FRAME); R(14, 16, 1, 2, FRAME); // アーム
  const cat = (a, y, k) => stamp(x, ['k...k', 'kkkkk', 'kekek', 'kkkkk'], a, y, { k, e: '#4a342a' });
  cat(6, 20, FRAME); cat(12, 20, '#f0c848'); cat(9, 17, '#f4a0b8');
  R(3, 19, 2, 5, '#3e3660'); R(5, 17, 1, 7, GLASS); R(4, 13, 1, 3, '#8a82b4'); R(5, 13, 1, 1, '#8a82b4');
  R(0, 25, 20, 4, '#8a9098'); R(1, 26, 18, 2, '#e4e8ec'); R(4, 26, 2, 1, '#e05a5a'); R(8, 26, 2, 1, '#4a98d8'); R(14, 26, 2, 2, '#6a7078'); // ボタン・お金を 入れる 口
  R(3, 30, 7, 6, D); R(4, 31, 5, 4, '#4a3c50'); R(4, 31, 5, 1, frameL);
  stamp(x, ['.s.', 'sss', '.s.'], 13, 31, { s: sign });
  return { img: c, ox: 10, oy: 37, solid: { w: 16, h: 6 }, light: { dy: -30, r: 22 } };
}

// ---- 自販機（高さ 183cm → 33ドット） ---- 飲みもの 3だん・ボタン・お金を 入れる ところ・とりだし口
export function vendingNew() {
  const { c, R } = kit(20, 34), RED = '#d8574a';
  round(R, 0, 0, 20, 33, RED); R(2, 32, 16, 2, '#6a5a5a');
  R(2, 2, 16, 18, dk(RED)); R(3, 3, 14, 16, '#e6f2f6');
  const C = [['#4a90c8', '#4a90c8', '#6ab070', '#f0c040'], ['#e8935a', '#8a5a3c', '#8a5a3c', '#e07080'], ['#f0c040', '#6ab070', '#a88ccc', '#4a90c8']];
  C.forEach((row, r) => { const y = 3 + r * 5; row.forEach((col, i) => { const a = 4 + i * 3 + (i > 1 ? 1 : 0), can = (r + i) % 3 === 0; R(a, y + (can ? 1 : 0), 2, can ? 3 : 4, col); R(a, y + (can ? 2 : 1), 2, 1, FRAME); }); R(3, y + 4, 14, 1, r === 2 ? '#f0907c' : STEEL); });
  R(3, 22, 5, 3, FRAME); R(4, 23, 3, 1, '#58a8c8'); R(12, 21, 5, 5, STEEL); R(13, 22, 1, 3, '#4e525c'); R(15, 22, 1, 1, '#6ab070');
  R(3, 27, 14, 4, dk(RED)); R(4, 28, 12, 2, '#5a4a50'); R(4, 28, 12, 1, '#8a7a80');
  return { img: c, ox: 10, oy: 33, solid: { w: 14, h: 6 }, light: { dy: -14, r: 18 } };
}

// ---- ポスト（高さ 約130cm → 24ドット） ---- 口・〒・台
export function mailboxNew() {
  const { c, x, R } = kit(14, 25), RED = '#d8483c';
  R(4, 17, 6, 7, '#6a7078'); R(5, 17, 4, 7, STEEL); R(2, 23, 10, 2, '#6a7078');
  round(R, 0, 1, 14, 17, RED); R(1, 0, 12, 2, dk(RED)); R(2, 1, 10, 1, '#ec8070');
  R(2, 3, 10, 3, dk(RED)); R(3, 4, 8, 1, '#4a1c1a');
  stamp(x, ['wwwww', '.....', 'wwwww', '..w..', '..w..'], 5, 8, { w: FRAME }); R(2, 15, 10, 1, shade(RED, -0.2));
  return { img: c, ox: 7, oy: 24, solid: { w: 6, h: 4 } };
}

// ---- 自転車（長さ 約175cm → 32ドット） ---- 前かごの ある ふつうの 自転車
export function bicycleNew() {
  const { c, x, R } = kit(33, 21), T = '#4e525c', F = '#4a90b8';
  const ring = ['...ttttt...', '..t.....t..', '.t...s...t.', 't....s....t', 't....s....t', 't.ssshsss.t', 't....s....t', 't....s....t', '.t...s...t.', '..t.....t..', '...ttttt...'];
  for (const a of [0, 21]) stamp(x, ring, a, 10, { t: T, s: STEEL, h: T });
  const L = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 2, 1, F); };
  L(5, 15, 13, 16); L(5, 15, 10, 9); L(10, 6, 13, 16); L(13, 16, 22, 8); L(12, 11, 22, 6); L(22, 4, 26, 15);
  R(13, 15, 3, 3, T); R(12, 18, 3, 1, T); // ペダル
  R(7, 4, 7, 2, '#7a5238'); R(7, 3, 3, 1, '#7a5238'); R(10, 6, 2, 2, STEEL); // サドル
  R(19, 2, 5, 1, T); R(18, 3, 2, 1, T); R(22, 2, 2, 3, STEEL);
  R(25, 2, 8, 7, '#8a6a48'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) R(26 + i * 2, 3 + j * 3, 1, 2, WOOD_L); R(25, 2, 8, 1, WOOD_L); // かご
  R(2, 8, 8, 1, T); // 荷台
  return { img: c, ox: 16, oy: 20, solid: { w: 18, h: 4 } };
}

// ---- バス停（高さ 約220cm → 40ドット） ---- 丸い 板に バスの しるし・時刻表
export function busStopNew() {
  const { c, x, R } = kit(18, 41), BLUE = '#4a84b8';
  R(7, 15, 4, 23, dk(STEEL)); R(8, 15, 2, 23, STEEL);
  x.fillStyle = dk(BLUE); fillCircle(x, 9, 8, 8); x.fillStyle = BLUE; fillCircle(x, 9, 8, 7);
  stamp(x, ['.wwwwwwww.', '.wbbwwbbw.', '.wbbwwbbw.', '.wwwwwwww.', '.wywwwwyw.', '..kk..kk..'], 4, 6, { w: FRAME, b: BLUE, y: '#f0c040', k: '#33475f' });
  R(2, 19, 14, 13, dk(STEEL)); R(3, 20, 12, 11, FRAME); R(3, 20, 12, 3, BLUE);
  for (const [y, n] of [[24, 9], [26, 7], [28, 9]]) { R(4, y, 2, 1, '#d8705a'); R(7, y, n - 2, 1, '#9aa0a8'); }
  R(3, 37, 12, 4, '#8e8a82'); R(4, 38, 10, 2, '#c4beb2');
  return { img: c, ox: 9, oy: 40, solid: { w: 6, h: 3 } };
}

// ---- 街灯 ---- 四角い ランプの 灯り（街の どこにでも 合う 形）
export function streetLampNew() {
  const { c, x, R } = kit(15, 50), D = '#3e4a58';
  stamp(x, ['......ooo......', '.....opppo.....', '...ooopppooo...', '..opppppppppo..', '.ooooooooooooo.', '..oyyyyoyyyyo..', '..oyylyoyylyo..', '..oyylyoyylyo..', '...oyyyoyyyo...', '...oyyyoyyyo...', '...ooooooooo...', '.....opppo.....', '......opo......'], 0, 0, { o: D, p: POLE, y: '#f8e49c', l: '#fff8dc' });
  R(6, 13, 3, 33, D); R(7, 13, 1, 33, POLE); R(5, 24, 5, 3, D); R(6, 25, 3, 1, POLE); R(5, 40, 5, 6, D); R(6, 41, 3, 5, POLE); R(3, 46, 9, 4, D); R(4, 47, 7, 2, POLE);
  return { img: c, ox: 7, oy: 49, solid: { w: 6, h: 4 }, light: { dy: -42, r: 40 } };
}

// ---- 公園の 時計 ----
export function clockPoleNew() {
  const { c, x, R } = kit(20, 50), D = '#3e5a4c', G = '#5f8a74';
  R(8, 18, 4, 28, D); R(9, 18, 2, 28, G); R(5, 45, 10, 5, D); R(6, 46, 8, 3, G); R(7, 30, 6, 3, D); R(8, 31, 4, 1, G);
  x.fillStyle = D; fillCircle(x, 10, 9, 9); x.fillStyle = G; fillCircle(x, 10, 9, 8); x.fillStyle = FRAME; fillCircle(x, 10, 9, 7);
  for (const [a, b] of [[10, 3], [10, 15], [4, 9], [16, 9]]) R(a, b, 1, 1, D);
  R(10, 5, 1, 5, '#4a342a'); R(10, 9, 4, 1, '#4a342a');
  return { img: c, ox: 10, oy: 49, solid: { w: 8, h: 4 } };
}

// ---- 店の 前の 電気の 看板（よる） ---- 足つきの 箱。グラスの しるしが 光る
export function standSignNew(neon) {
  const { c, x, R } = kit(14, 22), D = dk(neon);
  R(2, 18, 2, 4, '#4a4058'); R(10, 18, 2, 4, '#4a4058');
  round(R, 0, 0, 14, 19, neon); R(2, 2, 10, 15, '#2e2244');
  stamp(x, ['nnnnnnn', '.nwwwn.', '..nwn..', '...n...', '...n...', '.nnnnn.'], 3, 4, { n: neon, w: FRAME }); R(4, 12, 6, 1, neon); R(5, 14, 4, 1, D);
  return { img: c, ox: 7, oy: 21, solid: { w: 10, h: 3 }, light: { dy: -12, r: 14 } };
}

// ---- 参道の ちょうちん ---- 小さな 屋根の 下に 2つ
export function chochinNew() {
  const { c, x, R } = kit(26, 42), W = '#8a5a3c', D = dk(W);
  R(11, 5, 4, 34, D); R(12, 5, 2, 34, W);
  stamp(x, ['...........oooo...........', '........ooottttooo........', '.....oootttttttttooo......'.padEnd(26, '.'), '..ooottttttttttttttttooo..', 'oottttttttttttttttttttttoo', 'oooooooooooooooooooooooooo'], 0, 0, { o: '#30353e', t: '#59606c' });
  R(3, 8, 20, 2, D); R(4, 8, 18, 1, W);
  for (const q of [6, 19]) { const C = '#e0503e', E = dk(C), g = q - 4; R(g + 2, 10, 5, 1, '#4a4048'); R(g + 1, 11, 7, 13, E); R(g, 13, 9, 9, E); R(g + 2, 11, 5, 13, C); R(g + 1, 13, 7, 9, C); for (const y of [14, 17, 20]) R(g + 1, y, 7, 1, shade(C, -0.18)); R(g + 2, 24, 5, 1, '#4a4048'); R(q, 25, 1, 2, '#d8b048'); }
  R(7, 38, 12, 4, '#8e8a82'); R(8, 39, 10, 2, '#c4beb2');
  return { img: c, ox: 13, oy: 41, solid: { w: 6, h: 4 }, light: { dy: -25, r: 26 } };
}

// ---- 石の 灯ろう ---- 上から 宝珠・笠（はしが そる）・火袋・中台・竿・基礎
export function tourouNew() {
  const { c, x } = kit(18, 34);
  stamp(x, ['.......oooo.......', '......osssso......', '.......osso.......', '.....oossssoo.....', '...oossssssssoo...', 'oo.osssssssssso.oo', 'osossssssssssssoso', 'osssssssssssssssso', '.oooooooooooooooo.', '....oddddddddo....', '....oddyyyyddo....', '....odyyllyydo....', '....odyyllyydo....', '....oddyyyyddo....', '....oddddddddo....', '..oooooooooooooo..', '..osssssssssssso..', '...osssssssssso...', '....oooooooooo....', '......osssso......', '......osssso......', '......osssso......', '.....osssssso.....', '......osssso......', '......osssso......', '......osssso......', '......osssso......', '....oooooooooo....', '...osssssssssso...', '...osssssssssso...', '..oooooooooooooo..', '..osssssssssssso..', '..osssssssssssso..', '..oooooooooooooo..'], 0, 0, { o: '#7c786e', s: '#c0bcb0', d: '#aaa69a', y: '#f0d078', l: '#fff2c0' });
  return { img: c, ox: 9, oy: 33, solid: { w: 10, h: 4 } };
}

// ---- 鳥居（明神鳥居） ---- そった 笠木・島木・額・貫・くさび・柱の 根もとの 黒い 根巻
export function toriiNew() {
  const { c, R } = kit(52, 48), C = '#d4543c', D = dk(C), K = '#4a4650';
  for (const a of [10, 36]) { R(a, 8, 6, 40, D); R(a + 1, 8, 4, 40, C); R(a - 1, 41, 8, 7, '#33303a'); R(a, 42, 6, 5, K); }
  // 笠木：はしほど 上へ そる（左右 おなじ）
  for (let d = 0; d < 26; d++) { const up = d > 22 ? 4 : d > 18 ? 3 : d > 13 ? 2 : d > 7 ? 1 : 0; for (const a of [26 + d, 25 - d]) { const y = 4 - up; R(a, y, 1, 9, d === 25 ? '#33303a' : D); if (d < 25) { R(a, y, 1, 4, '#33303a'); R(a, y + 1, 1, 2, K); R(a, y + 4, 1, 4, C); } } }
  R(5, 18, 42, 6, D); R(6, 19, 40, 4, C); for (const a of [8, 16, 34, 42]) R(a, 17, 2, 3, D); // 貫と くさび
  R(22, 11, 8, 9, '#6a4a20'); R(23, 12, 6, 7, '#e0bc60'); R(25, 13, 2, 5, '#6a4a20'); // 額
  return { img: c, ox: 26, oy: 47, solid: null };
}
