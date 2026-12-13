// おやおやおやぶん戦（2-ボス。地図は maps/hiroba.js「まよなかの ひろば」）
//
// まん中に おやおやおやぶん（口ぐせ「おやおや」）。そのまわりの 輪を こぶこぶこぶん 4人が 等間隔（90°ずつ）で 見まわっている（てらまりんぐ 中は みんな 止まる）。
// 1. こぶんを てらまりんぐで メロメロに する（「こぶ〜ん…」と すわりこむ）。トイレフィーバーなら さわるだけで メロメロ
// 2. 4人とも メロメロに すると、おやぶんが あいてに なる（それまでは さわっても「おやおや まずは こぶんから」）
// 3. おやぶんを メロメロに したら 勝ち（じつは ねこが だいすき）。トイレフィーバーは きかない（自分で まわる）
//    てらまりんぐ中に ときどき「おやおや！」と 足を 上げる（scenes/ringing.js の bigStomp。赤い 輪の 中に いると いつもの「ふまれそう！」。2回で アウト）。時間切れも まけ
// play.js からは ボスねこ戦（game/boss.js）と 同じ よばれ方を する（update・tick・toPile・startJudge・draw…）。
// 数値は BAL.oyabun、言葉は i18n の oyabun。

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';
import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { panel } from '../core/ui.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, shownChars, totalChars } from './voice.js';
import { PopText } from './effects.js';
import { Target } from './target.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';

const TAG = ['#f4f0e6', '#4a4852', '#3e3c46']; // おやぶんの 名札の 色（白い スーツ）
const KOBUN = ['kurofuku', 'kurofukuB', 'kurofuku', 'kurofukuB'];
const SLOT = (Math.PI * 2) / KOBUN.length; // こぶんどうしの 間（輪の 上で 等間隔）

export class OyabunBattle {
  constructor(play) {
    this.play = play;
    this.feverLearned = true; // ボスねこ戦で もう おぼえている
    this.voiceLearned = !!play.game.save.learned?.voice; // てらまるボイス（こぶんを 2人 メロメロに すると ウィルニャが おしえてくれる。一度 おぼえたら つぎから さいしょから）
    this.learnedBanner = 0;
    this.dialog = null;
    this.judge = null; // play.js が 見る（ここでは つかわない）
    this.now = 0;
    this.awake = false; // こぶんを みんな メロメロに した → おやぶんが あいてに なる
    this.sat = 0; // すわりこんだ こぶんの 数
    this.stomps = 0; // おやぶんの 足ぶみで「ふまれそう！」に なった 回数（BAL.oyabun.stompMax で アウト）
    this.lockedT = 0;
    this.glanceT = 0;
    this.goBanner = 0;
    const o = play.town.stage.oyabun;
    this.cx = o.x;
    this.cy = o.y;
    // おやぶんと こぶんは 街の ターゲットに まぜる（さわると てらまりんぐ）。うごきは ここで きめる（driven）
    this.boss = new Target('oyabun', o.x, o.y);
    this.boss.flip = false;
    this.boss.driven = true;
    this.ang = Math.PI * 0.25; // 1人めの こぶんの はじめの 位置（0 は 右）
    this.kobun = KOBUN.map((id, i) => {
      const k = new Target(id, o.x, o.y);
      k.driven = true;
      k.slot = i * SLOT;
      k.a = this.ang + k.slot; // いまの 位置（輪の 上の 角度）
      return k;
    });
    play.spawner.targets.push(this.boss, ...this.kobun);
    this.place(0);
    const sv = play.game.save;
    const first = !(sv.seenIntro ?? []).includes(play.stage.id);
    this.say(tr(first ? 'oyabun.open' : 'oyabun.openShort'));
  }

  // pages：おやぶんの セリフ（行の 配列の 配列）。who: 'voice' なら ウィルニャ
  say(pages, done, who = 'oyabun') { this.dialog = { pages: pages.map((lines) => ({ lines, who })), i: 0, t: 0, done }; }

  // true のあいだは、プレイ画面の更新を止める（セリフ）
  update(dt) {
    this.now += dt;
    if (this.goBanner > 0) this.goBanner -= dt;
    if (this.learnedBanner > 0) this.learnedBanner -= dt;
    if (this.dialog) { this.updateDialog(dt); return true; }
    return false;
  }

