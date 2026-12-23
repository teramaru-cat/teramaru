// あきはばら（3-3）の 絵：ゲームセンターの 前の クレーンゲームの 台・アニメの 店の 前の ガチャガチャ・カプセル
// 大きさは 現実に あわせる（1ドット 約5.5cm）。ベタ塗り・ふちは 1ドット（INK）。
import { makeCanvas, fillEllipse, shade } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { pen, outline } from './zoo.js';

const INK = '#2a1d17';
const WHITE = '#f6f2ea';
// ぬいぐるみ・カプセルの 色
const TOY = ['#f080a8', '#f0c040', '#7ac8f0', '#8ad070', '#f6f2ea', '#c890e0'];

// 四角を ふち（INK）つきで
function boxer(x) {
  const R = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(px, py, w, h); };
  const B = (px, py, w, h, c) => { R(px, py, w, h, INK); R(px + 1, py + 1, w - 2, h - 2, c); };
  return [R, B];
}

// クレーンゲームの 台の 色（地図の art の 名前 → わく・わくの 明るい 色・看板）。台の 絵と クレーンゲームの 画面で 同じ 色
export const CRANE_COLORS = {
  craneGame: { frame: '#e04a6a', frameL: '#f080a0', sign: '#f8e070' },
  craneGameB: { frame: '#3a9ad8', frameL: '#7ac8f0', sign: '#f8a0c8' },
  craneGameC: { frame: '#e8a020', frameL: '#f8d060', sign: '#f06050' },
};

// クレーンゲームの 台（高さ 約190cm・はば 約90cm → 34×18）：
// 上に 光る 看板、ガラスの 中に つり下がった アームと ぬいぐるみの 山、手前に ボタンの 台、下に とりだし口。
// o.frame：わくの 色  o.sign：看板の 色  o.glass：ガラスの 中
export function craneGameProp(o = {}) {
  const frame = o.frame ?? '#e04a6a';
  const frameL = o.frameL ?? '#f080a0';
  const sign = o.sign ?? '#f8e070';
  const glass = o.glass ?? '#3a3050';
  const [c, x] = makeCanvas(18, 36);
  const [R, B] = boxer(x);
  // 看板（上が まるい。まん中に アームの しるし、まわりに 電球）
  B(1, 0, 16, 7, sign);
  x.clearRect(1, 0, 1, 1); x.clearRect(16, 0, 1, 1);
  R(2, 1, 1, 1, INK); R(15, 1, 1, 1, INK);
  for (const bx of [3, 6, 9, 12]) R(bx + 1, 1, 1, 1, WHITE); // 電球
  R(8, 3, 2, 1, frame); R(7, 4, 1, 2, frame); R(10, 4, 1, 2, frame); // アームの しるし
  // ガラスの はこ（わく）。中は うす暗く、ぬいぐるみが あかるく 見える（クレーンゲームの 画面と 同じ 色）
  B(0, 6, 18, 18, frame);
  R(1, 7, 16, 1, frameL);
  R(2, 8, 14, 14, INK);
  R(3, 8, 12, 13, glass);
  R(3, 8, 12, 1, '#9a9aa8'); // レール
  // アーム（まん中より 少し 右に つり下がる）：ワイヤー・黄色い 頭・ひらいた つめ
  R(11, 9, 1, 3, '#c8c8d0');
  R(10, 12, 3, 1, '#e8c040');
  R(9, 13, 1, 2, '#d8d8e0'); R(13, 13, 1, 2, '#d8d8e0');
  // ぬいぐるみの 山（ねこの 顔：耳つき。色ちがい）
  const plush = (px, py, col) => { R(px, py + 1, 5, 3, col); R(px, py, 1, 1, col); R(px + 4, py, 1, 1, col); R(px + 1, py + 2, 1, 1, INK); R(px + 3, py + 2, 1, 1, INK); };
  R(3, 20, 12, 1, '#5a5080'); // 床
  plush(7, 17, TOY[4]); plush(10, 17, TOY[1]); plush(9, 14, TOY[0]);
  // とりだし口の しきり（左の すみ。とうめいな いた）
  R(3, 15, 3, 5, '#1a1424'); R(6, 13, 1, 7, '#c8c8d8');
  // ガラスの ひかり
  R(4, 9, 1, 3, '#8a80b0'); R(5, 9, 1, 1, '#8a80b0');
  // ボタンの 台（手前に 出る）
  B(0, 23, 18, 4, '#d8d8e0');
  R(4, 24, 2, 2, '#e04040'); R(8, 24, 2, 2, '#3a8ad0'); R(13, 24, 2, 1, INK); // ボタン 2つと お金を 入れる 口
  // 下の はこ：とりだし口（左）と もよう
  B(1, 26, 16, 10, frame);
  B(3, 28, 6, 5, '#3a2a34');
  R(4, 29, 4, 1, frameL); // とりだし口の ふた
  R(11, 28, 4, 1, frameL); R(11, 30, 4, 1, frameL); R(11, 32, 4, 1, frameL); // しま
  return { img: c, ox: 9, oy: 35, solid: { w: 16, h: 6 }, light: { dy: -30, r: 22 } };
}

