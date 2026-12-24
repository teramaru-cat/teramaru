// 富士山を のぼる 場面（五合目 → 山頂。2026-12-24 ユーザー：登山口で あそぶ → 登山者の リュックに 入って のぼる）
// 横から 見た 山の しゃめん（左下 → 右上）を、リュックを せおった 登山者が のぼる。リュックの 口から てらまるの 頭が ちょこんと 出る。
// 六合目〜九合目の 山小屋と 看板が とおりすぎ、左下の 雲海が だんだん 下へ。空は 上ほど こい 青。さいごに 白く なって 山頂（stage.next）。
// タップ・けっていで とばせる。てらまるは しゃべらない。サクヤヒメの はじめの ことばに「リュックから ねこが」を たす（game.arrival = 'climb'）。
// 絵は かり（見くらべで きめる）。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { audio } from '../core/audio.js';
import { drawText, textWidth } from '../core/text.js';
import { SPR } from '../art/sprites.js';
import { TARGETS } from '../data/targets.js';
import { tr } from '../i18n/index.js';

const INK = '#2a1d17';
const STEP = 1.5; // 1つの 合目を とおりすぎる 秒数
const STATIONS = 4; // 六・七・八・九
const FADE_IN = 0.35, FADE_OUT = 0.5;
export const CLIMB_LEN = STEP * STATIONS + 0.8 + FADE_OUT;
const SLOPE = 0.42; // しゃめんの かたむき
const hash = (i) => ((Math.imul(i + 7, 2654435761) >>> 0) % 1000) / 1000;

