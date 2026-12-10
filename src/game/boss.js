// ボスねこ戦（1-ボス）
//
// ボスねこ（大きなハチワレ）と てらまるが、同じ街で人をメロメロにしあう。
// メロメロにした人は、それぞれの猫のうしろに「よこになって」つみあがっていく（メロメロの山）。
// 時間切れのとき、山が高いほうの勝ち。
// ボスねこは このあたりで いちばん人をメロメロにしてきた猫。負けると「なんだ この猫は！！」。
//
// - ボスねこのまわりはニガテゾーン（てらまるは猫が苦手なので近よれない。そばの人には てらまりんぐできない）
// - ボスねこは時間が進んでいる間だけ動く（てらまるが てらまりんぐしている間も、ボスねこは動いている）
// - トイレフィーバーは、このたたかいの途中（残り BAL.boss.feverAt 秒）で、ウィルニャに おそわって覚える
// 数値は balance.js の BAL.boss、言葉は i18n の boss。

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';
import { makeLying } from '../art/bosscat.js';
import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { panel } from '../core/ui.js';
import { UI } from '../art/palette.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { drawVoiceBox, shownChars, totalChars } from './voice.js';
import { PopText } from './effects.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';

const FOOT_W = 14;
const FOOT_H = 5;
const STEP = 6; // 山の1人ぶんの高さ（ドット）
const JIT = [0, 3, -2, 2, -3, 1, -1, 3, -2]; // 1人ずつ少し左右にずらして、ぐちゃっと積む
const BOSS_TAG = ['#e4e2ea', '#4a4852', '#3e3c46']; // ボスねこの名札の色

// ---- メロメロの山 ----
class Pile {
  constructor(x, y) {
    this.list = []; // 積んだ人（よこになった絵）
    this.pending = 0; // とんでいる途中の人
    this.x = x;
    this.y = y;
    this.lean = 0; // 動くと、うしろへしなる
    this.bounce = 0;
  }

  get count() { return this.list.length + this.pending; }

  // 持ち主のうしろ（向いているのと反対の横）へついていく
  follow(dt, ox, oy, side) {
    const k = Math.min(1, dt * 6);
    const px = this.x;
    this.x += (ox - side * 20 - this.x) * k;
    this.y += (oy - 3 - this.y) * k;
    const vx = dt > 0 ? (this.x - px) / dt : 0;
    const want = Math.max(-0.5, Math.min(0.5, -vx * 0.015));
    this.lean += (want - this.lean) * Math.min(1, dt * 4);
    if (this.bounce > 0) this.bounce -= dt;
  }

  // いちばん上（次の人が乗るところ）
  top() { return { x: this.x, y: this.y - 10 - this.list.length * STEP }; }

  add(img) {
    this.list.push(img);
    this.pending = Math.max(0, this.pending - 1);
    this.bounce = 0.2;
  }

  draw(ctx, cx, cy, t) {
    const n = this.list.length;
    if (!n) return;
    const bx = Math.round(this.x) - cx;
    const by = Math.round(this.y) - cy;
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(bx - 13, by - 1, 26, 2);
    const drop = this.bounce > 0 ? 1 : 0; // 乗ったときに少しつぶれる
    this.list.forEach((img, i) => {
      const sway = Math.round(Math.sin(t * 2.2 + i * 0.5) * Math.min(2, i * 0.15) + this.lean * i);
      const x = bx + JIT[i % JIT.length] + sway - Math.floor(img.width / 2);
      const y = by - img.height + 1 - i * STEP + (i > 0 ? drop : 0);
      ctx.drawImage(img, x, y);
    });
    // いちばん上でハートがぴょこぴょこ
    const tp = this.top();
    const hb = Math.floor(t * 3) % 2;
    ctx.drawImage(SPR.heart, Math.round(tp.x) - cx - 3 + Math.round(this.lean * n), Math.round(tp.y) - cy - 4 - hb);
  }
}

