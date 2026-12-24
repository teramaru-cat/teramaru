// コノハナノサクヤヒメ（4-ボス。2026-12-25 ユーザー：連絡.txt の とおりに 作りなおし）
//
// ■ 山頂（かくしステージ sancho。地図 maps/okumiya.js。時間は 止まって いる）：SakuyaSummit
//   五合目から リュックで きた ときは、のせて くれた 登山者に お礼（てらまるは すりよって ハート。ウィルニャが ことばに する）。
//   山頂を 歩くと サクヤヒメの すがたが うっすら 見えて スッと きえる（けはい。2回め は 奥宮の まえで、奥宮の 中へ きえる）。
//   奥宮の 入口に キラキラ → てらまるが くんくん → 姫の 声だけ「ねこちゃん、そこは はいっちゃ いけませんよ」→ むしして 入る → 白く なって 桜の せかいへ。
//
// ■ 奥宮の 奥の 桜の せかい（ボスステージ fujisan。地図 maps/sakurakai.js）：SakuyaBattle
//   いちばん 奥に サクヤヒメ。てらまるは 参道を すすんで 姫の ところを めざす（時間 せいげん あり）。
//   - 桜の 人型（さくらびと）が あらわれて てらまるへ 歩いて くる。ぶつかると うしろへ おしもどされ、画面の 花びらが ふえる
//   - 画面は 桜の 花びらで だんだん おおわれて 見えなく なる（BAL.sakuya.cover 秒で ほぼ まっしろ）
//   - ほとんど 見えなく なると（BAL.sakuya.teachAt）ウィルニャが ゴロニャンを おしえる（保存データの learned.goronyan。町でも つかえる）
//   - ゴロニャン（G）：まわりの さくらびとを こわし、画面の 花びらを ふきとばす（ひと休み BAL.sakuya.goroCool 秒）
//   - 参道を ふさぐ 桜の かべ（3つ。地図の walls）は ゴロニャンで しか こわせない。おぼえる まえに かべの 前に くると 桜が 一気に つもる
//     （2026-12-25 ユーザー：ゴロニャン なしでも いけた）
//   - サクヤヒメに たどりつくと ゴロニャンを 見せて、かわいさに 姫が キュン → 勝ち。のぞみを きかれ、ウィルニャが
//     「せかいじゅうの みんなを メロメロに するんだにゃ」。さくらの かんざし（おとしもの）を もらう。時間切れは まけ
// play.js からは ほかの ボス戦と 同じ よばれ方を する。数値は BAL.sakuya、言葉は i18n の sakuya。

import { screen, makeCanvas } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, shownChars, totalChars, drawRisingSparks, drawSpark, sparkSize } from './voice.js';
import { Target } from './target.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';
import { heartAbsorb, PopText } from './effects.js';
import { SPR } from '../art/sprites.js';
import { BAL } from '../data/balance.js';
import { drawPetal, petalAt } from '../art/petal.js';

const TAG = ['#f4b8cc', '#c86a8a', '#fff4f6']; // サクヤヒメの 名札の 色（さくら）
const CARRIER_TAG = ['#d84a2a', '#8a2a1a', '#fff4f0']; // のせて くれた 登山者の 名札

// うっすらの こさ（なめらかに せず だんで かえる）。peak：いちばん こい ところ
const GHOST_LEN = 1.4;
function ghostAlpha(t, len = GHOST_LEN, peak = 0.45) {
  if (t >= len) return 0;
  const edge = Math.min(0.25, len / 6);
  if (t < edge || t > len - edge) return 0.2;
  if (t < edge * 2 || t > len - edge * 2) return 0.45;
  return peak;
}
const petal = (ctx, x, y, flip) => drawPetal(ctx, { x, y, c: flip ? 1 : 0, o: flip ? 2 : 0 });

