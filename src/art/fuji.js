// 富士山（4-ボス）の 絵：五合目（かくしステージ gogome）の 看板・岩、山頂（奥宮）の やしろ・山小屋。
// ベタ塗り・ふちは 1ドット（INK）。いまは かり（見くらべで きめる）。
// 大きさは 1ドット 約 5.5cm（人の 背 30ドット）。
import { drawText, textWidth } from '../core/text.js';
import { makeCanvas, shade } from '../core/renderer.js';

const INK = '#2a1d17';
const WOOD = '#a8743e', WOOD_D = '#7a522a', BOARD = '#f0e2c0';

// 登山口の 看板（木の 柱 2本に 横長の 板。2行：「富士宮口 五合目」「標高 2400m」）。板の はば 約 3m
export function tozanguchiProp(line1, line2) {
  const tw = Math.max(textWidth(line1, 'small'), textWidth(line2, 'small'));
  const W = Math.max(48, tw + 10), H = 40;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  for (const px of [4, W - 8]) { R(px, 18, 4, 22, INK); R(px + 1, 18, 2, 22, WOOD); }
  R(0, 0, W, 22, INK); R(1, 1, W - 2, 20, WOOD_D); R(2, 2, W - 4, 18, BOARD);
  drawText(x, line1, W / 2, 3, { font: 'small', color: INK, align: 'center' });
  drawText(x, line2, W / 2, 11, { font: 'small', color: '#a83a2a', align: 'center' });
  return { img: c, ox: Math.floor(W / 2), oy: 39, solid: { w: W - 4, h: 4 } };
}

// 火山の 岩（赤茶の 地面に ごろごろ。くろっぽい 溶岩）
export function lavaRockProp(big) {
  const W = big ? 22 : 14, H = big ? 14 : 9;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  R(2, 0, W - 4, H, INK); R(0, 2, W, H - 2, INK);
  R(3, 1, W - 6, H - 2, '#5a4a48'); R(1, 3, W - 2, H - 4, '#5a4a48');
  R(4, 2, 3, 2, '#6e5e5a'); R(W - 8, 4, 2, 2, '#4a3a38');
  return { img: c, ox: Math.floor(W / 2), oy: H - 1, solid: { w: W - 2, h: 4 } };
}

// 奥宮（山頂の やしろ。石の かべで かこった 低い たてもの、あかがねいろの やね。まん中に さいせんばこ）。はば 約 9m
export function okumiyaProp(label) {
  const W = 160, H = 84;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const ROOF = '#5a7a6a', ROOF_D = '#46604f'; // ろくしょう（あかがねの さび）
  // やね（左右に ひろがる 2だん）
  R(6, 10, W - 12, 4, INK); R(0, 14, W, 14, INK);
  R(8, 11, W - 16, 3, ROOF); R(1, 15, W - 2, 12, ROOF); R(1, 24, W - 2, 3, ROOF_D);
  R(W / 2 - 30, 2, 60, 9, INK); R(W / 2 - 29, 3, 58, 7, ROOF); // むなぎ
  for (const dx of [-24, -12, 0, 12, 24]) R(W / 2 + dx - 1, 0, 2, 3, INK); // ちぎ
  // かべ（しろ）と はしら
  R(10, 28, W - 20, 44, INK); R(11, 28, W - 22, 43, '#f2ece0');
  for (const px of [11, 46, W / 2 - 3, W - 52, W - 17]) R(px, 28, 6, 43, '#b8483a');
  // まん中の とびら（あいている。中は くらい）と 名前の 札
  R(W / 2 - 24, 40, 48, 31, INK); R(W / 2 - 23, 41, 46, 30, '#3a2a24');
  const tw = textWidth(label, 'small');
  R(W / 2 - Math.floor(tw / 2) - 3, 30, tw + 6, 10, INK); R(W / 2 - Math.floor(tw / 2) - 2, 31, tw + 4, 8, BOARD);
  drawText(x, label, W / 2, 31, { font: 'small', color: INK, align: 'center' });
  // さいせんばこ・しめなわ
  R(W / 2 - 14, 62, 28, 10, INK); R(W / 2 - 13, 63, 26, 8, WOOD); for (let i = 0; i < 6; i++) R(W / 2 - 11 + i * 4, 64, 2, 1, WOOD_D);
  R(W / 2 - 28, 40, 56, 2, '#e8dcb0');
  for (const dx of [-18, -6, 6, 18]) R(W / 2 + dx, 42, 1, 4, '#f6f2ea'); // かみ（しで）
  // 石の かべ（まえの 左右。山頂の 風よけ）
  for (const [sx, sw] of [[0, 34], [W - 34, 34]]) {
    R(sx, 64, sw, 18, INK); R(sx + 1, 65, sw - 2, 16, '#7a6e68');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) R(sx + 2 + k * 8 + (r % 2) * 4, 67 + r * 5, 6, 1, '#5e544e');
  }
  R(10, 72, W - 20, 10, INK); R(11, 72, W - 22, 9, '#8a7e76'); // 土台
  return { img: c, ox: W / 2, oy: H - 2, solid: { w: W - 4, h: 22 } };
}