// メロメロにされた人が、山のてっぺんへ ぽーんと とんでいく
class FlyToPile {
  constructor(img, x, y, pile, delay = 0) {
    Object.assign(this, { img, x0: x, y0: y, pile, t: -delay, dur: 0.6 });
    pile.pending += 1;
  }
  update(dt) {
    this.t += dt;
    if (this.t < this.dur) return true;
    this.pile.add(this.img);
    audio.sfx('heart');
    return false;
  }
  draw(ctx) {
    if (this.t < 0) return;
    const k = this.t / this.dur;
    const to = this.pile.top();
    const x = this.x0 + (to.x - this.x0) * k;
    const y = this.y0 + (to.y - this.y0) * k - Math.sin(k * Math.PI) * 28;
    ctx.drawImage(this.img, Math.round(x - this.img.width / 2), Math.round(y - this.img.height));
  }
}

// ボスねこが1周するたびに、相手の頭の上にハート
class HeartUp {
  constructor(x, y) { Object.assign(this, { x, y, t: 0 }); }
  update(dt) { this.t += dt; this.y -= 16 * dt; return this.t < 0.8; }
  draw(ctx) {
    ctx.globalAlpha = Math.min(1, (0.8 - this.t) * 3);
    ctx.drawImage(SPR.heart, Math.round(this.x - 3), Math.round(this.y));
    ctx.globalAlpha = 1;
  }
}

// ---- ボスねこ ----
class BossCat {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.dir = 'left';
    this.side = -1; // 山を置く横（向いている方の反対。-1 なら右に山）
    this.state = 'rest'; // rest（ひとやすみ）| seek（相手へ歩く）| ring（てらまりんぐ中）
    this.timer = 1.0;
    this.goal = null;
    this.ang = 0;
    this.spun = 0;
    this.laps = 0;
    this.t = 0;
    this.moving = false;
    this.stuck = 0;
  }

  // ボスねこが ねらえる相手：人で、ふつうに立っていて、てらまるが てらまりんぐしていない
  ok(t) {
    return t.state === 'idle' && t.def.kind === 'human' && t.cooldown <= 0 && !t.held && !(t.bossSkip > this.t);
  }

  // 近い相手をえらぶ（てらまるのすぐそばの人は後まわし）
  pick(P) {
    let best = null;
    let bs = Infinity;
    for (const t of P.spawner.targets) {
      if (!this.ok(t)) continue;
      const s = Math.hypot(t.x - this.x, t.y - this.y) + (Math.hypot(t.x - P.cat.x, t.y - P.cat.y) < 40 ? 80 : 0);
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }

  // 歩く（ぶつかったら、たて・よこ だけでも進めるか ためす）
  step(ux, uy, dist, town) {
    const nx = this.x + ux * dist;
    const ny = this.y + uy * dist;
    if (!town.blocked(nx, ny, FOOT_W, FOOT_H)) { this.x = nx; this.y = ny; return true; }
    if (Math.abs(ux) > 0.1 && !town.blocked(nx, this.y, FOOT_W, FOOT_H)) { this.x = nx; return true; }
    if (Math.abs(uy) > 0.1 && !town.blocked(this.x, ny, FOOT_W, FOOT_H)) { this.y = ny; return true; }
    return false;
  }

  face(vx, vy) {
    if (Math.abs(vx) > Math.abs(vy)) this.dir = vx > 0 ? 'right' : 'left';
    else this.dir = vy > 0 ? 'down' : 'up';
    if (Math.abs(vx) > 0.2) this.side = vx > 0 ? 1 : -1;
  }

  release() {
    if (this.goal) this.goal.bossHold = false;
    this.goal = null;
  }

  update(dt, P, battle) {
    const B = BAL.boss;
    this.t += dt;
    this.moving = false;
    if (this.state === 'rest') {
      this.timer -= dt;
      if (this.timer <= 0) this.state = 'seek';
      return;
    }
    if (this.state === 'seek') {
      if (!this.goal || !this.ok(this.goal)) { this.goal = this.pick(P); this.stuck = 0; }
      const g = this.goal;
      if (!g) { this.state = 'rest'; this.timer = 0.8; return; }
      const s = this.x < g.x ? -1 : 1;
      const dx = g.x + s * B.orbit[0] - this.x;
      const dy = g.y + 2 - this.y;
      const d = Math.hypot(dx, dy);
      if (d < 3) {
        // 足もとに着いた → ぐるぐる まわりはじめる
        this.state = 'ring';
        this.ang = Math.atan2((this.y - g.y - 2) / B.orbit[1], (this.x - g.x) / B.orbit[0]);
        this.spun = 0;
        this.laps = 0;
        g.bossHold = true;
        return;
      }
      if (this.step(dx / d, dy / d, Math.min(B.speed * dt, d), P.town)) {
        this.moving = true;
        this.stuck = 0;
        this.face(dx, dy);
      } else {
        this.stuck += dt;
        if (this.stuck > 1) { g.bossSkip = this.t + 4; this.goal = null; } // 行けない相手は しばらく あきらめる
      }
      return;
    }
    // ring：相手の足もとを ぐるぐる（ハートがたまったら メロメロ）
    const g = this.goal;
    if (!g || g.state !== 'idle' || g.held) { this.release(); this.state = 'seek'; return; }
    const w = (Math.PI * 2) / B.lapTime;
    this.ang += w * dt;
    this.spun += w * dt;
    this.x = g.x + Math.cos(this.ang) * B.orbit[0];
    this.y = g.y + 2 + Math.sin(this.ang) * B.orbit[1];
    this.moving = true;
    this.face(-Math.sin(this.ang), Math.cos(this.ang) * 0.5);
    if (this.spun >= Math.PI * 2 * (this.laps + 1)) {
      this.laps++;
      P.fx.add(new HeartUp(g.x, g.y - 40));
    }
    if (this.laps >= g.def.durability) {
      g.bossHold = false;
      this.goal = null;
      battle.toPile(g, 'boss');
      this.state = 'rest';
      this.timer = B.rest[0] + Math.random() * (B.rest[1] - B.rest[0]);
      this.dir = 'down';
    }
  }

  sprite() {
    const fr = SPR.boss[this.dir];
    return this.moving ? fr[1 + (Math.floor(this.t * 5) % 2)] : fr[0];
  }

  draw(ctx, cx, cy) {
    const img = this.sprite();
    const x = Math.round(this.x) - cx;
    const y = Math.round(this.y) - cy;
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(x - 9, y - 1, 18, 2);
    ctx.drawImage(img, x - Math.floor(img.width / 2), y - img.height + 1);
  }
}