// サクヤヒメの すがた（うっすら。alpha）と まわりの 花びら
function drawFigure(ctx, gx, gy, alpha, t, petals = 4) {
  const img = SPR.people.sakuya[0];
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, gx - Math.floor(img.width / 2), gy - img.height + 1);
  ctx.globalAlpha = 1;
  for (let i = 0; i < petals; i++) { // 花びらが ひらひら おちる
    const k = (t * 0.7 + i / petals) % 1;
    petal(ctx, gx - 14 + i * Math.round(36 / petals) + Math.round(Math.sin(t * 4 + i) * 3), gy - 34 + Math.floor(k * 30), Math.floor(t * 4 + i) % 2 === 1);
  }
}

// セリフ（ふたつの ステージで おなじ）
class Talk {
  constructor(play) {
    this.play = play;
    this.dialog = null;
    this.now = 0;
    this.wait = 0;
  }

  say(pages, done, who = 'sakuya') { this.dialog = { pages: pages.map((lines) => ({ lines, who })), i: 0, t: 0, done }; }
  // セリフの あとに つづける（いま セリフが あれば その あと）
  then(pages, done, who) {
    if (!this.dialog) { this.say(pages, done, who); return; }
    const d = this.dialog;
    const prev = d.done;
    d.done = () => { prev?.(); this.then(pages, done, who); };
  }
  // sec びょう まって から fn
  after(sec, fn) { this.wait = sec; this.afterWait = fn; }

  // セリフ・まち。進めたら true（ほかは 止める）
  updateTalk(dt) {
    this.now += dt;
    if (this.dialog) { this.updateDialog(dt); return true; }
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) { const f = this.afterWait; this.afterWait = null; f?.(); }
      return true;
    }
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

  drawDialog(ctx) {
    const d = this.dialog;
    if (!d) return;
    const W = screen.W;
    const H = screen.H;
    const w = Math.min(W - 16, 300);
    const h = 3 * 10 + 8;
    const page = d.pages[d.i];
    const label = { voice: null, carrier: [this.carrierName, CARRIER_TAG], hidden: [tr('sakuya.unknown'), TAG], sakuya: [tr('sakuya.name'), TAG] }[page.who];
    drawVoiceBox(ctx, page.lines, {
      x: Math.round(W / 2 - w / 2), y: H - h - 8, w, t: d.t, now: this.now, align: 'left', more: true,
      ...(label ? { label: label[0], tag: label[1], sparkle: false } : {}),
    });
  }

  // ボス戦の よばれ方（つかわない ものは なにも しない）
  tick() {}
  guards() { return false; }
  repel() { return false; }
  toPile(t) { t.leave(this.play.cat.x, this.play.cat.y); }
  startJudge() {}
  camFocus() { return null; }
  things() { return []; }
  drawZone() {}
  drawBanner() {}
  drawHud(ctx) { this.drawBanner(ctx); }
}

// ================= 山頂（sancho）=================
const DOOR_R = 22; // 奥宮の 入口に この きょりまで 近づくと くんくん

export class SakuyaSummit extends Talk {
  constructor(play) {
    super(play);
    this.feverLearned = true;
    this.voiceLearned = !!play.game.save.learned?.voice;
    this.punchLearned = !!play.game.save.learned?.punch;
    this.goronyanLearned = !!play.game.save.learned?.goronyan;
    const st = play.town.stage;
    this.door = st.door; // 奥宮の 入口
    this.glimpses = st.glimpses ?? [];
    this.gi = 0; // つぎに 見える けはいの 番号
    this.ghost = null; // いま うっすら 見えている すがた
    this.since = 99; // まえの けはいが きえてからの 秒数
    this.phase = 'explore'; // arrive（お礼）→ explore → sniff（くんくん・入っちゃ ダメ）→ enter（入って いく）
    this.enterT = -1;
    const climb = play.game.arrival === 'climb';
    const who = play.game.carrier ?? 'tozansha';
    play.game.arrival = null;
    play.game.carrier = null;
    this.first = !(play.game.save.seenIntro ?? []).includes(play.stage.id); // はじめてなら あそびかた（intro.sancho）が いう
    if (climb) this.thank(who);
    else this.hintExplore();
  }