// ガチャガチャ（1だい はば 約45cm・2だん で 高さ 約170cm）：2れつ × 2だん の 4だいを 1つの かたまりに（16×31）。
// 上は とうめいな まどに カプセル（2色の まる）、まん中に しなものの 絵の カード、下に まわす ハンドルと カプセルの 出口。
// o.frame：わくの 色（だい ごとに ちがう 色でも）  o.seed：カードと カプセルの 色の ならび
export function gachaProp(o = {}) {
  const frames = o.frames ?? ['#f6f2ea'];
  const seed = o.seed ?? 0;
  const [c, x] = makeCanvas(16, 31);
  const [R, B] = boxer(x);
  let k = seed;
  for (let tier = 0; tier < 2; tier++) for (let col = 0; col < 2; col++) {
    const fx = col * 8, fy = tier * 15;
    const fr = frames[(col + tier * 2 + seed) % frames.length];
    B(fx, fy, 9, 16, fr);
    // 大きな とうめいの まどに カプセルが いっぱい（2色の まる）
    R(fx + 1, fy + 1, 7, 8, INK);
    R(fx + 2, fy + 2, 5, 6, '#d8eef6');
    for (const [cx, cy] of [[2, 6], [4, 6], [6, 6], [3, 4], [5, 4], [2, 2], [4, 2]]) {
      const a = TOY[(k++) % TOY.length];
      R(fx + cx, fy + cy, cx === 6 ? 1 : 2, 1, a === WHITE ? '#f0c040' : a); R(fx + cx, fy + cy + 1, cx === 6 ? 1 : 2, 1, WHITE);
    }
    R(fx + 6, fy + 2, 1, 2, WHITE); // まどの ひかり
    // しなものの カード（細い 色の 帯）
    const card = TOY[(seed + col * 3 + tier) % TOY.length];
    R(fx + 2, fy + 9, 5, 1, card === WHITE ? '#f080a8' : card);
    // まわす ハンドル（銀の 大きな まる）と カプセルの 出口
    R(fx + 2, fy + 10, 3, 3, '#9aa0a8'); R(fx + 3, fy + 11, 1, 1, WHITE);
    R(fx + 6, fy + 11, 2, 3, INK);
  }
  return { img: c, ox: 8, oy: 30, solid: { w: 15, h: 5 } };
}

// カプセル（出る ときの 絵。上が 色・下が とうめい）
export function capsuleSprite(col = TOY[0]) {
  const [c, x] = makeCanvas(6, 6);
  const [R] = boxer(x);
  R(1, 0, 4, 6, INK); R(0, 1, 6, 4, INK);
  R(1, 1, 4, 2, col); R(1, 3, 4, 2, '#d8eef6'); R(2, 1, 1, 1, WHITE);
  return c;
}

// ---- 電気街の 高い ビル（tower。ラジオ会館のような：かべ いっぱいに 縦長の 看板。上に 大きな 看板） ----
// 縦長の 看板の ことば（店の なまえ では ない ふつうの ことば）と 色（地・字）
const TATE = [
  ['ゲーム', '#e03a3a', '#ffffff'], ['トレカ', '#f0c020', '#2a1d17'], ['ホビー', '#3a8ad0', '#ffffff'], ['アニメ', '#f080a8', '#ffffff'],
  ['プラモ', '#40a860', '#ffffff'], ['カード', '#ffffff', '#e03a3a'], ['DVD', '#2a2a40', '#f0c020'], ['パーツ', '#f08a30', '#ffffff'],
  ['PC', '#ffffff', '#2a5a9a'], ['ドール', '#c890e0', '#ffffff'], ['でんき', '#e03a3a', '#f0c020'], ['フィギュア', '#2a2a40', '#ffffff'],
];
// ビル ごとの 上の 看板：girl（アニメの 女の子の 大きな 絵）| robo（ロボットの 大きな 絵）| name（店の 名前を 大きく）
const TOWER_TOP = { denki: 'name', pc: 'name', anime: 'girl', figure: 'robo' };