// ---- たたかい全体（セリフ・山・時間切れの くらべっこ） ----
export class BossBattle {
  constructor(play) {
    this.play = play;
    const s = play.town.stage.boss;
    this.cat = new BossCat(s.x, s.y);
    this.piles = { tera: new Pile(play.cat.x + 20, play.cat.y - 3), boss: new Pile(s.x + 20, s.y - 3) };
    this.teraSide = -1;
    const sv = play.game.save;
    this.feverLearned = !!sv.learned?.fever; // 一度おぼえたら、次からは さいしょから使える
    this.learnedBanner = 0;
    this.dialog = null;
    this.now = 0;
    this.judge = null;
    this.diff = 0; // 前の山の差（追いぬいたかを見る）
    // はじめのセリフ（2回目からは短く）
    const first = !(sv.seenIntro ?? []).includes(play.stage.id);
    this.say(tr(first ? 'boss.open' : 'boss.openShort').map((lines) => ({ who: 'boss', lines })));
  }

  say(pages, done) { this.dialog = { pages, i: 0, t: 0, done }; }

  // true のあいだは、プレイ画面の更新を止める（セリフ・くらべっこ）
  update(dt) {
    this.now += dt;
    if (this.learnedBanner > 0) this.learnedBanner -= dt;
    if (this.dialog) { this.updateDialog(dt); return true; }
    if (this.judge) { this.updateJudge(dt); return true; }
    return false;
  }