  hintExplore() { if (!this.first) this.say(tr('sakuya.explore'), null, 'voice'); }

  // のせて くれた 人に お礼：「ついたよ」→ てらまるが すりよって ハート → ウィルニャ「ありがとうにゃ」→「どういたしまして」→ 歩いて いく
  thank(id) {
    const P = this.play;
    this.phase = 'arrive';
    const t = new Target(id, P.cat.x + 26, P.cat.y - 4);
    t.flip = true;
    t.driven = true;
    t.bossHold = true;
    P.spawner.targets.push(t);
    this.carrierName = tr(`target.${id}.name`);
    P.cat.dir = 'right';
    this.say(tr('sakuya.carrierArrive'), () => {
      P.bubble = 1.2;
      audio.sfx('meow');
      for (let i = 0; i < 5; i++) P.fx.add(heartAbsorb(P.cat.x, P.cat.y - 14, () => ({ x: t.x, y: t.y - 24 }), () => {}));
      this.after(1.1, () => this.say(tr('sakuya.thanks'), () => this.say(tr('sakuya.carrierBye'), () => {
        t.driven = false;
        t.bossHold = false;
        t.def = { ...t.def, leaves: true };
        t.leave(P.cat.x, P.cat.y);
        this.phase = 'explore';
        this.hintExplore();
      }, 'carrier'), 'voice'));
    }, 'carrier');
  }

  holdTime() { return true; }
  readyToFight() { return false; }

  update(dt) {
    if (this.enterT >= 0) { this.updateEnter(dt); return true; }
    if (this.updateTalk(dt)) return true;
    if (this.phase !== 'explore' || this.play.intro) return false;
    const c = this.play.cat;
    if (this.ghost) {
      this.ghost.t += dt;
      if (this.ghost.t >= (this.ghost.len ?? GHOST_LEN)) { const line = this.ghost.line; this.ghost = null; this.since = 0; this.say(tr(line), null, 'voice'); }
      return false;
    }
    this.since += dt;
    const g = this.glimpses[this.gi];
    if (g && this.since >= (g.after ?? 0) && Math.hypot(c.x - g.x, c.y - g.y) < g.r) {
      this.gi++;
      this.ghost = { x: g.sx, y: g.sy, t: 0, dx: g.dx, line: g.line, len: g.len, peak: g.peak };
      audio.sfx('sparkle');
      return false;
    }
    if (this.sparkling() && Math.hypot(c.x - this.door.x, c.y - this.door.y) < DOOR_R) this.sniff();
    return false;
  }

  // 奥宮の 入口：くんくん → 姫の 声（すがたは 見えない）→ むしして 入って いく
  sniff() {
    const P = this.play;
    this.phase = 'sniff';
    P.cat.stop();
    P.cat.dir = 'up';
    const kun = () => { audio.sfx('ui'); P.fx.add(new PopText(P.cat.x, P.cat.y - 26, tr('sakuya.sniff'), UI.ink, 0.8)); };
    kun();
    this.after(0.7, () => { kun(); this.after(0.9, () => this.say(tr('sakuya.dame'), () => this.after(0.6, () => { this.enterT = 0; }), 'hidden')); });
  }

  // 入口へ 歩いて 入る（奥宮の 絵の うしろに かくれる）→ 白く なって 桜の せかい（stage.next）へ
  updateEnter(dt) {
    const P = this.play;
    const c = P.cat;
    this.enterT += dt;
    const k = Math.min(1, this.enterT / 0.9);
    c.x = c.px = this.door.x + (this.enterX0 ??= c.x - this.door.x) * (1 - k);
    c.y = c.py = this.door.y + (this.enterY0 ??= c.y - this.door.y) * (1 - k) - Math.floor(k * 4) * 3; // 入口の おくへ
    c.dir = 'up';
    if (this.enterT >= 1.6 && !this.gone) {
      this.gone = true;
      input.releaseAll();
      P.game.startPlay(P.stage.next);
    }
  }

