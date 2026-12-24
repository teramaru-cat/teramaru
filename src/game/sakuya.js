// コノハナノサクヤヒメ戦（4-ボス。地図は maps/okumiya.js「富士山の 山頂 奥宮」。2026-12-24 ユーザー）
//
// 山頂に 着くと（五合目から リュックで きた ときは）のせて くれた 登山者に お礼（てらまるは 「にゃ」と すりよって ハート。ウィルニャが ことばに する）。
// そのあと 山頂を 歩きまわれる（時間は 止まっている。phase 'explore'）。
// 歩いていると サクヤヒメの すがたが うっすら 見えて スッと きえる（けはい。奥宮の まえ → 剣ヶ峰への 道。地図の glimpses）。
// 2回 見えたあと 剣ヶ峰に キラキラが 出て、そこへ 行くと サクヤヒメが あらわれる（2026-12-25 ユーザー：ミステリアスで ワクワク）。
// あらわれた あとの セリフの あと、サクヤヒメの てらまりんぐ画面へ（たたかいは ぜんぶ その中。scenes/ringing.js の sakura）。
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
import { drawRisingSparks, drawSpark, sparkSize } from './voice.js';
import { heartAbsorb } from './effects.js';
import { SPR } from '../art/sprites.js';

const GHOST_LEN = 1.4; // うっすら 見えて きえるまでの 秒数
// うっすらの こさ（なめらかに せず 3だんで かえる）
const ghostAlpha = (t) => (t < 0.2 ? 0.2 : t < 0.95 ? 0.45 : t < GHOST_LEN ? 0.2 : 0);
// 花びら（てらまりんぐ画面と 同じ 形。けはいの まわりに ひらひら）
const PETAL = ['oo.oo', 'ooooo', 'ooooo', '.ooo.', '..o..'];
function drawPetal(ctx, x, y, flip) {
  ctx.fillStyle = flip ? '#ee98b4' : '#f8c0d4';
  PETAL.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch === 'o') ctx.fillRect(x + (flip ? 4 - xx : xx), y + (flip ? 4 - yy : yy), 1, 1); }));
}