// 山小屋（頂上の 売店。トタンの やね・木の かべ・「やまごや」）
export function yamagoyaProp(label, roof = '#5a6a8a') {
  const W = 96, H = 60;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  R(0, 6, W, 12, INK); R(1, 7, W - 2, 10, roof); for (let i = 4; i < W; i += 6) R(i, 7, 1, 10, shade(roof, -0.15)); // トタンの なみ
  R(4, 18, W - 8, 40, INK); R(5, 18, W - 10, 39, '#c8a070');
  for (let i = 10; i < W - 6; i += 8) R(i, 18, 1, 39, '#b08858');
  R(W / 2 - 12, 34, 24, 23, INK); R(W / 2 - 11, 35, 22, 22, '#5a3a28');
  for (const wx of [12, W - 30]) { R(wx, 28, 18, 12, INK); R(wx + 1, 29, 16, 10, '#a8c8e0'); }
  const tw = textWidth(label, 'small');
  R(W / 2 - Math.floor(tw / 2) - 3, 0, tw + 6, 10, INK); R(W / 2 - Math.floor(tw / 2) - 2, 1, tw + 4, 8, BOARD);
  drawText(x, label, W / 2, 1, { font: 'small', color: INK, align: 'center' });
  return { img: c, ox: W / 2, oy: H - 2, solid: { w: W - 8, h: 14 } };
}

// 五合目の レストハウス（2かい。コンクリートの かべ、ひろい まど、「レストハウス」の かんばん）
export function resthouseProp(label) {
  const W = 176, H = 92;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  R(0, 10, W, 8, INK); R(1, 11, W - 2, 6, '#8a4a3a'); // やね（あかちゃ）
  R(4, 18, W - 8, 72, INK); R(5, 18, W - 10, 71, '#e8e0d0');
  for (let i = 0; i < 6; i++) { R(12 + i * 27, 26, 22, 16, INK); R(13 + i * 27, 27, 20, 14, '#a8c8e0'); } // 2かいの まど
  R(5, 48, W - 10, 3, '#c8bca8');
  for (const wx of [12, 40, W - 62, W - 34]) { R(wx, 56, 22, 18, INK); R(wx + 1, 57, 20, 16, '#a8c8e0'); }
  R(W / 2 - 18, 56, 36, 33, INK); R(W / 2 - 17, 57, 34, 32, '#9ab8d0'); R(W / 2, 57, 1, 32, INK); // 入口（ガラスの とびら）
  const tw = textWidth(label, 'small');
  R(W / 2 - Math.floor(tw / 2) - 4, 0, tw + 8, 11, INK); R(W / 2 - Math.floor(tw / 2) - 3, 1, tw + 6, 9, '#8a4a3a');
  drawText(x, label, W / 2, 2, { font: 'small', color: '#f6f2ea', align: 'center' });
  return { img: c, ox: W / 2, oy: H - 2, solid: { w: W - 8, h: 30 } };
}

// ---- コノハナノサクヤヒメ（街の 絵。16×30。見くらべで ユーザーが 案D 2026-12-25）----
// いちばん 有名な 絵（安田靫彦 1953年）の 服に 近い 古い 時代の すがた：頭の 上に 黒い わが 2つ・長い 黒髪、
// うすい 黄色の 長い 衣に 白い 上着、赤い ひもの おび（はしを たらす）、みどりの 玉の くびかざり、すそに 色とりどりの たての しま（裳）。
// 左半分（8もじ）だけ 書いて 左右に うつす（いつも 真ん中）。2コマめは まばたき
const SAKUYA_HALF = ['..ooo...', '.oh.ho..', '..ohhoo.', '....ohhh', '...oohhh', '..ohhhhh', '..ohhhhh',
  '..ohssss', '..ohsoss', '..ohsoss', '..ohcsss', '..ohhsss',
  '..ohhoss', '.ohwwgyy', '.owwwygg', 'owwwyyyy', 'oywwyyyy', 'oyowyyyy', 'oyorrrrr', 'osowyyrr', '..owyyyr', '..owyyyr',
  '..owyyyy', '..oyyyyy', '..oyyyyy', '.oyyyyyy', '.oabcdab', '.oabcdab', '.ooooooo', '......oo'];