  things(ctx, cx, cy) {
    const G = this.ghost;
    if (!G) return [];
    return [{ y: G.y, draw: () => {
      const gx = Math.round(G.x - cx + G.dx * Math.floor(G.t * 10)); // スッと よこへ（1ドット きざみ）
      drawFigure(ctx, gx, Math.round(G.y - cy), ghostAlpha(G.t, G.len, G.peak), G.t);
    } }];
  }

  // 奥宮の 入口の キラキラは けはいを ぜんぶ 見たあと
  sparkling() { return this.phase === 'explore' && this.gi >= this.glimpses.length && !this.ghost && !this.dialog; }

  drawZone(ctx, cx, cy) {
    if (this.sparkling() || this.phase === 'sniff') drawRisingSparks(ctx, Math.round(this.door.x - cx), Math.round(this.door.y - cy) - 8, this.now, 0.8);
  }

  // 山頂に 舞う 花びら（けはいを 見るたびに ふえる）
  drawDrift(ctx) {
    if (this.phase === 'arrive') return;
    const n = [0, 3, 7][Math.min(2, this.gi)] + (this.gi >= this.glimpses.length && !this.ghost ? 4 : 0);
    const W = screen.W, H = screen.H;
    const t = Math.floor(this.now * 8) / 8;
    for (let i = 0; i < n; i++) {
      const sp = 14 + (i * 7) % 11;
      const y = ((t * sp + i * 53) % (H + 20)) - 10;
      const x = ((i * 97 + t * (10 + (i % 4) * 3)) % (W + 20)) - 10 + Math.round(Math.sin(t * 2 + i) * 4);
      petal(ctx, Math.round(x), Math.round(y), (i + Math.floor(t * 3)) % 2 === 1);
    }
  }

  drawOverlay(ctx) {
    this.drawDrift(ctx);
    this.drawDialog(ctx);
    if (this.enterT > 0.9) { // 白く（4だん）
      const w = Math.ceil(Math.min(1, (this.enterT - 0.9) / 0.6) * 4) / 4;
      ctx.fillStyle = `rgba(255,250,240,${w})`;
      ctx.fillRect(0, 0, screen.W, screen.H);
    }
  }
}

// ================= 桜の せかい（fujisan）=================
const REACH = 26; // サクヤヒメに ここまで 近づけば 勝ち
const FORM = 0.6; // さくらびとが 花びらから かたちに なる 秒数
const POOF = 0.45; // さくらびとが 花びらに もどって ちる 秒数
const WALL_GAP = 6; // 桜の かべの 下の はしから これより 上へは いけない
const WALL_POOF = 0.8; // 桜の かべが ちる 秒数

export class SakuyaBattle extends Talk {
  constructor(play) {
    super(play);
    this.feverLearned = true;
    this.voiceLearned = !!play.game.save.learned?.voice;
    this.punchLearned = !!play.game.save.learned?.punch;
    this.goronyanLearned = !!play.game.save.learned?.goronyan;
    this.goroCooldown = BAL.sakuya.goroCool; // ゴロニャンの ひと休み（play.useGoronyan）
    this.learnedBanner = 0;
    const st = play.town.stage;
    this.cx = st.sakuya.x;
    this.cy = st.sakuya.y;
    this.path = st.path;
    this.boss = new Target('sakuya', this.cx, this.cy);
    this.boss.flip = false;
    this.boss.driven = true;
    this.boss.bossHold = true; // ふつうの てらまりんぐは しない
    play.spawner.targets.push(this.boss);
    this.bito = []; // さくらびと { x, y, t, state: 'form'|'walk'|'poof', f }
    this.walls = (st.walls ?? []).map((y) => ({ y, up: true, t: 0 })); // 桜の かべ（up：ある。こわれると t で ちる）
    this.mapW = play.town.w;
    this.spawnT = 1.5;
    this.bitoMax = BAL.sakuya.bitoMax; // ゴロニャンで キュン死 させるたびに へる
    this.cover = { v: 0, drawn: 0, layer: null, blow: 0 }; // 画面を おおう 花びら
    this.kb = null; // おしもどし { vx, vy, t }
    this.phase = 'open'; // open（はじめの ことば）→ fight → win
    const first = !(play.game.save.seenIntro ?? []).includes(play.stage.id);
    this.say(tr(first ? 'sakuya.open' : 'sakuya.openShort'), () => { this.phase = 'fight'; });
  }

