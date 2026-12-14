// どすこい よこづな戦（3-ボス。地図は maps/dohyo.js「すもうの かいじょう」）
//
// はじめの セリフの あと、すぐに よこづなの てらまりんぐ画面へ（たたかいは ぜんぶ その中。scenes/ringing.js の dohyo）。
// - てらまりんぐ画面が 土俵に なる。てらまるの 足もとが 土俵の だ円から 出たら「おしだし」で まけ（1回で）
// - しこ：「どすこい！」で 足を 上げて、下ろすと 土俵が 少し ゆれて てらまるが 足から 外へ すべる（赤い 輪の 中だと 大きく）
// - ハートが 半分（BAL.yokozuna.honki）たまると ほんき：しこが はやく なり、つっぱり（手で 下へ おす）も くる
// - はじめての つっぱりを 見たあと、ウィルニャが てらまるパンチを おしえてくれる（保存データの learned.punch。つぎからは さいしょから）
// - よこづなを メロメロに したら 勝ち（「ねこ… ごっつぁんです…」）。おしだし・時間切れは まけ
// play.js からは ほかの ボス戦と 同じ よばれ方を する（update・tick・toPile・startJudge・draw…）。
// てらまりんぐ画面の 中の セリフも ここ（ringing.js が update・drawOverlay を よぶ）。数値は BAL.yokozuna、言葉は i18n の yokozuna。

import { BAL } from '../data/balance.js';
import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, shownChars, totalChars } from './voice.js';
import { Target } from './target.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';

const TAG = ['#2a2a3a', '#1a1a24', '#f4f0e6']; // よこづなの 名札の 色（こい あいの まわし）

export class YokozunaBattle {
  constructor(play) {
    this.play = play;
    this.feverLearned = true;
    this.voiceLearned = !!play.game.save.learned?.voice;
    this.punchLearned = !!play.game.save.learned?.punch;
    this.learnedBanner = 0;
    this.dialog = null;
    this.judge = null;
    this.now = 0;
    this.honki = false; // ハートが 半分 たまって ほんきに なった
    this.tsuppariSeen = 0; // 見た つっぱりの 数（はじめの 1回の あとで パンチを おしえる）
    this.started = false; // てらまりんぐ画面へ 入った
    const o = play.town.stage.yokozuna;
    this.cx = o.x;
    this.cy = o.y;
    this.boss = new Target('yokozuna', o.x, o.y);
    this.boss.flip = false;
    this.boss.driven = true;
    play.spawner.targets.push(this.boss);
    const sv = play.game.save;
    const first = !(sv.seenIntro ?? []).includes(play.stage.id);
    this.opening = true;
    this.say(tr(first ? 'yokozuna.open' : 'yokozuna.openShort'), () => { this.opening = false; });
  }

  say(pages, done, who = 'yokozuna') { this.dialog = { pages: pages.map((lines) => ({ lines, who })), i: 0, t: 0, done }; }

  // true のあいだは、プレイ画面（てらまりんぐ画面）の 更新を 止める（セリフ）
  update(dt) {
    this.now += dt;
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

  // 時間が 進んでいる間（play.tick から）。セリフと あそびかたが おわったら、すぐ よこづなの てらまりんぐへ
  tick() {
    const P = this.play;
    if (this.started || this.opening || P.intro) return;
    this.started = true;
    P.ringWith(this.boss);
  }

  guards() { return false; }

  repel() { return false; }

  camFocus() { return { x: this.cx, y: (this.cy + this.play.cat.y) / 2 - 8 }; }

  // ---- てらまりんぐ画面（ringing.js の dohyo）から ----

  // パンチが 使えるか
  punchOn() { return this.punchLearned; }

  // ハートが 半分 たまった → ほんき（セリフの あと、つっぱりが くる）
  onHonki() {
    if (this.honki) return;
    this.honki = true;
    this.say(tr('yokozuna.honki'));
  }

  // つっぱりを 1回 見おわった（当たっても よけても）。はじめての あとで パンチを おしえる
  onTsuppari() {
    this.tsuppariSeen++;
    if (!this.punchLearned && this.tsuppariSeen === 1) this.teachPunch();
  }

  teachPunch() {
    this.say(tr('yokozuna.punch'), () => {
      this.punchLearned = true;
      this.learnedBanner = 2.8;
      audio.sfx('fever');
      const sv = this.play.game.save;
      sv.learned = { ...(sv.learned ?? {}), punch: true };
      save(sv);
    }, 'voice');
  }

  // ---- 勝ち負け ----

  // メロメロに した（play.charmAway から）
  toPile(t) {
    if (t !== this.boss) { t.leave(this.play.cat.x, this.play.cat.y); return; }
    t.charmed = true;
    audio.sfx('best');
    this.say(tr('yokozuna.win'), () => {
      if (!this.punchLearned) this.teachPunch(); // つっぱりを 見ないで 勝った（ほぼ ない）ときも おぼえる
      this.finish(true);
    });
  }

  // 土俵から 出た（ringing.js → play.onRingingEnd から）
  onOut() { this.say(tr('yokozuna.loseOut'), () => this.finish(false)); }

  // 時間切れ（play.js の「おしまい！」の あと）
  startJudge() { this.say(tr('yokozuna.lose'), () => this.finish(false)); }

  finish(won) {
    if (this.dialog) { const d = this.dialog; const prev = d.done; d.done = () => { prev?.(); this.finish(won); }; return; } // パンチを おしえる セリフの あと
    const P = this.play;
    P.state.boss = { kind: 'yokozuna', won };
    if (won) {
      const sv = P.game.save;
      if (!sv.cleared.includes(P.stage.id)) sv.cleared.push(P.stage.id);
    }
    P.finishPlay();
  }

  // ---- 描画 ----

  things() { return []; }

  drawZone() {}

  drawHud(ctx) { this.drawBanner(ctx); }

  // 「てらまるパンチを おぼえた！」（てらまりんぐ画面の 上にも 出す）
  drawBanner(ctx) {
    if (!(this.learnedBanner > 0) || this.dialog) return;
    const W = screen.W;
    const rainbow = ['#ff5080', '#f8a020', '#e8c000', '#40b040', '#3090e0', '#9050e0'];
    ctx.globalAlpha = Math.min(1, this.learnedBanner * 2);
    drawText(ctx, tr('yokozuna.learned'), W / 2, 48, { font: 'small', scale: 2, color: rainbow[Math.floor(this.now * 8) % rainbow.length], outline: UI.white, align: 'center' });
    drawText(ctx, tr('yokozuna.learnedSub'), W / 2, 70, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
    ctx.globalAlpha = 1;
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
      ...(page.who === 'voice' ? {} : { label: tr('yokozuna.name'), tag: TAG, sparkle: false }),
    });
  }
}