export const SAKUYA_PAL = { o: INK, h: '#1a1a24', s: '#f8dcc4', c: '#f4a0b0', y: '#f2e4a8', w: '#fbf8ee', r: '#d84040', g: '#5aa878', a: '#9a7ac8', b: '#d84a5a', d: '#5a8ac8' };
SAKUYA_PAL.c2 = '#f6f2ea';
export function makeSakuya(blink = false) {
  const half = SAKUYA_HALF.map((r, y) => (blink && y === 8 ? r.replace('soss', 'ssss') : r));
  const rows = half.map((r) => r + [...r].reverse().join(''));
  const [c, x] = makeCanvas(16, rows.length);
  rows.forEach((row, yy) => [...row].forEach((ch, xx) => {
    if (ch === '.') return;
    x.fillStyle = ch === 'c' && (yy >= 26) ? SAKUYA_PAL.c2 : SAKUYA_PAL[ch];
    x.fillRect(xx, yy, 1, 1);
  }));
  return c;
}

// 剣ヶ峰の 石碑（「日本最高峰 富士山剣ケ峯」。灰色の 石。2行）
export function monumentProp(line1, line2) {
  const tw = Math.max(textWidth(line1, 'small'), textWidth(line2, 'small'));
  const W = tw + 10, H = 34;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  R(0, 0, W, 24, INK); R(1, 1, W - 2, 22, '#a8a4a0');
  R(3, 26 - 2, W - 6, 10, INK); R(4, 25, W - 8, 8, '#8a8682'); // 台
  drawText(x, line1, W / 2, 3, { font: 'small', color: INK, align: 'center' });
  drawText(x, line2, W / 2, 12, { font: 'small', color: INK, align: 'center' });
  return { img: c, ox: Math.floor(W / 2), oy: H - 1, solid: { w: W - 6, h: 6 } };
}

// 旧富士山測候所（剣ヶ峰の 上の コンクリートの たてもの。2かい・小さい まど）
export function sokkojoProp() {
  const W = 88, H = 60;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  R(0, 4, W, 54, INK); R(1, 5, W - 2, 52, '#c8c4bc');
  R(1, 5, W - 2, 4, '#a8a49c'); // やねの ふち
  for (const wy of [14, 32]) for (let i = 0; i < 5; i++) { R(8 + i * 16, wy, 8, 8, INK); R(9 + i * 16, wy + 1, 6, 6, '#7a98b0'); }
  R(W / 2 - 7, 42, 14, 15, INK); R(W / 2 - 6, 43, 12, 14, '#6a6660');
  return { img: c, ox: W / 2, oy: H - 2, solid: { w: W - 4, h: 16 } };
}

// 火口の ふちの 峰（三島岳・駒ヶ岳 など）：ごつごつした 岩の 山（赤茶と 黒い 岩）
export function dakeProp(big) {
  const W = big ? 64 : 44, H = big ? 30 : 22;
  const [c, x] = makeCanvas(W, H);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const half = W / 2;
  for (let y = 0; y < H; y++) { // 台形の 山（左右対称）
    const hw = Math.round(6 + (half - 6) * (y / (H - 1)));
    R(half - hw, y, hw * 2, 1, INK);
    if (y > 0) R(half - hw + 1, y, hw * 2 - 2, 1, '#7a4636');
  }
  for (const [rx, ry, rw] of [[half - 4, 3, 8], [half - 14, H - 10, 10], [half + 4, H - 10, 10], [half - 6, H - 17, 12]]) { R(rx, ry, rw, 4, INK); R(rx + 1, ry + 1, rw - 2, 2, '#4e3e3a'); }
  return { img: c, ox: half, oy: H - 1, solid: { w: W - 8, h: 8 } };
}