  holdTime() { return this.phase !== 'fight'; }
  readyToFight() { return this.phase === 'fight'; }
  camFocus() {
    if (this.phase === 'open' && this.dialog) return { x: this.cx, y: this.cy + 30 }; // はじめは 奥の 姫を 見せる
    if (this.phase === 'win') return { x: this.cx, y: (this.cy + this.play.cat.y) / 2 - 8 };
    return null;
  }

  update(dt) {
    if (this.learnedBanner > 0) this.learnedBanner -= dt;
    for (const b of this.bito) if (b.state === 'poof') b.t += dt; // ちる 花びらは セリフ中も うごく
    for (const w of this.walls) if (!w.up) w.t += dt;
    this.bito = this.bito.filter((b) => b.state !== 'poof' || b.t < POOF);
    if (this.cover.blow > 0) { this.cover.blow -= dt; if (this.cover.blow <= 0) { this.cover.layer = null; this.cover.drawn = 0; } }
    if (this.updateTalk(dt)) return true;
    if (this.phase !== 'fight' || this.play.intro || !this.play.cutinDone) return false;
    const P = this.play;
    const c = P.cat;
    const Y = BAL.sakuya;
    // おしもどされて いる あいだは うごけない
    if (this.kb) {
      this.kb.t -= dt;
      const { footW, footH } = BAL.cat;
      const nx = c.x + this.kb.vx * dt, ny = c.y + this.kb.vy * dt;
      if (!P.town.blocked(nx, c.y, footW, footH)) c.x = nx;
      if (!P.town.blocked(c.x, ny, footW, footH)) c.y = ny;
      if (this.kb.t <= 0) this.kb = null;
      return true;
    }
    // 桜の かべ：こえられない（てらまるを かべの 下へ もどす）
    const wall = this.nextWall();
    if (wall && c.y < wall.y + WALL_GAP) { c.y = c.py = wall.y + WALL_GAP; }
    const atWall = wall && c.y - wall.y < 48;
    // 花びらが つもる（ゴロニャンを おぼえる まえに かべの 前に くると 一気に）
    if (this.cover.blow <= 0) this.cover.v = Math.min(1, this.cover.v + dt / Y.cover * (atWall && !this.goronyanLearned ? Y.wallRush : 1));
    if (this.cover.v >= Y.teachAt && !this.goronyanLearned) { this.teachGoronyan(); return true; }
    // さくらびとが あらわれる（てらまるの 前・参道の まわり）
    this.spawnT -= dt;
    const alive = this.bito.filter((b) => b.state !== 'poof').length;
    if (this.spawnT <= 0 && alive < this.bitoMax) {
      this.spawnT = Y.bitoEvery;
      for (let tries = 0; tries < 6; tries++) {
        const x = (this.path.x0 + this.path.x1) / 2 + (Math.random() * 2 - 1) * Y.bitoSpread;
        const y = c.y - 60 - Math.random() * 70;
        if (y < this.cy + 30 || (wall && y < wall.y + 12) || Math.hypot(x - c.x, y - c.y) < 50 || P.town.blocked(x, y, 8, 4)) continue;
        this.bito.push({ x, y, t: 0, state: 'form', f: 0 });
        break;
      }
    }
    // さくらびとが てらまるへ 歩いて くる。ぶつかると おしもどされて 花びらが ふえる
    for (const b of this.bito) {
      if (b.state === 'poof') continue;
      b.t += dt;
      if (b.state === 'form') { if (b.t >= FORM) { b.state = 'walk'; b.t = 0; } continue; }
      if (b.stun > 0) { b.stun -= dt; continue; } // メロメロで うごけない（ぶつかっても おされない）
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1;
      b.x += (dx / d) * Y.bitoSpeed * dt;
      b.y += (dy / d) * Y.bitoSpeed * dt;
      if (d < 11 && !P.action && !(b.stun > 0)) {
        this.poof(b);
        this.kb = { vx: (dx / d) * 150, vy: Math.max(60, (dy / d) * 150 + 90), t: 0.22 }; // うしろ（下）へ
        this.cover.v = Math.min(1, this.cover.v + Y.hitCover);
        audio.sfx('ui');
        P.fx.add(new PopText(c.x, c.y - 28, tr('sakuya.bump'), UI.pink, 0.8));
        return true;
      }
    }
    // 姫に たどりついた
    if (Math.hypot(c.x - this.cx, c.y - this.cy) < REACH) this.win();
    return false;
  }

