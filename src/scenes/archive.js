// アーカイブ：コインでは買えないもの・読み物
// タブ：ずかん（メロメロにした相手）／おとしもの／にっき（あとの2つは じゅんびちゅう）
// ずかんは 会ったことのある相手だけ 絵と名前が出る。まだの相手は かげと「？？？」。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { ZUKAN, ARCHIVE_TABS } from '../data/archive.js';
import { tr } from '../i18n/index.js';
import { drawBackdrop, drawNotice, silhouette, inside } from './frame.js';

const COLS = 7;

export class ArchiveScene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.tab = 0;
    this.sel = 0; // ずかんで えらんでいる相手
    this.backBtn = new Button('back', tr('select.back'), { font: 'small', pad: 6 });
    this.tabBtns = ARCHIVE_TABS.map((t) => new Button(`tab:${t.id}`, tr(`archive.tabs.${t.id}`), { font: 'small', pad: 3 }));
    this.cards = [];
    this.layout();
  }

  enter() { input.releaseAll(); }

  get met() { return this.game.save.archive?.met ?? {}; }

  setTab(i) {
    if (i === this.tab || i < 0 || i >= ARCHIVE_TABS.length) return;
    this.tab = i;
    audio.sfx('ui');
  }

  layout() {
    const W = screen.W;
    this.backBtn.place(6, 6, 44, 16);
    const tw = 64;
    const x0 = Math.round(W / 2 - (tw * this.tabBtns.length + 4 * (this.tabBtns.length - 1)) / 2);
    this.tabBtns.forEach((b, i) => b.place(x0 + i * (tw + 4), 26, tw, 14));
    const cw = 38;
    const ch = 44;
    const gx = Math.round(W / 2 - (cw * COLS + 4 * (COLS - 1)) / 2);
    this.cards = ZUKAN.map((id, i) => ({ id, i, x: gx + (i % COLS) * (cw + 4), y: 48 + Math.floor(i / COLS) * (ch + 4), w: cw, h: ch }));
  }

  update(dt) {
    this.t += dt;
    this.layout();
    if (input.hit(KEY.pause)) { this.game.toTitle(); return; }
    for (const p of input.fresh()) {
      if (this.backBtn.contains(p.x, p.y)) { p.role = 'button:back'; audio.sfx('ui'); this.game.toTitle(); return; }
      const ti = this.tabBtns.findIndex((b) => b.contains(p.x, p.y));
      if (ti >= 0) { p.role = `button:${this.tabBtns[ti].id}`; this.setTab(ti); continue; }
      const c = this.tab === 0 && this.cards.find((k) => inside(k, p));
      p.role = 'none';
      if (c && c.i !== this.sel) { this.sel = c.i; audio.sfx('ui'); }
    }
    // キー：上下でタブ、左右（ずかんでは 上下左右）で相手をえらぶ
    if (this.tab === 0) {
      const n = ZUKAN.length;
      if (input.hit(KEY.left)) this.sel = (this.sel + n - 1) % n;
      if (input.hit(KEY.right)) this.sel = (this.sel + 1) % n;
      if (input.hit(KEY.down) && this.sel + COLS < n) this.sel += COLS;
      if (input.hit(KEY.up)) { if (this.sel >= COLS) this.sel -= COLS; else this.setTab(this.tab - 1); }
    } else {
      if (input.hit(KEY.left)) this.setTab(this.tab - 1);
      if (input.hit(KEY.right)) this.setTab(this.tab + 1);
    }
  }

  draw(ctx) {
    const W = screen.W;
    const H = screen.H;
    drawBackdrop(ctx, 'jutaku', tr('archive.title'));
    this.backBtn.draw(ctx, { pressed: this.backBtn.isHeld() });
    this.tabBtns.forEach((b, i) => b.draw(ctx, { pressed: b.isHeld(), lit: i === this.tab }));
    // えらんでいるタブの下に 線
    const tb = this.tabBtns[this.tab];
    ctx.fillStyle = UI.orangeD;
    ctx.fillRect(tb.x + 4, tb.y + tb.h + 1, tb.w - 8, 2);

    if (!ARCHIVE_TABS[this.tab].ready) {
      drawNotice(ctx, tr('archive.soon'), W / 2, 100);
      return;
    }
    for (const c of this.cards) this.drawCard(ctx, c, c.i === this.sel);

    // 下：えらんでいる相手の名前と、メロメロにした回数
    const id = ZUKAN[this.sel];
    const n = this.met[id] ?? 0;
    const y = H - 30;
    panel(ctx, 8, y, W - 16, 24, UI.cream);
    if (n > 0) {
      drawText(ctx, tr(`target.${id}.name`), 16, y + 6, { color: UI.ink });
      const label = tr('archive.count');
      const dw = digitsWidth(String(n));
      drawText(ctx, label, W - 16 - dw - 4 - textWidth(label, 'small'), y + 8, { font: 'small', color: '#6a6258' });
      drawDigits(ctx, n, W - 16 - dw, y + 9, { color: UI.ink });
    } else {
      drawText(ctx, tr('archive.unknown'), 16, y + 6, { color: '#8a8278' });
      drawText(ctx, tr('archive.hint'), W - 16, y + 8, { font: 'small', color: '#6a6258', align: 'right' });
    }
  }

  drawCard(ctx, c, focused) {
    const known = (this.met[c.id] ?? 0) > 0;
    const y = c.y + (focused ? -Math.round(Math.abs(Math.sin(this.t * 4)) * 2) : 0);
    panel(ctx, c.x, c.y + 2, c.w, c.h, UI.ink);
    panel(ctx, c.x, y, c.w, c.h, focused ? '#ffe8b8' : known ? UI.cream : '#e4dccf');
    const fr = SPR.people[c.id];
    const img = known ? fr[Math.floor(this.t * 2) % 2 && focused ? 1 : 0] : silhouette(fr[0]);
    // 子連れは 子どもも となりに（親と子を ひとまとまりにして まん中に）
    const kid = c.id === 'family' && SPR.kids?.family ? SPR.kids.family[0] : null;
    const kw = kid ? kid.width - 4 : 0;
    const px = Math.round(c.x + c.w / 2 - (img.width + kw) / 2);
    const foot = y + c.h - 5;
    ctx.drawImage(img, px, foot - img.height);
    if (kid) ctx.drawImage(known ? kid : silhouette(kid), px + img.width - 4, foot - kid.height);
    if (!known) drawText(ctx, '？', c.x + c.w / 2, y + 4, { font: 'small', color: '#6a6258', align: 'center' });
  }
}