// 1まいの 絵（t：はじまってからの 秒数。sample の 見くらべでも つかう）
export function drawClimbView(ctx, W, H, t) {
  const R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(a), Math.round(b), w, h); };
  const k = Math.min(1, t / (STEP * STATIONS + 0.8)); // のぼった わりあい
  const cx = Math.round(W / 2 - 20);
  const slopeY = (x) => Math.round(H * 0.72 - (x - cx) * SLOPE);
  const speed = 150; // しゃめんに そって 進む はやさ（よこ）
  const s = t * speed;
  // 空（上ほど こい。のぼるほど こく）
  const sky = k < 0.5 ? ['#7ab8e8', '#94c8f0', '#b0d8f4'] : ['#5a9ad8', '#7ab4e8', '#9ccaf0'];
  R(0, 0, W, H, sky[2]); R(0, 0, W, 60, sky[1]); R(0, 0, W, 26, sky[0]);
  // 雲海（左下。のぼるほど 下へ）
  const cy = Math.round(H * 0.62 + k * 34);
  R(0, cy, W, H - cy, '#f4f6fa');
  for (let i = 0; i < 8; i++) {
    const x = Math.round(((hash(i) * (W + 80) - t * 6) % (W + 80) + W + 80) % (W + 80)) - 40;
    R(x - 14, cy - 4, 28, 4, '#f4f6fa'); R(x - 8, cy - 7, 16, 3, '#f4f6fa');
    R(x - 18, cy + 6, 36, 1, '#dfe6ee');
  }
  // 山の しゃめん（右上へ。赤茶の 砂れき）
  for (let x = 0; x < W; x++) { const y = slopeY(x); R(x, y, 1, H - y, '#9a5a44'); R(x, y, 1, 1, INK); }
  for (let i = 0; i < 70; i++) { // つぶつぶ（しゃめんと いっしょに ながれる）
    const u = hash(i) * 900, x = Math.round(((u - s) % 900 + 900) % 900) - 40;
    const y = slopeY(x) + 4 + Math.round(hash(i + 50) * (H * 0.4));
    R(x, y, 2, 1, i % 2 ? '#8a4c38' : '#a86a52');
  }
  // 六〜九合目の 山小屋と 看板（しゃめんに そって 右から 左へ）
  for (let i = 0; i < STATIONS; i++) {
    const x = Math.round(cx + 200 + i * STEP * speed - s);
    if (x < -70 || x > W + 70) continue;
    const y = slopeY(x);
    R(x - 26, y - 26, 44, 22, INK); R(x - 25, y - 25, 42, 21, '#b08858'); // 小屋
    R(x - 28, y - 31, 48, 6, INK); R(x - 27, y - 30, 46, 4, '#5a6a8a'); // トタンの やね
    R(x - 6, y - 16, 10, 12, INK); R(x - 5, y - 15, 8, 11, '#5a3a28');
    const label = tr('climb.station')[i];
    const tw = textWidth(label, 'small');
    R(x + 22, y - 28, 1, 24, INK);
    R(x + 22 - Math.floor(tw / 2) - 3, y - 40, tw + 6, 12, INK); R(x + 22 - Math.floor(tw / 2) - 2, y - 39, tw + 4, 10, '#f0e2c0');
    drawText(ctx, label, x + 22, y - 38, { font: 'small', color: INK, align: 'center' });
  }
  // 登山者（横から。右へ のぼる。足は 2コマ）とリュック、リュックの 口から てらまる
  const L = TARGETS.tozansha.look;
  const step = Math.floor(t * 4) % 2;
  const fy = slopeY(cx);
  const bob = step;
  // 足
  const leg = (dx, up) => { R(cx + dx - 1, fy - 14 - up, 5, 14, INK); R(cx + dx, fy - 14 - up, 3, 12, L.bottom); R(cx + dx - 1, fy - 3 - up, 6, 3, L.shoes); };
  leg(step ? -3 : 3, 2); leg(step ? 4 : -2, 0);
  // 体（ウインドブレーカー）
  R(cx - 5, fy - 32 - bob, 13, 19, INK); R(cx - 4, fy - 31 - bob, 11, 17, L.top);
  R(cx + 6, fy - 28 - bob, 4, 11, INK); R(cx + 7, fy - 27 - bob, 2, 9, L.top); // うで（つえを もつ）
  R(cx + 10, fy - 22 - bob, 1, 22 + bob, '#6a4a30'); // つえ
  // 頭と ぼうし
  R(cx - 3, fy - 41 - bob, 10, 10, INK); R(cx - 2, fy - 40 - bob, 8, 8, L.skin);
  R(cx + 4, fy - 37 - bob, 1, 1, INK); // 目
  R(cx - 4, fy - 43 - bob, 12, 4, INK); R(cx - 3, fy - 42 - bob, 10, 2, L.capColor); R(cx + 6, fy - 40 - bob, 4, 1, L.capColor);
  // リュック（せなか。大きい）と てらまるの 頭（口から 上だけ）
  const bx = cx - 17, by = fy - 36 - bob;
  const cat = SPR.cat.down[0]; // 前むき（顔が 見える）
  const peek = 14;
  ctx.save(); ctx.beginPath(); ctx.rect(bx - 4, by - 20, 24, 20 + 1); ctx.clip();
  ctx.drawImage(cat, Math.round(bx + 7 - cat.width / 2), Math.round(by + 1 - peek));
  ctx.restore();
  R(bx, by, 13, 24, INK); R(bx + 1, by + 1, 11, 22, L.backpack); R(bx + 1, by + 1, 11, 3, '#2a4a98'); R(bx + 3, by + 12, 7, 6, '#2a4a98');
  // 白（はじめと おわり）
  const white = t < FADE_IN ? 1 - t / FADE_IN : t > CLIMB_LEN - FADE_OUT ? (t - (CLIMB_LEN - FADE_OUT)) / FADE_OUT : 0;
  if (white > 0) { ctx.fillStyle = `rgba(255,250,240,${Math.min(1, white)})`; ctx.fillRect(0, 0, W, H); }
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
    if (skip && this.t > 0.4) this.t = Math.max(this.t, CLIMB_LEN - FADE_OUT);
    if (this.t >= CLIMB_LEN) {
      input.releaseAll();
      this.game.arrival = 'climb';
      this.game.startPlay(this.next);
    }
  }

  draw(ctx) { drawClimbView(ctx, screen.W, screen.H, this.t); }
}
