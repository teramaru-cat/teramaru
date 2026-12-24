// てらまりんぐ（足元にズームインして、足のまわりをぐるぐる回るミニゲーム）
//
// 流れ：in（ズームイン）→ play（回る）→ win（ハートとご飯を吸い込む）→ out（街へ戻る）
// 画面の端から出ると途中でやめる（そのターゲットにはしばらく近づけない）。
// bigStomp の相手（おやおやおやぶん）：ときどき「おやおや！」と 足を 上げる。下ろしたとき 足もとの 赤い 輪の 中に いると「ふまれそう！」。2回で アウト（BAL.oyabun）
// dohyo の相手（どすこい よこづな）：画面が 土俵に なる。出たら「おしだし」で まけ。しこで すべる・ほんきに なると つっぱりで 下へ おされる（BAL.yokozuna）
// sakura の相手（コノハナノサクヤヒメ）：桜の 花びらが だんだん つもって 画面が 見えなくなる。ハートは 半分（BAL.sakuya.cap）までしか たまらない。
//   ほとんど 見えなくなると ウィルニャが ゴロニャンを おしえる。ゴロニャンで 花びらが ふきとび、ハートが 一気に たまって ふさがりも なくなる（game/sakuya.js）
// てらまるパンチ（play.punchOn()）：足を まわって ゲージを ためて、足の そばで 押すと 必殺技（ハートが 一気に たまり、相手が よろける。BAL.punch）

import { screen, shade } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { audio } from '../core/audio.js';
import { drawText, textWidth } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { drawLeg, drawGarment, box, E } from '../art/people.js';
import { drawDohyoFloor, drawTsuppari } from '../art/dohyo.js';
import { makeCanvas } from '../core/renderer.js';
import { BAL } from '../data/balance.js';
import { ITEMS, dropItem } from '../data/targets.js';
import { Cat } from '../game/cat.js';
import { claimMove, moveVector, drawSticks } from '../game/control.js';
import { Effects, PopText, Absorb, heartAbsorb } from '../game/effects.js';
import { PauseScene } from './pause.js';
import { drawHowTo } from '../game/tutorial.js';
import { tr } from '../i18n/index.js';

const TAU = Math.PI * 2;
// 桜の 花びら（5ドット。先が 切れこむ。4つの 向き。もも色 2色・白なし。見くらべで ユーザーが 案P1 2026-12-25）
const PETAL = ['oo.oo', 'ooooo', 'ooooo', '.ooo.', '..o..'];
const PETAL_ROT = (() => {
  const rot = (rows) => [...rows[0]].map((_, i) => rows.map((r) => r[r.length - 1 - i]).join(''));
  const a = [PETAL];
  for (let i = 0; i < 3; i++) a.push(rot(a[a.length - 1]));
  return a.map((rows) => rows.flatMap((r, y) => [...r].map((ch, x) => (ch === 'o' ? [x, y] : null)).filter(Boolean)));
})();
const PETAL_COL = ['#f8c0d4', '#ee98b4'];
function drawPetal(g, q) {
  g.fillStyle = PETAL_COL[q.c];
  for (const [x, y] of PETAL_ROT[q.o]) g.fillRect(q.x + x, q.y + y, 1, 1);
}
const GROUND_Y = 112; // 足が地面に着いている高さ（画面）
const TOP_LIMIT = 58; // てらまるはこれより上（服の中）には行けない
const KID_TOP = 50; // 家族の子どもの足の上（半ズボンのすそ）
const LAP_WORDS = () => tr('ring.lap'); // 足を1周したときに出る言葉（ランダム）

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

function wrap(a) {
  while (a > Math.PI) a -= TAU;
  while (a < -Math.PI) a += TAU;
  return a;
}

export class RingingScene {
  // mult：爪とぎボーナスのTPの倍率
  constructor(game, play, target, mult = 1) {
    this.game = game;
    this.mult = mult;
    this.play = play;
    this.target = target;
    this.def = target.def;
    this.phase = 'in';
    this.pt = 0; // いまの段階に入ってからの秒数
    this.t = 0;
    this.legs = this.def.legs.map((b) => ({ base: b, x: 0, y: 0, vx: 0, vy: 0, lift: 0, prevLift: 0, acc: 0, prevA: null, laps: 0, ready: false }));
    this.gauge = 0;
    this.gaps = []; // 足と足のすきま（くぐるとボーナス）
    this.passes = 0;
    this.bx = 0;
    this.by = 0;
    this.cat = new Cat(0, 0);
    this.cat.dir = 'up';
    this.placed = false;
    this.stun = 0;
    this.immune = 0;
    this.result = null;
    this.fx = new Effects();
    this.pauseBtn = new Button('pause', '', { icon: 'pause', pad: 6 });
    this.ground = { blocked: (x, y) => y < this.TOP };
    // おやぶんの 足ぶみ：wait（つぎまで）→ up（「おやおや！」足が 上がる）→ 下ろす
    this.big = this.def.bigStomp ? { state: 'wait', t: BAL.oyabun.stompFirst, leg: null } : null;
    this.outWait = 0; // おやぶんの 足ぶみで アウト：少し 見せてから 街へ
    // よこづなの 土俵：しこ（wait → up「どすこい！」→ 下ろす。パンチで wobble）・つっぱり（warn → push）・すべり。画面は ゆらさない（酔う。2026-12-14 ユーザー）
    this.dohyo = this.def.dohyo ? { shiko: { state: 'wait', t: BAL.yokozuna.shikoFirst, leg: null }, tsu: null, tsuT: null, slide: { x: 0, y: 0 } } : null;
    this.punchBtn = new Button('punch', tr('ring.punchBtn'), { pad: 6 });
    // サクヤヒメ：つもる 花びら（layer に 少しずつ かきたす）・ゴロニャン（blow：ふきとぶ とちゅう）
    this.sakura = this.def.sakura ? { cover: 0, drawn: 0, layer: null, blow: 0, opened: false, cool: 0 } : null;
    this.goroBtn = new Button('goronyan', tr('play.goroBtn'), { pad: 6 });
    this.punchCharge = 0; // パンチの ゲージ（まわった 周の 数。BAL.punch.charge で いっぱい）
    this.special = null; // 必殺技の とちゅう
    this.wobbleT = 0; // パンチで よろけている 秒数（足ぶみ・しこ・おやぶんの 足ぶみが 止まる）
    this.updateLegs(1 / 60);
  }

  get gx() { return Math.round(screen.W / 2); }
  // 足の 地面と てらまるが 入れない 上の はし。せの 高い 相手（ロボット）は ringDrop だけ 下げて 頭を 画面に おさめる
  get GY() { return GROUND_Y + (this.def.ringDrop ?? 0); }
  get TOP() { return TOP_LIMIT + (this.def.ringDrop ?? 0); }

  // 街で押していた指・キーはそのまま使えるようにする（入ってすぐ動ける）
  enter() {}
  resume() { input.releaseAll(); }
  onHidden() { if (this.phase === 'play') this.openPause(); }
  openPause() { this.game.scenes.push(new PauseScene(this.game, this.play)); }

  catScreen() { return { x: this.cat.x, y: this.cat.y - 14 }; }

