// ショップ：てらまるコインで 首輪・リボンなどの 見た目を買って、てらまるに つける
// お店の人は ウィルニャ（姿のない キラキラ）。左の カウンターの上に うかんで、下の枠で しゃべる。
// たなの品物を えらぶ → ウィルニャが 名前と ねだんを言う → 右下のボタンで かう／つける／はずす。
// てらまるは カウンターの前に すわっていて、いま つけている物が見える。品物は src/data/wear.js

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { UI } from '../art/palette.js';
import { SPR, dressCat, itemIcon, catTryOn } from '../art/sprites.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { WEAR, wornItems } from '../data/wear.js';
import { tr } from '../i18n/index.js';
import { drawBackdrop, drawCoins, inside } from './frame.js';
import { drawVoiceBox, drawPresence } from '../game/voice.js';

const COLS = 4;
const ROWS = 2;
const LEFT = 78; // 左の カウンター・ウィルニャの はば
const H_CAT_TOP = 104; // ハートが出る高さ（てらまるの頭のあたり）

export class ShopScene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.sel = -1; // えらんでいる たなの番号（-1：まだ）
    this.said = null; // ウィルニャの ことば（変わったら 1文字目から）
    this.sayT = 0;
    this.thanks = 0; // 「まいどありにゃ！」の のこり秒
    this.backBtn = new Button('back', tr('select.back'), { font: 'small', pad: 6 });
    this.actBtn = new Button('act', '', { font: 'small', pad: 4 });
    this.cards = [];
    this.hearts = [];
    const sv = game.save;
    sv.owned ??= [];
    sv.wear ??= {};
    this.layout(); // 最初の1こまを 描く前に 並びを決めておく
  }

  enter() { input.releaseAll(); }

  get sv() { return this.game.save; }
  item(i) { return i >= 0 ? WEAR[i] ?? null : null; }
  owned(it) { return this.sv.owned.includes(it.id); }
  worn(it) { return this.sv.wear[it.slot] === it.id; }

  // いま えらんでいる品物で できること：'buy' | 'wear' | 'remove' | null
  action() {
    const it = this.item(this.sel);
    if (!it) return null;
    if (!this.owned(it)) return this.sv.coins >= it.price ? 'buy' : null;
    return this.worn(it) ? 'remove' : 'wear';
  }

  // ウィルニャの ことば
  lines() {
    if (this.thanks > 0) return tr('shop.thanks');
    const it = this.item(this.sel);
    if (this.sel < 0) return tr('shop.hello');
    if (!it) return tr('shop.empty');
    const name = tr(`wear.${it.id}`);
    if (!this.owned(it)) {
      if (this.sv.coins < it.price) return [tr('shop.price', { name, n: it.price }), tr('shop.short', { n: it.price - this.sv.coins })];
      return [tr('shop.price', { name, n: it.price }), tr('shop.ask')];
    }
    return [name, this.worn(it) ? tr('shop.nice') : tr('shop.try')];
  }

  layout() {
    const W = screen.W;
    const gap = 6;
    const cw = Math.floor((W - LEFT - 18 - gap * (COLS - 1)) / COLS);
    const ch = 36;
    this.shelf = { x0: LEFT + 8, cw, ch, gap, total: cw * COLS + gap * (COLS - 1) };
    this.cards = [];
    for (let i = 0; i < COLS * ROWS; i++) {
      const r = Math.floor(i / COLS);
      const c = i % COLS;
      this.cards.push({ i, x: LEFT + 8 + c * (cw + gap), y: 34 + r * (ch + 14), w: cw, h: ch });
    }
    this.backBtn.place(6, 6, 44, 16);
    const label = this.action() ? tr(`shop.${this.action()}`) : '';
    this.actBtn.label = label;
    const bw = textWidth(label, 'small') + 16;
    this.actBtn.place(W - 14 - bw, screen.H - 30, bw, 16);
  }

  pick(i) {
    if (i === this.sel) { this.act(); return; } // 同じ品物を もう一度 おしたら ボタンと同じ
    this.sel = i;
    this.trying = true; // えらんだ品物を てらまるに ためしに つける
    this.thanks = 0;
    audio.sfx('ui');
  }

  act() {
    const a = this.action();
    const it = this.item(this.sel);
    if (!a) { if (it && !this.owned(it)) audio.sfx('no'); return; }
    const sv = this.sv;
    if (a === 'buy') {
      sv.coins -= it.price;
      sv.owned = [...sv.owned, it.id];
      sv.wear = { ...sv.wear, [it.slot]: it.id }; // 買ったら すぐ つける
      this.thanks = 2.2;
      audio.sfx('yes');
      for (let i = 0; i < 5; i++) this.hearts.push({ size: i % 3, x: this.catX + (Math.random() - 0.5) * 24, y: H_CAT_TOP, vy: -14 - Math.random() * 14, life: 1.2 + Math.random() * 0.6 });
    } else if (a === 'wear') {
      sv.wear = { ...sv.wear, [it.slot]: it.id };
      audio.sfx('ui');
    } else {
      const { [it.slot]: _, ...rest } = sv.wear;
      void _;
      sv.wear = rest;
      this.trying = false; // はずしたら ためしづけも やめて、はずした すがたを 見せる
      audio.sfx('ui');
    }
    save(sv);
    dressCat(wornItems(sv));
  }

  update(dt) {
    this.t += dt;
    this.sayT += dt;
    if (this.thanks > 0) this.thanks -= dt;
    for (const h of this.hearts) { h.y += h.vy * dt; h.life -= dt; }
    this.hearts = this.hearts.filter((h) => h.life > 0);
    this.layout();
    if (input.hit(KEY.pause)) { this.game.toTitle(); return; }

    // キー：上下左右で たなを えらぶ、決定で ボタン
    const n = COLS * ROWS;
    const move = (d) => { this.pick(this.sel < 0 ? 0 : (this.sel + d + n) % n); };
    if (input.hit(KEY.left)) move(-1);
    if (input.hit(KEY.right)) move(1);
    if (input.hit(KEY.up)) move(-COLS);
    if (input.hit(KEY.down)) move(COLS);
    if (input.hit(KEY.confirm)) { if (this.sel < 0) this.pick(0); else this.act(); }

    for (const p of input.fresh()) {
      if (this.backBtn.contains(p.x, p.y)) { p.role = 'button:back'; audio.sfx('ui'); this.game.toTitle(); return; }
      if (this.action() && this.actBtn.contains(p.x, p.y)) { p.role = 'button:act'; this.act(); continue; }
      const c = this.cards.find((k) => inside(k, p));
      p.role = 'none';
      if (c) this.pick(c.i);
    }

    // ことばが 変わったら 1文字目から
    const key = JSON.stringify(this.lines());
    if (key !== this.said) { this.said = key; this.sayT = 0; }
  }

  draw(ctx) {
    const W = screen.W;
    const H = screen.H;
    drawBackdrop(ctx, 'shotengai', tr('shop.title'));
    this.backBtn.draw(ctx, { pressed: this.backBtn.isHeld() });
    drawCoins(ctx, this.sv.coins, W - 6, 7);

    // たな（右がわ）：品物の わくと 木の板
    const { x0, total, ch } = this.shelf;
    for (const c of this.cards) this.drawCard(ctx, c);
    for (let r = 0; r < ROWS; r++) {
      const by = 34 + r * (ch + 14) + ch + 2;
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

    // てらまる：カウンターの前に すわって、いま つけている物を 見せる。
    // 品物を えらんでいる間は、それを ためしに つけた すがた（同じ場所の物と 入れかえ）
    const pick = this.item(this.sel);
    const cat = pick && this.trying ? catTryOn([...wornItems(this.sv).filter((w) => w.slot !== pick.slot), pick]) : SPR.catHD.down;
    this.catX = cL + cW - 4;
    ctx.drawImage(cat, Math.round(this.catX - cat.width / 2), H - 36 - cat.height); // 足もとが ことばの枠の すぐ上
    for (const h of this.hearts) {
      ctx.globalAlpha = Math.min(1, h.life);
      ctx.drawImage(SPR.hearts[h.size], Math.round(h.x), Math.round(h.y));
    }
    ctx.globalAlpha = 1;

    // ウィルニャの ことば（1文字ずつ）と、右下の ボタン
    drawVoiceBox(ctx, this.lines(), { x: 8, y: H - 34, w: W - 16, t: this.sayT, now: this.t, align: 'left' });
    if (this.action()) this.actBtn.draw(ctx, { pressed: this.actBtn.isHeld(), focused: false, lit: true });
  }

  drawCard(ctx, c) {
    const it = this.item(c.i);
    const focused = c.i === this.sel;
    const y = c.y + (focused ? -Math.round(Math.abs(Math.sin(this.t * 4)) * 2) : 0);
    if (!it) {
      panel(ctx, c.x, y, c.w, c.h, focused ? '#ece4d6' : '#e4dccf');
      drawText(ctx, '？', c.x + c.w / 2, y + c.h / 2 - 6, { color: '#a89c8c', align: 'center' });
      return;
    }
    const owned = this.owned(it);
    panel(ctx, c.x, y, c.w, c.h, focused ? '#ffe8b8' : UI.cream);
    // 品物だけの絵（ねだんの上の あいだの まん中）
    const img = itemIcon(it);
    ctx.drawImage(img, Math.round(c.x + c.w / 2 - img.width / 2), Math.round(y + (c.h - 11) / 2 - img.height / 2));
    // 下：ねだん、または もってる／つけてる
    const by = y + c.h - 11;
    if (owned) {
      drawText(ctx, this.worn(it) ? tr('shop.wearing') : tr('shop.have'), c.x + c.w / 2, by, { font: 'small', color: this.worn(it) ? UI.orangeD : '#6a6258', align: 'center' });
    } else {
      const s = String(it.price);
      const w = SPR.coin.width + 2 + digitsWidth(s);
      const x = Math.round(c.x + c.w / 2 - w / 2);
      ctx.drawImage(SPR.coin, x, by);
      drawDigits(ctx, s, x + SPR.coin.width + 2, by + 1, { color: this.sv.coins >= it.price ? UI.ink : '#b05040' });
    }
  }
}