  updateDialog(dt) {
    const d = this.dialog;
    d.t += dt;
    if (d.t > 0.05 && Math.floor((d.t - dt) * 18) < Math.floor(d.t * 18) && shownChars(d.t) <= totalChars(d.pages[d.i].lines)) audio.sfx('voice');
    let next = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; next = true; }
    if (!next || d.t < 0.25) return;
    const lines = d.pages[d.i].lines;
    if (shownChars(d.t) < totalChars(lines)) { d.t = 99; return; } // まだ文字を出しているとちゅう → ぜんぶ出す
    audio.sfx('ui');
    d.i++;
    d.t = 0;
    if (d.i >= d.pages.length) {
      this.dialog = null;
      input.releaseAll();
      d.done?.();
    }
  }

  // 時間が進んでいる間だけ（play.tick から）。てらまりんぐ中も呼ばれる
  tick(dt) {
    const P = this.play;
    this.cat.update(dt, P, this);
    // 山はそれぞれの猫のうしろへ
    if (P.cat.dir === 'right') this.teraSide = 1;
    if (P.cat.dir === 'left') this.teraSide = -1;
    this.piles.tera.follow(dt, P.cat.x, P.cat.y, this.teraSide);
    this.piles.boss.follow(dt, this.cat.x, this.cat.y, this.cat.side);
    // 残り時間が半分くらいで、ウィルニャが トイレフィーバーを おしえてくれる（はじめてのときだけ）
    if (!this.feverLearned && !this.feverTold && P.state.timeLeft <= BAL.boss.feverAt) {
      this.feverTold = true;
      this.say(tr('boss.fever').map((lines) => ({ who: 'voice', lines })), () => {
        this.feverLearned = true;
        this.learnedBanner = 2.4;
        audio.sfx('fever');
        const sv = P.game.save;
        sv.learned = { ...(sv.learned ?? {}), fever: true };
        save(sv);
      });
    }
  }

  // メロメロにした人を、だれかの山へ
  toPile(t, who) {
    const P = this.play;
    const pile = this.piles[who];
    t.state = 'gone';
    t.bossHold = false;
    const imgs = [SPR.people[t.id][0]];
    if (t.def.kid) imgs.push(SPR.kids[t.id][0]);
    imgs.forEach((img, i) => {
      const head = (pile.count + i) % 2 ? 'right' : 'left';
      P.fx.add(new FlyToPile(makeLying(img, head), t.x + i * 8, t.y - 8, pile, i * 0.15));
    });
    if (who === 'boss') P.fx.add(new PopText(t.x, t.y - 34, t.def.winText, '#5a5866'));
    // 追いぬいた・追いぬかれた
    const diff = this.piles.tera.count - this.piles.boss.count;
    if (this.diff <= 0 && diff > 0) P.fx.add(new PopText(this.cat.x, this.cat.y - 34, tr('boss.overtaken'), UI.red, 1.2));
    if (this.diff >= 0 && diff < 0) P.fx.add(new PopText(this.cat.x, this.cat.y - 34, tr('boss.ahead'), '#5a5866', 1.2));
    this.diff = diff;
  }

  // ニガテゾーン：ボスねこのまわり
  guards(t) { return Math.hypot(t.x - this.cat.x, t.y - this.cat.y) < BAL.boss.radius; }

  // てらまるをゾーンの外へ押し戻す。押し戻したら true
  repel(c, town) {
    const R = BAL.boss.radius;
    const dx = c.x - this.cat.x;
    const dy = c.y - this.cat.y;
    const d = Math.hypot(dx, dy);
    if (d >= R) return false;
    const ux = d > 0.01 ? dx / d : 0;
    const uy = d > 0.01 ? dy / d : 1;
    const nx = this.cat.x + ux * R;
    const ny = this.cat.y + uy * R;
    if (!town.blocked(nx, ny, BAL.cat.footW, BAL.cat.footH)) { c.x = nx; c.y = ny; } else { c.x = c.px; c.y = c.py; }
    return true;
  }

  // ---- 時間切れ：山の くらべっこ ----
  startJudge() {
    const tera = this.piles.tera.count;
    const boss = this.piles.boss.count;
    const n = Math.max(tera, boss, 1);
    this.judge = { t: 0, tera, boss, won: tera > boss, draw: tera === boss, grow: Math.min(2.4, n * 0.12), said: false, shown: false };
  }

  updateJudge(dt) {
    const j = this.judge;
    const prev = j.t;
    j.t += dt;
    // 1人ずつ積み上がるたびに ピッ
    const per = j.grow / Math.max(j.tera, j.boss, 1);
    if (Math.floor(prev / per) < Math.floor(j.t / per) && j.t <= j.grow) audio.sfx('row');
    if (!j.shown && j.t >= j.grow + 0.5) {
      j.shown = true;
      audio.sfx(j.won ? 'best' : 'lose');
    }
    if (!j.said && j.t >= j.grow + 1.6) {
      j.said = true;
      const key = j.won ? 'boss.lose' : 'boss.win'; // ボスねこが負けた → 「なんだ この猫は！！」
      this.say(tr(key).map((lines) => ({ who: 'boss', lines })), () => this.finish());
    }
  }

  finish() {
    const P = this.play;
    const j = this.judge;
    P.state.boss = { tera: j.tera, boss: j.boss, won: j.won };
    if (j.won) {
      const sv = P.game.save;
      if (!sv.cleared.includes(P.stage.id)) sv.cleared.push(P.stage.id);
    }
    P.finishPlay();
  }

  // ---- 描画 ----

  // 街の中で、奥から順に描くもの（ボスねこと2つの山）
  things(ctx, cx, cy) {
    const t = this.play.t;
    return [
      { y: this.cat.y, draw: () => this.cat.draw(ctx, cx, cy) },
      { y: this.piles.boss.y, draw: () => this.piles.boss.draw(ctx, cx, cy, t) },
      { y: this.piles.tera.y, draw: () => this.piles.tera.draw(ctx, cx, cy, t) },
    ];
  }

  // ニガテゾーン：近づくと、ボスねこのまわりに赤い点の輪
  drawZone(ctx, cx, cy) {
    const R = BAL.boss.radius;
    const P = this.play;
    const s = this.cat;
    const d = Math.hypot(P.cat.x - s.x, P.cat.y - s.y);
    if (d > R + 50) return;
    const a = Math.min(1, (R + 50 - d) / 40);
    ctx.fillStyle = `rgba(224,72,72,${0.7 * a})`;
    const n = 48;
    for (let i = 0; i < n; i += 2) {
      const ang = (i / n) * Math.PI * 2 + P.t * 0.5;
      ctx.fillRect(Math.round(s.x - cx + Math.cos(ang) * R), Math.round(s.y - cy - 2 + Math.sin(ang) * R), 2, 2);
    }
  }

  // 下のまん中：山の高さの くらべっこ（てらまる ○ たい ○ ボスねこ）
  drawHud(ctx) {
    const W = screen.W;
    const H = screen.H;
    const a = this.piles.tera.count;
    const b = this.piles.boss.count;
    const ln = tr('boss.tera');
    const rn = tr('boss.name');
    const vs = tr('boss.vs');
    const wl = textWidth(ln, 'small');
    const wr = textWidth(rn, 'small');
    const wv = textWidth(vs, 'small');
    const da = digitsWidth(String(a), 2);
    const db = digitsWidth(String(b), 2);
    const w = 8 + wl + 4 + da + 6 + wv + 6 + db + 4 + wr + 8;
    const x = Math.round(W / 2 - w / 2);
    const y = H - 22;
    panel(ctx, x, y, w, 18, UI.cream);
    let px = x + 8;
    drawText(ctx, ln, px, y + 5, { font: 'small', color: UI.orangeD });
    px += wl + 4;
    drawDigits(ctx, a, px, y + 3, { color: a > b ? UI.orangeD : UI.ink, scale: 2 });
    px += da + 6;
    drawText(ctx, vs, px, y + 5, { font: 'small', color: '#8a7a6a' });
    px += wv + 6;
    drawDigits(ctx, b, px, y + 3, { color: b > a ? '#3e3c46' : UI.ink, scale: 2 });
    px += db + 4;
    drawText(ctx, rn, px, y + 5, { font: 'small', color: '#3e3c46' });

    // 「トイレフィーバーを おぼえた！」
    if (this.learnedBanner > 0) {
      const k = Math.min(1, this.learnedBanner * 2);
      const rainbow = ['#ff5080', '#f8a020', '#e8c000', '#40b040', '#3090e0', '#9050e0'];
      ctx.globalAlpha = k;
      drawText(ctx, tr('boss.learned'), W / 2, 48, { font: 'small', scale: 2, color: rainbow[Math.floor(this.now * 8) % rainbow.length], outline: UI.white, align: 'center' });
      drawText(ctx, tr('boss.learnedSub'), W / 2, 70, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
      ctx.globalAlpha = 1;
    }
  }

  // いちばん上にかさねるもの（くらべっこ・セリフ）
  drawOverlay(ctx) {
    if (this.judge) this.drawJudge(ctx);
    if (this.dialog) this.drawDialog(ctx);
  }

  drawDialog(ctx) {
    const d = this.dialog;
    const W = screen.W;
    const H = screen.H;
    const page = d.pages[d.i];
    const w = Math.min(W - 16, 300);
    const h = 3 * 10 + 8;
    const voice = page.who === 'voice';
    drawVoiceBox(ctx, page.lines, {
      x: Math.round(W / 2 - w / 2), y: H - h - 8, w, t: d.t, now: this.now, align: 'left', more: true,
      ...(voice ? {} : { label: tr('boss.name'), tag: BOSS_TAG, sparkle: false }),
    });
  }

  // くらべっこ：左に てらまる、右に ボスねこ。うしろに山が1人ずつ積み上がる
  drawJudge(ctx) {
    const j = this.judge;
    const W = screen.W;
    const H = screen.H;
    const ground = H - 64; // 下はセリフの枠
    ctx.fillStyle = UI.sky;
    ctx.fillRect(0, 0, W, ground);
    ctx.fillStyle = '#7fb65a';
    ctx.fillRect(0, ground, W, H - ground);
    drawText(ctx, tr('boss.judge'), W / 2, 6, { font: 'small', scale: 2, color: UI.orangeD, outline: UI.white, align: 'center' });

    const per = j.grow / Math.max(j.tera, j.boss, 1);
    const shownN = (n) => Math.min(n, Math.floor(j.t / per));
    const maxN = Math.max(j.tera, j.boss, 1);
    const step = Math.min(STEP, Math.floor((ground - 40 - 14) / maxN)) || 1; // 画面に入るように つめる
    const after = j.t >= j.grow + 0.5;

    const side = (pile, n, catImg, cx, dirX, label, color, winner, loser) => {
      // 山（猫のうしろ＝外がわ）
      const px = cx + dirX * 22;
      for (let i = 0; i < shownN(n); i++) {
        const img = pile.list[i] ?? pile.list[pile.list.length - 1];
        if (!img) break;
        ctx.drawImage(img, px + JIT[i % JIT.length] - Math.floor(img.width / 2), ground - img.height + 1 - i * step);
      }
      // 猫（勝ったら ぴょんぴょん、負けたら 汗）
      let y = ground;
      if (after && winner) y -= Math.abs(Math.round(Math.sin(this.now * 7) * 4));
      ctx.fillStyle = 'rgba(40,30,20,0.25)';
      ctx.fillRect(cx - 8, ground - 1, 16, 2);
      ctx.drawImage(catImg, cx - Math.floor(catImg.width / 2), y - catImg.height + 1);
      if (after && loser) ctx.drawImage(SPR.drop, cx + Math.floor(catImg.width / 2) - 2, y - catImg.height + 4 + Math.floor((this.now * 0.8 % 1) * 6));
      // 人数
      const k = shownN(n);
      const top = ground - 14 - Math.max(0, k - 1) * step - 14;
      drawDigits(ctx, k, px, Math.max(24, top), { color, outline: UI.white, align: 'center', scale: 2 });
      drawText(ctx, label, cx, ground + 3, { font: 'small', color, outline: UI.white, align: 'center' });
    };
    const teraWin = j.won;
    const bossWin = !j.won && !j.draw;
    side(this.piles.tera, j.tera, SPR.cat.down[0], Math.round(W * 0.3), -1, tr('boss.tera'), UI.orangeD, teraWin, !teraWin);
    side(this.piles.boss, j.boss, SPR.boss.down[0], Math.round(W * 0.7), 1, tr('boss.name'), '#3e3c46', bossWin, !bossWin);

    if (after) {
      const msg = tr(j.won ? 'boss.resultWin' : j.draw ? 'boss.resultDraw' : 'boss.resultLose');
      const blink = j.won && Math.floor(this.now * 4) % 2;
      drawText(ctx, msg, W / 2, 30, { font: 'small', scale: 2, color: j.won ? (blink ? UI.pink : UI.orange) : '#4a5a7a', outline: UI.white, align: 'center' });
    }
  }
}
