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
export const TATE = [
  ['ゲーム', '#e03a3a', '#ffffff'], ['トレカ', '#f0c020', '#2a1d17'], ['ホビー', '#3a8ad0', '#ffffff'], ['アニメ', '#f080a8', '#ffffff'],
  ['プラモ', '#40a860', '#ffffff'], ['カード', '#ffffff', '#e03a3a'], ['DVD', '#2a2a40', '#f0c020'], ['パーツ', '#f08a30', '#ffffff'],
  ['PC', '#ffffff', '#2a5a9a'], ['ドール', '#c890e0', '#ffffff'], ['でんき', '#e03a3a', '#f0c020'], ['CD', '#2a2a40', '#ffffff'],
];
// ビル ごとの 上の 看板：girl（アニメの 女の子の 大きな 絵）| robo（ロボットの 大きな 絵）| name（店の 名前を 大きく）
const TOWER_TOP = { denki: 'name', pc: 'name', anime: 'girl', figure: 'robo' };

// 縦長の 看板 1まい（はば 10。字は 上から 1字ずつ）。はいる 字の 数より 長い ことばは つかわず、つぎの ことばに する（とちゅうで 切らない）
function tateSign(x, sx, sy, k, maxH) {
  const cap = Math.floor((maxH - 4) / 8);
  let j = 0;
  while (j < TATE.length && [...TATE[(k + j) % TATE.length][0]].length > cap) j++;
  if (j === TATE.length) return 0;
  const [word, bg, fg] = TATE[(k + j) % TATE.length];
  const chars = [...word];
  const latin = /^[A-Z]+$/.test(word);
  const n = chars.length;
  const h = n * 8 + 4;
  x.fillStyle = INK; x.fillRect(sx, sy, 10, h);
  x.fillStyle = bg; x.fillRect(sx + 1, sy + 1, 8, h - 2);
  for (let i = 0; i < n; i++) drawText(x, chars[i], sx + 1 + (latin ? 1 : 0), sy + 2 + i * 8, { font: 'small', color: fg });
  return h;
}