// ---- 奥宮の 奥の 桜の せかい（サクヤヒメ戦。2026-12-25 ユーザー）----
const SK = '#f4b0c8', SK_D = '#e888a8', SK_L = '#fad4e2', SK_LINE = '#b85a7a', TRUNK = '#6a4a3a';
// もじの 絵（. は とうめい）を pal で ぬり、まわりに 1ドットの line を つける
function gridArt(rows, pal, line) {
  const w = rows[0].length + 2, h = rows.length + 2;
  const [c, x] = makeCanvas(w, h);
  const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[0].length && rows[j][i] !== '.';
  for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
    if (on(i, j)) { x.fillStyle = pal[rows[j][i]]; x.fillRect(i + 1, j + 1, 1, 1); }
    else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) { x.fillStyle = line; x.fillRect(i + 1, j + 1, 1, 1); }
  }
  return c;
}
// 花の かたまり（まるい 形を ベタ塗り。花びらの もようを ちらす。左右 対称）
function blossom(x, cx, cy, r, seed) {
  const pts = [];
  for (let y = -r; y <= r; y++) for (let dx = 0; dx <= r; dx++) if (dx * dx + y * y <= r * r + r) pts.push([dx, y]);
  x.fillStyle = SK_LINE;
  for (const [dx, y] of pts) { x.fillRect(cx + dx, cy + y - 1, 1, 3); x.fillRect(cx - dx - 1, cy + y - 1, 1, 3); x.fillRect(cx + dx + 1, cy + y, 1, 1); x.fillRect(cx - dx - 2, cy + y, 1, 1); }
  x.fillStyle = SK;
  for (const [dx, y] of pts) { x.fillRect(cx + dx, cy + y, 1, 1); x.fillRect(cx - dx - 1, cy + y, 1, 1); }
  for (const [dx, y] of pts) {
    const h = ((dx * 7 + y * 13 + seed) * 2654435761 >>> 0) % 23;
    if (h === 0 || h === 1) { x.fillStyle = h ? SK_D : SK_L; x.fillRect(cx + dx, cy + y, 1, 1); x.fillRect(cx - dx - 1, cy + y, 1, 1); }
  }
}
// 桜の 木（big：姫の うしろの 大きな 木）
export function sakuraTreeProp(big) {
  const W = big ? 72 : 32, H = big ? 70 : 40;
  const [c, x] = makeCanvas(W, H);
  const tw = big ? 8 : 4, th = big ? 26 : 14;
  x.fillStyle = INK; x.fillRect(W / 2 - tw / 2 - 1, H - th - 1, tw + 2, th + 1);
  x.fillStyle = TRUNK; x.fillRect(W / 2 - tw / 2, H - th, tw, th - 1);
  if (big) {
    blossom(x, W / 2, 24, 20, 3);
    blossom(x, W / 2 - 18, 32, 12, 5);
    blossom(x, W / 2 + 18, 32, 12, 5);
  } else blossom(x, W / 2, 14, 12, 1);
  return { img: c, ox: W / 2, oy: H - 1, solid: { w: tw + 4, h: 4 } };
}
// 桜の 人型（さくらびと）：花びらで できた 人の かたち。顔は ない。2コマ（足）
const BITO_TOP = [
  '....oooo....', '...oooooo...', '..oooooooo..', '..oooooooo..', '..oooooooo..', '..oooooooo..', '...oooooo...', '....oooo....', '.....oo.....',
  '..oooooooo..', '.oooooooooo.', 'oooooooooooo', 'oo.oooooo.oo', 'oo.oooooo.oo', 'oo.oooooo.oo', 'oo.oooooo.oo', '...oooooo...', '...oooooo...', '...oooooo...',
];
const BITO_LEGS = [
  ['...oo..oo...', '...oo..oo...', '...oo..oo...', '...oo..oo...', '...oo..oo...', '...oo..oo...'],
  ['...oo..oo...', '...oo..oo...', '...oo..oo...', '...oo..oo...', '...oo.......', '............'],
];
export function makeSakurabito() {
  return BITO_LEGS.map((legs, f) => {
    // 花びらの もよう（左右 対称）
    const rows = [...BITO_TOP, ...legs].map((r, j) => [...r].map((ch, i) => {
      if (ch !== 'o') return '.';
      const m = Math.min(i, 11 - i);
      const h = ((m * 5 + j * 11 + 3) * 2654435761 >>> 0) % 9;
      return h === 0 ? 'd' : h === 1 ? 'l' : 'o';
    }).join(''));
    return gridArt(rows, { o: SK, d: SK_D, l: SK_L }, SK_LINE);
  });
}