  poof(b) { b.state = 'poof'; b.t = 0; }
  // まだ ある 桜の かべで、てらまるの すぐ 上の もの
  nextWall() { return this.walls.filter((w) => w.up && w.y < this.play.cat.y + 4).sort((a, b) => b.y - a.y)[0] ?? null; }

  // ゴロニャン（play.useGoronyan から。2026-12-25 ユーザー：キュン死で 数が へる・長い あいだ うごけない）
  //   近くの さくらびとは キュン死（ハートを 出して 花びらに もどる）。キュン死 させると この あと 出る 数が 1つ へる
  //   はなれた ところ（画面の 中）の さくらびとは メロメロで BAL.sakuya.bitoStun 秒 うごけない。画面の 花びらも ふきとぶ
  onGoronyanUse() {
    const P = this.play;
    const c = P.cat;
    const R = BAL.goronyan.radius;
    let kyun = 0;
    for (const b of this.bito) {
      if (b.state === 'poof') continue;
      const d = Math.hypot(b.x - c.x, b.y - c.y);
      if (d <= R) {
        kyun++;
        for (let i = 0; i < 3; i++) P.fx.add(heartAbsorb(b.x, b.y - 16, () => ({ x: c.x, y: c.y - 8 }), () => {}));
        if (kyun <= 2) P.fx.add(new PopText(b.x, b.y - 34, tr('sakuya.kyun'), UI.pink, 1.0));
        this.poof(b);
      } else if (d <= 240) b.stun = BAL.sakuya.bitoStun;
    }
    if (kyun) this.bitoMax = Math.max(BAL.sakuya.bitoMin, this.bitoMax - 1);
    const w = this.nextWall(); // 近くの 桜の かべが ちる
    if (w && c.y - w.y <= R) { w.up = false; w.t = 0; audio.sfx('sparkle'); }
    if (this.cover.v > 0) { this.cover.blow = BAL.sakuya.blow; this.cover.v = 0; }
  }

  // ほとんど 見えなく なった：ウィルニャが ゴロニャンを おしえる（1回だけ）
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

  // たどりついた：ゴロンと おなかを 見せる → 姫が キュン → 勝ち
  win() {
    const P = this.play;
    this.phase = 'win';
    for (const b of this.bito) if (b.state !== 'poof') this.poof(b);
    if (this.cover.v > 0) { this.cover.blow = BAL.sakuya.blow; this.cover.v = 0; }
    P.cat.stop();
    P.cat.dir = 'up';
    P.action = { kind: 'goronyan', t: 0 };
    audio.sfx('meow');
    P.fx.add(new PopText(P.cat.x, P.cat.y - 30, tr('play.goronyan'), UI.pink, 1.4));
    this.after(1.3, () => {
      audio.sfx('best');
      this.boss.charmed = true;
      P.recordMet('sakuya'); // ずかんに のせる
      for (let i = 0; i < 6; i++) P.fx.add(heartAbsorb(this.cx + (i - 2.5) * 6, this.cy - 24, () => ({ x: P.cat.x, y: P.cat.y - 8 }), () => {}));
      P.fx.add(new PopText(this.cx, this.cy - 40, tr('sakuya.kyun'), UI.pink, 1.6));
      this.after(1.0, () => this.say(tr('sakuya.shock'), () => this.say(tr('sakuya.win'), () => this.say(tr('sakuya.wish'), () => this.say(tr('sakuya.gift'), () => {
        P.addFind('kanzashi');
        this.say(tr('sakuya.after'), () => this.finish(true), 'voice');
      }), 'voice'))));
    });
  }

