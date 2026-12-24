// どすこい よこづな戦（3-ボス。地図は maps/dohyo.js「すもうの かいじょう」）
//
// はじめの セリフの あと、すぐに よこづなの てらまりんぐ画面へ（たたかいは ぜんぶ その中。scenes/ringing.js の dohyo）。
// - てらまりんぐ画面が 土俵に なる。てらまるの 足もとが 土俵の だ円から 出たら「おしだし」で まけ（1回で）
// - しこ：「どすこい！」で 足を 上げて、下ろすと「ずしん！」で てらまるが 足から 外へ すべる（画面は ゆらさない）（赤い 輪の 中だと 大きく）
// - ハートが 半分（BAL.yokozuna.honki）たまると ほんき：しこが はやく なり、つっぱり（手で 下へ おす）も くる
// - はじめての つっぱりを 見たあと、ウィルニャが てらまるパンチを おしえてくれる（保存データの learned.punch。つぎからは さいしょから）
// - ほんきに なると、いままで メロメロに した 人たちが ますせきに 入ってきて 応援する（見た目だけ。メロメロに した 回数が 多いほど 人が 多い）
// - よこづなを メロメロに したら 勝ち。観客の 3人に 1人くらいが 土俵へ ざぶとんを 投げる（町の 絵。落ちた ざぶとんは のこる）
// - 勝ち（つづき）（「ねこ… ごっつぁんです…」）。おしだし・時間切れは まけ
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
import { TARGETS } from '../data/targets.js';
import { makeSpectator } from '../art/people.js';
import { drawZabuton } from '../art/dohyo.js';
import { PopText } from './effects.js';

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
    this.crowd = null; // ますせきの 観客（ほんきに なると 入ってくる）
    this.crowdT = 0; // 観客が 入ってきてからの 秒数
    this.spr = new Map(); // 観客の 絵（id・うしろ姿・応援 ごと）
    this.zabs = []; // 勝ったときに 投げられた ざぶとん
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
    // てんぼうだいから ながれぼしで きた ときは、まず よこづなが おどろく（scenes/meteor.js。2026-12-24 ユーザー：いきなり すぎる）
    const star = play.game.arrival === 'star';
    play.game.arrival = null;
    this.say([...(star ? tr('yokozuna.star') : []), ...tr(first ? 'yokozuna.open' : 'yokozuna.openShort')], () => { this.opening = false; });
  }

  say(pages, done, who = 'yokozuna') { this.dialog = { pages: pages.map((lines) => ({ lines, who })), i: 0, t: 0, done }; }

  // true のあいだは、プレイ画面（てらまりんぐ画面）の 更新を 止める（セリフ）
  update(dt) {
    this.now += dt;
    if (this.crowd) this.crowdT += dt;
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
    this.say(tr('yokozuna.honki'), () => {
      this.fillCrowd();
      // 観客が 来たら、ウィルニャが つっぱりの よけかたを おしえる（観客が いなければ よけかただけ）
      this.say(tr(this.crowd.length ? 'yokozuna.crowd' : 'yokozuna.tsuppariHow'), null, 'voice');
    });
  }

  // ますせきの 観客：いままで メロメロに した 人（ずかんの 回数）。回数が 多いほど 人が 多い。土俵に 近い 席から うまる
  fillCrowd() {
    const P = this.play;
    const met = P.game.save.archive?.met ?? {};
    const ok = (id) => TARGETS[id]?.kind === 'human' && !TARGETS[id].fixed && !TARGETS[id].look?.type && !TARGETS[id].look?.lounger && TARGETS[id].look?.garment !== 'sumo';
    const pool = [];
    for (const [id, n] of Object.entries(met)) if (ok(id)) for (let i = 0; i < n; i++) pool.push(id);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const seats = [];
    for (const m of P.town.stage.masu ?? []) for (const dx of [-5, 5]) seats.push({ x: m.x + dx, y: Math.round(m.y + 0.5) });
    seats.sort((a, b) => Math.hypot(a.x - this.cx, (a.y - this.cy) * 1.4) - Math.hypot(b.x - this.cx, (b.y - this.cy) * 1.4));
    const n = Math.min(seats.length, pool.length);
    this.crowd = seats.slice(0, n).map((s, i) => ({ ...s, id: pool[i], back: s.y > this.cy, phase: Math.random(), at: (i / Math.max(1, n)) * 1.2 }));
    this.crowdT = 0;
    if (n) {
      audio.sfx('fever');
      P.fx.add(new PopText(this.cx, this.cy - 60, tr('yokozuna.cheer'), UI.pink, 2));
    }
  }

  // ざぶとんが 舞う：観客の 3人に 1人くらいが、少しずつ ずらして 土俵へ 山なりに 投げる（0.9秒・高さ 50）
  throwZabuton() {
    const fans = (this.crowd ?? []).filter((_, i) => i % 3 === 0);
    this.zabs = fans.map((s, i) => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      return { sx: s.x, sy: s.y - 12, tx: this.cx + Math.cos(a) * r * 44, ty: this.cy + Math.sin(a) * r * 28, at: this.now + (i / Math.max(1, fans.length)) * 1.6 + Math.random() * 0.15 };
    });
  }

  // 応援：0.25秒くらいで 両手を 上げたり 下ろしたり（人ごとに ずらす）
  cheering(s) { return Math.floor(this.now * 4 + s.phase * 2) % 2 === 0; }

  spectator(id, back, cheer) {
    const k = `${id}|${back}|${cheer}`;
    if (!this.spr.has(k)) this.spr.set(k, makeSpectator(TARGETS[id].look, back, cheer));
    return this.spr.get(k);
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
    this.throwZabuton();
    this.say(tr('yokozuna.win'), () => {
      if (!this.punchLearned) this.teachPunch(); // つっぱりを 見ないで 勝った（ほぼ ない）ときも おぼえる
      if (this.dialog) { const d = this.dialog; const prev = d.done; d.done = () => { prev?.(); this.say(tr('yokozuna.after'), () => this.finish(true), 'voice'); }; return; }
      this.say(tr('yokozuna.after'), () => this.finish(true), 'voice'); // ウィルニャ：つぎは にっぽん たびへ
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

  // ますせきの 観客（町の 絵。入ってくる ときは 近い 席から じゅんに あらわれる）
  things(ctx, cx, cy) {
    if (!this.crowd) return [];
    const zabs = this.zabs.filter((z) => this.now >= z.at).map((z) => {
      const k = Math.min(1, (this.now - z.at) / 0.9);
      const x = z.sx + (z.tx - z.sx) * k;
      const y = z.sy + (z.ty - z.sy) * k - Math.sin(k * Math.PI) * 50;
      const frame = k < 1 ? Math.floor((this.now - z.at) * 10) : 0;
      return { y: k < 1 ? Infinity : z.ty - 60, draw: () => drawZabuton(ctx, Math.round(x) - cx, Math.round(y) - cy, frame) };
    });
    return [...zabs, ...this.crowd.filter((s) => this.crowdT >= s.at).map((s) => ({
      y: s.y,
      draw: () => {
        const img = this.spectator(s.id, s.back, this.cheering(s));
        ctx.drawImage(img, Math.round(s.x - img.width / 2) - cx, s.y - img.height + 3 - cy);
      },
    }))];
  }

  // てらまりんぐ画面の 手前の すみに、観客の うしろ姿（2倍。左右 3人ずつ）
  drawRingCrowd(ctx) {
    if (!this.crowd?.length) return;
    const W = screen.W;
    const H = screen.H;
    const fans = this.crowd.filter((s) => s.back).slice(0, 6);
    const xs = [18, 52, 86, W - 86, W - 52, W - 18];
    fans.forEach((s, i) => {
      if (this.crowdT < s.at) return;
      const img = this.spectator(s.id, true, this.cheering(s));
      const w = img.width * 2;
      const h = img.height * 2;
      ctx.drawImage(img, Math.round(xs[i] - w / 2), H - h + 14, w, h);
    });
  }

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