  update(dt) {
    this.t += dt;
    this.pt += dt;
    this.pauseBtn.place(screen.W - 24, 4, 20, 16);
    this.punchBtn.place(screen.W - 58, screen.H - 30, 52, 22);
    this.goroBtn.place(screen.W - 58, screen.H - (this.play.punchOn() ? 56 : 30), 52, 22);
    if (!this.placed) {
      this.cat.x = this.cat.px = this.gx;
      this.cat.y = this.cat.py = screen.H - 22;
      this.placed = true;
    }
    // よこづな戦の セリフ（ほんき・パンチを おしえる）の あいだは 止める
    if ((this.dohyo || this.sakura) && this.phase === 'play' && this.play.boss?.update(dt)) return;
    if (!this.special) this.updateLegs(dt); // 必殺技の あいだは 足も 止まる
    this.fx.update(dt);
    if (this.phase !== 'out') this.play.tick(dt, false); // てらまりんぐ中も残り時間は減る（お水の時間は止まる）

    if (this.phase === 'in') {
      if (this.pt >= BAL.ring.intro) this.setPhase('play');
      this.cat.update(dt, { x: 0, y: 0 }, this.ground);
      return;
    }
    if (this.phase === 'play') { this.updatePlay(dt); return; }
    this.cat.update(dt, { x: 0, y: 0 }, this.ground);
    if (this.phase === 'win' && this.pt > 1.0 && this.fx.size === 0) this.setPhase('out');
    if (this.phase === 'out' && this.pt >= 0.3) this.finish();
  }

  setPhase(p) { this.phase = p; this.pt = 0; }

  updatePlay(dt) {
    if (this.outWait > 0) {
      this.outWait -= dt;
      this.cat.update(dt, { x: 0, y: 0 }, this.ground);
      if (this.outWait <= 0) this.setPhase('out');
      return;
    }
    if (input.hit(KEY.pause)) { this.openPause(); return; }
    for (const p of input.fresh()) {
      if (this.pauseBtn.contains(p.x, p.y)) {
        p.role = 'button:pause';
        this.openPause();
        return;
      }
      if (this.play.punchOn() && this.punchBtn.contains(p.x, p.y)) {
        p.role = 'button:punch';
        this.punch();
        continue;
      }
      if (this.sakura && this.play.goronyanOn() && this.goroBtn.contains(p.x, p.y)) {
        p.role = 'button:goronyan';
        this.goronyan();
        continue;
      }
      claimMove(p);
    }
    if (this.wobbleT > 0) this.wobbleT -= dt;
    if (input.hit(KEY.punch)) this.punch();
    if (this.sakura && input.hit(KEY.goronyan)) this.goronyan();
    if (this.sakura) this.updateSakura(dt);
    if (this.special) { this.updateSpecial(dt); return; } // 必殺技の あいだは ほかが 止まる

    let mv = moveVector(this.catScreen());
    if (this.stun > 0) { this.stun -= dt; mv = { x: 0, y: 0 }; }
    if (this.goroT > 0) { this.goroT -= dt; mv = { x: 0, y: 0 }; }
    if (this.immune > 0) this.immune -= dt;
    this.cat.update(dt, mv, this.ground, BAL.ring.zoom * this.play.speedMul(), this.play.turnRate());
    this.collide();
    if (this.big && this.updateBig(dt)) return;
    if (this.dohyo && this.updateDohyo(dt)) return;
    this.countLaps();
    if (!this.def.mannequin) this.countPasses(); // マネキンは くぐっても TP なし

    const dur = this.def.durability;
    if (this.gauge >= dur - 1e-6) { this.startWin(); return; } // ハートがそろったら成功
    if (this.dohyo && this.gauge >= BAL.yokozuna.honki && !this.play.boss?.honki) this.play.boss?.onHonki?.();

    // 時間切れ・お水切れ：その場で街へ戻る（リザルト・病院へ）
    if (this.play.state.timeLeft <= 0) { this.result = 'timeup'; this.setPhase('out'); return; }
    if (this.play.thirsty()) { this.result = 'faint'; this.setPhase('out'); return; }

    const c = this.cat;
    if (!this.dohyo && (c.x < -8 || c.x > screen.W + 8 || c.y > screen.H + 14)) { // 土俵では 出る 前に おしだし
      this.result = 'abort';
      audio.sfx('lose');
      this.target.cooldown = BAL.ring.abortCooldown;
      this.setPhase('out');
    }
  }

  // 足の動き
  updateLegs(dt) {
    const def = this.def;
    const t = this.t;
    let bx = 0;
    let by = 0;
    if (def.motion === 'lively') {
      const sw = def.sway ?? { x: 20, y: 8, speed: 1 };
      bx = sw.x * Math.sin(t * 1.1 * sw.speed);
      by = sw.y * Math.sin(t * 1.7 * sw.speed + 1);
    }
    this.bx = bx;
    this.by = by;
    this.legs.forEach((L, i) => {
      let lift = 0;
      let dx = 0;
      const step = (k) => {
        if (L.base.cane || L.base.suitcase || L.base.trunk || (def.motion !== 'stomp' && def.motion !== 'lively')) return 0;
        if (this.wobbleT > 0 && def.motion === 'stomp') return 0; // よろけている あいだは 足ぶみ しない
        const P = def.motion === 'lively' ? 0.7 : def.period;
        const ph = (t / P + k * 0.5) % 1;
        return ph < 0.3 ? Math.sin((ph / 0.3) * Math.PI) * (def.motion === 'lively' ? 6 : 8) : 0;
      };
      lift = step(i);
      // 1つの 輪に まとめた 足（posts）は、1本ずつ かわりばんこに 上げる（犬は ななめの 足が いっしょ）。
      // 輪の 中の どれかが 地面に ついていれば、下は くぐれない（lift は いちばん 低い 足）
      if (L.base.posts) {
        const pl = L.base.posts.map((_, k) => { const v = step(i + k); return v < 0.3 ? 0 : v; });
        L.postLift = pl;
        lift = Math.min(...pl);
      }
      if (L.base.cane) dx = 3 * Math.sin(t * 1.3);
      if (this.big?.leg === L) lift = this.bigLift();
      if (this.dohyo?.shiko.state === 'up' && this.dohyo.shiko.leg === L) lift = this.shikoLift();
      const nx = this.gx + L.base.x + bx + dx;
      const ny = this.GY + L.base.y + by;
      if (L.ready) {
        L.vx = (nx - L.x) / dt;
        L.vy = (ny - L.y) / dt;
      }
      L.ready = true;
      L.x = nx;
      L.y = ny;
      L.prevLift = L.lift;
      L.lift = lift < 0.3 ? 0 : lift;
      // その場で足ぶみ（左右の足を交互に）。柱としては動かない
      if (L.base.step) {
        L.prevFeet = L.feet ?? [0, 0];
        L.feet = [0, 1].map((k) => {
          const ph = (t / L.base.step + k * 0.5) % 1;
          return ph < 0.35 ? Math.round(Math.sin((ph / 0.35) * Math.PI) * 6) : 0;
        });
      }
    });
  }