  startJudge() { if (this.phase === 'fight') { this.phase = 'lose'; this.say(tr('sakuya.lose'), () => this.finish(false)); } }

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

  // 桜の かべ（よこ いっぱいの 花びらの 生けがき。こわれると 上へ ちって きえる）
  drawWall(ctx, w, cx, cy) {
    const y = Math.round(w.y - cy);
    const x0 = Math.max(0, Math.floor(cx / 6) * 6), x1 = Math.min(this.mapW, cx + screen.W + 6);
    if (!w.up) {
      if (w.t > WALL_POOF) return;
      const k = Math.floor((w.t / WALL_POOF) * 6) / 6;
      for (let x = x0; x < x1; x += 8) for (let r = 0; r < 3; r++) petal(ctx, Math.round(x - cx + Math.sin(x + r) * k * 12), y - 8 - r * 10 - Math.round(k * 50 + ((x * 7 + r * 5) % 13) * k), (x / 8 + r) % 2 === 1);
      return;
    }
    ctx.fillStyle = '#b85a7a';
    ctx.fillRect(0, y - 31, screen.W, 32);
    ctx.fillStyle = '#ee98b4';
    ctx.fillRect(0, y - 30, screen.W, 29);
    ctx.fillStyle = '#f4b0c8';
    ctx.fillRect(0, y - 30, screen.W, 22);
    for (let x = x0; x < x1; x += 6) for (let r = 0; r < 7; r++) {
      const j = ((x / 6) * 7 + r * 3) % 5;
      petal(ctx, Math.round(x - cx + (r % 2) * 3), y - 33 + r * 4 + (j % 2), (j + r) % 2 === 1);
    }
  }

