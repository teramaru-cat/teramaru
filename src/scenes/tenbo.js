// スカイツリーの てんぼうだい（かくしステージ skytree の 入口に ふれると。2026-12-23 ユーザー）
// エレベーターで のぼる → 上から 東京が 見えて、川の むこうに 国技館（みどりの やね）
// → ウィルニャ「あそこに ファクタの けはいが するにゃ」→ 白く ひかって ワープ → つぎの ステージ（stage.next：どすこい よこづな）。
// ながめの 絵は ヴィジュアル班（art の drawTenbo(ctx, W, H, t) が あれば それを。ない ときは かりの ベタぬり）。
// てらまるは しゃべらない。セリフは i18n の tenbo

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, shownChars, totalChars } from '../game/voice.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';
import { SPR } from '../art/sprites.js';

const UP = 1.4; // のぼる 秒数
const WARP = 0.9; // ワープの 白い ひかりの 秒数

export class TenboScene {
  constructor(game, play) {
    this.game = game;
    this.play = play;
    this.next = play.stage.next;
    this.phase = 'up';
    this.t = 0;
    this.now = 0;
    this.page = 0;
    const sv = game.save;
    // 2回目からは 短く
    this.pages = tr((sv.seenIntro ?? []).includes('tenbo') ? 'tenbo.short' : 'tenbo.lines');
  }

  get overlay() { return false; }

  enter() { input.releaseAll(); }

  update(dt) {
    this.t += dt;
    this.now += dt;
    if (this.phase === 'up') {
      if (this.t >= UP) { this.phase = 'view'; this.t = 0; }
      return;
    }
    if (this.phase === 'view') {
      const lines = this.pages[this.page];
      if (this.t > 0.05 && Math.floor((this.t - dt) * 18) < Math.floor(this.t * 18) && shownChars(this.t) <= totalChars(lines)) audio.sfx('voice');
      let go = input.hit(KEY.confirm);
      for (const p of input.fresh()) { p.role = 'none'; go = true; }
      if (!go || this.t < 0.25) return;
      if (shownChars(this.t) < totalChars(lines)) { this.t = 99; return; }
      audio.sfx('ui');
      this.page++;
      this.t = 0;
      if (this.page >= this.pages.length) {
        const sv = this.game.save;
        sv.seenIntro = [...new Set([...(sv.seenIntro ?? []), 'tenbo'])];
        save(sv);
        this.phase = 'warp';
        audio.sfx('catch');
      }
      return;
    }
    if (this.phase === 'warp' && this.t >= WARP) {
      input.releaseAll();
      this.game.startPlay(this.next);
    }
  }

  draw(ctx) {
    const W = screen.W;
    const H = screen.H;
    if (this.phase === 'up') {
      // エレベーター：街の 絵が 下へ 流れて 空の 色へ
      const k = Math.min(1, this.t / UP);
      this.play.draw(ctx);
      ctx.fillStyle = `rgba(150,200,240,${k})`;
      ctx.fillRect(0, 0, W, H);
      drawText(ctx, tr('tenbo.up'), W / 2, H / 2 - 4, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
      return;
    }
    this.drawView(ctx, W, H);
    if (this.phase === 'view') {
      const lines = this.pages[this.page];
      const w = Math.min(W - 16, 300);
      const h = 3 * 10 + 8;
      drawVoiceBox(ctx, lines, { x: Math.round(W / 2 - w / 2), y: H - h - 8, w, t: this.t, now: this.now, align: 'left', more: true });
    } else {
      // ワープ：まん中から 白く ひろがる
      const k = Math.min(1, this.t / WARP);
      ctx.fillStyle = `rgba(255,250,240,${k})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ながめ（ヴィジュアル班の 絵が あれば それ。ない ときは かり：空・とおくの まち・川・国技館の みどりの やね）
  drawView(ctx, W, H) {
    if (SPR.tenbo?.draw) { SPR.tenbo.draw(ctx, W, H, this.now); return; }
    ctx.fillStyle = '#9ccfee';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c8e4f6';
    ctx.fillRect(0, 40, W, 20);
    // とおくの ビル
    ctx.fillStyle = '#a8b4c4';
    for (let x = 0, i = 0; x < W; i++) { const w = 10 + ((i * 7) % 12); const h = 8 + ((i * 13) % 18); ctx.fillRect(x, 70 - h, w, h); x += w + 2; }
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(0, 70, W, H - 70);
    // 川
    ctx.fillStyle = '#6aa8d8';
    ctx.fillRect(0, 92, W, 10);
    // 国技館（みどりの やね）
    const cx = Math.round(W * 0.62);
    ctx.fillStyle = '#e8e4dc';
    ctx.fillRect(cx - 22, 116, 44, 12);
    ctx.fillStyle = '#4a9a7a';
    ctx.fillRect(cx - 26, 108, 52, 8);
    ctx.fillRect(cx - 18, 102, 36, 6);
    // てまえの ガラスの わく
    ctx.fillStyle = '#5a6a7a';
    ctx.fillRect(0, 0, W, 4);
    ctx.fillRect(Math.round(W / 3) - 1, 0, 2, H);
    ctx.fillRect(Math.round((W * 2) / 3) - 1, 0, 2, H);
  }
}
