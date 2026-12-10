// ショップ：てらまるコインで買えるもの（首輪・帽子などの見た目、の予定）
// お店の人は ウィルニャ（姿のない キラキラ）。左の カウンターの上に うかんで、下の枠で しゃべる。
// いまは 枠だけ：たなに からの わくが並び、ウィルニャが「しょうひんは まだ じゅんびちゅう」。
// 品物は src/data/archive.js の SHOP_ITEMS に足す（買う しくみは 最初の品物といっしょに作る）。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { UI } from '../art/palette.js';
import { SHOP_ITEMS } from '../data/archive.js';
import { tr } from '../i18n/index.js';
import { drawBackdrop, drawCoins } from './frame.js';
import { drawVoiceBox, drawPresence } from '../game/voice.js';

const COLS = 4;
const ROWS = 2;

export class ShopScene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.backBtn = new Button('back', tr('select.back'), { font: 'small', pad: 6 });
  }

  enter() { input.releaseAll(); }

  update(dt) {
    this.t += dt;
    this.backBtn.place(6, 6, 44, 16);
    if (input.hit(KEY.pause)) { this.game.toTitle(); return; }
    for (const p of input.fresh()) {
      if (this.backBtn.contains(p.x, p.y)) { p.role = 'button:back'; audio.sfx('ui'); this.game.toTitle(); return; }
      p.role = 'none';
    }
  }

  draw(ctx) {
    const W = screen.W;
    drawBackdrop(ctx, 'shotengai', tr('shop.title'));
    this.backBtn.draw(ctx, { pressed: this.backBtn.isHeld() });
    drawCoins(ctx, this.game.save.coins, W - 6, 7);

    // たな（右がわ）：木の板と、品物の わく
    const LEFT = 78; // 左の カウンター・ウィルニャの はば
    const gap = 6;
    const cw = Math.floor((W - LEFT - 18 - gap * (COLS - 1)) / COLS);
    const ch = 36;
    const total = cw * COLS + gap * (COLS - 1);
    const x0 = LEFT + 8;
    for (let r = 0; r < ROWS; r++) {
      const y = 34 + r * (ch + 14);
      for (let c = 0; c < COLS; c++) {
        const x = x0 + c * (cw + gap);
        const item = SHOP_ITEMS[r * COLS + c];
        panel(ctx, x, y, cw, ch, item ? UI.cream : '#e4dccf');
        if (!item) drawText(ctx, '？', x + cw / 2, y + ch / 2 - 6, { color: '#a89c8c', align: 'center' });
      }
      const by = y + ch + 2;
      ctx.fillStyle = UI.ink;
      ctx.fillRect(x0 - 8, by, total + 16, 6);
      ctx.fillStyle = '#c08a50';
      ctx.fillRect(x0 - 7, by + 1, total + 14, 3);
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(x0 - 7, by + 4, total + 14, 1);
    }

    // カウンター（左がわ）と、その上に うかぶ ウィルニャ
    const cx = Math.round(LEFT / 2);
    const cTop = 100;
    const cW = 48;
    const cL = cx - Math.round(cW / 2);
    ctx.fillStyle = UI.ink;
    ctx.fillRect(cL - 1, cTop - 1, cW + 2, 30);
    ctx.fillStyle = '#c08a50';
    ctx.fillRect(cL, cTop, cW, 5); // 天板
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(cL, cTop + 5, cW, 1);
    ctx.fillStyle = '#a87040';
    ctx.fillRect(cL, cTop + 6, cW, 22); // 前の板
    ctx.fillStyle = '#8a5a30';
    for (let x = cL + 8; x < cL + cW - 4; x += 12) ctx.fillRect(x, cTop + 8, 1, 18);
    drawPresence(ctx, cx, cTop - 26, this.t);

    // ウィルニャの ことば（1文字ずつ）
    const lines = SHOP_ITEMS.length ? tr('shop.hello') : tr('shop.soon');
    drawVoiceBox(ctx, lines, { x: 8, y: screen.H - 34, w: W - 16, t: this.t - 0.3, now: this.t, align: 'left' });
  }
}