const TAG = ['#f4b8cc', '#c86a8a', '#fff4f6']; // サクヤヒメの 名札の 色（さくら）
const CARRIER_TAG = ['#d84a2a', '#8a2a1a', '#fff4f0']; // のせて くれた 登山者の 名札
const FIND_R = 30; // キラキラに この きょりまで 近づくと サクヤヒメが あらわれる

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
    this.boss = new Target('sakuya', o.x, o.y); // あらわれるまでは 町に 出さない
    this.boss.flip = false;
    this.boss.driven = true;
    this.phase = 'explore'; // arrive（お礼）→ explore（歩きまわる・時間は 止まる）→ appear（あらわれた）→ fight
    this.opening = true;
    this.appearT = -1; // あらわれてからの 秒数（キラキラが はじける）
    this.glimpses = play.town.stage.glimpses ?? [];
    this.gi = 0; // つぎに 見える けはいの 番号
    this.ghost = null; // いま うっすら 見えている すがた { x, y, t, line }
    // 五合目から 登山者の リュックで のぼって きた ときは、のせて くれた 人に お礼（scenes/climb.js）
    const climb = play.game.arrival === 'climb';
    const who = play.game.carrier ?? 'tozansha';
    play.game.arrival = null;
    play.game.carrier = null;
    this.first = !(play.game.save.seenIntro ?? []).includes(play.stage.id); // はじめてなら あそびかた（intro.sakuya）が 歩きかたを いう
    if (climb) this.thank(who);
    else this.hintExplore();
  }

  // 2回め からは ウィルニャが「キラキラが ある」と だけ いう（はじめては あそびかたで いう）
  hintExplore() { if (!this.first) this.say(tr('sakuya.explore'), null, 'voice'); }

  // のせて くれた 人に お礼：「ついたよ」→ てらまるが「にゃ」と すりよって ハート → ウィルニャ「ありがとうにゃ」→「どういたしまして」→ 歩いて いく
  thank(id) {
    const P = this.play;
    this.phase = 'arrive';
    const t = new Target(id, P.cat.x + 26, P.cat.y - 4);
    t.flip = true;
    t.driven = true;
    t.bossHold = true; // お礼の あいだは てらまりんぐ しない
    P.spawner.targets.push(t);
    this.carrier = t;
    this.carrierName = tr(`target.${id}.name`);
    P.cat.dir = 'right';
    this.say(tr('sakuya.carrierArrive'), () => {
      P.bubble = 1.2;
      audio.sfx('meow');
      for (let i = 0; i < 5; i++) P.fx.add(heartAbsorb(P.cat.x, P.cat.y - 14, () => ({ x: t.x, y: t.y - 24 }), () => {}));
      this.wait = 1.1;
      this.afterWait = () => this.say(tr('sakuya.thanks'), () => this.say(tr('sakuya.carrierBye'), () => {
        t.driven = false;
        t.bossHold = false;
        t.def = { ...t.def, leaves: true };
        t.leave(P.cat.x, P.cat.y);
        this.phase = 'explore';
        this.hintExplore();
      }, 'carrier'), 'voice');
    }, 'carrier');
  }

  // 時間を 止める（歩きまわって いる あいだ）
  holdTime() { return this.phase !== 'fight'; }
  readyToFight() { return this.phase === 'fight'; } // カットインは あらわれた あと（play.js）

  // 剣ヶ峰の キラキラに ついた：サクヤヒメが あらわれる
  appear() {
    const P = this.play;
    this.phase = 'appear';
    this.appearT = 0;
    P.cat.stop();
    if (Math.hypot(P.cat.x - this.cx, P.cat.y - this.cy) < 26) { P.cat.y = P.cat.py = this.cy + 28; P.cat.x = P.cat.px = this.cx; } // サクヤヒメと かさならない よう 少し 下に
    P.cat.dir = 'up';
    audio.sfx('sparkle');
    P.spawner.targets.push(this.boss);
    this.say([...tr('sakuya.appear'), ...tr(this.first ? 'sakuya.open' : 'sakuya.openShort')], () => { this.opening = false; this.phase = 'fight'; });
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
    if (this.appearT >= 0) this.appearT += dt;
    if (this.dialog) { this.updateDialog(dt); return true; }
    if (this.wait > 0) { // お礼の すりすり（ハートが とどくまで）
      this.wait -= dt;
      if (this.wait <= 0) this.afterWait?.();
      return true;
    }
    if (this.phase !== 'explore' || this.play.intro) return false;
    const c = this.play.cat;
    // けはい：うっすら 見えて スッと きえる → きえたあと ウィルニャが ひとこと
    if (this.ghost) {
      this.ghost.t += dt;
      if (this.ghost.t >= GHOST_LEN) { const line = this.ghost.line; this.ghost = null; this.say(tr(line), null, 'voice'); }
      return false;
    }
    const g = this.glimpses[this.gi];
    if (g && Math.hypot(c.x - g.x, c.y - g.y) < g.r) {
      this.gi++;
      this.ghost = { x: g.sx, y: g.sy, t: 0, dx: g.dx, line: g.line };
      audio.sfx('sparkle');
      return false;
    }
    if (this.sparkling() && Math.hypot(c.x - this.cx, c.y - this.cy) < FIND_R) this.appear();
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
    if (this.started || this.opening || P.intro || this.phase !== 'fight') return;
    this.started = true;
    P.ringWith(this.boss);
  }

  guards() { return false; }
  repel() { return false; }
  camFocus() { return this.phase === 'appear' || this.phase === 'fight' ? { x: this.cx, y: (this.cy + this.play.cat.y) / 2 - 8 } : null; }
  // けはい（うっすらの すがたと 花びら）：人や たてものと 前後を そろえて 描く
  things(ctx, cx, cy) {
    const G = this.ghost;
    if (!G) return [];
    return [{ y: G.y, draw: () => {
      const img = SPR.people.sakuya[0];
      const gx = Math.round(G.x - cx + G.dx * Math.floor(G.t * 10)); // スッと よこへ（1ドット きざみ）
      const gy = Math.round(G.y - cy);
      ctx.globalAlpha = ghostAlpha(G.t);
      ctx.drawImage(img, gx - Math.floor(img.width / 2), gy - img.height + 1);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) { // 花びらが ひらひら おちる
        const k = (G.t * 0.7 + i * 0.25) % 1;
        drawPetal(ctx, gx - 14 + i * 9 + Math.round(Math.sin(G.t * 4 + i) * 3), gy - 34 + Math.floor(k * 30), Math.floor(G.t * 4 + i) % 2 === 1);
      }
    } }];
  }

  // 剣ヶ峰の キラキラは けはいを ぜんぶ 見たあと
  sparkling() { return this.phase === 'explore' && this.gi >= this.glimpses.length && !this.ghost; }

  // 剣ヶ峰の キラキラ（てんぼうだいの 国技館と 同じ）。あらわれた ときは はじける。けはい（うっすらの すがたと 花びら）
  drawZone(ctx, cx, cy) {
    const x = Math.round(this.cx - cx), y = Math.round(this.cy - cy);
    if (this.sparkling()) drawRisingSparks(ctx, x, y - 6, this.now, 1.2);
    const h = this.appearT;
    if (h >= 0 && h < 0.8) {
      const rr = 6 + Math.floor(h * 8) * 4;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; drawSpark(ctx, x + Math.cos(a) * rr, y - 16 + Math.sin(a) * rr * 0.6, sparkSize(h / 0.8 * 0.9)); }
    }
  }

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
      ...(page.who === 'voice' ? {} : page.who === 'carrier' ? { label: this.carrierName, tag: CARRIER_TAG, sparkle: false } : { label: tr('sakuya.name'), tag: TAG, sparkle: false }),
    });
  }
}