  updateDialog(dt) {
    const d = this.dialog;
    d.t += dt;
    if (d.t > 0.05 && Math.floor((d.t - dt) * 18) < Math.floor(d.t * 18) && shownChars(d.t) <= totalChars(d.pages[d.i].lines)) audio.sfx('voice');
    let next = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; next = true; }
    if (!next || d.t < 0.25) return;
    if (shownChars(d.t) < totalChars(d.pages[d.i].lines)) { d.t = 99; return; }
    audio.sfx('ui');
    d.i++;
    d.t = 0;
    if (d.i >= d.pages.length) {
      this.dialog = null;
      input.releaseAll();
      d.done?.();
    }
  }

  // 時間が 進んでいる間だけ（play.tick から。てらまりんぐ中も よばれる）
  tick(dt) {
    const P = this.play;
    const B = BAL.oyabun;
    // 等間隔の まま まわる。こぶんが てらまりんぐ されている間は、みんな その場で 止まる（おわったとき、はじめと 同じ 位置）
    if (!this.kobun.some((k) => k.held)) for (const k of this.kobun) if (k.state === 'idle') k.a += B.patrolSpeed * dt;
    this.place(dt);
    // そばを 通ると「こぶこぶ…」
    if (this.glanceT > 0) this.glanceT -= dt;
    for (const k of this.kobun) {
      if (k.state !== 'idle' || this.glanceT > 0) continue;
      if (Math.hypot(P.cat.x - k.x, P.cat.y - k.y) < B.glance) {
        this.glanceT = 4;
        P.onKuroGlance(k);
      }
    }
    // こぶんより さきに おやぶんに さわった
    if (this.lockedT > 0) this.lockedT -= dt;
    if (!this.awake && this.lockedT <= 0 && Math.hypot(P.cat.x - this.boss.x, (P.cat.y - this.boss.y) * 1.4) < BAL.town.touchDist) {
      this.lockedT = B.lockedSay;
      P.fx.add(new PopText(this.boss.x, this.boss.y - 40, tr('oyabun.locked'), '#5a5866', 1.6));
    }
  }

  // こぶんを 輪の 上に おく（すわりこんだ こぶんは そのまま）
  place(dt) {
    const [rx, ry] = BAL.oyabun.patrol;
    const cat = this.play.cat;
    for (const k of this.kobun) {
      if (k.state !== 'idle') { k.walking = false; continue; }
      const a = k.a;
      let nx = this.cx + Math.cos(a) * rx;
      let ny = this.cy + Math.sin(a) * ry;
      // てらまるボイスで よばれた → てらまるへ。おわったら 持ち場へ 歩いて もどる
      if (k.held) { k.walking = false; continue; }
      if (k.callT > 0 || k.off) {
        const called = k.callT > 0;
        if (called) k.callT -= dt;
        const gx = called ? cat.x : nx;
        const gy = called ? cat.y : ny;
        const d = Math.hypot(gx - k.x, gy - k.y);
        const st = Math.min(d, BAL.voice.speed * dt);
        if (d > 0.01) {
          if (Math.abs(gx - k.x) > 0.5) k.flip = gx < k.x;
          k.x += ((gx - k.x) / d) * st;
          k.y += ((gy - k.y) / d) * st;
        }
        k.walking = d > (called ? 4 : 0.5);
        k.off = called || d > 1;
        continue;
      }
      k.walking = dt > 0 && Math.hypot(nx - k.x, ny - k.y) > 0.01;
      if (Math.abs(nx - k.x) > 0.01) k.flip = nx < k.x;
      k.x = nx;
      k.y = ny;
    }
  }

  // こぶんより さきの おやぶんには てらまりんぐ できない
  guards(t) { return t === this.boss && !this.awake; }

  repel() { return false; }

  // メロメロに した 相手（play.charmAway から）
  toPile(t) {
    const P = this.play;
    if (t === this.boss) {
      t.charmed = true;
      audio.sfx('best');
      this.say(tr('oyabun.win'), () => this.finish(true));
      return;
    }
    if (this.kobun.includes(t)) {
      t.state = 'sat'; // すわりこむ（絵は しゃがみ）
      t.charmed = true; // 頭の上で ハート
      t.walking = false;
      this.sat++;
      if (!this.voiceLearned && this.sat === BAL.voice.learnAt) this.teachVoice();
      if (this.sat >= this.kobun.length) {
        this.say(tr('oyabun.awake'), () => {
          this.awake = true;
          this.goBanner = 2.4;
          audio.sfx('fever');
        });
      }
      return;
    }
    t.leave(P.cat.x, P.cat.y);
  }

  // ウィルニャが てらまるボイスを おしえてくれる
  teachVoice() {
    this.say(tr('oyabun.voice'), () => {
      this.voiceLearned = true;
      this.learnedBanner = 2.6;
      audio.sfx('fever');
      const sv = this.play.game.save;
      sv.learned = { ...(sv.learned ?? {}), voice: true };
      save(sv);
    }, 'voice');
  }

  // てらまるボイスで よべる 相手（こぶんだけ。おやぶんは うごかない）
  callable(t) { return this.kobun.includes(t); }

  // おやぶんの 足ぶみで「ふまれそう！」（scenes/ringing.js から）。いまの 回数を かえす
  addStomp() { return ++this.stomps; }

  // ふまれそうに なりすぎて アウト（scenes/ringing.js → play.onRingingEnd から）
  onStomped() {
    this.say(tr('oyabun.loseStomp'), () => this.finish(false));
  }

  // 時間切れ（play.js の「おしまい！」の あと）→ まけ
  startJudge() {
    this.say(tr('oyabun.lose'), () => this.finish(false));
  }

  finish(won) {
    const P = this.play;
    P.state.boss = { kind: 'oyabun', won, kobun: this.sat };
    if (won) {
      const sv = P.game.save;
      if (!sv.cleared.includes(P.stage.id)) sv.cleared.push(P.stage.id);
    }
    P.finishPlay();
  }

  // ---- 描画 ----

  things() { return []; } // おやぶんと こぶんは 街の ターゲットとして 描く

  drawZone() {}

  // 下の まん中：こぶん（すわりこんだ 数の ハート）→ おやぶんの ばん
  drawHud(ctx) {
    const W = screen.W;
    const H = screen.H;
    const y = H - 22;
    if (!this.awake) {
      const label = tr('oyabun.hudKobun');
      const lw = textWidth(label, 'small');
      const n = this.kobun.length;
      const w = 8 + lw + 6 + n * 9 + 6;
      const x = Math.round(W / 2 - w / 2);
      panel(ctx, x, y, w, 18, UI.cream);
      drawText(ctx, label, x + 8, y + 5, { font: 'small', color: '#3e3c46' });
      for (let i = 0; i < n; i++) ctx.drawImage(i < this.sat ? SPR.heart : SPR.heartEmpty, x + 8 + lw + 6 + i * 9, y + 6);
    } else {
      const label = tr('oyabun.hudGo');
      const w = textWidth(label, 'small') + 16;
      const x = Math.round(W / 2 - w / 2);
      panel(ctx, x, y, w, 18, UI.cream);
      drawText(ctx, label, x + 8, y + 5, { font: 'small', color: UI.red });
    }
    // 「てらまるボイスを おぼえた！」
    if (this.learnedBanner > 0 && !this.dialog) {
      const rainbow = ['#ff5080', '#f8a020', '#e8c000', '#40b040', '#3090e0', '#9050e0'];
      ctx.globalAlpha = Math.min(1, this.learnedBanner * 2);
      drawText(ctx, tr('oyabun.learned'), W / 2, 48, { font: 'small', scale: 2, color: rainbow[Math.floor(this.now * 8) % rainbow.length], outline: UI.white, align: 'center' });
      drawText(ctx, tr('oyabun.learnedSub'), W / 2, 70, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
      ctx.globalAlpha = 1;
    }
    // 「おやぶんが あいてに なった！」
    if (this.goBanner > 0 && !this.dialog) {
      ctx.globalAlpha = Math.min(1, this.goBanner * 2);
      drawText(ctx, tr('oyabun.go'), W / 2, 52, { font: 'small', scale: 2, color: UI.red, outline: UI.white, align: 'center' });
      ctx.globalAlpha = 1;
    }
  }

  drawOverlay(ctx) {
    const d = this.dialog;
    if (!d) return;
    const W = screen.W;
    const H = screen.H;
    const w = Math.min(W - 16, 300);
    const h = 3 * 10 + 8;
    const page = d.pages[d.i];
    drawVoiceBox(ctx, page.lines, {
      x: Math.round(W / 2 - w / 2), y: H - h - 8, w, t: d.t, now: this.now, align: 'left', more: true,
      ...(page.who === 'voice' ? {} : { label: tr('oyabun.name'), tag: TAG, sparkle: false }),
    });
  }
}