// 縦長の 看板 1まい（はば 10。字は 上から 1字ずつ）
function tateSign(x, sx, sy, k, maxH) {
  const [word, bg, fg] = TATE[k % TATE.length];
  const chars = [...(word.length > 3 && !/^[A-Z]+$/.test(word) ? word.slice(0, 4) : word)];
  const latin = /^[A-Z]+$/.test(word);
  const n = Math.min(chars.length, Math.floor((maxH - 4) / 8));
  const h = n * 8 + 4;
  x.fillStyle = INK; x.fillRect(sx, sy, 10, h);
  x.fillStyle = bg; x.fillRect(sx + 1, sy + 1, 8, h - 2);
  for (let i = 0; i < n; i++) drawText(x, chars[i], sx + 1 + (latin ? 1 : 0), sy + 2 + i * 8, { font: 'small', color: fg });
  return h;
}

// アニメの 女の子（どこかの 作品では ない）：大きな 目・ピンクの 髪・ねこみみ。w×h の 中に
function girlArt(x, bx, by, w, h, hair = '#f070a0') {
  const cx = bx + w / 2, cy = by + h * 0.58, r = Math.min(w, h) * 0.36;
  x.fillStyle = hair;
  fillEllipse(x, cx, cy - r * 0.1, r * 1.15, r * 1.1);
  x.fillRect(Math.round(cx - r * 1.15), Math.round(cy), Math.round(r * 0.45), Math.round(h * 0.42)); // かみ（よこ）
  x.fillRect(Math.round(cx + r * 0.7), Math.round(cy), Math.round(r * 0.45), Math.round(h * 0.42));
  // ねこみみ
  const eh = Math.max(3, Math.round(r * 0.45));
  for (const sd of [-1, 1]) for (let i = 0; i < eh; i++) x.fillRect(Math.round(cx + sd * r * 0.7 - (sd < 0 ? i : 0)), Math.round(cy - r * 1.0 - eh + i), Math.max(1, i), 1);
  x.fillStyle = '#f8dcc4';
  fillEllipse(x, cx, cy + r * 0.12, r * 0.85, r * 0.8);
  x.fillStyle = hair; // まえがみ
  x.fillRect(Math.round(cx - r * 0.85), Math.round(cy - r * 0.75), Math.round(r * 1.7), Math.round(r * 0.4));
  // 大きな 目（ひとみ・光）。大きさは 顔に あわせる
  const ew = Math.max(3, Math.round(r * 0.42)), ehh = Math.max(4, Math.round(r * 0.55));
  for (const sd of [-1, 1]) {
    const ex = Math.round(cx + sd * r * 0.4 - ew / 2), ey = Math.round(cy - r * 0.15);
    x.fillStyle = INK; x.fillRect(ex, ey, ew, ehh);
    x.fillStyle = '#5a8ae0'; x.fillRect(ex + 1, ey + 1, ew - 2, ehh - 2);
    x.fillStyle = '#ffffff'; x.fillRect(ex + 1, ey + 1, 1, 1);
    x.fillStyle = '#f4a0a8'; x.fillRect(ex + (sd < 0 ? -1 : 1), ey + ehh + 1, ew, 1); // ほっぺ
  }
  x.fillStyle = '#c04a5a'; x.fillRect(Math.round(cx - 1), Math.round(cy + r * 0.5), 2, 1); // 口
}

