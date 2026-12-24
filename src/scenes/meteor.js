// ながれぼし：てんぼうだいから 国技館へ ワープする あいだ（2026-12-24 ユーザー：連絡.txt「横綱のとこまで、ピョーンと飛んでしまう。下から見ると流れ星みたいな」）。
// 国技館の 南西の 地上から 北東を 見あげる：手前に 国技館（みどりの やね・白い かべ・前に のぼり）、むこうに スカイツリー（2km 先）。
// 国技館の やねから てんぼうだいで 見たのと 同じ キラキラが のぼる。スカイツリーの てんぼうだいの 高さから 光が とびだして、弧を えがいて 近づきながら 国技館の やねへ おちる → キラッと はじけて 白く なり つぎの ステージ（どすこい よこづな）。
// タップ・けっていで とばせる。てらまるは しゃべらない。よこづなの はじめの ことばに「そらから なにか ふってきた」を たす（game.arrival = 'star'）。
// 光の 見た目：光の 一色の 小さな ねこの かげ（耳・頭・しっぽ・足だけ わかる。「え？ ねこ？」くらい）と キラキラの 尾（見くらべで ユーザーが 案D）

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { audio } from '../core/audio.js';
import { drawSpark, sparkSize, drawRisingSparks } from '../game/voice.js';

const FADE_IN = 0.35; // 白から ながめへ
const FLY0 = 0.7; // とびだす とき
const FLY = 1.6; // とんでいる 秒数
const AFTER = 0.7; // おちてから 白く なりはじめる まで
const FADE_OUT = 0.45;
export const METEOR_LEN = FLY0 + FLY + AFTER + FADE_OUT;

const INK = '#2a1d17';
const hash = (i) => ((Math.imul(i + 7, 2654435761) >>> 0) % 1000) / 1000;

// とんでいる 光の 位置（k：0〜1）。スカイツリーの てんぼうだい → 上へ ふくらむ 弧 → 国技館の やねの てっぺん
function path(W, H, k) {
  const L = layout(W, H);
  const p0 = { x: L.tx, y: L.deckY }, p2 = { x: L.kx, y: L.roofY - 2 };
  const p1 = { x: (p0.x + p2.x) / 2 + 10, y: Math.min(p0.y, p2.y) - 46 };
  const u = 1 - k;
  return { x: u * u * p0.x + 2 * u * k * p1.x + k * k * p2.x, y: u * u * p0.y + 2 * u * k * p1.y + k * k * p2.y };
}

// 画面の ならび（W：はば、H：180）
function layout(W, H) {
  const ground = H - 14; // 広場の 地面
  const kx = Math.round(W / 2 - 24); // 国技館の まん中
  const tx = Math.round(W / 2 + 46); // スカイツリー（国技館の うしろ）
  const tBase = H - 62, tTop = 18; // スカイツリーの 見える 下の はしと てっぺん（下は 国技館と まちに かくれる）
  const deckY = Math.round(tBase - (tBase - tTop) * 0.55); // 350m の てんぼうデッキ
  const roofY = H - 76; // 国技館の やねの てっぺん
  return { ground, kx, tx, tBase, tTop, deckY, roofY };
}