  // 足とぶつかる：止まっている足は通れないだけ。動いている足・踏み下ろした足に当たるとよろける
  collide() {
    const c = this.cat;
    const R = BAL.ring.catR;
    for (const L of this.legs) {
      if (L.lift > 3) continue; // 足が上がっている間は下をくぐれる
      const dx = c.x - L.x;
      const dy = c.y - L.y;
      const d = Math.hypot(dx, dy) || 0.01;
      const min = L.base.r + R;
      const landed = L.prevLift > 0 && L.lift === 0;
      if (d < min) {
        const speed = Math.hypot(L.vx, L.vy);
        if ((speed > 12 || landed) && this.immune <= 0) this.hit(dx / d, dy / d, landed);
        c.x = L.x + (dx / d) * min;
        c.y = Math.max(this.TOP, L.y + (dy / d) * min);
      } else if (landed && d < min + 4 && this.immune <= 0) {
        this.hit(dx / d, dy / d, true);
      }
      // 足ぶみの足を下ろしたとき、そのすぐそばにいると踏まれる
      if (L.feet && this.immune <= 0) {
        L.base.pair.forEach((fx, k) => {
          if (!(L.prevFeet[k] > 0 && L.feet[k] === 0)) return;
          const ddx = c.x - (L.x + fx);
          const ddy = c.y - L.y;
          const dd = Math.hypot(ddx, ddy) || 0.01;
          if (dd < 6 + R + 3 && this.immune <= 0) this.hit(ddx / dd, ddy / dd, true);
        });
      }
    }
  }

  hit(nx, ny, stomped) {
    this.stun = BAL.ring.stun * BAL.tummy.stun[this.play.tummyLevel()];
    this.immune = 1.2;
    this.gauge = Math.max(0, this.gauge - BAL.ring.hitPenalty);
    // 足元のハートも、いちばん多くたまっている足からへらす（合計はゲージと同じ）
    const most = this.legs.reduce((m, l) => ((l.credit ?? 0) > (m.credit ?? 0) ? l : m), this.legs[0]);
    most.credit = Math.max(0, (most.credit ?? 0) - BAL.ring.hitPenalty);
    this.gauge = this.legs.reduce((s, l) => s + (l.credit ?? 0), 0);
    this.cat.x += nx * 8;
    this.cat.y = Math.max(this.TOP, this.cat.y + ny * 8);
    this.fx.add(new PopText(this.cat.x, this.cat.y - 44, stomped ? tr('ring.stomp') : tr('ring.bump'), UI.red));
    audio.sfx('hit');
    audio.buzz(40);
  }

  // おやぶんの 足ぶみ：「おやおや！」で 足を 上げて、下ろしたとき 赤い 輪の 中に いると、いつもの「ふまれそう！」（よろけて ハートが へる）。
  // 1回の たたかいで BAL.oyabun.stompMax 回 ふまれそうに なったら アウト（true を かえす）
  updateBig(dt) {
    const B = BAL.oyabun;
    const g = this.big;
    g.t -= dt;
    if (g.state === 'wait') {
      if (g.t > 0) return false;
      // てらまるに 近い 足を よく ねらう（ステッキは 足ぶみ しない）
      const legs = this.legs.filter((L) => !L.base.cane);
      const near = legs.reduce((m, L) => (Math.hypot(this.cat.x - L.x, this.cat.y - L.y) < Math.hypot(this.cat.x - m.x, this.cat.y - m.y) ? L : m), legs[0]);
      g.leg = Math.random() < 0.7 ? near : pick(legs);
      g.state = 'up';
      g.t = B.stompWarn;
      this.fx.add(new PopText(g.leg.x, this.GY - 70, tr('oyabun.stompWarn'), UI.red, B.stompWarn));
      audio.sfx('warn');
      return false;
    }
    if (g.t > 0) return false;
    // 足を 下ろす
    const L = g.leg;
    g.state = 'wait';
    g.leg = null;
    g.t = B.stompEvery[0] + Math.random() * (B.stompEvery[1] - B.stompEvery[0]);
    if (!this.inBig(L)) return false; // よろけた すぐ後（immune）でも、輪の 中なら 数える
    const dx = this.cat.x - L.x;
    const dy = this.cat.y - L.y;
    const d = Math.hypot(dx, dy) || 0.01;
    this.hit(dx / d, dy / d, true);
    const n = this.play.boss?.addStomp?.() ?? 0;
    if (n < B.stompMax) {
      this.fx.add(new PopText(this.cat.x, this.cat.y - 56, tr('oyabun.stompLeft', { n: B.stompMax - n }), UI.orangeD, 1.4));
      return false;
    }
    this.result = 'stomped';
    this.outWait = B.stompOut;
    return true;
  }

  // てらまるが 足ぶみの 赤い 輪に かかっているか（足もとの 影が 輪に 少しでも かかれば 中）
  inBig(L) {
    return Math.hypot(this.cat.x - L.x, this.cat.y - L.y) < L.base.r + BAL.oyabun.stompShock + BAL.ring.catR;
  }

  // 足ぶみの 足の 高さ（「おやおや！」の 間に だんだん 上がる）
  bigLift() {
    const g = this.big;
    const k = 1 - Math.max(0, g.t) / BAL.oyabun.stompWarn;
    return BAL.oyabun.stompLift * Math.min(1, k * 1.6);
  }

