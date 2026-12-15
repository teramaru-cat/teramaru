// おやおやおやぶん戦（2-ボス。地図は maps/hiroba.js「まよなかの ひろば」）
//
// まん中に おやおやおやぶん（口ぐせ「おやおや」）。そのまわりに こぶこぶこぶん 4人。てらまるが 近づくと 外がわへ にげて、はなれると もどる（追いかけるのが たいへん → てらまるボイスで よべば かんたん）。てらまりんぐ 中は みんな 止まる。ふつうの 人は ひろばの 外がわを 歩く（地図の crowdOut）。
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
const TAG_KOBUN = ['#2a2a32', '#1a1a20', '#f4f0e6']; // こぶんの 名札の 色（黒い スーツ）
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
    this.spin = 0; // 持ち場の 輪の まわった 角度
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
    // はじめは おやぶんの まわりの 持ち場（等間隔）
    for (const k of this.kobun) { k.x = o.x + Math.cos(k.a) * BAL.oyabun.home[0]; k.y = o.y + Math.sin(k.a) * BAL.oyabun.home[1]; }
    play.spawner.targets.push(this.boss, ...this.kobun);
    const sv = play.game.save;
    const first = !(sv.seenIntro ?? []).includes(play.stage.id);
    this.say(tr(first ? 'oyabun.open' : 'oyabun.openShort'), () => { this.opening = false; });
    this.opening = true; // はじめの セリフの 間は、カメラを おやぶんと てらまるの あいだへ（camFocus）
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
    // こぶんが てらまりんぐ されている間は、みんな その場で 止まる
    if (this.kobun.some((k) => k.held)) { for (const k of this.kobun) k.walking = false; } else {
      // 1人めが メロメロに なるまでは、こぶんは おやぶんの まわりを くるくる 歩く（持ち場が まわる）
      if (this.sat === 0 && !this.opening) this.spin += B.orbit * dt;
      this.place(dt);
    }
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

  // こぶんの うごき：ふだんは おやぶんの まわりの 持ち場（等間隔）に いる。
  // てらまるが 近づくと、それぞれ 外がわへ にげる（てらまると 同じ はやさ。すみに おいつめると つかまる）。てらまるが はなれたら 持ち場へ もどる。
  // てらまるボイスで よばれると、にげずに てらまるの ところへ 歩いてくる。ひろば（地図の arena）から 出ない
  place(dt) {
    const B = BAL.oyabun;
    const P = this.play;
    const cat = P.cat;
    const A = P.town.stage.arena;
    const inside = (x, y) => x > A.c0 * 16 + 6 && x < (A.c1 + 1) * 16 - 6 && y > A.r0 * 16 + 6 && y < (A.r1 + 1) * 16 - 2
      && !P.town.blocked(x, y, 10, 4) && Math.hypot(x - this.cx, y - this.cy) > 18; // おやぶんの 足もとには 入らない
    const [hx, hy] = B.home;
    for (const k of this.kobun) {
      if (k.state !== 'idle') { k.walking = false; continue; }
      const dx = cat.x - k.x;
      const dy = cat.y - k.y;
      const d = Math.hypot(dx, dy) || 0.01;
      let ux = 0;
      let uy = 0;
      let sp = 0;
      if (k.callT > 0) {
        // よばれた → てらまるへ
        k.callT -= dt;
        k.fleeing = false;
        if (d > 4) { ux = dx / d; uy = dy / d; sp = BAL.voice.speed; }
      } else if (this.sat > 0 && !this.dialog && d < B.fleeDist || (k.fleeing && d < B.fleeDist + B.calm)) {
        // にげる（1人めが メロメロに されてから。それまでは 持ち場で 立っている）：てらまるから はなれる 向きに、おやぶんから 外がわへ 向かう 向きを まぜる
        if (!k.fleeing) P.fx.add(new PopText(k.x, k.y - 44, tr('oyabun.flee'), '#8a8a9a', 0.8));
        k.fleeing = true;
        const ox = k.x - this.cx;
        const oy = k.y - this.cy;
        const od = Math.hypot(ox, oy) || 0.01;
        ux = -dx / d + (ox / od) * B.outward;
        uy = -dy / d + (oy / od) * B.outward;
        const u = Math.hypot(ux, uy) || 0.01;
        ux /= u; uy /= u;
        sp = B.fleeSpeed;
      } else {
        // 持ち場へ もどる（ついたら 立って いる）
        k.fleeing = false;
        const gx = this.cx + Math.cos(k.a + this.spin) * hx;
        const gy = this.cy + Math.sin(k.a + this.spin) * hy;
        const g = Math.hypot(gx - k.x, gy - k.y);
        if (g > (this.sat === 0 ? 0.01 : 2)) { ux = (gx - k.x) / g; uy = (gy - k.y) / g; sp = Math.min(this.sat === 0 ? B.orbitWalk : B.back, g / dt); }
      }
      k.walking = false;
      if (!sp || !(ux || uy)) continue;
      // まっすぐ 行けなければ、少し 向きを 変えて ためす（かべや すみでは つかまりやすい）
      const step = sp * dt;
      for (const turn of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
        const c = Math.cos(turn);
        const sn = Math.sin(turn);
        const vx = ux * c - uy * sn;
        const vy = ux * sn + uy * c;
        const nx = k.x + vx * step;
        const ny = k.y + vy * step;
        if (!inside(nx, ny)) continue;
        if (Math.abs(vx) > 0.2) k.flip = vx < 0;
        k.x = nx;
        k.y = ny;
        k.walking = true;
        break;
      }
    }
  }

  // こぶんより さきの おやぶんには てらまりんぐ できない
  guards(t) { return t === this.boss && !this.awake; }

  repel() { return false; }

  // play.drawWorld の カメラ：はじめの セリフの 間は おやぶんも 画面に 入るように
  camFocus() { return this.opening ? { x: this.cx, y: (this.cy + this.play.cat.y) / 2 - 16 } : null; }

  // メロメロに した 相手（play.charmAway から）
  toPile(t) {
    const P = this.play;
    if (t === this.boss) {
      t.charmed = true;
      audio.sfx('best');
      // おやぶんの セリフ → ウィルニャ（ファクタ・ワープ）
      this.dialog = { pages: [...tr('oyabun.win').map((lines) => ({ lines, who: 'oyabun' })), ...tr('oyabun.facta').map((lines) => ({ lines, who: 'voice' }))], i: 0, t: 0, done: () => this.finish(true) };
      return;
    }
    if (this.kobun.includes(t)) {
      t.state = 'sat'; // すわりこむ（絵は しゃがみ）
      t.charmed = true; // 頭の上で ハート
      t.walking = false;
      this.sat++;
      if (this.sat === 1) {
        // 1人めが やられた → こぶんたちが あわてて にげだす。ウィルニャが ボイスを おしえる
        this.say(tr('oyabun.panic'), () => { if (!this.voiceLearned && this.sat === BAL.voice.learnAt) this.teachVoice(); }, 'kobun');
      } else if (!this.voiceLearned && this.sat === BAL.voice.learnAt) this.teachVoice();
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
      ...(page.who === 'voice' ? {} : page.who === 'kobun' ? { label: tr('target.kurofuku.name'), tag: TAG_KOBUN, sparkle: false } : { label: tr('oyabun.name'), tag: TAG, sparkle: false }),
    });
  }
}