// 1まいの 絵（t：はじまってからの 秒数。sample の 見くらべでも つかう）
export function drawMeteorView(ctx, W, H, t) {
  const R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(a), Math.round(b), w, h); };
  const L = layout(W, H);
  // 空（ベタの 帯）と 雲
  R(0, 0, W, H, '#8cc8f0'); R(0, 46, W, 30, '#a4d4f4'); R(0, 76, W, 40, '#bce0f6');
  for (let i = 0; i < 4; i++) {
    const x = Math.round(((hash(i) * W + t * 3 * (1 + i % 2)) % (W + 60)) - 30), y = 14 + Math.round(hash(i + 9) * 40), s = i % 2 ? 2 : 1;
    R(x - 9 * s, y, 18 * s, 3 * s, '#ffffff'); R(x - 5 * s, y - 3 * s, 9 * s, 3 * s, '#ffffff');
  }
  // スカイツリー（2km 先。青みの ある 白、てんぼうデッキと 回廊、細い アンテナ）
  const tw = (y) => Math.max(1, Math.round(1 + 5 * Math.pow((y - L.tTop) / (L.tBase - L.tTop), 1.6)));
  for (let y = L.tTop; y < L.tBase; y++) { const k = tw(y); R(L.tx - k, y, k * 2, 1, INK); R(L.tx - k + 1, y, k * 2 - 2, 1, '#dfe8f0'); }
  R(L.tx, L.tTop - 8, 1, 8, '#8a98a8'); // アンテナ
  const galY = Math.round(L.tBase - (L.tBase - L.tTop) * 0.71);
  R(L.tx - 3, galY - 1, 6, 3, INK); R(L.tx - 2, galY, 4, 1, '#5a8ac8'); // 天望回廊
  R(L.tx - 5, L.deckY - 2, 10, 5, INK); R(L.tx - 4, L.deckY - 1, 8, 3, '#5a8ac8'); // 天望デッキ
  // とおくの まち（うすい 色の 四角）
  for (let i = 0, x = -4; x < W; i++) { const w = 10 + Math.round(hash(i + 30) * 16), h = 10 + Math.round(hash(i + 60) * 18); R(x, L.tBase + 4 - h, w, h + 40, hash(i + 90) > 0.5 ? '#b8c4d2' : '#a8b6c6'); x += w + 1; }
  R(0, L.tBase + 4, W, H, '#b0bccb');
  // 国技館（手前。みどりの やねは 下の だん・上の だん・てっぺんの こやね、白い かべに まど）
  const kx = L.kx, ry = L.roofY;
  R(kx - 70, ry + 34, 140, L.ground - ry - 34, INK); R(kx - 69, ry + 35, 138, L.ground - ry - 35, '#e8e4dc');
  for (let wx = kx - 62; wx < kx + 60; wx += 10) R(wx, ry + 42, 6, 9, '#8a98a8');
  R(kx - 12, L.ground - 16, 24, 16, INK); R(kx - 11, L.ground - 15, 22, 15, '#6a5a4a'); // 入口
  const tier = (y, hw, h, col) => { R(kx - hw - 1, y - 1, hw * 2 + 2, h + 2, INK); R(kx - hw, y, hw * 2, h, col); R(kx - hw, y, hw * 2, 1, '#6ab898'); };
  tier(ry + 22, 78, 12, '#4a9a7a'); tier(ry + 10, 54, 12, '#4a9a7a'); tier(ry + 2, 26, 8, '#5aaa8a');
  R(kx - 1, ry - 1, 2, 3, '#f0c040'); // てっぺんの かざり
  // 広場と のぼり（すもうの 色とりどりの のぼり。風で 2コマ）
  R(0, L.ground, W, H - L.ground, '#c8c0b0'); R(0, L.ground, W, 1, '#a8a090');
  const sway = Math.floor(t * 2) % 2;
  [['#d83a3a', 8], ['#3a6ab0', 22], ['#f0c040', 36], ['#4a9a6a', 50], ['#e86aa0', -50], ['#3a6ab0', -36], ['#d83a3a', -22]].forEach(([c, dx], i) => {
    const x = kx + (dx > 0 ? 84 + dx : -84 + dx);
    R(x, L.ground - 40, 1, 40, INK);
    R(x + 1, L.ground - 38 + ((i + sway) % 2), 5, 24, INK); R(x + 2, L.ground - 37 + ((i + sway) % 2), 3, 22, c);
  });
  // 国技館の 目じるし：てんぼうだいで 見たのと 同じ、やねから のぼる キラキラ（おちるまで。やねが 大きいので よこに ひろげる）
  if (t < FLY0 + FLY) drawRisingSparks(ctx, kx, ry - 4, t, 2.4);
  // 光（とんでいる あいだ）
  const k = (t - FLY0) / FLY;
  if (k > 0 && k < 1) {
    const e = k * k * (3 - 2 * k); // ゆっくり 出て、まん中で はやく、おちる まえに ゆっくり
    // 光の 尾：うしろの 位置に 小さな キラキラ（とおい ほど 小さく、ちかい ほど 大きい）
    const head = path(W, H, e);
    const gap = 9; // 尾は ねこの 体に かさならない ところから
    for (let j = 8; j >= 1; j--) {
      const kk = e - j * 0.035;
      if (kk <= 0) continue;
      const p = path(W, H, kk);
      if (Math.hypot(p.x - head.x, p.y - head.y) < gap) continue;
      const r = Math.max(1, Math.round((1 + kk * 2) * (1 - j / 10)));
      if ((j + Math.floor(t * 12)) % 3 === 0) continue; // ちらちら
      drawSpark(ctx, p.x, p.y, r);
    }
    drawGlowShadow(ctx, head.x, head.y, Math.floor(t * 8) % 2);
  }
  // おちた ところ：キラキラが はじける
  const h = t - FLY0 - FLY;
  if (h >= 0 && h < AFTER) {
    const p = path(W, H, 1);
    const n = 8, rr = 6 + Math.floor(h * 8) * 4; // 1秒 8コマで ひろがる
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; drawSpark(ctx, p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr * 0.6, sparkSize(h / AFTER * 0.9)); }
    if (h < 0.12) drawSpark(ctx, p.x, p.y, 5);
  }
  // 白（はじめと おわり）
  const white = t < FADE_IN ? 1 - t / FADE_IN : t > METEOR_LEN - FADE_OUT ? (t - (METEOR_LEN - FADE_OUT)) / FADE_OUT : 0;
  if (white > 0) { ctx.fillStyle = `rgba(255,250,240,${Math.min(1, white)})`; ctx.fillRect(0, 0, W, H); }
}