// ロボットの 大きな 絵（どこかの 作品では ない）：白い 頭・黄色い つの・緑の 目
function roboArt(x, bx, by, w, h) {
  const cx = Math.round(bx + w / 2), top = Math.round(by + h - 16);
  x.fillStyle = '#e8a020'; // つの（V）
  for (let i = 0; i < 5; i++) { x.fillRect(cx - 2 - i * 2, top - 1 - i, 2, 1); x.fillRect(cx + i * 2, top - 1 - i, 2, 1); }
  x.fillStyle = '#e8ecf0'; x.fillRect(cx - 7, top, 14, 14);
  x.fillStyle = '#3a5a9a'; x.fillRect(cx - 7, top, 14, 3); x.fillRect(cx - 9, top + 4, 2, 8); x.fillRect(cx + 7, top + 4, 2, 8);
  x.fillStyle = INK; x.fillRect(cx - 6, top + 5, 12, 3);
  x.fillStyle = '#60f0a0'; x.fillRect(cx - 5, top + 6, 4, 1); x.fillRect(cx + 1, top + 6, 4, 1); // 目
  x.fillStyle = '#c83a3a'; x.fillRect(cx - 2, top + 10, 4, 3); // あご
}

// tower の ビル。label は 店の 名前（i18n）
export function drawTower(x, b, label, TILE = 16) {
  const px = b.c * TILE, py = b.r * TILE, w = b.w * TILE, h = b.h * TILE;
  x.fillStyle = 'rgba(40,30,20,0.22)'; x.fillRect(px + 2, py + h, w, 3); // 影
  // かべ と 屋上の ふち
  x.fillStyle = b.wall; x.fillRect(px, py, w, h);
  x.fillStyle = shade(b.wall, -0.15); x.fillRect(px, py, 1, h); x.fillRect(px + w - 1, py, 1, h);
  x.fillStyle = shade(b.roof, -0.2); x.fillRect(px, py, w, 4);
  x.fillStyle = b.roof; x.fillRect(px, py, w, 3);
  // かべの 窓（看板の あいだに 見える。たての ならび）
  x.fillStyle = shade(b.wall, -0.35);
  for (let yy = py + 8; yy < py + h - 30; yy += 6) x.fillRect(px + 3, yy, w - 6, 2);
  // 上の 大きな 看板（屋上から つき出る）
  const top = TOWER_TOP[b.sign] ?? 'name';
  const bh = 24, bw = w - 12, bx = px + 6, by = py + 4;
  x.fillStyle = INK; x.fillRect(bx, by, bw, bh);
  x.fillStyle = '#ffffff'; x.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
  if (top === 'girl' || top === 'robo') {
    x.fillStyle = top === 'girl' ? '#fff0a0' : '#a8d8f8'; x.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
    x.save(); x.beginPath(); x.rect(bx + 2, by + 2, bw - 4, bh - 4); x.clip();
    // 絵は 看板の 右がわ、左に 店の 名前
    const aw = 34;
    if (top === 'girl') girlArt(x, bx + bw - aw - 2, by + 1, aw, bh + 2);
    else roboArt(x, bx + bw - aw - 2, by + 2, aw, bh);
    x.restore();
    const tw = textWidth(label, 'small', 2);
    drawText(x, label, Math.round(bx + 6), by + 4, { font: 'small', scale: tw > bw - aw - 12 ? 1 : 2, color: b.roof, outline: '#ffffff' });
  } else {
    x.fillStyle = b.roof; x.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
    x.fillStyle = '#ffffff'; x.fillRect(bx + 2, by + 2, bw - 4, 2); x.fillRect(bx + 2, by + bh - 4, bw - 4, 2);
    const sc = textWidth(label, 'small', 2) <= bw - 8 ? 2 : 1;
    drawText(x, label, Math.round(bx + bw / 2), by + Math.round(bh / 2 - sc * 4), { font: 'small', scale: sc, color: '#ffffff', outline: INK, align: 'center' });
  }
  // 縦長の 看板（かべ いっぱいに よこに ならぶ。長さは いろいろ）
  const sy = by + bh + 2, maxH = py + h - 30 - sy;
  const n = Math.floor((w - 4) / 12);
  const x0 = px + Math.floor((w - n * 12 + 2) / 2);
  const seed = { denki: 0, pc: 3, anime: 6, figure: 9 }[b.sign] ?? 0;
  for (let i = 0; i < n; i++) tateSign(x, x0 + i * 12, sy + (i % 3 === 1 ? 2 : 0), seed + i * 5, maxH - 2 - (i % 2 ? 8 : 0));
  // 1かい：店の 名前の よこ長の 看板・あかるい ガラスの 店先・入り口
  const storeY = py + h - 28;
  x.fillStyle = INK; x.fillRect(px + 2, storeY, w - 4, 11);
  x.fillStyle = b.awning; x.fillRect(px + 3, storeY + 1, w - 6, 9);
  drawText(x, label, Math.round(px + w / 2), storeY + 2, { font: 'small', color: '#ffffff', align: 'center' });
  x.fillStyle = shade(b.wall, -0.45); x.fillRect(px + 4, storeY + 12, w - 8, 16);
  x.fillStyle = '#fff4c8'; x.fillRect(px + 5, storeY + 13, w - 10, 15);
  // 店の 中の しなもの（色の はこ）
  for (let xx = px + 7, k = seed; xx < px + w - 10; xx += 5, k++) { x.fillStyle = TOY[k % TOY.length] === WHITE ? '#e03a3a' : TOY[k % TOY.length]; x.fillRect(xx, storeY + 15 + (k % 2) * 4, 3, 3); }
  const dx = px + Math.floor(w / 2) - 6;
  x.fillStyle = INK; x.fillRect(dx - 1, py + h - 15, 14, 15);
  x.fillStyle = '#c8e8f4'; x.fillRect(dx, py + h - 14, 12, 14);
  x.fillStyle = INK; x.fillRect(dx + 6, py + h - 14, 1, 14);
}

