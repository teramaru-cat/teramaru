// タイトル画面
// 登場の演出：てらまるが左から歩いてきて まん中で正面を向き、おすわり → ロゴが1文字ずつ ぽよんと落ちる → サブタイトル → 「はじめる」。
// てらまるの絵は ドット絵の こま送り（足・しっぽ・まばたきは こまの切りかえ）。左から まん中への移動だけは なめらかに すべらせる。
// 2回目からは（同じ回の中で）さいしょから できあがった画面。演出中に タップ／決定 で とばせる。
// そのあと：まばたき・しっぽ、ハート（大・中・小）が ふわふわ。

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

export const SIT_STYLE = 'hd'; // タイトルの おすわり：'hd'＝なでなでの 大きい絵（数字は 小さい絵の SIT_STYLES。sample/sit.html）
export const WALK_STYLE = 'K'; // タイトルで 歩く足（art/sprites.js の TITLE_WALK_STYLES）

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.town = getTown('shotengai');
    // 下のボタン：ショップ ／ はじめる ／ アーカイブ（はじめる が さいしょに えらばれている）
    this.menu = new Menu(['shop', 'start', 'archive'].map((id) => ({ id, label: tr(`title.${id}`) })));
    this.menu.focus = 1;
    this.hearts = [];
    this.name = [...tr('title.name')];
    this.walk = TitleScene.WALK;
    this.sitStyle = SIT_STYLE; // おすわりの形（sample/sit.html で見くらべ）
    this.walkStyle = WALK_STYLE; // 歩く足（sample/walk.html で見くらべ）
    this.done = this.letterAt(this.name.length) + 0.8; // 「はじめる」が出る時刻
    if (game.titleSeen) this.t = this.done;
    game.titleSeen = true;
    this.landed = 0; // ロゴの文字が いくつ着地したか（音のため）
    this.blinkAt = 2;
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
    for (const b of this.menu.buttons) b.label = tr(`title.${b.id}`);
    this.name = [...tr('title.name')];
  }

  enter() { input.releaseAll(); audio.music('play'); }

  // 演出の時刻
  static WALK = 2.4; // 左の外から まん中に着くまで
  static FPS = 5; // 歩く足の こまの速さ（1秒に5こま。街と同じ）
  static TURN = 0.25; // 正面を向いて立つ時間。そのあと おすわり
  catX() { return Math.round(screen.W / 2 - (16 * 3) / 2); } // まん中の てらまるの 左はし
  letterAt(i) { return this.walk + TitleScene.TURN + 0.25 + i * 0.12; } // i 文字目が落ちはじめる
  get subAt() { return this.letterAt(this.name.length) + 0.35; }
  get ready() { return this.t >= this.done; }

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
    if (Math.random() < dt * 2.5) {
      this.hearts.push({ size: Math.floor(Math.random() * 3), x: screen.W / 2 + (Math.random() - 0.5) * 60, y: 112, vy: -14 - Math.random() * 10, life: 2.2 });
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
    if (id === 'shop') this.game.toShop();
    if (id === 'archive') this.game.toArchive();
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
    if (this.t >= this.subAt) drawText(ctx, tr('title.sub'), W / 2, 54, { font: 'small', color: UI.ink, align: 'center' });

    // ハート
    for (const h of this.hearts) {
      ctx.globalAlpha = Math.min(1, h.life);
      ctx.drawImage(SPR.hearts[h.size ?? 1], Math.round(h.x), Math.round(h.y));
    }
    ctx.globalAlpha = 1;

    // てらまる（サブタイトルの下〜ボタンの上に収める）
    // 'hd'（いまの タイトル）は なでなでの 大きい絵を 2倍で：歩く → 正面を向いて 立つ → おすわり。小さい絵（数字）は 3倍
    const hd = this.sitStyle === 'hd';
    const k = hd ? 2 : 3;
    const ground = hd ? 137 : 130; // 足もと
    const x = this.catX();
    const put = (img, px) => ctx.drawImage(img, px, ground - img.height * k, img.width * k, img.height * k);
    if (this.t < this.walk) {
      // 左から歩いてくる：足は こまの切りかえ、位置は なめらかに
      const frames = hd ? SPR.catHD.walk[this.bigWalk ?? 'real'] : SPR.catTitleWalk[this.walkStyle];
      const img = frames[Math.floor(this.t * (this.walkFps ?? TitleScene.FPS)) % frames.length];
      const end = x + 24 - (img.width * k) / 2; // 横向きの絵の まん中を おすわりの まん中に
      put(img, Math.round(-img.width * k + (end + img.width * k) * (this.t / this.walk)));
    } else if (this.t < this.walk + TitleScene.TURN) {
      put(hd ? SPR.catHD.stand : SPR.cat.down[0], x); // 正面を向いて 立つ
    } else if (hd) {
      put(this.t < this.blinkAt - 0.14 || this.t >= this.blinkAt ? SPR.catHD.down : SPR.catHD.downBlink, x); // 大きい おすわり（まばたき つき）
    } else {
      // おすわり：しっぽ（0.5秒ごと）と まばたき の こまを 切りかえる
      const set = SPR.catTitle[this.sitStyle][Math.floor(this.t / 0.5) % 2];
      put(this.t < this.blinkAt - 0.14 || this.t >= this.blinkAt ? set.open : set.blink, x);
    }

    if (this.ready) {
      // まん中に はじめる、左右に 小さめの ショップ・アーカイブ
      const [shop, start, arch] = this.menu.buttons;
      start.place(W / 2 - 48, 138, 96, 20);
      shop.place(W / 2 - 48 - 10 - 64, 138, 64, 20);
      arch.place(W / 2 + 48 + 10, 138, 64, 20);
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
