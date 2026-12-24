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

const GHOST_LEN = 1.4; // うっすら 見えて きえるまでの 秒数（地図で len・peak を かえられる）
// うっすらの こさ（なめらかに せず だんで かえる）。peak：いちばん こい ところ
function ghostAlpha(t, len = GHOST_LEN, peak = 0.45) {
  if (t >= len) return 0;
  const a = [0.2, 0.45, peak, 0.45, 0.2];
  const edge = Math.min(0.25, len / 6); // はじめと おわりの だんの ながさ
  if (t < edge) return a[0];
  if (t < edge * 2) return a[1];
  if (t > len - edge) return a[4];
  if (t > len - edge * 2) return a[3];
  return a[2];
}
// あらわれる えんしゅつ（2026-12-25 ユーザー：着いてから あらわれるまでが はやい。ドラマが ほしい）
//   キラキラに つくと しずかに なり、花びらが うずを まいて あつまる → 空から ひかりの はしら → すがたが だんだん こく → はじけて あらわれる → ひと呼吸 おいて ことば
const SUMMON = { swirl: 1.8, pillar: 2.6, fade: 3.8, burst: 3.8, talk: 4.7 };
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
    this.summonT = -1; // あらわれる えんしゅつの 秒数（-1：していない）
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
    this.appearT = -1;
    this.summonT = 0; // ここから SUMMON の じかんわりで すすむ（update）
    audio.sfx('sparkle');
  }

  // あらわれる えんしゅつ（appear の あと。セリフまで）
  updateSummon(dt) {
    const P = this.play;
    const t0 = this.summonT;
    const t = (this.summonT += dt);
    const at = (k) => t0 < k && t >= k;
    if (at(SUMMON.swirl)) audio.sfx('sparkle');
    if (at(SUMMON.burst)) { // はじけて あらわれる
      audio.sfx('best');
      P.spawner.targets.push(this.boss);
      this.appearT = 0;
    }
    if (at(SUMMON.talk)) {
      this.summonT = -1;
      this.say([...tr('sakuya.appear'), ...tr(this.first ? 'sakuya.open' : 'sakuya.openShort')], () => { this.opening = false; this.phase = 'fight'; });
    }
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
    if (this.summonT >= 0) { this.updateSummon(dt); return true; }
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
      if (this.ghost.t >= (this.ghost.len ?? GHOST_LEN)) { const line = this.ghost.line; this.ghost = null; this.say(tr(line), null, 'voice'); }
      return false;
    }
    const g = this.glimpses[this.gi];
    if (g && Math.hypot(c.x - g.x, c.y - g.y) < g.r) {
      this.gi++;
      this.ghost = { x: g.sx, y: g.sy, t: 0, dx: g.dx, line: g.line, len: g.len, peak: g.peak };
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

  // サクヤヒメの すがた（うっすら。alpha）と まわりの 花びら
  drawFigure(ctx, gx, gy, alpha, t, petals = 4) {
    const img = SPR.people.sakuya[0];
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, gx - Math.floor(img.width / 2), gy - img.height + 1);
    ctx.globalAlpha = 1;
    for (let i = 0; i < petals; i++) { // 花びらが ひらひら おちる
      const k = (t * 0.7 + i * (1 / petals)) % 1;
      drawPetal(ctx, gx - 14 + i * Math.round(36 / petals) + Math.round(Math.sin(t * 4 + i) * 3), gy - 34 + Math.floor(k * 30), Math.floor(t * 4 + i) % 2 === 1);
    }
  }

  // あらわれる えんしゅつの 絵（うず・ひかりの はしら・すがた）
  drawSummon(ctx, x, y) {
    const t = this.summonT;
    const st = Math.floor(t * 10) / 10; // 1秒 10コマ
    // 花びらの うず：まわりながら だんだん 近づく
    if (t < SUMMON.burst) {
      const n = 14;
      const r = Math.max(6, Math.round(70 * (1 - Math.min(1, st / SUMMON.pillar)) / 4) * 4 + 6);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + st * 2.4;
        drawPetal(ctx, Math.round(x + Math.cos(a) * r) - 2, Math.round(y - 16 + Math.sin(a) * r * 0.55) - 2, (i + Math.floor(st * 4)) % 2 === 1);
      }
    }
    // ひかりの はしら（空から。はばは だんで ふとく → ほそく）
    if (t >= SUMMON.swirl && t < SUMMON.burst + 0.3) {
      const k = t - SUMMON.swirl;
      const w = t >= SUMMON.burst ? 2 : k < 0.2 ? 2 : k < 0.4 ? 6 : k < 1.2 ? 12 : 8;
      ctx.fillStyle = 'rgba(255,240,246,0.55)';
      ctx.fillRect(x - w / 2, 0, w, y + 1);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(x - Math.max(1, w / 4), 0, Math.max(2, w / 2), y + 1);
    }
    // すがた：だんだん こく（0.2 → 0.45 → 0.75）
    if (t >= SUMMON.pillar && t < SUMMON.burst) {
      const k = (t - SUMMON.pillar) / (SUMMON.fade - SUMMON.pillar);
      this.drawFigure(ctx, x, y, k < 0.33 ? 0.2 : k < 0.66 ? 0.45 : 0.75, t, 0);
    }
  }
  // けはい（うっすらの すがたと 花びら）：人や たてものと 前後を そろえて 描く
  things(ctx, cx, cy) {
    if (this.summonT >= 0) return [{ y: this.cy, draw: () => this.drawSummon(ctx, Math.round(this.cx - cx), Math.round(this.cy - cy)) }];
    const G = this.ghost;
    if (!G) return [];
    return [{ y: G.y, draw: () => {
      const gx = Math.round(G.x - cx + G.dx * Math.floor(G.t * 10)); // スッと よこへ（1ドット きざみ）
      this.drawFigure(ctx, gx, Math.round(G.y - cy), ghostAlpha(G.t, G.len, G.peak), G.t);
    } }];
  }

  // 山頂に 舞う 花びら（けはいを 見るたびに ふえる。画面に そのまま）
  drawDrift(ctx) {
    const n = this.summonT >= 0 ? 0 : this.phase === 'explore' || this.phase === 'arrive' ? [0, 3, 7][Math.min(2, this.gi)] + (this.sparkling() ? 4 : 0) : 0;
    const W = screen.W, H = screen.H;
    const t = Math.floor(this.now * 8) / 8;
    for (let i = 0; i < n; i++) {
      const sp = 14 + (i * 7) % 11; // おちる はやさ
      const y = ((t * sp + i * 53) % (H + 20)) - 10;
      const x = ((i * 97 + t * (10 + (i % 4) * 3)) % (W + 20)) - 10 + Math.round(Math.sin(t * 2 + i) * 4);
      drawPetal(ctx, Math.round(x), Math.round(y), (i + Math.floor(t * 3)) % 2 === 1);
    }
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
    this.drawDrift(ctx);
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