  // さくらびと・桜の かべ（人や 木と 前後を そろえて 描く）
  things(ctx, cx, cy) {
    const walls = this.walls.map((w) => ({ y: w.y, draw: () => this.drawWall(ctx, w, cx, cy) }));
    return [...walls, ...this.bito.map((b) => ({ y: b.y, draw: () => {
      const x = Math.round(b.x - cx), y = Math.round(b.y - cy);
      if (b.state === 'poof') { // 花びらに もどって ちる
        const k = Math.floor((b.t / POOF) * 5) / 5;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          petal(ctx, Math.round(x + Math.cos(a) * (4 + k * 22)) - 2, Math.round(y - 14 + Math.sin(a) * (4 + k * 14) + k * 8), i % 2 === 1);
        }
        return;
      }
      const img = SPR.sakurabito[b.state === 'walk' ? Math.floor(b.t * 5) % 2 : 0];
      if (b.state === 'form') { // 花びらが あつまって かたちに なる（こさは 3だん）
        const k = b.t / FORM;
        ctx.globalAlpha = k < 0.33 ? 0.25 : k < 0.66 ? 0.55 : 0.85;
        ctx.drawImage(img, x - Math.floor(img.width / 2), y - img.height + 1);
        ctx.globalAlpha = 1;
        const r = Math.round((1 - k) * 5) * 4 + 4;
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + k * 3; petal(ctx, Math.round(x + Math.cos(a) * r) - 2, Math.round(y - 14 + Math.sin(a) * r * 0.7) - 2, i % 2 === 1); }
        return;
      }
      ctx.drawImage(img, x - Math.floor(img.width / 2), y - img.height + 1);
      if (b.stun > 0) { // メロメロ：あたまの 上に ハート（コマで うく）
        const f = Math.floor(this.now * 3) % 2;
        ctx.drawImage(SPR.heart, x - Math.floor(SPR.heart.width / 2), y - img.height - 8 - f);
        return;
      }
      const k = (this.now * 1.2 + b.x * 0.01) % 1; // からだから 花びらが ひらり
      petal(ctx, x + 5 - Math.floor(k * 8), y - 20 + Math.floor(k * 16), Math.floor(this.now * 4) % 2 === 1);
    } }))];
  }

  // 「ゴロニャンを おぼえた！」
  drawBanner(ctx) {
    if (!(this.learnedBanner > 0) || this.dialog) return;
    const W = screen.W;
    const rainbow = ['#ff5080', '#f8a020', '#e8c000', '#40b040', '#3090e0', '#9050e0'];
    ctx.globalAlpha = Math.min(1, this.learnedBanner * 2);
    drawText(ctx, tr('sakuya.learned'), W / 2, 48, { font: 'small', scale: 2, color: rainbow[Math.floor(this.now * 8) % rainbow.length], outline: UI.white, align: 'center' });
    drawText(ctx, tr('sakuya.learnedSub'), W / 2, 70, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
    ctx.globalAlpha = 1;
  }

  // 画面を おおう 花びら（v が ふえた ぶんだけ layer に かきたす）・ふってくる 花びら
  drawCover(ctx) {
    const S = this.cover;
    const W = screen.W;
    const H = screen.H;
    const total = Math.round((W * H) / 14 * BAL.sakuya.density);
    if (!S.layer || S.layer.width !== W || S.layer.height !== H) { [S.layer] = makeCanvas(W, H); S.drawn = 0; }
    const want = Math.floor(total * (S.blow > 0 ? 1 : S.v * S.v)); // はじめは ゆっくり、おわりに 一気に（v＝0.8 で ほとんど 見えない）
    if (S.blow <= 0 && want > S.drawn) {
      const g = S.layer.getContext('2d');
      for (let i = S.drawn; i < want; i++) drawPetal(g, petalAt(i, W, H));
      S.drawn = want;
    }
    if (S.blow > 0) { // ふきとぶ：外へ ひろがって きえる
      const k = 1 - S.blow / BAL.sakuya.blow;
      const d = Math.round(k * k * 220);
      ctx.globalAlpha = 1 - k;
      ctx.drawImage(S.layer, -d, -Math.round(d / 2));
      ctx.drawImage(S.layer, d, -Math.round(d / 2));
      ctx.globalAlpha = 1;
    } else if (S.drawn) ctx.drawImage(S.layer, 0, 0);
    for (let i = 0; i < 18; i++) { // ふってくる 花びら
      const q = petalAt(i + 99991, W, H);
      q.y = Math.floor((q.y + this.now * (14 + (i % 5) * 4)) % (H + 8)) - 4;
      q.x = Math.floor(q.x + Math.sin(this.now * 1.5 + i) * 10);
      q.o = (q.o + Math.floor(this.now * 3 + i)) % 4;
      drawPetal(ctx, q);
    }
  }

  // HUD・ボタン・セリフは 桜の 上。ゴロニャンの あいだは てらまるも 桜の 上に もう いちど 描く（2026-12-25 ユーザー：桜で かくれて 見えない）
  drawUnderHud(ctx) {
    this.drawCover(ctx);
    const P = this.play;
    if (P.action?.kind === 'goronyan' && P.lastCam) P.drawCat(ctx, P.lastCam.x, P.lastCam.y);
  }
  goroHint() { return this.phase === 'fight' && this.cover.v >= 0.3; } // ゴロニャンの ボタンを ひからせる

  drawOverlay(ctx) { this.drawDialog(ctx); }
}