// ---- 店番の ロボット（ロボットの 店の 前。二足歩行・高さ 約143cm → 26ドット・正面むき）----
// あきはばらの ロボットの 店に ある 二足歩行ロボットを もとに した、シンプルな 形の オリジナル。
// アンテナ・横長の 黒い まどに 四角い 目・耳・肩の ある 白い 体（むねの まどに ピンクの ランプと 黄色い ボタン）・
// 肩から たれる グレーの うでに 白い まるい 手・グレーの 足に こい 足先。
// 形は なめらかな 線（四角の 角を けずると ふちが 階段に なって デコボコに 見える）。左右対称。左右の 足は いつも はなす。
// 1つの 描きかた（街の ドット座標）を 街（S=1）・かまって（S=3）・てらまりんぐ（足と 体を べつに）で 使う（どの 大きさも 同じ デザイン）。
// まん中は x=7（はば 14）。足は 列 3〜4 と 9〜10（てらまりんぐの 足の x は (4-7)×6 = ±18）。
// o.step：足ぶみで 左足を 上げる、o.happy：目を ^ に、o.noLegs／o.legOnly：てらまりんぐ用
const ROBO = { W: '#eef2f6', M: '#c2cad2', SL: '#5a6a7a', D: '#4a5560', GL: '#1e2a36', EYE: '#5ad8f0', P: '#f6a0c0', Y: '#f0c040' };
const ROBO_W = 14, ROBO_H = 26, ROBO_LEG = 4;
// だ円の 点
const OV = (cx, cy, rx, ry) => Array.from({ length: 16 }, (_, i) => [cx + rx * Math.cos(i * Math.PI / 8), cy + ry * Math.sin(i * Math.PI / 8)]);
function drawRobo({ R, F }, o) {
  const C = ROBO;
  if (!o.noLegs) {
    const up = o.step ? 1 : 0, ex = o.legOnly ? 3 : 0; // 足の 上の はしは 体の 中（体を あとから 描いて かくす）
    R(3, 16 - up - ex, 2, 9 + ex, C.M); R(3, 21.5 - up, 2, 1, C.D); F(OV(3.5, 25 - up, 1.7, 1), C.SL); // 左足（ひざ）
    R(9, 16, 2, 9, C.M); R(9, 21.5, 2, 1, C.D); F(OV(10.5, 25, 1.7, 1), C.SL); // 右足
  }
  if (o.legOnly) return;
  R(6.5, 0.5, 1, 2, C.D); F(OV(7, 0.8, 1, 0.8), C.EYE); // アンテナ
  R(1, 5, 1, 3, C.M); R(12, 5, 1, 3, C.M); // 耳
  F(OV(7, 6, 5, 3.9), C.W); // 頭
  R(3, 4.5, 8, 3.5, C.GL); // まど
  for (const ex of [4, 8]) {
    if (o.happy) { R(ex, 6.5, 1, 1, C.EYE); R(ex + 0.5, 5.5, 1, 1, C.EYE); R(ex + 1, 6.5, 1, 1, C.EYE); }
    else R(ex, 5.5, 2, 2, C.EYE); // 目
  }
  R(6, 9.5, 2, 1.5, C.M); // 首
  // うで（足と 同じ グレーの まっすぐな 1本に 白い まるい 手）。上の はしは 体の 肩の 下に 入れて つなぐ
  for (const ax of [2.2, 11.8]) { R(ax - 0.85, 11.5, 1.7, 5.9, C.M); F(OV(ax, 17.8, 1.15, 1), C.W); }
  // 体：上に 肩（うでの 上まで はり出す）・下は まるく すぼまる
  const L = [[7, 10.3], [9.6, 10.4], [11.6, 10.9], [12.7, 12], [12.3, 13], [10.2, 14.2], [9.9, 16.6], [8.8, 18.3], [7, 18.7]];
  F([...L, ...L.slice(1, -1).reverse().map(([x, y]) => [14 - x, y])], C.W);
  R(5, 12, 4, 3, C.GL); R(6, 13, 2, 1, C.P); // むねの まど
  R(5, 16, 1, 1, C.Y); R(8, 16, 1, 1, C.Y); // ボタン
}
function roboRender(S, o) {
  const [c, x] = makeCanvas(Math.round(ROBO_W * S) + 2, Math.round(ROBO_H * S) + 2);
  drawRobo(pen(x, S), o);
  if (!o.step) mirrorLeft(c); // 左右対称（曲線の ぬりで 1ドット ずれるのを 左半分に そろえる。足ぶみの コマは のぞく）
  return outline(c);
}
// 左半分を 右へ うつす
function mirrorLeft(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W >> 1; x++) {
    const a = (y * W + x) * 4, b = (y * W + (W - 1 - x)) * 4;
    for (let i = 0; i < 4; i++) d[b + i] = d[a + i];
  }
  g.putImageData(img, 0, 0);
}
// 街：[立ち, 足ぶみ]
export const makeRobo = () => [roboRender(1, {}), roboRender(1, { step: true })];
// かまって：[ふだん, なでなで（目を ^ に）]
export const makeRoboHD = () => [roboRender(3, {}), roboRender(3, { happy: true })].map((c) => Object.assign(c, { hd: true }));

