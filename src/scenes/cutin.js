// ボス戦の カットイン（2026-12-25 ユーザー：はじまる 前に 左右から ボスと てらまるが 出てきて「ボス戦が はじまるぞ」）
// play の 上に かさねて 描く（overlay）。画面を 少し くらく → 左右から ななめの 帯が すべりこみ、その上に てらまる（左）と ボス（右）が すべりこむ →
// まん中に「VS」と キラキラ、上に「ボスせん！」、それぞれの 下に 名前 → すべって 出ていく → done()。タップ・けっていで とばせる。
// 絵は 町の 絵を そのまま 整数倍に（1まいの 絵の 中で ドットの 大きさは そろう）。ボスごとの 絵と 名前は bossLook()

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { audio } from '../core/audio.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { drawSpark, sparkSize } from '../game/voice.js';
import { tr } from '../i18n/index.js';

const IN = 0.35; // すべりこむ 秒数
const VS = 0.55; // 「VS」が 出る とき
const OUT = 2.3; // 出ていき はじめる とき
const LEN = 2.65;
const TERA = '#f0a040', TERA_D = '#c87020'; // てらまるがわの 帯（オレンジ）

// ボスの 絵・名前・帯の 色（play.stage.boss）
export function bossLook(kind) {
  switch (kind) {
    case 'oyabun': return { img: SPR.people.oyabun?.[0], name: tr('oyabun.name'), col: '#3a3a4a', colD: '#22222c' };
    case 'yokozuna': return { img: SPR.people.yokozuna?.[0], name: tr('yokozuna.name'), col: '#3a5a8a', colD: '#24406a' };
    case 'sakuya': return { img: SPR.people.sakuya?.[0], name: tr('sakuya.name'), col: '#e888a8', colD: '#c0607e' };
    default: return { img: SPR.boss.left?.[0] ?? SPR.boss.down[0], name: tr('boss.name'), col: '#6a5a8a', colD: '#4a3e68' };
  }
}

export class CutinScene {
  constructor(game, play, done) {
    this.game = game;
    this.play = play;
    this.done = done;
    this.overlay = true;
    this.t = 0;
    this.look = bossLook(play.stage.boss);
    this.vsSound = false;
  }

  enter() { input.releaseAll(); audio.sfx('warn'); }

  update(dt) {
    this.t += dt;
    if (!this.vsSound && this.t >= VS) { this.vsSound = true; audio.sfx('fever'); }
    let skip = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; skip = true; }
    if (skip && this.t > 0.6 && this.t < OUT) this.t = OUT;
    if (this.t >= LEN) {
      this.game.scenes.pop();
      input.releaseAll();
      this.done?.();
    }
  }

  draw(ctx) {
    const W = screen.W, H = screen.H, t = this.t;
    // すべる わりあい（はいる：0→1、でる：1→0）。1ドット きざみ
    const kin = Math.min(1, t / IN), kout = t > OUT ? Math.min(1, (t - OUT) / (LEN - OUT)) : 0;
    const ease = (k) => 1 - (1 - k) * (1 - k);
    const slide = Math.round((1 - ease(kin)) * W + ease(kout) * W);
    ctx.fillStyle = `rgba(20,12,8,${0.5 * (1 - kout)})`;
    ctx.fillRect(0, 0, W, H);
    // ななめの 帯（左：てらまる、右：ボス。さかいめは ななめ）
    const top = 30, bot = H - 26, mid = Math.round(W / 2);
    for (let y = top; y < bot; y++) {
      const cut = mid + Math.round((y - (top + bot) / 2) * -0.35); // ななめの さかい
      ctx.fillStyle = y < top + 2 || y >= bot - 2 ? TERA_D : TERA;
      ctx.fillRect(-slide, y, cut, 1);
      ctx.fillStyle = y < top + 2 || y >= bot - 2 ? this.look.colD : this.look.col;
      ctx.fillRect(cut + slide, y, W - cut, 1);
      ctx.fillStyle = '#fff4e0';
      ctx.fillRect(cut - 1 + (y % 2 ? -slide : slide), y, 2, 1); // さかいめの ひかり
    }
    // てらまる（左から）とボス（右から）
    const put = (img, cx, dir) => {
      if (!img) return;
      const k = Math.max(1, Math.min(4, Math.floor(100 / img.height)));
      const w = img.width * k, h = img.height * k;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, Math.round(cx - w / 2 + dir * slide), bot - 18 - h, w, h);
      return h;
    };
    put(SPR.cat.right[0], Math.round(W * 0.24), -1);
    put(this.look.img, Math.round(W * 0.76), 1);
    // 名前
    // 名前（帯の 下の はし。下の HUD に かさならない よう 帯の 中）
    drawText(ctx, tr('cutin.tera'), Math.round(W * 0.24) - slide, bot - 13, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
    drawText(ctx, this.look.name, Math.round(W * 0.76) + slide, bot - 13, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
    // 上の「ボスせん！」
    drawText(ctx, tr('cutin.title'), mid, 8 - Math.round(ease(kout) * 40), { font: 'small', scale: 2, color: '#f8e070', outline: UI.ink, align: 'center' });
    // まん中の「VS」（ポンと 出る：3コマで 大きさ）と キラキラ
    if (t >= VS && kout < 1) {
      const f = Math.min(2, Math.floor((t - VS) * 12));
      const sc = [4, 2, 3][f];
      const y = Math.round((top + bot) / 2) - 4 * sc;
      drawText(ctx, 'VS', mid, y, { font: 'small', scale: sc, color: '#f8e070', outline: UI.ink, align: 'center' });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        drawSpark(ctx, mid + Math.round(Math.cos(a) * 30), Math.round((top + bot) / 2) + Math.round(Math.sin(a) * 22), sparkSize(t * 1.5 + i / 6));
      }
    }
  }
}
