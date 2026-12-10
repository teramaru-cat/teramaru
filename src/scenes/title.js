// タイトル画面
// 登場の演出：てらまるが左から歩いてきて まん中で正面を向く → ロゴが1文字ずつ ぽよんと落ちる → サブタイトル → 「はじめる」。
// 2回目からは（同じ回の中で）さいしょから できあがった画面。演出中に タップ／決定 で とばせる。
// そのあと：まばたき・しっぽ。ときどき人が通りかかって、てらまるを見て メロメロ（ハート）。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { Menu, Button, panel } from '../core/ui.js';
import { toggleMute } from './pause.js';
import { audio } from '../core/audio.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { getTown } from '../game/town.js';
import { FIRST_STAGE } from '../data/areas.js';
import { tr, lang, setLang, LANG_IDS } from '../i18n/index.js';
import { save } from '../core/save.js';

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.town = getTown('shotengai');
    this.menu = new Menu([{ id: 'start', label: tr('title.start') }]);
    this.hearts = [];
    this.name = [...tr('title.name')];
    this.done = this.letterAt(this.name.length) + 0.8; // 「はじめる」が出る時刻
    if (game.titleSeen) this.t = this.done;
    game.titleSeen = true;
    this.landed = 0; // ロゴの文字が いくつ着地したか（音のため）
    this.blinkAt = 2;
    this.walker = null;
    this.nextWalker = 2.5;
    this.soundBtn = new Button('sound', '', { icon: 'sound', pad: 6 });
    this.langBtn = new Button('lang', tr('langName'), { font: 'small', pad: 6 }); // ことばの切りかえ（左上）
  }

  // 次の言語へ（保存して、文字を入れかえる）
  nextLang() {
    const i = LANG_IDS.indexOf(lang());
    setLang(LANG_IDS[(i + 1) % LANG_IDS.length]);
    this.game.save.settings = { ...this.game.save.settings, lang: lang() };
    save(this.game.save);
    this.langBtn.label = tr('langName');
    this.menu.buttons[0].label = tr('title.start');
    this.name = [...tr('title.name')];
  }

  enter() { input.releaseAll(); audio.music('play'); }

  // 演出の時刻
  static WALK = 1.3; // てらまるが まん中に着く
  letterAt(i) { return TitleScene.WALK + 0.25 + i * 0.12; } // i 文字目が落ちはじめる
  get subAt() { return this.letterAt(this.name.length) + 0.35; }
  get ready() { return this.t >= this.done; }

  // ときどき通りかかる人。てらまるの横で立ちどまって メロメロ、ハートを出して また歩いていく
  updateWalker(dt) {
    const W = screen.W;
    if (!this.walker) {
      this.nextWalker -= dt;
      if (this.nextWalker > 0) return;
      const ids = Object.keys(SPR.people);
      const dir = Math.random() < 0.5 ? -1 : 1; // -1：右から左へ
      this.walker = { id: ids[Math.floor(Math.random() * ids.length)], dir, x: dir < 0 ? W + 16 : -16, state: 'walk', t: 0, stopX: W / 2 - dir * 52 };
      return;
    }
    const w = this.walker;
    w.t += dt;
    if (w.state === 'walk') {
      w.x += w.dir * 45 * dt;
      if ((w.x - w.stopX) * w.dir >= 0) { w.state = 'look'; w.t = 0; }
    } else if (w.state === 'look') {
      if (w.t > 0.5 && !w.charmed) {
        w.charmed = true;
        audio.sfx('heart');
        for (let i = 0; i < 4; i++) this.hearts.push({ x: w.x - 4 + (Math.random() - 0.5) * 24, y: (w.headY ?? 70) + 4, vy: -12 - Math.random() * 20, life: 1.2 + Math.random() * 0.8 });
      }
      if (w.t > 1.8) { w.state = 'go'; w.t = 0; }
    } else {
      w.x += w.dir * 26 * dt;
      if (w.x < -20 || w.x > W + 20) { this.walker = null; this.nextWalker = 5 + Math.random() * 5; }
    }
  }

  update(dt) {
    this.t += dt;
    // ロゴの文字が着地したら ぽこっと鳴らす
    while (this.landed < this.name.length && this.t >= this.letterAt(this.landed) + 0.3) {
      this.landed++;
      if (!this.ready) audio.sfx('row');
    }
    this.soundBtn.place(screen.W - 24, 4, 20, 16);
    this.langBtn.place(4, 4, textWidth(this.langBtn.label, 'small') + 12, 16);
    for (const p of input.fresh()) {
      if (this.soundBtn.contains(p.x, p.y)) { p.role = 'button:sound'; toggleMute(this.game); }
      if (this.langBtn.contains(p.x, p.y)) { p.role = 'button:lang'; audio.sfx('ui'); this.nextLang(); }
    }
    if (!this.ready) {
      // 演出中：タップ／決定で とばす
      let skip = input.hit(KEY.confirm);
      for (const p of input.fresh()) { p.role = 'none'; skip = true; }
      if (skip) { this.t = this.done; this.landed = this.name.length; input.releaseAll(); }
      return;
    }
    if (this.t >= this.blinkAt) this.blinkAt = this.t + 2.5 + Math.random() * 2.5;
    this.updateWalker(dt);
    if (Math.random() < dt * 2.5) {
      this.hearts.push({ x: screen.W / 2 + (Math.random() - 0.5) * 60, y: 112, vy: -14 - Math.random() * 10, life: 2.2 });
    }
    for (const h of this.hearts) { h.y += h.vy * dt; h.life -= dt; }
    this.hearts = this.hearts.filter((h) => h.life > 0);

    const id = this.menu.update();
    if (id === 'start') {
      // はじめて遊ぶ人は、そのままチュートリアルへ
      const sv = this.game.save;
      const fresh = !sv.cleared.includes(FIRST_STAGE) && Object.keys(sv.bestScore).length === 0;
      if (fresh) this.game.startPlay(FIRST_STAGE);
      else this.game.toStageSelect();
    }
  }

  draw(ctx) {
    const W = screen.W;
    const H = screen.H;
    // 背景：街がゆっくり流れる
    const span = this.town.w - W;
    const bx = Math.round((Math.sin(this.t * 0.05) * 0.5 + 0.5) * span);
    ctx.drawImage(this.town.image, -bx, -150);
    ctx.fillStyle = 'rgba(255,246,224,0.55)';
    ctx.fillRect(0, 0, W, H);

    // 通りかかる人（てらまるの うしろ）
    const w = this.walker;
    if (w) {
      const fr = SPR.people[w.id];
      const img = w.state === 'look' ? fr[2] : fr[Math.floor(w.t * 6) % 2]; // 見るときは しゃがむ
      const k = 3; // てらまると同じ大きさのドット
      const hop = w.state === 'look' && w.charmed && w.t < 1.1 ? Math.round(Math.abs(Math.sin((w.t - 0.5) * 10)) * -3) : 0;
      const x = Math.round(w.x - (img.width * k) / 2);
      const y = 130 - img.height * k + hop;
      w.headY = y;
      ctx.save();
      if (w.dir < 0) { ctx.translate(x * 2 + img.width * k, 0); ctx.scale(-1, 1); }
      ctx.drawImage(img, x, y, img.width * k, img.height * k);
      ctx.restore();
      if (w.charmed && w.state === 'go') ctx.drawImage(SPR.heart, Math.round(w.x - 3), y - 9 + (Math.floor(this.t * 3) % 2));
    }

    // タイトル：1文字ずつ 上から落ちて、着地で ぽよん
    const full = textWidth(this.name.join(''), 'body', 3);
    let lx = Math.round(W / 2 - full / 2);
    this.name.forEach((ch, i) => {
      const prefix = textWidth(this.name.slice(0, i).join(''), 'body', 3);
      const p = (this.t - this.letterAt(i)) / 0.3;
      if (p < 0) return;
      let dy = 0;
      if (p < 1) dy = -70 * (1 - p) * (1 - p);
      else if (p < 1.7) dy = -Math.round(Math.sin((p - 1) / 0.7 * Math.PI) * 4);
      drawText(ctx, ch, lx + prefix, 14 + Math.round(dy), { scale: 3, color: UI.orange, outline: UI.ink });
    });
    if (this.t >= this.subAt) drawText(ctx, tr('title.sub'), W / 2, 54, { font: 'small', color: UI.ink, outline: UI.cream, align: 'center' }); // うしろを人が通っても読めるように ふち取り

    // ハート
    for (const h of this.hearts) {
      ctx.globalAlpha = Math.min(1, h.life);
      ctx.drawImage(SPR.heart, Math.round(h.x), Math.round(h.y));
    }
    ctx.globalAlpha = 1;

    // てらまる（3倍。サブタイトルの下〜ボタンの上に収める）
    const k = 3;
    const WALK = TitleScene.WALK;
    if (this.t < WALK) {
      // 左から歩いてくる
      const img = SPR.cat.right[1 + (Math.floor(this.t * 8) % 2)];
      const cx = -30 + (W / 2 + 30) * (this.t / WALK);
      ctx.drawImage(img, Math.round(cx - (img.width * k) / 2), 130 - img.height * k, img.width * k, img.height * k);
    } else {
      // 正面を向いて すわる。ついたときに ちょこんと はねる
      const set = SPR.catTitle[Math.floor(this.t / 0.5) % 2];
      const img = this.t < this.blinkAt - 0.14 || this.t >= this.blinkAt ? set.open : set.blink;
      const s = this.t - WALK;
      const hop = s < 0.25 ? -Math.round(Math.sin((s / 0.25) * Math.PI) * 6) : this.ready ? Math.floor(this.t * 2) % 2 : 0;
      const base = SPR.cat.down[0].width; // しっぽのぶん はばが広いので、体の まん中で合わせる
      ctx.drawImage(img, Math.round(W / 2 - (base * k) / 2), 130 - img.height * k + hop, img.width * k, img.height * k);
    }

    if (this.ready) {
      this.menu.layout(W / 2, 138, 96, 20, 6);
      this.menu.draw(ctx);
    }
    this.soundBtn.draw(ctx, { pressed: this.soundBtn.isHeld() });
    this.langBtn.draw(ctx, { pressed: this.langBtn.isHeld() });

    const coins = this.game.save.coins;
    const label = tr('title.coins');
    const lw = textWidth(label, 'small');
    const cw = digitsWidth(String(coins));
    const mw = textWidth(tr('title.mai'), 'small');
    panel(ctx, 4, H - 17, lw + cw + mw + 16, 13, UI.cream);
    drawText(ctx, label, 8, H - 14, { font: 'small', color: UI.ink });
    drawDigits(ctx, coins, 8 + lw + 3, H - 14, { color: UI.ink });
    drawText(ctx, tr('title.mai'), 8 + lw + cw + 5, H - 14, { font: 'small', color: UI.ink });

    // ベストスコア（右下）。ステージが増えたらステージ選択で1つずつ見せる
    const best = Math.max(0, ...Object.values(this.game.save.bestScore));
    const bl = tr('title.best');
    const blw = textWidth(bl, 'small');
    const bdw = digitsWidth(String(best));
    const bw = 4 + 7 + 3 + blw + 4 + bdw + 5;
    const px = W - 4 - bw;
    panel(ctx, px, H - 17, bw, 13, UI.cream);
    ctx.drawImage(SPR.star, px + 4, H - 14);
    drawText(ctx, bl, px + 14, H - 14, { font: 'small', color: UI.ink });
    drawDigits(ctx, best, px + 14 + blw + 4, H - 14, { color: UI.ink });
  }
}