  // 足ぶみの 足もとの 赤い 輪（ここに いると ふまれる）
  drawBigWarn(ctx) {
    const g = this.big;
    if (g?.state !== 'up') return;
    const L = g.leg;
    const R = L.base.r + BAL.oyabun.stompShock;
    const blink = Math.floor(this.t * 10) % 2;
    ctx.fillStyle = blink ? 'rgba(224,72,72,0.9)' : 'rgba(224,72,72,0.5)';
    const n = 40;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      ctx.fillRect(Math.round(L.x + Math.cos(a) * R) - 1, Math.round(L.y + Math.sin(a) * R) - 1, 2, 2);
    }
    ctx.fillStyle = 'rgba(224,72,72,0.18)';
    for (let yy = -R; yy <= R; yy += 2) {
      const hw = Math.round(Math.sqrt(Math.max(0, 1 - (yy / R) ** 2)) * R);
      ctx.fillRect(Math.round(L.x) - hw, Math.round(L.y + yy), hw * 2, 2);
    }
  }

  // ---- どすこい よこづな：土俵（BAL.yokozuna） ----

  // true を かえすと、おしだしで アウト
  updateDohyo(dt) {
    const Y = BAL.yokozuna;
    const D = this.dohyo;
    const c = this.cat;
    // すべり（しこ・つっぱりで おされた いきおい。だんだん 止まる）
    if (D.slide.x || D.slide.y) {
      c.x += D.slide.x * dt;
      c.y = Math.max(this.TOP, c.y + D.slide.y * dt);
      const k = Math.exp(-Y.slideStop * dt);
      D.slide.x *= k;
      D.slide.y *= k;
      if (Math.hypot(D.slide.x, D.slide.y) < 4) D.slide.x = D.slide.y = 0;
    }
    if (this.outOfDohyo()) {
      this.result = 'oshidashi';
      this.outWait = Y.out;
      D.slide.x = D.slide.y = 0;
      this.fx.add(new PopText(c.x, c.y - 44, tr('yokozuna.oshidashi'), UI.red, Y.out));
      audio.sfx('lose');
      return true;
    }
    this.updateShiko(dt);
    if (this.play.boss?.honki) this.updateTsuppari(dt);
    return false;
  }

  outOfDohyo() {
    const [rx, ry] = BAL.yokozuna.dohyo;
    const dx = (this.cat.x - this.gx) / rx;
    const dy = (this.cat.y - BAL.yokozuna.dohyoY) / ry;
    return dx * dx + dy * dy > 1;
  }

  nearLeg() {
    return this.legs.reduce((m, L) => (Math.hypot(this.cat.x - L.x, this.cat.y - L.y) < Math.hypot(this.cat.x - m.x, this.cat.y - m.y) ? L : m), this.legs[0]);
  }

  shikoNext() {
    const Y = BAL.yokozuna;
    const [a, b] = this.play.boss?.honki ? Y.shikoEveryHonki : Y.shikoEvery;
    return a + Math.random() * (b - a);
  }

  // しこ：「どすこい！」で 足を 上げて、下ろすと 土俵が ゆれて てらまるが その 足から 外へ すべる（赤い 輪の 中だと 大きく）
  updateShiko(dt) {
    const Y = BAL.yokozuna;
    const g = this.dohyo.shiko;
    g.t -= dt;
    if (g.state === 'wait') {
      if (g.t > 0) return;
      g.leg = Math.random() < 0.6 ? this.nearLeg() : pick(this.legs);
      g.state = 'up';
      g.t = Y.shikoWarn;
      this.fx.add(new PopText(g.leg.x, this.GY - 70, tr('yokozuna.shiko'), UI.red, Y.shikoWarn));
      audio.sfx('warn');
      return;
    }
    if (g.state === 'wobble') {
      if (g.t <= 0) { g.state = 'wait'; g.t = this.shikoNext(); }
      return;
    }
    if (g.t > 0) return;
    // 足を 下ろす → ゆれて すべる
    const L = g.leg;
    g.state = 'wait';
    g.leg = null;
    g.t = this.shikoNext();
    audio.sfx('hit');
    audio.buzz(30);
    this.fx.add(new PopText(L.x, this.GY - 40, tr('yokozuna.zushin'), UI.orangeD, 0.8));
    const near = this.inShiko(L);
    const dx = this.cat.x - L.x;
    const dy = this.cat.y - L.y;
    const d = Math.hypot(dx, dy) || 0.01;
    const v = near ? Y.slideNear : Y.slideFar;
    this.dohyo.slide = { x: (dx / d) * v, y: (dy / d) * v };
    this.fx.add(new PopText(this.cat.x, this.cat.y - 44, tr('yokozuna.slide'), UI.ink, 0.8));
  }

  inShiko(L) { return Math.hypot(this.cat.x - L.x, this.cat.y - L.y) < L.base.r + BAL.yokozuna.shikoNear + BAL.ring.catR; }

  shikoLift() {
    const g = this.dohyo.shiko;
    const k = 1 - Math.max(0, g.t) / BAL.yokozuna.shikoWarn;
    return BAL.yokozuna.shikoLift * Math.min(1, k * 1.6);
  }

  // つっぱり（ほんきに なってから）：「つっぱり！」で てらまるの いる たての 列を ねらい、手が とどいたとき その 列に いると 下（土俵の 外の ほう）へ おされる
  updateTsuppari(dt) {
    const Y = BAL.yokozuna;
    const D = this.dohyo;
    const c = this.cat;
    if (D.tsuT === null) D.tsuT = Y.tsuppariFirst;
    if (!D.tsu) {
      D.tsuT -= dt;
      if (D.shiko.state === 'up') D.tsuT = Math.max(D.tsuT, 0.4); // しこと かさならない
      if (D.tsuT > 0) return;
      const [rx] = Y.dohyo;
      D.tsu = { state: 'warn', t: Y.tsuppariWarn, x: Math.max(this.gx - rx + 40, Math.min(this.gx + rx - 40, c.x)) };
      this.fx.add(new PopText(D.tsu.x, this.GY - 70, tr('yokozuna.tsuppari'), UI.red, Y.tsuppariWarn));
      audio.sfx('warn');
      return;
    }
    D.tsu.t -= dt;
    if (D.tsu.t > 0) return;
    if (D.tsu.state === 'warn') {
      D.tsu.state = 'push';
      D.tsu.t = 0.35;
      audio.sfx('punch');
      if (this.inTsuppari()) {
        D.slide = { x: 0, y: Y.tsuppariPush };
        this.stun = Math.max(this.stun, 0.3);
        this.fx.add(new PopText(c.x, c.y - 44, tr('yokozuna.pushed'), UI.red, 0.8));
      }
      return;
    }
    D.tsu = null;
    D.tsuT = Y.tsuppariEvery[0] + Math.random() * (Y.tsuppariEvery[1] - Y.tsuppariEvery[0]);
    this.play.boss?.onTsuppari?.();
  }

  inTsuppari() { return Math.abs(this.cat.x - this.dohyo.tsu.x) < BAL.yokozuna.tsuppariW / 2 + BAL.ring.catR; }

  // てらまるパンチ（必殺技）：足を BAL.punch.charge 周 まわると ゲージが いっぱい。足の そばで 押すと
  // 画面が 光って「てらまるパンチ！！」→ ビシッ×3 → ハート BAL.punch.hearts こ。相手は よろけて しばらく 足ぶみ・しこを しない
  punch() {
    if (!this.play.punchOn() || this.special || this.stun > 0 || this.outWait > 0) return;
    const P = BAL.punch;
    const c = this.cat;
    if (this.punchCharge < P.charge) {
      this.punchSay(tr('ring.punchCharge', { n: P.charge - this.punchCharge }), '#8a8a9a', 0.8);
      return;
    }
    const legs = this.legs.filter((L) => !L.base.cane && !L.base.suitcase);
    const L = legs.reduce((m, l) => (Math.hypot(c.x - l.x, c.y - l.y) - l.base.r < Math.hypot(c.x - m.x, c.y - m.y) - m.base.r ? l : m), legs[0]);
    if (!L || Math.hypot(c.x - L.x, c.y - L.y) > L.base.r + P.reach) {
      this.fx.add(new PopText(c.x, c.y - 40, tr('ring.punchFar'), '#8a8a9a', 0.8));
      return;
    }
    this.punchCharge = 0;
    this.special = { t: 0, L, hits: 0 };
    audio.sfx('fever');
  }

  // 必殺技の あいだ（BAL.punch.time 秒）：ほかは 止まる。てらまるが 足へ とびこんで ビシッ・ビシッ と 2回 たたき、さいごに ハートと よろける
  updateSpecial(dt) {
    const P = BAL.punch;
    const S = this.special;
    S.t += dt;
    while (S.hits < P.hitAt.length && S.t >= P.hitAt[S.hits] + 0.06) { // とびこんで 足に とどいた ところで 当たる
      S.hits++;
      audio.sfx('punch');
      audio.buzz(25);
      this.fx.add(new PopText(S.L.x + (S.hits === 1 ? -12 : 12), S.L.y - 34 - S.hits * 8, tr('ring.punchHit'), UI.red, 0.6));
    }
    if (S.t < P.time) return;
    this.special = null;
    this.immune = Math.max(this.immune, 0.5); // たたいた すぐ あとに 足に ふれていても ぶつからない
    this.startWobble(S.L);
    this.addHeart(S.L, P.hearts);
  }

  // ハートの 上限：サクヤヒメは ゴロニャンを 見せるまで BAL.sakuya.cap まで（「まだまだ じゃな」）
  get gaugeCap() { return this.sakura && !this.sakura.opened ? BAL.sakuya.cap : this.def.durability; }

  // ---- サクヤヒメの 桜 ----
  updateSakura(dt) {
    const S = this.sakura;
    const Y = BAL.sakuya;
    if (S.cool > 0) S.cool -= dt;
    if (S.blow > 0) { S.blow -= dt; if (S.blow <= 0) { S.layer = null; S.drawn = 0; } return; }
    S.cover = Math.min(1, S.cover + dt / Y.cover);
    if (S.cover >= Y.teachAt && !this.play.goronyanOn()) this.play.boss?.teachGoronyan?.();
  }

  // 花びらの 1まい（いつも 同じ ならび：i から きまる）。o：向き（0〜3）、c：色
  petal(i) {
    const r = (k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    return { x: Math.floor(r(1) * (screen.W + 8)) - 4, y: Math.floor(r(2) * (screen.H + 8)) - 4, c: r(3) < 0.5 ? 0 : 1, o: Math.floor(r(4) * 4) };
  }

  // ゴロニャン（てらまりんぐ画面で）：花びらが ふきとび、ハートが 一気に たまる。はじめての ときは サクヤヒメが「なんと…！」
  goronyan() {
    const S = this.sakura;
    if (!this.play.goronyanOn() || S.cool > 0 || this.special || this.stun > 0) return;
    S.cool = BAL.sakuya.goroCool;
    S.blow = BAL.sakuya.blow;
    S.cover = 0;
    const first = !S.opened;
    S.opened = true;
    audio.sfx('meow');
    this.fx.add(new PopText(this.cat.x, this.cat.y - 50, tr('play.goronyan'), UI.pink, 1.4));
    const L = this.legs.reduce((a, b) => (Math.hypot(a.x - this.cat.x, a.y - this.cat.y) < Math.hypot(b.x - this.cat.x, b.y - this.cat.y) ? a : b));
    this.goroT = 0.9; // ゴロンと している あいだ 動けない（絵は drawCat）
    this.addHeart(L, BAL.sakuya.goroHearts);
    this.startWobble(L);
    if (first) this.play.boss?.onGoronyan?.();
  }

  // つもった 花びら（画面いっぱい。cover が ふえた ぶんだけ layer に かきたす）・ふってくる 花びら
  drawSakura(ctx) {
    const S = this.sakura;
    const W = screen.W;
    const H = screen.H;
    const total = Math.round((W * H) / 14 * BAL.sakuya.density); // 花びら 1まいで 14ドット ぶん
    if (!S.layer || S.layer.width !== W) { [S.layer] = makeCanvas(W, H); S.drawn = 0; }
    const want = Math.floor(total * (S.blow > 0 ? 1 : S.cover));
    if (S.blow <= 0 && want > S.drawn) {
      const g = S.layer.getContext('2d');
      for (let i = S.drawn; i < want; i++) drawPetal(g, this.petal(i));
      S.drawn = want;
    }
    if (S.blow > 0) {
      // ふきとぶ：てらまるから 外へ ひろがって きえる（ずらす だけ。1ドット きざみ）
      const k = 1 - S.blow / BAL.sakuya.blow;
      const d = Math.round(k * k * 220);
      ctx.globalAlpha = 1 - k;
      ctx.drawImage(S.layer, -d, -Math.round(d / 2));
      ctx.drawImage(S.layer, d, -Math.round(d / 2));
      ctx.globalAlpha = 1;
    } else ctx.drawImage(S.layer, 0, 0);
    // ふってくる 花びら（ひらひら：向きを コマで かえる）
    for (let i = 0; i < 26; i++) {
      const q = this.petal(i + 99991);
      const sp = 14 + (i % 5) * 4;
      q.y = Math.floor((q.y + this.t * sp) % (H + 8)) - 4;
      q.x = Math.floor(q.x + Math.sin(this.t * 1.5 + i) * 10);
      q.o = (q.o + Math.floor(this.t * 3 + i)) % 4;
      drawPetal(ctx, q);
    }
  }

  drawGoroBtn(ctx) {
    const cool = this.sakura.cool > 0;
    this.goroBtn.label = cool ? `${Math.ceil(this.sakura.cool)}` : tr('play.goroBtn') + (input.lastDevice === 'keyboard' ? ' G' : '');
    ctx.globalAlpha = cool ? 0.55 : 1;
    this.goroBtn.draw(ctx, { pressed: this.goroBtn.isHeld(), lit: !cool && !this.sakura.opened && Math.floor(this.t * 4) % 2 === 0 });
    ctx.globalAlpha = 1;
  }

  // ハートを たす（ゲージの のこりを こえない）
  addHeart(L, n) {
    const add = Math.min(n, this.gaugeCap - this.gauge);
    if (add <= 0.001) return;
    L.credit = (L.credit ?? 0) + add;
    L.gotAt = this.t;
    this.gauge = this.legs.reduce((s, l) => s + (l.credit ?? 0), 0);
    audio.sfx('heart');
  }

  // 「きゅん！」（てらまるが かわいすぎて）：上げていた 足を 下ろす（ふまない。体は ゆらさない＝酔う・足が 動いて ぶつかる。2026-12-14 ユーザー）。しばらく 足ぶみ・しこ・おやぶんの 足ぶみを しない
  startWobble(L) {
    const P = BAL.punch;
    this.wobbleT = P.wobble;
    const g = this.dohyo?.shiko;
    if (g) { g.state = 'wobble'; g.t = P.wobble; g.leg = null; }
    if (this.big) {
      this.big.state = 'wait';
      this.big.leg = null;
      this.big.t = Math.max(this.big.t, P.wobble + 0.5);
    }
    for (const o of this.legs) o.lift = o.prevLift = 0;
    this.fx.add(new PopText(L.x, this.GY - 48, tr('ring.wobble'), UI.pink, 1.2)); // かわいすぎて「きゅん！」
  }

  // 必殺技の 文字：画面の 上の ほうに「てらまるパンチ！！」（てらまるに かぶらない よう 上に、トイレフィーバーより ひかえめに。2026-12-14 ユーザー）
  drawSpecial(ctx) {
    const S = this.special;
    if (!S) return;
    drawText(ctx, tr('ring.punchName'), screen.W / 2, 36, { font: 'small', scale: 2, color: UI.orangeD, outline: UI.white, align: 'center' });
  }

  // パンチの ゲージの 文字（OK・あと 何しゅう）は ゲージの 上に 出す。てらまるの 上は すりっ・くぐった などと かさなるので（2026-12-20 ユーザー）
  punchSay(text, color, life) {
    const b = this.punchBtn;
    this.fx.add(new PopText(b.x + b.w - Math.ceil(textWidth(text, 'small') / 2), b.y - 12, text, color, life)); // 右はしを ボタンに そろえる
  }

  // パンチの ボタンと ゲージ（右下。いっぱいで 光る）
  drawPunchBtn(ctx) {
    const P = BAL.punch;
    const full = this.punchCharge >= P.charge;
    this.punchBtn.label = tr('ring.punchBtn') + (input.lastDevice === 'keyboard' ? ' Z' : ''); // キーボードの ときは キーも 出す
    this.punchBtn.draw(ctx, { pressed: this.punchBtn.isHeld(), lit: full && Math.floor(this.t * 4) % 2 === 0 });
    // ゲージは 1本：P.charge 周で いっぱい（区切ると「2回 うてる」と まちがえるので 区切らない。2026-12-20 ユーザー）。
    // 今 まわって いる とちゅうの ぶんも 少しずつ のびる
    const b = this.punchBtn;
    const part = full ? 0 : Math.min(0.99, Math.max(0, ...this.legs.map((L) => Math.abs(L.acc ?? 0) / TAU)));
    const k = Math.min(1, (this.punchCharge + part) / P.charge);
    ctx.fillStyle = UI.ink;
    ctx.fillRect(b.x, b.y - 7, b.w, 5);
    ctx.fillStyle = UI.cream;
    ctx.fillRect(b.x + 1, b.y - 6, b.w - 2, 3);
    ctx.fillStyle = full ? UI.red : UI.orange;
    ctx.fillRect(b.x + 1, b.y - 6, Math.round((b.w - 2) * k), 3);
  }

  // 土俵（絵は かり。ヴィジュアル班）：まわりは 砂、まん中は 土の だ円、ふちに たわら、手前に しきり線
  drawDohyo(ctx) {
    const W = screen.W;
    const H = screen.H;
    const [rx, ry] = BAL.yokozuna.dohyo;
    drawDohyoFloor(ctx, this.gx, BAL.yokozuna.dohyoY, rx, ry, W, H); // 絵は art/dohyo.js（たわらの 外の ふちが この だ円）
  }

  // しこの 足もとの 赤い 輪・つっぱりの 列
  drawDohyoWarn(ctx) {
    const D = this.dohyo;
    const blink = Math.floor(this.t * 10) % 2;
    const g = D.shiko;
    if (g.state === 'up') {
      const L = g.leg;
      const R = L.base.r + BAL.yokozuna.shikoNear;
      ctx.fillStyle = blink ? 'rgba(224,72,72,0.9)' : 'rgba(224,72,72,0.5)';
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU;
        ctx.fillRect(Math.round(L.x + Math.cos(a) * R) - 1, Math.round(L.y + Math.sin(a) * R) - 1, 2, 2);
      }
    }
    if (D.tsu) {
      const w = BAL.yokozuna.tsuppariW;
      const x0 = Math.round(D.tsu.x - w / 2);
      if (D.tsu.state === 'warn') {
        ctx.fillStyle = blink ? 'rgba(224,72,72,0.22)' : 'rgba(224,72,72,0.12)';
        ctx.fillRect(x0, this.TOP, w, screen.H - this.TOP);
      }
    }
  }

  // つっぱりの 手（絵は かり）：上から 2つの 手のひらが 下りてくる
  drawTsuppari(ctx) {
    const D = this.dohyo;
    if (!D?.tsu) return;
    const k = D.tsu.state === 'warn' ? 0 : Math.min(1, (0.35 - D.tsu.t) / 0.12);
    drawTsuppari(ctx, D.tsu.x, k, this.def.look, this.gx + (this.def.bodyX ?? 0) + this.bx, screen.H, this.t); // 絵は art/dohyo.js（うでは 体の かたから。手は とちゅうで 止まり、その 先は おす 風）
  }

  // 足ごとに、まわった角度を足していく（360°で1周）
  countLaps() {
    const c = this.cat;
    const dur = this.def.durability;
    for (const L of this.legs) {
      const dx = c.x - L.x;
      const dy = c.y - L.y;
      const d = Math.hypot(dx, dy);
      const r = L.base.r;
      const inBand = d >= r + BAL.ring.bandIn && d <= r + BAL.ring.bandOut;
      if (!inBand) { L.prevA = null; continue; }
      const a = Math.atan2(dy, dx);
      // 輪の光り始め：今まで回った分だけ戻した角度（入り直したときも、光の先がてらまるの位置に来る）
      if (L.prevA === null) L.a0 = a - L.acc;
      if (L.prevA !== null) {
        L.acc += wrap(a - L.prevA);
        if (Math.abs(L.acc) >= TAU) {
          L.acc -= Math.sign(L.acc) * TAU;
          L.laps++;
          if (this.def.mannequin) { this.revealMannequin(); return; } // マネキン：1しゅうで ばれる（ハートは たまらない）
          if (this.play.punchOn() && this.punchCharge < BAL.punch.charge) {
            this.punchCharge++;
            if (this.punchCharge === BAL.punch.charge) { audio.sfx('yes'); this.punchSay(tr('ring.punchReady'), UI.red, 1.2); }
          }
          audio.sfx('lap', this.legs.reduce((s, l) => s + l.laps, 0));
          // 1周でハート1つ。ハートはその足の足元に出す（足元のハートの合計＝左上のゲージ）。
          // lapsPerLeg があれば、1本の足はその周回数まで（家族：1人2つずつ）
          const cap = this.def.lapsPerLeg ?? Infinity;
          // 増やす量は、ゲージの残りと足の上限をこえない（半分へった後でも足元とゲージがずれないように）
          const add = Math.min(1, cap - (L.credit ?? 0), this.gaugeCap - this.gauge);
          if (add > 0.001) {
            L.credit = (L.credit ?? 0) + add;
            L.gotAt = this.t;
            this.gauge = this.legs.reduce((s, l) => s + (l.credit ?? 0), 0);
          }
          this.fx.add(new PopText(L.x, L.y - 34, pick(LAP_WORDS()), UI.orangeD));
        }
      }
      L.prevA = a;
    }
  }

  // 足のあいだをくぐる：すきまの線を横切ったらボーナス。
  // その場で行ったり来たりしても数えない（どちらかの足の外まで回ってきたら、また数える）
  countPasses() {
    const c = this.cat;
    const legs = this.legs.filter((L) => !L.base.cane).sort((a, b) => a.base.x - b.base.x);
    for (let i = 0; i + 1 < legs.length; i++) {
      const a = legs[i];
      const b = legs[i + 1];
      const g = this.gaps[i] ?? (this.gaps[i] = { side: 0, armed: true });
      if (c.x < a.x || c.x > b.x) { g.armed = true; g.side = 0; continue; }
      const my = (a.y + b.y) / 2;
      const inGap = c.x > a.x + a.base.r - 2 && c.x < b.x - b.base.r + 2 && Math.abs(c.y - my) < 24;
      if (!inGap) continue;
      const side = c.y < my ? -1 : 1;
      if (g.side !== 0 && side !== g.side && g.armed) {
        g.armed = false;
        this.passes++;
        const tp = BAL.ring.passTp;
        this.play.addTp(tp);
        audio.sfx('pass');
        this.fx.add(new PopText((a.x + b.x) / 2, my - 40, this.passes >= 2 ? `+${tp}TP` : tr('ring.pass', { n: tp }), UI.pink, 0.9));
      }
      g.side = side;
    }
  }

  catCenter() { return { x: this.cat.x, y: this.cat.y - 16 }; }

  // マネキンだった：ハートは なしで「マネキンだったにゃ…」→ 少し まって 街へ（デパート。targets.js の mannequin）
  revealMannequin() {
    if (this.result) return;
    this.result = 'mannequin';
    this.outWait = BAL.ring.mannequinWait;
    audio.sfx('lose');
    this.fx.add(new PopText(this.cat.x, this.cat.y - 50, tr('ring.mannequin'), UI.orangeD, BAL.ring.mannequinWait));
  }

  startWin() {
    this.setPhase('win');
    this.result = 'win';
    audio.sfx('win');
    const play = this.play;
    const mid = this.gx + this.bx;
    // ハート：TPをいくつかに分けて、てらまるへ吸い込む（爪とぎボーナスなら2倍）
    const tp = this.def.tp * this.mult;
    const n = Math.max(3, Math.min(12, tp));
    for (let i = 0; i < n; i++) {
      const v = Math.floor(tp / n) + (i < tp % n ? 1 : 0);
      this.fx.add(heartAbsorb(mid + (Math.random() - 0.5) * 50, this.GY - 30 - Math.random() * 20, () => this.catCenter(), () => {
        if (v > 0) {
          play.addTp(v);
          this.fx.add(new PopText(this.cat.x + (Math.random() - 0.5) * 16, this.cat.y - 42, `+${v}TP`, UI.pink, 0.7));
        }
      }));
    }
    // ご飯：近くに軽く散らばって、ハートと一緒に吸い込まれる（1個 +2）
    const drop = play.rules.food ? play.stage.drops?.[this.target.id] ?? this.def.drops : null; // ご飯のしくみがあるステージだけ（stage.drops：その ステージだけの おとしもの）
    if (drop) {
      for (let i = 0; i < drop.count; i++) {
        const item = dropItem(drop, i);
        const fp = ITEMS[item].fp;
        const a = Math.random() * TAU;
        const v = 40 + Math.random() * 50;
        this.fx.add(new Absorb({
          img: SPR.food[item] ?? SPR.food.candy,
          scale: BAL.ring.zoom,
          x: mid + (Math.random() - 0.5) * 20,
          y: this.GY + 8,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * 0.5,
          floor: 0,
          wait: 0.8 + Math.random() * 0.3,
          getTarget: () => this.catCenter(),
          onArrive: () => {
            play.addFp(fp);
            this.fx.add(new PopText(this.cat.x + (Math.random() - 0.5) * 16, this.cat.y - 50, `+${fp}`, UI.orangeD, 0.7));
          },
        }));
      }
    }
  }

  finish() {
    this.game.scenes.pop();
    this.play.onRingingEnd(this.target, this.result === 'win', this.result);
  }

  // ---- 描画 ----

  draw(ctx) {
    const W = screen.W;
    const H = screen.H;
    if (this.phase === 'in') {
      // 街の絵ごと、ターゲットの足元へ寄っていく
      const k = Math.min(1, this.pt / BAL.ring.intro);
      const e = k * k * (3 - 2 * k);
      const z = 1 + (BAL.ring.zoom - 1) * e;
      const ts = this.play.worldToScreen(this.target.x, this.target.y);
      ctx.fillStyle = '#d8c8a8'; // 街の外が見えても黒くならないように
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(ts.x + (this.gx - ts.x) * e, ts.y + (this.GY - ts.y) * e);
      ctx.scale(z, z);
      ctx.translate(-ts.x, -ts.y);
      this.play.drawWorld(ctx);
      ctx.restore();
      const a = Math.max(0, (k - 0.55) / 0.45);
      ctx.fillStyle = `rgba(255,250,240,${a})`;
      ctx.fillRect(0, 0, W, H);
      return;
    }

    this.drawField(ctx);
    if (this.dohyo) this.play.boss?.drawRingCrowd?.(ctx); // ますせきの 観客（手前の すみ）
    if (this.sakura) this.drawSakura(ctx); // 桜（てらまるも 足も かくれる。HUD は 上）
    this.fx.draw(ctx);
    this.drawHud(ctx);

    let white = 0;
    if (this.phase === 'play' && this.pt < 0.25) white = 1 - this.pt / 0.25;
    if (this.phase === 'out') white = Math.min(1, this.pt / 0.3);
    if (white > 0) {
      ctx.fillStyle = `rgba(255,250,240,${white})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  drawField(ctx) {
    const W = screen.W;
    const H = screen.H;
    const Z = BAL.ring.zoom;
    const town = this.play.town;
    // 地面：街の地面だけの絵を拡大（建物は描かない）
    const sw = W / Z;
    const sh = H / Z;
    const sx = Math.round(Math.max(0, Math.min(town.w - sw, this.target.x - this.gx / Z)));
    const sy = Math.round(Math.max(0, Math.min(town.h - sh, this.target.y - this.GY / Z)));
    ctx.drawImage(town.groundImage, sx, sy, sw, sh, 0, 0, W, H);
    if (this.dohyo) this.drawDohyo(ctx);
    // 人の体の影（ここに立っている感じを出す）
    const bx = Math.round((this.gx + this.bx) / 2) * 2;
    ctx.fillStyle = 'rgba(40,30,20,0.18)';
    for (const [hw, hy] of [[30, -2], [36, 0], [38, 2], [36, 4], [30, 6]]) ctx.fillRect(bx - hw, this.GY + this.by - 4 + hy, hw * 2, 2);

    // 足のまわりの輪：回った分だけ点が光る
    for (const L of this.legs) this.drawRing(ctx, L);
    this.drawBigWarn(ctx);
    if (this.dohyo) this.drawDohyoWarn(ctx);
    // 回るたびに、その足の足元にハートが1つずつ増える（空の枠は出さない。合計は左上のゲージと同じ。半分は半分のハート）
    for (const L of this.legs) {
      const c = L.credit ?? 0;
      const n = Math.ceil(c - 0.01);
      if (n <= 0) continue;
      const hy = Math.round(L.y + L.base.r * 0.9 + 14);
      const hx0 = Math.round(L.x - (n * 9 - 2) / 2);
      for (let i = 0; i < n; i++) {
        const fresh = i === n - 1 && this.t - (L.gotAt ?? -9) < 0.25; // 増えたばかり：ぴょこっと上に
        const half = c - i < 0.99;
        if (half) ctx.drawImage(SPR.heart, 0, 0, 4, 6, hx0 + i * 9, hy, 4, 6);
        else ctx.drawImage(SPR.heart, hx0 + i * 9, hy - (fresh ? 3 : 0));
      }
    }

    // 足とてらまるを奥から順に
    const look = this.def.look;
    // 家族：kid の足は子どもの見た目で、短い（上が低い）
    const legLook = (L) => (L.base.kid ? this.def.kid : look);
    // ゾウの 鼻（trunk）は 体の 絵に 入って いるので、足としては かかない
    const items = this.legs.filter((L) => !L.base.trunk).map((L) => ({ y: L.y, draw: () => drawLeg(ctx, legLook(L), L.base, L.x, L.y, L.feet ?? (this.big?.leg === L ? L.lift : L.postLift) ?? L.lift, L.base.kid ? KID_TOP : -4) }));
    items.push({ y: this.cat.y, draw: () => this.drawCat(ctx) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    drawGarment(ctx, look, this.gx + (this.def.bodyX ?? 0), this.bx, this.by, this.GY);
    // 鼻の 手前に いる ときは、体の 絵（鼻）より 手前に てらまるを かきなおす
    const trunk = this.legs.find((L) => L.base.trunk);
    if (trunk && this.cat.y > trunk.y && Math.abs(this.cat.x - trunk.x) < 40) this.drawCat(ctx);
    if (this.def.kid) this.drawKidBody(ctx, this.def.kid, this.gx + this.def.kidX + this.bx);
    this.drawTsuppari(ctx);
  }

  // 家族の子ども：親より背が低いので、シャツのすそと半ズボンが見える
  drawKidBody(ctx, kid, x) {
    box(ctx, x - 20, KID_TOP - 30, 40, 22, kid.top);
    box(ctx, x - 18, KID_TOP - 12, 36, 14, kid.bottom);
    ctx.fillStyle = shade(kid.bottom, -0.25);
    ctx.fillRect(E(x) - 2, KID_TOP - 6, 2, 8);
  }

  drawRing(ctx, L) {
    const N = 16;
    const rad = L.base.r + 14;
    const frac = Math.abs(L.acc) / TAU;
    const lit = Math.floor(frac * N);
    const sgn = L.acc < 0 ? -1 : 1;
    for (let i = 0; i < N; i++) {
      const a = (L.a0 ?? -Math.PI / 2) + ((i + 0.5) / N) * TAU * sgn; // 回り始めた所から、回った向きに光る
      const x = Math.round(L.x + Math.cos(a) * rad);
      const y = Math.round(L.y + Math.sin(a) * rad);
      if (L.laps > 0) ctx.fillStyle = i < lit ? UI.orange : UI.pink;
      else ctx.fillStyle = i < lit ? UI.orange : 'rgba(58,42,32,0.55)';
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  drawCat(ctx) {
    const p = this.cat.drawPos(this.game.alpha);
    let img = this.cat.sprite();
    const Z = BAL.ring.zoom;
    let x = Math.round(p.x);
    let y = Math.round(p.y);
    // ゴロニャン：横むきを 90度ずつ たおして あおむけ（おなかを 見せて 足を ぱたぱた）→ もどる（コマ切り替え）
    if (this.goroT > 0) {
      const k = 1 - this.goroT / 0.9;
      const step = k < 0.12 || k > 0.88 ? 1 : 2;
      const g = SPR.cat.right[step === 2 ? 1 + (Math.floor(this.t * 8) % 2) : 0];
      ctx.fillStyle = 'rgba(40,30,20,0.28)';
      ctx.fillRect(x - 12, y - 2, 24, 4);
      ctx.save();
      ctx.translate(x, y - (g.height * Z) / 2);
      ctx.rotate((Math.PI / 2) * step);
      ctx.drawImage(g, -(g.width * Z) / 2, -(g.height * Z) / 2, g.width * Z, g.height * Z);
      ctx.restore();
      return;
    }
    // 必殺技：たたく たびに 足の ほうへ とびこんで もどる（BAL.punch.hitAt の あと 0.12秒）。その あいだは 前足を 上げた コマ（SPR.catPunch。足の ほうを 向く）
    const S = this.special;
    if (S) {
      const k = BAL.punch.hitAt.map((a) => (S.t - a) / 0.12).find((u) => u >= 0 && u <= 1);
      if (k !== undefined) {
        const dx = S.L.x - p.x;
        const dy = S.L.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        img = SPR.catPunch?.[dir] ?? img;
        const reach = Math.max(0, Math.min(12, d - S.L.base.r - 6)) * Math.sin(k * Math.PI);
        x += Math.round((dx / d) * reach / 2) * 2;
        y += Math.round((dy / d) * reach / 2) * 2;
      }
    }
    // おやぶんの 足ぶみの 輪に かかっている間は、足もとの 影が 赤く ちかちか（あぶない！）
    const D = this.dohyo;
    const danger = (this.big?.state === 'up' && this.inBig(this.big.leg))
      || (D?.shiko.state === 'up' && this.inShiko(D.shiko.leg))
      || (D?.tsu?.state === 'warn' && this.inTsuppari());
    ctx.fillStyle = danger ? (Math.floor(this.t * 10) % 2 ? 'rgba(224,48,48,0.85)' : 'rgba(224,48,48,0.45)') : 'rgba(40,30,20,0.28)';
    ctx.fillRect(x - 12, y - 2, 24, 4);
    ctx.fillRect(x - 8, y - 4, 16, 8);
    if (this.stun > 0) {
      x += Math.floor(this.t * 30) % 2 ? 1 : -1;
      if (Math.floor(this.t * 12) % 2) ctx.globalAlpha = 0.6;
    }
    const w = img.width * Z; // よこ向きの パンチの コマは はばが ひろい（まん中を そろえる）
    const h = img.height * Z;
    ctx.drawImage(img, x - w / 2, y - h, w, h);
    ctx.globalAlpha = 1;
  }

  drawHud(ctx) {
    const W = screen.W;
    const H = screen.H;
    // 名前とメロメロゲージ
    const dur = this.def.durability;
    const pw = Math.max(textWidth(this.def.name, 'small') + 12, dur * 9 + 12);
    panel(ctx, 4, 4, pw, 26, UI.cream);
    drawText(ctx, this.def.name, 10, 7, { font: 'small', color: UI.ink });
    for (let i = 0; i < dur; i++) {
      const f = Math.max(0, Math.min(1, this.gauge - i));
      const x = 10 + i * 9;
      const y = 18;
      if (i >= this.gaugeCap) ctx.globalAlpha = 0.3; // サクヤヒメ：ゴロニャンを 見せるまで ここから 先は たまらない（うすく）
      ctx.drawImage(SPR.heartEmpty, x, y);
      ctx.globalAlpha = 1;
      if (f >= 1) ctx.drawImage(SPR.heart, x, y);
      else if (f >= 0.5) ctx.drawImage(SPR.heart, 0, 0, 4, 6, x, y, 4, 6);
    }

    this.play.drawCounters(ctx, W - 28, 4, true);
    this.play.drawStatus(ctx, W - 4, 22, true);
    if (this.mult > 1) drawText(ctx, tr('ring.scratchMult', { n: this.mult }), 8, 33, { font: 'small', color: UI.orangeD, outline: UI.white });
    this.play.drawTimer(ctx);
    this.pauseBtn.draw(ctx, { pressed: this.pauseBtn.isHeld() });

    if (this.play.tutorial && (this.phase === 'play' || this.phase === 'in')) {
      // チュートリアル：ズームインしたら、てらまりんぐのやり方を上に出しつづける
      drawHowTo(ctx, tr('tutorial.howToRing'), 44);
    } else if (this.phase === 'play' && this.pt < 3.5) {
      drawText(ctx, tr('ring.hint1'), W / 2, H - 22, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
      drawText(ctx, tr(this.play.boss?.practice ? 'renshu.hint' : this.dohyo ? 'yokozuna.hint' : this.sakura ? 'sakuya.hint' : 'ring.hint2'), W / 2, H - 12, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
    } else if (this.phase === 'play' && this.pt < 7 && this.legs.length > 1) { // 輪が 1つだけの 相手（ハシビロコウ）は「あいだ」が ない
      drawText(ctx, tr('ring.hint3', { n: BAL.ring.passTp }), W / 2, H - 12, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
    }
    // メロメロにできたときだけ（時間切れ・お水切れ・途中でやめたときは出さない）
    if (this.result === 'win') {
      const bob = Math.round(Math.sin(this.pt * 8) * 1);
      // ベンチなど（ランドマーク）は、すりすりして においを付ける＝マーキング
      drawText(ctx, this.def.winText, W / 2, 40 + bob, { scale: 2, color: UI.pink, outline: UI.ink, align: 'center' });
    }
    // てらまるパンチ（おぼえたら 右下に ボタン）
    if (this.play.punchOn() && this.phase === 'play') this.drawPunchBtn(ctx);
    if (this.sakura && this.play.goronyanOn() && this.phase === 'play') this.drawGoroBtn(ctx);
    this.drawSpecial(ctx);
    drawSticks(ctx);
    // パンチの れんしゅう：やりかた
    if (this.play.boss?.practice && this.phase === 'play' && !this.special) this.play.boss.drawRingHelp(ctx);
    // よこづな戦：「てらまるパンチを おぼえた！」と セリフ
    if (this.dohyo || this.sakura) {
      this.play.boss?.drawBanner?.(ctx);
      if (this.phase === 'play') this.play.boss?.drawOverlay?.(ctx);
    }
  }
}
