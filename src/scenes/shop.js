// ショップ：てらまるコインで買えるもの（首輪・帽子などの見た目、の予定）
// いまは 枠だけ：たなに からの わくが並び、「しょうひんは じゅんびちゅう」。
// 品物は src/data/archive.js の SHOP_ITEMS に足す（買う しくみは 最初の品物といっしょに作る）。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { UI } from '../art/palette.js';
import { SHOP_ITEMS } from '../data/archive.js';
import { tr } from '../i18n/index.js';
import { drawBackdrop, drawCoins, drawNotice } from './frame.js';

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

    // たな（木の板）と、品物の わく
    const cw = 56;
    const ch = 36;
    const gap = 8;
    const x0 = Math.round(W / 2 - (cw * COLS + gap * (COLS - 1)) / 2);
    for (let r = 0; r < ROWS; r++) {
      const y = 34 + r * (ch + 14);
      for (let c = 0; c < COLS; c++) {
        const x = x0 + c * (cw + gap);
        const item = SHOP_ITEMS[r * COLS + c];
        panel(ctx, x, y, cw, ch, item ? UI.cream : '#e4dccf');
        if (!item) drawText(ctx, '？', x + cw / 2, y + ch / 2 - 6, { color: '#a89c8c', align: 'center' });
      }
      // 板
      const by = y + ch + 2;
      ctx.fillStyle = UI.ink;
      ctx.fillRect(x0 - 8, by, cw * COLS + gap * (COLS - 1) + 16, 6);
      ctx.fillStyle = '#c08a50';
      ctx.fillRect(x0 - 7, by + 1, cw * COLS + gap * (COLS - 1) + 14, 3);
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(x0 - 7, by + 4, cw * COLS + gap * (COLS - 1) + 14, 1);
    }
    if (!SHOP_ITEMS.length) drawNotice(ctx, tr('shop.soon'), W / 2, 152);
  }
}
