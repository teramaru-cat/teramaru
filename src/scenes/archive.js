// アーカイブ：コインでは買えないもの・読み物
// タブ：ずかん（メロメロにした相手）／おとしもの（街で ひろった物）／にっき（ウィルニャが書く。1回あそぶと1ページ）
// 会ったことのある相手・ひろった物だけ 絵と名前が出る。まだの物は かげと「？？？」。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { ZUKAN, ARCHIVE_TABS } from '../data/archive.js';
import { FINDS } from '../data/finds.js';
import { STAGES, isOpen, isReady } from '../data/areas.js';
import { diaryLines } from '../data/diary.js';
import { tr } from '../i18n/index.js';
import { drawBackdrop, drawNotice, silhouette, inside } from './frame.js';

const COLS = 7;

export class ArchiveScene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.tab = 0;
    this.sels = [0, 0, 0]; // タブごとに えらんでいる カード
    this.backBtn = new Button('back', tr('select.back'), { font: 'small', pad: 6 });
    this.tabBtns = ARCHIVE_TABS.map((t) => new Button(`tab:${t.id}`, tr(`archive.tabs.${t.id}`), { font: 'small', pad: 3 }));
    this.cards = [];
    this.page = 0; // にっき：0 が いちばん新しい ページ
    this.prevBtn = new Button('prev', '<', { pad: 4 });
    this.nextBtn = new Button('next', '>', { pad: 4 });
    this.layout();
  }

  enter() { input.releaseAll(); }

  get met() { return this.game.save.archive?.met ?? {}; }
  get sel() { return this.sels[this.tab]; }
  set sel(v) { this.sels[this.tab] = v; }

  // いまの タブに ならべる物：ずかんは 相手の id、おとしものは 物の id
  get ids() { return this.tab === 0 ? ZUKAN.filter((id) => SPR.people[id]) : this.tab === 1 ? FINDS.map((f) => f.id).filter((id) => SPR.finds[id]) : []; } // 絵が まだの おとしもの（ぬいぐるみ など）は のせない
  count(id) { return (this.tab === 0 ? this.met : this.game.save.archive?.items ?? {})[id] ?? 0; }

  setTab(i) {
    if (i === this.tab || i < 0 || i >= ARCHIVE_TABS.length) return;
    this.tab = i;
    this.layout(); // カードを すぐ ならべなおす（古い タブの カードのまま 描くと 止まってしまう）
    audio.sfx('ui');
  }

  get diary() { return this.game.save.archive?.diary ?? []; }

  turn(d) {
    const p = this.page + d;
    if (p < 0 || p >= this.diary.length) return;
    this.page = p;
    audio.sfx('ui');
  }

  layout() {
    const W = screen.W;
    // にっきの ページの 左右（< 古い ／ > 新しい）
    this.book = { x: 34, y: 46, w: W - 68, h: screen.H - 52 };
    this.prevBtn.place(8, 98, 20, 22);
    this.nextBtn.place(W - 28, 98, 20, 22);
    this.backBtn.place(6, 6, 44, 16);
    const tw = 64;
    const x0 = Math.round(W / 2 - (tw * this.tabBtns.length + 4 * (this.tabBtns.length - 1)) / 2);
    this.tabBtns.forEach((b, i) => b.place(x0 + i * (tw + 4), 26, tw, 14));
    const cw = 38;
    const ch = 44;
    const gx = Math.round(W / 2 - (cw * COLS + 4 * (COLS - 1)) / 2);
    this.cards = this.ids.map((id, i) => ({ id, i, x: gx + (i % COLS) * (cw + 4), y: 48 + Math.floor(i / COLS) * (ch + 4), w: cw, h: ch }));
  }

  update(dt) {
    this.t += dt;
    this.layout();
    if (input.hit(KEY.pause)) { this.game.toTitle(); return; }
    for (const p of input.fresh()) {
      if (this.backBtn.contains(p.x, p.y)) { p.role = 'button:back'; audio.sfx('ui'); this.game.toTitle(); return; }
      const ti = this.tabBtns.findIndex((b) => b.contains(p.x, p.y));
      if (ti >= 0) { p.role = `button:${this.tabBtns[ti].id}`; this.setTab(ti); continue; }
      if (this.tab === 2) {
        // にっき：< は 1つ前（古い）、> は 1つ後（新しい）
        if (this.prevBtn.contains(p.x, p.y)) { p.role = 'button:prev'; this.turn(1); continue; }
        if (this.nextBtn.contains(p.x, p.y)) { p.role = 'button:next'; this.turn(-1); continue; }
      }
      const c = this.cards.find((k) => inside(k, p));
      p.role = 'none';
      if (c && c.i !== this.sel) { this.sel = c.i; audio.sfx('ui'); }
    }
    // キー：Q・E で タブ。上下左右で カードを えらぶ（いちばん上で 上を おすと 前の タブ）
    if (input.hit(['KeyQ'])) this.setTab(this.tab - 1);
    if (input.hit(['KeyE'])) this.setTab(this.tab + 1);
    if (this.cards.length) {
      const n = this.cards.length;
      if (input.hit(KEY.left)) this.sel = (this.sel + n - 1) % n;
      if (input.hit(KEY.right)) this.sel = (this.sel + 1) % n;
      if (input.hit(KEY.down) && this.sel + COLS < n) this.sel += COLS;
      if (input.hit(KEY.up)) { if (this.sel >= COLS) this.sel -= COLS; else this.setTab(this.tab - 1); }
    } else {
      if (input.hit(KEY.left)) this.turn(1);
      if (input.hit(KEY.right)) this.turn(-1);
      if (input.hit(KEY.up)) this.setTab(this.tab - 1);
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

    if (this.tab === 2) { this.drawDiary(ctx); return; }
    if (!ARCHIVE_TABS[this.tab].ready) {
      drawNotice(ctx, tr('archive.soon'), W / 2, 100);
      return;
    }
    for (const c of this.cards) this.drawCard(ctx, c, c.i === this.sel);

    // 下：えらんでいる物の名前と、メロメロにした（ひろった）回数
    const id = this.ids[this.sel];
    const n = this.count(id);
    const zukan = this.tab === 0;
    // おとしものは 2行目（ひろった 物は ウィルニャの ひとこと、まだの 物は ありか）の ぶん 高い
    const note = !zukan;
    const y = H - (note ? 42 : 30);
    panel(ctx, 8, y, W - 16, note ? 36 : 24, UI.cream);
    if (note) drawText(ctx, n > 0 ? tr(`findNote.${id}`) : this.whereText(id, W - 32), 16, y + 21, { font: 'small', color: '#6a6258' });
    if (n > 0) {
      drawText(ctx, tr(zukan ? `target.${id}.name` : `find.${id}`), 16, y + 6, { color: UI.ink });
      const label = tr(zukan ? 'archive.count' : 'archive.itemCount');
      const dw = digitsWidth(String(n));
      drawText(ctx, label, W - 16 - dw - 4 - textWidth(label, 'small'), y + 8, { font: 'small', color: '#6a6258' });
      drawDigits(ctx, n, W - 16 - dw, y + 9, { color: UI.ink });
    } else {
      drawText(ctx, tr('archive.unknown'), 16, y + 6, { color: '#8a8278' });
      if (zukan) drawText(ctx, tr('archive.hint'), W - 16, y + 8, { font: 'small', color: '#6a6258', align: 'right' });
    }
  }

  // まだ ない おとしものの ありか：ひらいた ステージの 名前を はばに 入るだけ（あふれたら「など」）。
  // 街に 落ちていない 物は 手に入れかた（finds.js の get）。どこも まだ ひらいていなければ「まだ いけない ところ」
  whereText(id, maxW) {
    const f = FINDS.find((q) => q.id === id);
    const open = (st) => (this.game.debug ? isReady(st) : isOpen(st, this.game.save));
    if (f?.get) return open(f.get.stage) ? tr(`archive.how.${f.get.how}`) : tr('archive.whereLocked');
    const names = (f?.stages ?? []).filter(open).map((st) => STAGES[st].title);
    if (!names.length) return tr('archive.whereLocked');
    const sep = tr('archive.whereSep');
    for (let k = names.length; k > 0; k--) {
      const text = tr(k < names.length ? 'archive.whereMore' : 'archive.where', { list: names.slice(0, k).join(sep) });
      if (textWidth(text, 'small') <= maxW || k === 1) return text;
    }
    return '';
  }

  drawCard(ctx, c, focused) {
    const known = this.count(c.id) > 0;
    const y = c.y + (focused ? -Math.round(Math.abs(Math.sin(this.t * 4)) * 2) : 0);
    panel(ctx, c.x, c.y + 2, c.w, c.h, UI.ink);
    panel(ctx, c.x, y, c.w, c.h, focused ? '#ffe8b8' : known ? UI.cream : '#e4dccf');
    if (this.tab === 1) {
      // おとしもの：物の絵を まん中に
      const img = known ? SPR.finds[c.id] : silhouette(SPR.finds[c.id]);
      ctx.drawImage(img, Math.round(c.x + c.w / 2 - img.width / 2), Math.round(y + c.h / 2 - img.height / 2) + 2);
      if (!known) drawText(ctx, '？', c.x + c.w / 2, y + 4, { font: 'small', color: '#6a6258', align: 'center' });
      return;
    }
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

  // にっき：ノートの 1ページ（けい線の上に ウィルニャの 文。下に ひろった物の 絵と 名前）
  drawDiary(ctx) {
    const b = this.book;
    const list = this.diary;
    panel(ctx, b.x, b.y + 2, b.w, b.h, UI.ink);
    panel(ctx, b.x, b.y, b.w, b.h, '#fffaf0');
    if (!list.length) {
      drawNotice(ctx, tr('diary.empty'), screen.W / 2, b.y + b.h / 2 - 10);
      return;
    }
    const p = list[list.length - 1 - this.page];
    // 上：題と 日にち
    drawText(ctx, tr('diary.title'), b.x + 8, b.y + 5, { font: 'small', color: '#8a7a68' });
    drawText(ctx, tr('diary.day', { n: p.day }), b.x + b.w - 8, b.y + 4, { color: UI.orangeD, align: 'right' });
    ctx.fillStyle = '#e8b0a0';
    ctx.fillRect(b.x + 4, b.y + 17, b.w - 8, 1);
    // けい線と 文
    const lines = diaryLines(p);
    const top = b.y + 21;
    const gap = 15;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#d8e4f0';
      ctx.fillRect(b.x + 6, top + i * gap + 13, b.w - 12, 1);
      if (lines[i]) drawText(ctx, lines[i], b.x + 10, top + i * gap + 1, { color: UI.ink });
    }
    // ひろった物の 絵（右下）と、名まえ（ウィルニャ）
    let x = b.x + 10;
    const iy = b.y + b.h - 6;
    for (const id of p.found) {
      const img = SPR.finds[id];
      if (!img) continue;
      ctx.drawImage(img, x, iy - img.height);
      x += img.width + 4;
    }
    drawText(ctx, `― ${tr('voice.name')}`, b.x + b.w - 8, iy - 10, { font: 'small', color: '#8a7a68', align: 'right' });
    // ページを めくる ボタン（めくれる ほうだけ）
    if (this.page < list.length - 1) this.prevBtn.draw(ctx, { pressed: this.prevBtn.isHeld() });
    if (this.page > 0) this.nextBtn.draw(ctx, { pressed: this.nextBtn.isHeld() });
  }

}

