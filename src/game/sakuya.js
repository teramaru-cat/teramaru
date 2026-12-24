// コノハナノサクヤヒメ戦（4-ボス。地図は maps/okumiya.js「富士山の 山頂 奥宮」。2026-12-24 ユーザー）
//
// はじめの セリフの あと、すぐに サクヤヒメの てらまりんぐ画面へ（たたかいは ぜんぶ その中。scenes/ringing.js の sakura）。
// - てらまりんぐ画面に 桜の 花びらが だんだん つもって、てらまるも 足も 見えなくなる（BAL.sakuya.cover 秒で ほぼ まっしろ）
// - ハートは 半分（BAL.sakuya.cap）までしか たまらない（「まだまだ ですね」）
// - ほとんど 見えなくなると（BAL.sakuya.teachAt）ウィルニャが ゴロニャンを おしえる（保存データの learned.goronyan。つぎからは さいしょから。町でも つかえる）
// - ゴロニャン：花びらが ふきとび、ハートが 一気に たまって ふさがりも なくなる（はじめての ときは サクヤヒメが おどろく）
// - サクヤヒメを メロメロに したら 勝ち：なにが のぞみかと きかれ、ウィルニャが「せかいじゅうの みんなを メロメロに するんだにゃ」。
//   さくらの かんざし（おとしもの）を もらう。時間切れは まけ
// play.js からは ほかの ボス戦と 同じ よばれ方を する。数値は BAL.sakuya、言葉は i18n の sakuya。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, shownChars, totalChars } from './voice.js';
import { Target } from './target.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';

const TAG = ['#f4b8cc', '#c86a8a', '#fff4f6']; // サクヤヒメの 名札の 色（さくら）

export class SakuyaBattle {
  constructor(play) {
    this.play = play;
    this.feverLearned = true;
    this.voiceLearned = !!play.game.save.learned?.voice;
    this.punchLearned = !!play.game.save.learned?.punch;
    this.goronyanLearned = !!play.game.save.learned?.goronyan;
    this.learnedBanner = 0;
    this.dialog = null;
    this.now = 0;
    this.started = false;
    this.shocked = false;
    const o = play.town.stage.sakuya;
    this.cx = o.x;
    this.cy = o.y;
    this.boss = new Target('sakuya', o.x, o.y);
    this.boss.flip = false;
    this.boss.driven = true;
    play.spawner.targets.push(this.boss);
    const first = !(play.game.save.seenIntro ?? []).includes(play.stage.id);
    this.opening = true;
    // 五合目から 登山者の リュックで のぼって きた ときは、まず サクヤヒメが 気づく（scenes/climb.js）
    const climb = play.game.arrival === 'climb';
    play.game.arrival = null;
    this.say([...(climb ? tr('sakuya.climb') : []), ...tr(first ? 'sakuya.open' : 'sakuya.openShort')], () => { this.opening = false; });
  }

  say(pages, done, who = 'sakuya') { this.dialog = { pages: pages.map((lines) => ({ lines, who })), i: 0, t: 0, done }; }
  // セリフの あとに つづける（いま セリフが あれば その あと）
  then(pages, done, who) {
    if (!this.dialog) { this.say(pages, done, who); return; }
    const d = this.dialog;
    const prev = d.done;
    d.done = () => { prev?.(); this.then(pages, done, who); };
  }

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

  tick() {
    const P = this.play;
    if (this.started || this.opening || P.intro) return;
    this.started = true;
    P.ringWith(this.boss);
  }

  guards() { return false; }
  repel() { return false; }
  camFocus() { return { x: this.cx, y: (this.cy + this.play.cat.y) / 2 - 8 }; }
  things() { return []; }
  drawZone() {}

  // ---- てらまりんぐ画面（ringing.js の sakura）から ----

  // 桜で ほとんど 見えなくなった：ウィルニャが ゴロニャンを おしえる（1回だけ）
  teachGoronyan() {
    if (this.goronyanLearned || this.teaching) return;
    this.teaching = true;
    this.say(tr('sakuya.blind'), () => this.say(tr('sakuya.teach'), () => {
      this.goronyanLearned = true;
      this.learnedBanner = 2.8;
      audio.sfx('fever');
      const sv = this.play.game.save;
      sv.learned = { ...(sv.learned ?? {}), goronyan: true };
      save(sv);
    }, 'voice'));
  }

  // はじめての ゴロニャン：サクヤヒメが おどろく
  onGoronyan() {
    if (this.shocked) return;
    this.shocked = true;
    this.then(tr('sakuya.shock'));
  }

  // ---- 勝ち負け ----

  toPile(t) {
    if (t !== this.boss) { t.leave(this.play.cat.x, this.play.cat.y); return; }
    t.charmed = true;
    audio.sfx('best');
    this.then(tr('sakuya.win'), () => this.say(tr('sakuya.wish'), () => this.say(tr('sakuya.gift'), () => {
      this.play.addFind('kanzashi');
      this.say(tr('sakuya.after'), () => this.finish(true), 'voice');
    }), 'voice'));
  }

  startJudge() { this.then(tr('sakuya.lose'), () => this.finish(false)); }

  finish(won) {
    const P = this.play;
    P.state.boss = { kind: 'sakuya', won };
    if (won) {
      const sv = P.game.save;
      if (!sv.cleared.includes(P.stage.id)) sv.cleared.push(P.stage.id);
    }
    P.finishPlay();
  }

  // ---- 描画 ----

  drawHud(ctx) { this.drawBanner(ctx); }

  // 「ゴロニャンを おぼえた！」（てらまりんぐ画面の 上にも 出す）
  drawBanner(ctx) {
    if (!(this.learnedBanner > 0) || this.dialog) return;
    const W = screen.W;
    const rainbow = ['#ff5080', '#f8a020', '#e8c000', '#40b040', '#3090e0', '#9050e0'];
    ctx.globalAlpha = Math.min(1, this.learnedBanner * 2);
    drawText(ctx, tr('sakuya.learned'), W / 2, 48, { font: 'small', scale: 2, color: rainbow[Math.floor(this.now * 8) % rainbow.length], outline: UI.white, align: 'center' });
    drawText(ctx, tr('sakuya.learnedSub'), W / 2, 70, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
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
      ...(page.who === 'voice' ? {} : { label: tr('sakuya.name'), tag: TAG, sparkle: false }),
    });
  }
}
