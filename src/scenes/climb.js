// 富士山を のぼる 場面（五合目 → 山頂。stage.next へ）
// 2026-12-25 ユーザー：見くらべの 案B（うしろから）・リュックは 小さく（B1）・弾丸登山は しない（八合目で 一泊）・夜と ご来光
//   上が 北（山頂）。登山者の せなかを 追いかける 見おろし。リュックの 口から てらまるが こっちを 見る。
//   昼：新六合目〜元祖七合目の 小屋を とおる → 夕方：八合目 池田館に 入る → 夜（星・窓の あかり・Z）→ ヘッドランプで 出て
//   九合目 → 空が 4だんで あかるく なり、右（東）の 雲海から 日が のぼる（夏の 日の出は 東北東。のぼる むきは 北北西）→ 九合五勺 → 頂上の 鳥居 → 白
//   字幕は 出さない（ユーザー：泊まる・出発の 字は いらない）。小屋の 名前・標高は 富士宮ルートの じっさいの もの（OpenStreetMap・公式ルート図）。
// タップ・けっていで とばせる。てらまるは しゃべらない（game.arrival = 'climb'）。

import { screen, shade } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { audio } from '../core/audio.js';
import { drawText, textWidth } from '../core/text.js';
import { SPR } from '../art/sprites.js';
import { TARGETS } from '../data/targets.js';
import { tr } from '../i18n/index.js';

const INK = '#2a1d17';
const LEN = 15.0, FADE_IN = 0.35, FADE_OUT = 0.5, CL = LEN - FADE_OUT;
export const CLIMB_LEN = LEN;
const hash = (i) => ((Math.imul(i + 7, 2654435761) >>> 0) % 1000) / 1000;
// 富士宮ルートの 山小屋（i：climb.station・climb.huts の 番号）
const ST = [
  { i: 0, m: 2490, roof: '#4a6a9a', wall: '#a87a52' }, // 新六合目 雲海荘
  { i: 1, m: 2780, roof: '#b8483a', wall: '#9a7a5a' }, // 新七合目 御来光山荘
  { i: 2, m: 3010, roof: '#4a7a5a', wall: '#a8805a' }, // 元祖七合目 山口山荘
  { i: 3, m: 3250, roof: '#5a6a8a', wall: '#b08858' }, // 八合目 池田館（とまる）
  { i: 4, m: 3460, roof: '#8a4a3a', wall: '#9a7458' }, // 九合目 萬年雪山荘
  { i: 5, m: 3590, roof: '#4a5a7a', wall: '#a07a50' }, // 九合五勺 胸突山荘
];
const BOARD = '#f0e2c0', WOOD = '#a8743e', STONE = '#7a6e68', STONE_D = '#5e544e';
const SCORIA = '#9a5a44', SCORIA_D = '#7e4636', SCORIA_L = '#ac6a50', LAVA = '#5a4a48';
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function whiteFade(ctx, W, H, t) {
  let w = t < FADE_IN ? 1 - t / FADE_IN : t > CL ? (t - CL) / FADE_OUT : 0;
  w = Math.ceil(Math.min(1, w) * 4) / 4;
  if (w > 0) { ctx.fillStyle = `rgba(255,250,240,${w})`; ctx.fillRect(0, 0, W, H); }
}