// ねこの かげ（柄なし。光の 一色で、とがった 耳・まるい 頭・上がった しっぽ・のばした 足だけ わかる 小さな 形。左むきで とぶ。2コマで 足を のばす／ちぢめる）
const SHADOW = [
  ['.o..o.........', 'oWooWo......o.', 'oWWWWo.....oWo', 'oWWWWWoooooWo.', '.oWWWWWWWWWWo.', 'oWWooooooooWWo', 'oo.........oo.'],
  ['.o..o.........', 'oWooWo......o.', 'oWWWWo.....oWo', 'oWWWWWoooooWo.', '.oWWWWWWWWWWo.', '.oWWoooooWWo..', '..oo.....oo...'],
];
function drawGlowShadow(ctx, cx, cy, f) {
  const rows = SHADOW[f % 2], x0 = Math.round(cx) - 7, y0 = Math.round(cy) - 3;
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    ctx.fillStyle = ch === 'W' ? '#fffbe8' : '#ffe870';
    ctx.fillRect(x0 + x, y0 + y, 1, 1);
  }));
}

export class MeteorScene {
  constructor(game, next) {
    this.game = game;
    this.next = next;
    this.t = 0;
    this.hit = false;
  }

  enter() { input.releaseAll(); audio.sfx('sparkle'); }

  update(dt) {
    this.t += dt;
    if (!this.hit && this.t >= FLY0 + FLY) { this.hit = true; audio.sfx('catch'); }
    let skip = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; skip = true; }
    if (skip && this.t > 0.4) this.t = Math.max(this.t, METEOR_LEN - FADE_OUT);
    if (this.t >= METEOR_LEN) {
      input.releaseAll();
      this.game.arrival = 'star';
      this.game.startPlay(this.next);
    }
  }

  draw(ctx) { drawMeteorView(ctx, screen.W, screen.H, this.t); }
}