// てらまりんぐ画面：街の 1ドットが 4ピクセル（半分の こまかさ S=2 で 作って 2倍。地面を ringDrop で 下げて、頭の てっぺんが 時計より 下に くる）。足は 1本ずつ（足ぶみで 上がる）
const RU = 2;
const roboRing = {};
// 1本の 足（x：画面の 足の まん中、y：地面、lift：上げた 高さ）。左足の 絵を 左右 どちらにも 使う
export function drawRoboLeg(ctx, leg, x, y, lift) {
  if (lift > 0.5) { ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.fillRect(Math.round(x / 2) * 2 - 12, Math.round(y / 2) * 2 - 2, 24, 4); }
  const img = roboRing.leg ??= (() => {
    const [c, g] = makeCanvas(ROBO_W * RU + 2, ROBO_H * RU + 2);
    drawRobo(pen(g, RU), { legOnly: true });
    g.clearRect(Math.round(7 * RU) + 1, 0, c.width, c.height); // 左足だけ のこす
    return outline(c);
  })();
  const fy = y - lift;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x / 2) * 2, 0);
  if ((leg.x ?? 0) > 0) ctx.scale(-1, 1); // 右足は 左足の 絵を はんてん
  ctx.drawImage(img, -Math.round(ROBO_LEG * RU + 1) * 2, (Math.round(fy / 2) - Math.round(ROBO_H * RU + 1)) * 2, img.width * 2, img.height * 2);
  ctx.restore();
}
// 体（cx：画面の まん中、gy：地面）
export function drawRoboBody(ctx, cx, gy) {
  const img = roboRing.body ??= roboRender(RU, { noLegs: true });
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, (Math.round(cx / 2) - Math.round(7 * RU + 1)) * 2, (Math.round(gy / 2) - Math.round(ROBO_H * RU + 1)) * 2, img.width * 2, img.height * 2);
  ctx.restore();
}