function drawHut(ctx, x0, base, st, w = 150, night = false) {
  const R = (a, b, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), ww, hh); };
  const wallH = 34, roofH = 12;
  const wt = base - 6 - wallH;
  // 石垣（土台）
  R(x0 - 2, base - 7, w + 4, 8, INK); R(x0 - 1, base - 6, w + 2, 6, STONE);
  for (let r = 0; r < 2; r++) for (let i = 0; i < w / 8; i++) R(x0 + 1 + i * 8 + (r % 2) * 4, base - 5 + r * 3, 6, 1, STONE_D);
  // かべ
  R(x0, wt, w, wallH + 1, INK); R(x0 + 1, wt, w - 2, wallH, st.wall);
  for (let i = 8; i < w - 4; i += 8) R(x0 + i, wt, 1, wallH, shade(st.wall, -0.15)); // 板の さかい
  // まど・とびら
  const win = night ? '#f0c860' : '#a8c8e0';
  for (const wx of [8, w - 30]) { R(x0 + wx, wt + 12, 22, 12, INK); R(x0 + wx + 1, wt + 13, 20, 10, win); R(x0 + wx + 11, wt + 13, 1, 10, INK); }
  R(x0 + w / 2 - 12, wt + 10, 24, wallH - 10, INK); R(x0 + w / 2 - 11, wt + 11, 22, wallH - 11, night ? '#e8b850' : '#5a3a28'); R(x0 + w / 2, wt + 11, 1, wallH - 11, INK);
  // やね（トタン。たての なみ）と 重しの 石
  R(x0 - 4, wt - roofH - 1, w + 8, roofH + 2, INK); R(x0 - 3, wt - roofH, w + 6, roofH, st.roof);
  for (let i = 2; i < w + 4; i += 4) R(x0 - 3 + i, wt - roofH, 1, roofH, shade(st.roof, -0.2));
  for (let i = 0; i < 5; i++) { const rx = x0 + 10 + Math.round(hash(i + st.m) * (w - 28)); R(rx, wt - roofH - 4, 8, 4, INK); R(rx + 1, wt - roofH - 3, 6, 3, LAVA); }
  // 名前の 板（かべの 上）
  const name = tr('climb.huts')[st.i];
  const tw = textWidth(name, 'small');
  const bw = tw + 8;
  R(x0 + w / 2 - bw / 2 - 1, wt + 1, bw + 2, 10, INK); R(x0 + w / 2 - bw / 2, wt + 2, bw, 8, BOARD);
  drawText(ctx, name, Math.round(x0 + w / 2), wt + 2, { font: 'small', color: INK, align: 'center' });
}
// 合目の 標柱（木の 柱に 板。「八合目」「3250m」）
function drawPost(ctx, x, base, st) {
  const R = (a, b, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), ww, hh); };
  const l2 = `${st.m}m`;
  const g = tr('climb.station')[st.i];
  const tw = Math.max(textWidth(g, 'small'), textWidth(l2, 'small'));
  R(x - 2, base - 22, 4, 22, INK); R(x - 1, base - 22, 2, 22, WOOD);
  R(x - tw / 2 - 4, base - 40, tw + 8, 20, INK); R(x - tw / 2 - 3, base - 39, tw + 6, 18, BOARD);
  drawText(ctx, g, x, base - 38, { font: 'small', color: INK, align: 'center' });
  drawText(ctx, l2, x, base - 30, { font: 'small', color: '#a83a2a', align: 'center' });
}
const BACK_CACHE = new Map();
// 町の 前むきの 絵から うしろすがたを 作る：顔の 行（6〜11）の 中を かみの 色に
function backOf(im) {
  if (BACK_CACHE.has(im)) return BACK_CACHE.get(im);
  const [c, x] = mk(im.width, im.height); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height);
  const px = (i, j) => (j * c.width + i) * 4;
  const hair = [...d.data.slice(px(2, 6), px(2, 6) + 4)];
  for (let j = 6; j <= 11; j++) {
    let a = -1, b = -1;
    for (let i = 0; i < c.width; i++) if (d.data[px(i, j) + 3] > 128) { if (a < 0) a = i; b = i; }
    for (let i = a + 1; i < b; i++) d.data.set(hair, px(i, j));
  }
  x.putImageData(d, 0, 0);
  BACK_CACHE.set(im, c);
  return c;
}
// リュック（せなかだけ：はば 12・高さ 14。2026-12-25 ユーザー：前のは 大きすぎ → B1）
const PACK = { w: 12, top: 21, bot: 8 };
// うしろすがたの 登山者と リュック・てらまる。catIm：てらまるの 絵（down＝こっちを 見る / up＝むこうを 見る）
function climberBack(ctx, px, fy, step, pk, dark = 0) {
  const look = TARGETS.tozansha.look, im = SPR.people.tozansha, catIm = SPR.cat.down[0];
  const col = dark ? shade(look.backpack, -0.35) : look.backpack;
  ctx.drawImage(backOf(im[step]), px - 7, fy - 28);
  const top = fy - pk.top, w = pk.w;
  ctx.fillStyle = INK; ctx.fillRect(px - w / 2, top - 1, w, pk.top - pk.bot + 2);
  ctx.fillStyle = col; ctx.fillRect(px - w / 2 + 1, top, w - 2, pk.top - pk.bot);
  const D = shade(col, -0.2);
  ctx.fillStyle = D; ctx.fillRect(px - w / 2 + 1, top + 4, w - 2, 1); // ふたの さかい
  ctx.fillStyle = D; ctx.fillRect(px - 3, fy - pk.bot - 6, 6, 4); // ポケット
  // てらまる（口から 上 7ドット：耳〜目）
  const peek = 7;
  ctx.drawImage(catIm, 0, 0, catIm.width, peek, px - Math.floor(catIm.width / 2), top - peek, catIm.width, peek);
  ctx.fillStyle = INK; ctx.fillRect(px - w / 2, top - 1, w, 1);
}
function mix(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
// じかんわり（びょう）
const T = { decel: 4.0, stop: 4.8, inHut: 5.8, night: 6.2, out: 8.6, go: 9.4, run: 9.9, dawn: 11.4, sunUp: 11.8, morn: 13.8 };
function scroll(t) {
  if (t < T.decel) return 130 * t;
  if (t < T.stop) { const u = t - T.decel; return 520 + 130 * (u - u * u / 1.6); }
  if (t < T.go) return 572;
  if (t < T.run) { const u = t - T.go; return 572 + 130 * u * u; }
  return 604.5 + 130 * (t - T.run);
}
// くらさ 0〜3（4だんで きりかえ）
function darkLv(t) {
  if (t < T.inHut) return 0;
  if (t < T.night) return Math.min(3, 1 + Math.floor((t - T.inHut) / 0.15));
  if (t < T.dawn) return 3;
  return Math.max(0, 2 - Math.floor((t - T.dawn) / 0.8)); // 夜あけ：0.8びょうごとに あかるく
}
const HUTS = [
  { st: ST[0], v: 150, side: 1 },
  { st: ST[1], v: 330, side: -1 },
  { st: ST[2], v: 470, side: 1 },
  { st: ST[3], v: 572, side: -1, stay: true },
  { st: ST[4], v: 800, side: 1 },
  { st: ST[5], v: 1000, side: -1 },
];
const STAY_X0 = (W) => Math.round(W / 2) - 30 - 100; // とまる 小屋（はば 100）の 左はし
export function drawClimbView(ctx, W, H, t) {
  const pk = PACK;
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), w, h); };
  const s = Math.round(scroll(t)), lv = darkLv(t), dk = lv / 3;
  const NIGHT = { g: '#3a3040', gl: '#4a3c4c', gd: '#2e2634', post: '#6a6070' };
  const G = mix(SCORIA, NIGHT.g, dk), GL = mix(SCORIA_L, NIGHT.gl, dk), GD = mix(SCORIA_D, NIGHT.gd, dk);
  const cx = Math.round(W / 2), fy = 150;
  const Y = (v) => fy - (v - s);
  R(0, 0, W, H, G);
  const roadX = (v) => cx + Math.round(Math.sin(v / 90) * 14);
  for (let y = 0; y < H; y++) { const v = s + fy - y; R(roadX(v) - 22, y, 44, 1, GL); }
  // ヘッドランプの あかり（夜に あるく とき。前に のびる だいけい）
  const walkingNight = lv === 3 && t >= T.out;
  if (walkingNight) { const bx = t < T.go ? climberPos(t, W).x : cx; for (let r = 0; r < 44; r++) { const w = 6 + Math.floor(r / 3) * 2; R(bx - w / 2, fy - 22 - r, w, 1, '#7a6458'); } }
  const P = 600;
  for (let i = 0; i < 120; i++) {
    const v = Math.floor(s / P) * P + Math.round(hash(i) * P);
    for (const vv of [v, v + P]) {
      const y = Y(vv); if (y < -10 || y > H + 10) continue;
      const x = Math.round(hash(i + 300) * W);
      if (Math.abs(x - roadX(vv)) < 24) { if (i % 3 === 0) R(roadX(vv) - 14 + (i % 5) * 4, y, 10, 1, GD); continue; }
      if (i % 8 === 0) { const w = i % 16 === 0 ? 14 : 8, h = i % 16 === 0 ? 8 : 5; R(x - w / 2, y - h, w, h, INK); R(x - w / 2 + 1, y - h + 1, w - 2, h - 1, mix(LAVA, '#2a2430', dk)); }
      else R(x, y, 2, 1, i % 2 ? GD : mix('#b8785c', NIGHT.gl, dk));
    }
  }
  const POST = mix('#c8b090', NIGHT.post, dk), ROPE = mix('#e8d8a0', NIGHT.post, dk);
  for (let i = 0; i < 12; i++) {
    const v = Math.floor(s / 40) * 40 + i * 40 - 80;
    const y = Y(v); if (y < -16 || y > H + 16) continue;
    for (const side of [-1, 1]) { const x = roadX(v) + side * 26; R(x - 1, y - 12, 3, 13, INK); R(x, y - 11, 1, 11, POST); }
  }
  for (let y = 0; y < H; y++) { const v = s + fy - y; R(roadX(v) - 26, y - 9, 1, 1, ROPE); R(roadX(v) + 26, y - 9, 1, 1, ROPE); }
  // 九合目の 上の 雪の のこり
  const sy = Y(860);
  if (sy > -30 && sy < H + 10) { const SN = mix('#f4f6fa', '#8a90a8', dk); for (let r = 0; r < 26; r++) { const w = Math.max(2, 22 - Math.abs(r - 8) * 2 + (r % 3)), x = 44 - Math.floor(w / 2) + (r >> 2); R(x - 1, sy - 26 + r, w + 2, 1, INK); R(x, sy - 26 + r, w, 1, SN); } }
  // 夜：先を いく 人の ヘッドランプ（道に そって ならぶ。ちらちら）
  if (lv === 3 && t >= T.out) for (let i = 0; i < 9; i++) {
    const v = s + 70 + i * 34, y = Y(v); if (y < 30) continue;
    if ((i + Math.floor(t * 5)) % 6) R(roadX(v) - 4 + (i % 3) * 4, y, 2, 1, '#f8e070');
  }
  // 空と 山頂の ふち
  const ridge = Math.round(14 + Math.min(1, s / 1190) * 18);
  const sunset = t >= 3.4 && t < T.inHut ? Math.min(2, 1 + Math.floor((t - 3.4) / 0.5)) : 0;
  let skyA = ['#6aa8e4', '#5a98d8'];
  if (sunset === 1) skyA = ['#e8a070', '#c88a7a']; else if (sunset === 2) skyA = ['#f08a50', '#8a6a90'];
  if (lv > 0 && t < T.go) skyA = [mix('#f08a50', '#141a3a', dk), mix('#8a6a90', '#0e1230', dk)];
  if (t >= T.go) skyA = [['#f8c888', '#6aa8e4'], ['#e8906a', '#5a5a8a'], ['#3a3a6a', '#1c2448'], ['#141a3a', '#0e1230']][lv];
  if (t >= T.morn) skyA = ['#8cc8f0', '#6aa8e4'];
  // 右（東）は 山の かたが 下がって、雲海と その 上の 空が 見える（日は 東北東から のぼる）
  const east = Math.round(W * 0.62);
  // 山頂の ふち（九合目から 見た 形を OpenStreetMap の 山頂の 高さ・方角から 計算）：
  //   まん中＝奥宮（鳥居。いちばん 高く 見える）、左に 剣ヶ峰の こぶ、右は 伊豆岳・成就岳と 東へ 下がって いく
  const SKY_PTS = [[0, 12], [0.1, 4], [0.16, 1], [0.24, 5], [0.36, 3], [0.5, 0], [0.62, 4], [0.75, 11], [0.88, 24], [1, 36]];
  const skyline = (u) => { for (let i = 1; i < SKY_PTS.length; i++) { const [a, ya] = SKY_PTS[i - 1], [b, yb] = SKY_PTS[i]; if (u <= b) return ya + (yb - ya) * (u - a) / (b - a); } return 36; };
  const gTop = (x) => ridge + Math.round(skyline(x / W) + hash(x >> 3) * 2);
  const hz = ridge + 22; // 雲海の 上の ふち（東の 地平）
  for (let x = 0; x < W; x++) { const g = gTop(x); R(x, 0, 1, g, skyA[0]); R(x, 0, 1, 6, skyA[1]); }
  if (lv === 3) for (let j = 0; j < 30; j++) { const x = Math.round(hash(j + 5) * W), y = 1 + Math.round(hash(j + 45) * (ridge - 4)); if ((j + Math.floor(t * 3)) % 7) R(x, y, 1, 1, '#f6f2ea'); }
  if (t >= T.sunUp) { // 日の 出（東の 雲海から、コマで 1ドットずつ）
    const rise = Math.min(18, Math.floor((t - T.sunUp) / 0.1)), sx = W - 34, sc = hz + 9 - rise;
    for (let y = -9; y <= 9; y++) { const w = Math.round(Math.sqrt(Math.max(0, 90 - y * y))); if (sc + y < hz) R(sx - w, sc + y, w * 2, 1, lv ? '#f8c050' : '#fff0a0'); }
  }
  const SEA = [['#f4f6fa', '#dfe6ee'], ['#f0d0c8', '#d8b0b0'], ['#6a6a8a', '#5a5a78'], ['#3a3e5a', '#30344e']][lv];
  for (let x = east; x < W; x++) { const g = gTop(x); if (g > hz) { R(x, hz, 1, g - hz, SEA[0]); if (x % 23 < 14) R(x, hz + 5 + (x % 3) * 3, 1, 1, SEA[1]); } }
  const RD = mix('#6a3a30', '#2a2230', dk);
  for (let x = 0; x < W; x++) { const g = gTop(x); R(x, g - 1, 1, 3, RD); R(x, g - 1, 1, 1, INK); }
  if (t >= T.morn - 0.2) {
    const tx = Math.round(W / 2), ty = gTop(tx) - 1;
    R(tx - 9, ty - 12, 19, 3, INK); R(tx - 8, ty - 11, 17, 1, '#c84a3a'); R(tx - 6, ty - 8, 13, 1, INK);
    R(tx - 6, ty - 9, 2, 9, INK); R(tx + 5, ty - 9, 2, 9, INK);
  }
  // 山小屋
  const drawH = (h) => {
    const y = Y(h.v); if (y < -10 || y > H + 70) return;
    const w = h.stay ? 100 : 136;
    const x0 = h.stay ? STAY_X0(W) : h.side < 0 ? 4 : W - 4 - w;
    drawHut(ctx, x0, y, h.st, w, lv >= 2);
    if (lv) { ctx.fillStyle = `rgba(14,18,48,${[0, 0.25, 0.45, 0.55][lv]})`; ctx.fillRect(x0 - 4, y - 56, w + 8, 57); // 夜の かべ・やね
      if (lv >= 2) { const wt = y - 40; for (const wx of [8, w - 30]) R(x0 + wx + 1, wt + 13, 20, 10, '#f0c860'); } }
    if (!h.stay) drawPost(ctx, roadX(h.v) - h.side * 40, y + 6, h.st);
    if (h.stay && t >= T.night && t < T.out) { // ねて いる（Z が のぼる。コマで）
      for (let k = 0; k < 3; k++) { const f = (Math.floor((t - T.night) * 3) + k) % 6; if (f < 3) drawText(ctx, 'Z', x0 + w / 2 + 6 + f * 5, y - 58 - f * 7, { font: 'small', color: '#f6f2ea' }); }
    }
  };
  for (const h of HUTS) if (Y(h.v) <= fy) drawH(h);
  const step = Math.floor(t * 4) % 2;
  const cp = climberPos(t, W);
  if (cp.show) climberBack(ctx, cp.x, cp.y, cp.walk ? step : 0, pk, lv === 3 ? 1 : 0);
  for (const h of HUTS) if (Y(h.v) > fy) drawH(h);
  if (lv === 3) { ctx.fillStyle = 'rgba(14,18,48,0.25)'; ctx.fillRect(0, ridge + 4, W, H); }
  whiteFade(ctx, W, H, t);
}
// 登山者の いばしょ（小屋へ 入る・出る ところだけ 動く）
function climberPos(t, W) {
  const cx = Math.round(W / 2), fy = 150;
  const door = { x: STAY_X0(W) + 50, y: fy - 5 };
  const lerp = (a, b, k) => Math.round(a + (b - a) * k);
  if (t >= T.stop && t < T.inHut) { const k = (t - T.stop) / (T.inHut - T.stop); return { x: lerp(cx, door.x, k), y: lerp(fy, door.y, k), walk: true, show: k < 0.95 }; }
  if (t >= T.inHut && t < T.out) return { show: false };
  if (t >= T.out && t < T.go) { const k = (t - T.out) / (T.go - T.out); return { x: lerp(door.x, cx, k), y: lerp(door.y, fy, k), walk: true, show: k > 0.05 }; }
  return { x: cx, y: fy, walk: t < T.stop || t >= T.go, show: true };
}


export class ClimbScene {
  constructor(game, next) {
    this.game = game;
    this.next = next;
    this.t = 0;
  }

  enter() { input.releaseAll(); audio.sfx('meow'); }

  update(dt) {
    this.t += dt;
    let skip = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; skip = true; }
    if (skip && this.t > 0.4) this.t = Math.max(this.t, CL);
    if (this.t >= LEN) {
      input.releaseAll();
      this.game.arrival = 'climb';
      this.game.startPlay(this.next);
    }
  }

  draw(ctx) { drawClimbView(ctx, screen.W, screen.H, this.t); }
}