// アニメの 女の子（どこかの 作品では ない）：大きな 目・ピンクの 髪・ねこみみ。w×h の 中に
export function girlArt(x, bx, by, w, h, hair = '#f070a0') {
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
export function roboArt(x, bx, by, w, h) {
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
  for (let i = 0; i < n; i++) tateSign(x, x0 + i * 12, sy + (i % 3 === 1 ? 2 : 0), seed + i * 5, maxH - 2);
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

// ---- 電気街の 小さな 店（ロボット・メイドカフェ・パーツ・ジャンク・パソコン・アニメ）----
// ふつうの 店の 形（平らな 屋上・2かいの 窓・1かいの 店先）に、店ごとの 店先を 描く。label は 店の 名前（i18n）
export const AKIBA_SHOPS = ['robot', 'maidcafe', 'parts', 'junk', 'pc', 'anime'];
export function drawAkibaShop(x, b, label, TILE = 16) {
  const px = b.c * TILE, py = b.r * TILE, w = b.w * TILE, h = b.h * TILE;
  const [R, B] = boxer(x);
  R(px + 2, py + h, w, 3, 'rgba(40,30,20,0.22)'); // 影
  // かべ・屋上の ふち
  R(px, py, w, h, b.wall);
  R(px, py, 1, h, shade(b.wall, -0.15)); R(px + w - 1, py, 1, h, shade(b.wall, -0.15));
  R(px, py, w, 3, b.roof); R(px, py + 3, w, 1, shade(b.roof, -0.25));
  const storeY = py + h - 28; // 1かいの 店先（高さ 28）
  const win = (wx, wy, ww, wh, glass = '#a8d4e8') => { R(wx - 1, wy - 1, ww + 2, wh + 2, shade(b.wall, -0.4)); R(wx, wy, ww, wh, glass); R(wx + 1, wy + 1, 2, 1, '#e4f6fc'); };
  const cx = px + Math.floor(w / 2);
  const kind = b.sign;

  if (kind === 'robot') {
    // 上：こい 青の 大きな 看板（左に ロボットの 顔）・2かいは 横長の ガラス
    B(px + 4, py + 6, w - 8, 18, '#24344e');
    // 店番の ロボットと 同じ 顔（白い 頭・黒い まどに 水色の 目・アンテナ）
    R(px + 15, py + 7, 1, 2, '#c2cad2'); R(px + 14, py + 7, 3, 1, '#5ad8f0');
    B(px + 8, py + 9, 15, 13, '#eef2f6'); R(px + 7, py + 13, 1, 4, '#c2cad2'); R(px + 23, py + 13, 1, 4, '#c2cad2');
    R(px + 10, py + 12, 11, 6, '#1e2a36'); R(px + 12, py + 14, 2, 2, '#5ad8f0'); R(px + 17, py + 14, 2, 2, '#5ad8f0');
    drawText(x, label, px + 32, py + 9, { font: 'small', scale: 2, color: '#ffffff' });
    for (let wx = px + 6; wx + 14 <= px + w - 4; wx += 18) win(wx, py + 30, 14, storeY - py - 34);
    // 1かい：銀の ひさし・大きな ショーウィンドウに 小さな ロボットの ならび・自動ドア
    R(px + 2, storeY, w - 4, 4, '#9aa6b2'); R(px + 2, storeY, w - 4, 1, '#c8d2dc'); R(px + 2, storeY + 3, w - 4, 1, '#6a7682');
    B(px + 4, storeY + 6, w - 8, 22, '#cfeaf6');
    R(px + 5, storeY + 22, w - 10, 2, '#e8eef4'); // 台
    const bots = [];
    for (let bx = px + 10; bx < px + w - 12; bx += 14) if (Math.abs(bx + 3 - cx) > 12) bots.push(bx);
    bots.forEach((bx, i) => {
      const col = ['#f6f2ea', '#f0c040', '#7ac8f0', '#f080a8'][i % 4];
      R(bx + 1, storeY + 10, 1, 1, '#5a6a7a'); // アンテナ
      B(bx - 1, storeY + 11, 7, 5, col); R(bx, storeY + 12, 5, 2, '#1e2a36'); R(bx + 1, storeY + 12, 1, 1, '#5ad8f0'); R(bx + 3, storeY + 12, 1, 1, '#5ad8f0');
      B(bx, storeY + 16, 5, 5, col); R(bx + 1, storeY + 21, 1, 1, INK); R(bx + 3, storeY + 21, 1, 1, INK);
    });
    B(cx - 8, storeY + 8, 16, 20, '#b8dcec'); R(cx, storeY + 9, 1, 19, INK);
  }

  if (kind === 'maidcafe') {
    // 上：レースの ふちの 看板（りょうはしに ハート）・2かいは ピンクの カーテンの 窓
    const sw = Math.min(w - 16, textWidth(label, 'small') * 2 + 40);
    const sx = cx - Math.floor(sw / 2);
    B(sx, py + 6, sw, 18, WHITE);
    for (let xx = sx + 1; xx < sx + sw - 1; xx += 2) { R(xx, py + 7, 1, 1, '#f0a0c0'); R(xx, py + 22, 1, 1, '#f0a0c0'); }
    drawText(x, label, cx, py + 10, { font: 'small', scale: 2, color: '#e0508a', align: 'center' });
    for (const hx of [sx + 5, sx + sw - 14]) heart(x, hx, py + 11, '#f06090');
    for (let wx = px + 8; wx + 14 <= px + w - 6; wx += 20) {
      win(wx, py + 30, 14, 12, '#fff0f6');
      R(wx, py + 30, 14, 2, '#f8b8d0'); R(wx, py + 32, 3, 8, '#f8b8d0'); R(wx + 11, py + 32, 3, 8, '#f8b8d0');
    }
    // 1かい：まるい フリルの ひさし（ピンクと 白）・カーテンの まど・ハートの まどの ドア・黒板の たて看板
    R(px + 2, storeY, w - 4, 5, b.awning);
    for (let xx = px + 2; xx < px + w - 2; xx += 4) { R(xx, storeY + 5, 4, 1, b.awning); R(xx + 1, storeY + 6, 2, 1, b.awning); R(xx + 1, storeY + 2, 2, 1, WHITE); }
    R(px + 2, storeY, w - 4, 1, shade(b.awning, -0.3));
    for (const [wx, ww] of [[px + 6, cx - 14 - px - 6], [cx + 14, px + w - 6 - cx - 14]]) {
      win(wx, storeY + 10, ww, 13, '#ffe4ee');
      R(wx, storeY + 10, ww, 2, '#f8b8d0'); R(wx, storeY + 12, 3, 11, '#f8b8d0'); R(wx + ww - 3, storeY + 12, 3, 11, '#f8b8d0');
      heart(x, wx + Math.floor(ww / 2) - 3, storeY + 15, '#f080a8');
    }
    B(cx - 7, storeY + 10, 14, 18, '#f8d8e4'); R(cx - 6, storeY + 11, 12, 1, '#e890b0');
    heart(x, cx - 3, storeY + 14, '#f06090');
    R(cx + 4, storeY + 19, 1, 2, '#f0d070');
    // 黒板の たて看板（ドアの 右）
    const kx = cx + 16;
    R(kx + 1, storeY + 26, 1, 2, '#7a5236'); R(kx + 8, storeY + 26, 1, 2, '#7a5236');
    B(kx, storeY + 16, 10, 11, '#2e4a3a'); R(kx + 2, storeY + 18, 6, 1, WHITE); R(kx + 2, storeY + 20, 4, 1, WHITE); heart(x, kx + 3, storeY + 22, '#f080a8');
  }

  if (kind === 'parts' || kind === 'junk') {
    // 上：手書きの 看板（パーツは 緑、ジャンクは 黄色に 赤い 字）。2かいの 窓に 部品の はこ
    const junk = kind === 'junk';
    const sw = Math.min(w - 8, textWidth(label, 'small') * 2 + 12);
    B(cx - Math.floor(sw / 2), py + 6, sw, 18, junk ? '#f8d850' : b.awning);
    drawText(x, label, cx, py + 9, { font: 'small', scale: 2, color: junk ? '#d83030' : '#ffffff', align: 'center' });
    for (let wx = px + 6; wx + 14 <= px + w - 4; wx += 20) if (storeY - py - 34 >= 6) win(wx, py + 30, 14, storeY - py - 34, '#d8d0c0');
    // 1かい：しまの ひさし（ほかの 店と 同じ）の 下に、大きく 見える しなもの。
    for (let xx = 2; xx < w - 2; xx++) { R(px + xx, storeY, 1, 6, Math.floor(xx / 4) % 2 ? '#ffffff' : b.awning); if (xx % 2 === 0) R(px + xx, storeY + 6, 1, 1, b.awning); }
    R(px + 2, storeY, w - 4, 1, shade(b.awning, -0.3));
    {
      // ガラスの ショーケース（大きな 部品が ならぶ）と まん中の ひらいた 入口（くらい 中に カウンター）
      for (const [gx, gw] of [[px + 4, cx - 11 - px - 4], [cx + 11, px + w - 4 - cx - 11]]) {
        B(gx, storeY + 9, gw, 19, '#d8eef6');
        R(gx + 1, storeY + 19, gw - 2, 1, '#a8b8c0'); // たな
        const items = junk ? [monitor, keyboard, hdd, monitor] : [board, fan, coil, bulb, board];
        let ix = gx + 3, k = gx;
        for (;;) { const f = items[(k++ * 3) % items.length]; if (ix + ITEM_W.get(f) > gx + gw - 2) break; ix += f(R, B, ix, storeY + 19) + 3; }
        for (let ix2 = gx + 3, kk = 0; ix2 + 14 < gx + gw; ix2 += 22, kk++) price(x, R, ix2, storeY + 20, junk);
      }
      R(cx - 10, storeY + 8, 20, 20, INK); R(cx - 9, storeY + 9, 18, 19, '#4a4038');
      R(cx - 9, storeY + 21, 18, 7, '#8a7a60'); R(cx - 9, storeY + 21, 18, 1, '#a8987a'); // カウンター
      for (let i = 0; i < 4; i++) R(cx - 7 + i * 4, storeY + 11, 3, 3, ['#e8a040', '#7ac8f0', '#8ad070', '#f6f2ea'][i]); // おくの 引き出し
      for (let i = 0; i < 4; i++) R(cx - 7 + i * 4, storeY + 15, 3, 3, ['#7ac8f0', '#f6f2ea', '#e8a040', '#8ad070'][i]);
    }
  }

  if (kind === 'pc' || kind === 'anime') {
    // 上：店の 色の 看板。2かいの 窓。1かい：ポスターや ノートパソコンの ならぶ ガラス・赤い のぼり
    const anime = kind === 'anime';
    B(px + 4, py + 6, w - 8, 16, b.awning);
    R(px + 5, py + 7, w - 10, 1, shade(b.awning, 0.3));
    drawText(x, label, cx, py + 8, { font: 'small', scale: 2, color: '#ffffff', outline: shade(b.awning, -0.45), align: 'center' });
    for (let wx = px + 6; wx + 14 <= px + w - 4; wx += 20) if (storeY - py - 30 >= 6) win(wx, py + 27, 14, storeY - py - 30);
    R(px + 2, storeY, w - 4, 4, b.roof); R(px + 2, storeY + 3, w - 4, 1, shade(b.roof, -0.3));
    B(px + 4, storeY + 6, w - 8, 22, '#fff8e8');
    const slots = [];
    for (let sx = px + 7; sx + 12 < px + w - 6; sx += 15) if (sx + 12 < cx - 8 || sx > cx + 8) slots.push(sx);
    slots.forEach((sx, i) => {
      if (anime) {
        B(sx, storeY + 8, 12, 16, ['#fff0a0', '#c8e8f8', '#f8d0e0'][i % 3]); // ポスター（女の子）
        girlArt(x, sx + 1, storeY + 9, 10, 14, ['#f070a0', '#7a8ae0', '#f0a030'][i % 3]);
      } else {
        B(sx, storeY + 12, 12, 8, '#9aa0a8'); R(sx + 1, storeY + 13, 10, 6, '#5a9ad8'); R(sx + 2, storeY + 14, 3, 1, '#a8d4f8'); // ノートパソコン
        B(sx - 1, storeY + 19, 14, 3, '#c8ccd4');
        R(sx + 3, storeY + 8, 6, 3, '#e03a3a'); R(sx + 4, storeY + 9, 4, 1, '#f8e070'); // ねふだ
      }
    });
    B(cx - 7, storeY + 8, 14, 20, '#c8e8f4'); R(cx, storeY + 9, 1, 19, INK);
    // のぼり（ドアの りょうがわ）
    for (const nx of [cx - 12, cx + 9]) {
      R(nx, storeY + 6, 1, 22, '#9a9aa0');
      B(nx + 1, storeY + 7, 4, 15, anime ? '#f080a8' : '#e03a3a');
      R(nx + 2, storeY + 9, 2, 1, WHITE); R(nx + 2, storeY + 12, 2, 1, WHITE); R(nx + 2, storeY + 15, 2, 1, WHITE);
    }
  }
}

// しなもの（下の はしを y に。はばを かえす）
function board(R, B, x, y) { B(x, y - 7, 11, 7, '#3a8a4a'); R(x + 2, y - 5, 2, 2, INK); R(x + 6, y - 5, 3, 3, INK); R(x + 2, y - 2, 1, 1, '#f0c040'); R(x + 4, y - 2, 1, 1, '#f0c040'); R(x + 9, y - 6, 1, 1, '#f0c040'); return 11; } // 基板
function fan(R, B, x, y) { B(x, y - 9, 9, 9, '#5a5a62'); R(x + 3, y - 7, 3, 5, '#9aa0a8'); R(x + 2, y - 6, 5, 3, '#9aa0a8'); R(x + 4, y - 5, 1, 1, INK); return 9; } // ファン
function coil(R, B, x, y) { B(x, y - 8, 8, 8, '#c84040'); R(x + 2, y - 6, 4, 4, INK); R(x + 3, y - 5, 2, 2, '#4a4038'); return 8; } // コードの たば
function bulb(R, B, x, y) { B(x, y - 8, 6, 6, '#f8e070'); R(x + 1, y - 7, 1, 1, '#ffffff'); B(x + 1, y - 3, 4, 3, '#9aa0a8'); return 6; } // 電球
function monitor(R, B, x, y) { B(x, y - 11, 14, 10, '#d8d0c0'); R(x + 2, y - 9, 10, 6, '#2a4a7a'); R(x + 3, y - 8, 2, 1, '#7ab0e0'); B(x + 4, y - 2, 6, 2, '#b8b0a0'); return 14; } // ふるい テレビ・モニター
function keyboard(R, B, x, y) { B(x, y - 4, 16, 4, '#c8c4bc'); for (let i = 2; i < 14; i += 2) R(x + i, y - 3, 1, 1, '#7a7670'); return 16; } // キーボード
function hdd(R, B, x, y) { B(x, y - 9, 7, 9, '#9aa0a8'); R(x + 2, y - 7, 3, 3, '#c8ccd4'); R(x + 3, y - 6, 1, 1, INK); return 7; } // 部品の はこ
const ITEM_W = new Map([[board, 11], [fan, 9], [coil, 8], [bulb, 6], [monitor, 14], [keyboard, 16], [hdd, 7]]);
// 値札（黄色い 紙に 赤い「100」。ジャンクは だいだい色の 紙）
function price(x, R, px, py, junk) {
  R(px, py, 15, 9, INK); R(px + 1, py + 1, 13, 7, junk ? '#f8a040' : '#f8e070');
  drawText(x, '100', px + 2, py + 1, { font: 'small', color: '#d83030' });
}

// 小さな ハート（はば 7・高さ 6）
function heart(x, hx, hy, col) {
  const R = (a, b2, w, h) => { x.fillStyle = col; x.fillRect(hx + a, hy + b2, w, h); };
  R(1, 0, 2, 1); R(4, 0, 2, 1); R(0, 1, 7, 2); R(1, 3, 5, 1); R(2, 4, 3, 1); R(3, 5, 1, 1);
}

// ---- あきはばら駅（電気街口）----
// じっさいの 電気街口：高架の 線路の 下に ある 駅で、かべは 大きな アニメや ゲームの 広告で うまって いる。
// 駅の 名前は 入口の 上の 小さな 看板だけ（大きな 駅名の 看板は ない）。
// 上：高架を よこに 走る 銀色に 緑の 線の 電車。その 下の かべ いっぱいに 広告 3まい。まん中に 入口（上に 紺の 小さな 看板・改札）。
export function drawAkibaStation(x, b, label, TILE = 16) {
  const px = b.c * TILE, py = b.r * TILE, w = b.w * TILE, h = b.h * TILE;
  const [R, B] = boxer(x);
  R(px + 2, py + h, w, 3, 'rgba(40,30,20,0.22)'); // 影
  // 高架の 線路と 電車（銀色に 緑の 線。車両の つなぎめ・まど・ドア）
  R(px, py + 1, w, 13, INK);
  R(px, py + 2, w, 11, '#d8dce4');
  R(px, py + 9, w, 2, '#5ab040');
  for (let cx0 = px - 6; cx0 < px + w; cx0 += 64) {
    R(cx0 + 62, py + 1, 2, 13, INK);
    for (const dx of [6, 38]) R(cx0 + dx, py + 4, 10, 4, '#4a5a6a');
    for (const dx of [22, 50]) { R(cx0 + dx, py + 3, 5, 10, '#b8bcc4'); R(cx0 + dx, py + 4, 5, 4, '#4a5a6a'); }
  }
  R(px, py + 13, w, 1, '#5a5e68');
  R(px, py + 14, w, 4, '#9aa0a8'); // 線路の ふち
  R(px, py + 18, w, 6, '#8a8e96'); R(px, py + 18, w, 1, '#b0b4bc'); R(px, py + 23, w, 1, '#5a5e68'); // 高架の はり
  // 駅の かべ（高架の 下。りょうはしは コンクリートの はしら）
  const wallY = py + 24;
  R(px, wallY, w, h - 24, '#d8d4cc');
  for (const cx0 of [px, px + w - 8]) { R(cx0, wallY, 8, h - 24, '#a8a8a8'); R(cx0 + (cx0 === px ? 7 : 0), wallY, 1, h - 24, '#7a7a80'); }
  // 広告（かべ いっぱいに 3まい：アニメの 女の子・ゲームの ロボット・べつの 女の子）
  const adY = wallY + 3, adH = 30, gap = 3, aw = Math.floor((w - 16 - gap * 2) / 3);
  [['girl', '#fff0a0', '#f070a0'], ['robo', '#a8d8f8'], ['girl', '#d8f0c8', '#7a8ae0']].forEach(([kind, bg, hair], i) => {
    const ax = px + 8 + i * (aw + gap);
    B(ax, adY, aw, adH, bg);
    x.save(); x.beginPath(); x.rect(ax + 1, adY + 1, aw - 2, adH - 2); x.clip();
    if (kind === 'girl') { girlArt(x, ax + aw - 30, adY + 1, 28, adH, hair); R(ax + 3, adY + 5, aw - 36, 3, hair); R(ax + 3, adY + 10, aw - 42, 2, INK); R(ax + 3, adY + 22, 14, 5, '#e03a3a'); }
    else { roboArt(x, ax + 2, adY + 9, 28, adH - 10); R(ax + 32, adY + 6, aw - 36, 4, '#2a5a9a'); R(ax + 32, adY + 13, aw - 40, 2, INK); R(ax + 32, adY + 22, 14, 5, '#f0c020'); }
    x.restore();
  });
  // 入口：上に 紺の 小さな 看板（駅の 名前）。くらい 中に 改札機
  const ew = 80, ex = px + Math.floor((w - ew) / 2), ey = adY + adH + 4, eh = py + h - ey;
  const tw = textWidth(label, 'small');
  B(px + Math.floor((w - tw) / 2) - 6, ey, tw + 12, 11, '#2a3a6a');
  drawText(x, label, px + w / 2, ey + 1, { font: 'small', color: '#ffffff', align: 'center' });
  const gy = ey + 12;
  R(ex - 2, gy - 1, ew + 4, py + h - gy + 1, '#4a4e58');
  R(ex, gy, ew, py + h - gy, '#2e323a');
  R(ex, gy, ew, 4, '#3e4450');
  for (let gx = ex + 4; gx + 6 <= ex + ew - 2; gx += 13) { R(gx, gy + 6, 6, py + h - gy - 6, '#b8bcc4'); R(gx, gy + 6, 6, 2, '#8a8e98'); R(gx + 2, gy + 9, 2, 2, '#5ab0f0'); }
  // 入口の 両わき：ガラスの 店（駅の 中の 売店）
  for (const gx of [px + 12, ex + ew + 6]) { const gw = ex - 6 - px - 12; B(gx, gy, gw, py + h - gy, '#a8d4e8'); R(gx + 2, gy + 2, 4, 1, '#e4f6fc'); }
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
