// クレーンゲーム（あきはばら 3-3。2026-12-20 ユーザー）
// ゲームセンターの 前の クレーンゲーム（地図の craneGame）に てらまるが ふれると、この 画面が 上に かさなる（時間は 止まる）。
// アームが 左右に 動いて いるので、けってい・タップで おろす。景品の まん中に 近いほど つかめる（BAL.crane）。
// つかめたら 左の とりだし口まで はこんで おとす → とれた 景品は play.onCraneEnd（ぬいぐるみは おとしもの・おかしは ご飯）。
// 1だいで 1回だけ（play.checkCrane）。
// 絵は かり（ヴィジュアル班）：半分の こまかさの キャンバスに かいて 2倍に する（ドットの 大きさを そろえる）

import { screen, makeCanvas } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { audio } from '../core/audio.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { BAL } from '../data/balance.js';
import { Effects, PopText } from '../game/effects.js';
import { tr } from '../i18n/index.js';

const PW = 240; // 枠の 大きさ（画面の ドット）
const PH = 124;
const W = PW / 2; // かく キャンバス（半分の こまかさ）
const H = PH / 2;
const RAIL = 14; // アームの レールの 高さ（上は 見出しの ぶん あける）
const FLOOR = 54; // 景品の 下の はし
const TOP = 17; // アームの いちばん 上
const LOW = FLOOR - 9; // アームが いちばん 下に おりた とき
const CHUTE = 14; // とりだし口の まん中
const WALL = 26; // とりだし口の しきり
const X0 = 36; // アームが 動く はんい
const X1 = 110;

// 景品：ねこの ぬいぐるみ（おとしもの）と おかしの はこ（ご飯）
const PRIZES = [
  { id: 'nuigurumi', w: 10, h: 9 },
  { id: 'okashi', w: 10, h: 7 },
];

export class CraneScene {
  constructor(game, play, machine) {
    this.game = game;
    this.play = play;
    this.machine = machine;
    this.overlay = true;
    this.phase = 'in'; // in | play | out
    this.pt = 0;
    this.fx = new Effects();
    // アーム：move（左右）→ down → grab → up → carry（とりだし口へ）→ drop / miss
    this.arm = { x: X0, y: TOP, dir: 1, state: 'move', t: 0, open: 1, held: null, slip: false };
    // 景品は 5こ。ならびは ばらばら
    this.prizes = [44, 59, 74, 89, 104].map((x) => {
      const p = PRIZES[Math.random() < 0.6 ? 0 : 1];
      return { ...p, x: x + Math.round((Math.random() - 0.5) * 4), y: FLOOR, vy: 0 };
    });
    this.result = null; // とれた 景品の id（とれなければ null）
    this.canvas = makeCanvas(W, H);
  }

  enter() { input.releaseAll(); }

  get box() {
    return { x: Math.round((screen.W - PW) / 2), y: Math.round((screen.H - PH) / 2) + 8 };
  }

  update(dt) {
    this.pt += dt;
    this.fx.update(dt);
    if (this.phase === 'in') {
      if (this.pt >= 0.45) { this.phase = 'play'; this.pt = 0; }
      return;
    }
    if (this.phase === 'out') {
      const skip = input.hit(KEY.confirm) || input.fresh().length;
      for (const p of input.fresh()) p.role = 'none';
      if (this.pt >= 1.8 || (skip && this.pt > 0.6)) this.finish();
      return;
    }
    this.updateArm(dt);
  }

  updateArm(dt) {
    const C = BAL.crane;
    const a = this.arm;
    a.t += dt;
    const press = input.hit(KEY.confirm) || input.fresh().length > 0;
    for (const p of input.fresh()) p.role = 'none';
    if (a.state === 'move') {
      a.x += a.dir * (C.move / 2) * dt;
      if (a.x > X1) { a.x = X1; a.dir = -1; }
      if (a.x < X0) { a.x = X0; a.dir = 1; }
      if (press || a.t > C.wait) this.setArm('down');
    } else if (a.state === 'down') {
      a.y = TOP + (LOW - TOP) * Math.min(1, a.t / C.down);
      if (a.t >= C.down) this.setArm('grab');
    } else if (a.state === 'grab') {
      a.open = Math.max(0, 1 - a.t / 0.3);
      if (a.t >= 0.3) this.grab();
    } else if (a.state === 'up') {
      a.y = LOW - (LOW - TOP) * Math.min(1, a.t / C.down);
      // はしを つかんだ ときは、とちゅうで すべり おちる
      if (a.held && a.slip && a.t > C.down * 0.55) {
        a.held.vy = 0;
        a.held = null;
        a.open = 1;
        audio.sfx('no');
        this.say(tr('crane.oshii'), UI.ink);
      }
      if (a.held) a.held.y = a.y + 12; // つめの あいだに ぶらさがる
      if (a.t >= C.down) {
        if (a.held) this.setArm('carry');
        else this.end(null);
      }
    } else if (a.state === 'carry') {
      a.x = Math.max(CHUTE, a.x - (C.move / 2) * dt);
      a.held.x = a.x;
      if (a.x <= CHUTE) this.setArm('drop');
    } else if (a.state === 'drop') {
      a.open = Math.min(1, a.t / 0.2);
      if (a.held && a.t > 0.2) {
        this.dropped = a.held;
        a.held = null;
      }
      if (a.t >= 0.8) this.end(this.dropped.id);
    }
    // おちる 景品
    for (const p of this.prizes) {
      if (p === a.held) continue;
      const floor = p.x < WALL ? H + 12 : FLOOR;
      if (p.y < floor) {
        p.vy += 160 * dt;
        p.y = Math.min(floor, p.y + p.vy * dt);
      }
    }
  }

  setArm(s) {
    this.arm.state = s;
    this.arm.t = 0;
    if (s === 'down') audio.sfx('tick');
  }

  // つかむ：アームの 真下に いちばん 近い 景品。まん中ほど よく つかめる
  grab() {
    const C = BAL.crane;
    const a = this.arm;
    let best = null;
    for (const p of this.prizes) if (!best || Math.abs(p.x - a.x) < Math.abs(best.x - a.x)) best = p;
    const d = best ? Math.abs(best.x - a.x) * 2 : Infinity; // 画面の ドットで
    if (d <= C.reach) {
      a.held = best;
      a.slip = Math.random() > (d <= C.sure ? C.sureP : C.edgeP);
      audio.sfx('poke');
    }
    this.setArm('up');
  }

  end(id) {
    this.result = id;
    if (id) {
      this.prizes = this.prizes.filter((p) => p !== this.dropped);
      audio.sfx('win');
      this.say(tr('crane.get', { name: id === 'nuigurumi' ? tr('find.nuigurumi') : tr('item.okashi') }), UI.pink);
    } else {
      audio.sfx('lose');
      if (!this.arm.slip) this.say(tr('crane.miss'), UI.ink);
    }
    this.phase = 'out';
    this.pt = 0;
  }

  say(text, color) {
    const b = this.box;
    this.fx.add(new PopText(b.x + PW / 2, b.y + 40, text, color, 1.6));
  }

  finish() {
    this.game.scenes.pop();
    this.play.onCraneEnd(this.result, this.machine);
  }

  // ---- 描画 ----

  draw(ctx) {
    const k = this.phase === 'in' ? Math.min(1, this.pt / 0.3) : 1;
    ctx.fillStyle = `rgba(20,12,8,${0.45 * k})`;
    ctx.fillRect(0, 0, screen.W, screen.H);
    const b = this.box;
    const grow = this.phase === 'in' ? Math.round((1 - k) * 30) : 0;
    this.drawMachine();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x + grow * 2, b.y + grow, PW - grow * 4, PH - grow * 2);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.canvas[0], b.x, b.y, PW, PH);
    ctx.restore();
    // 枠
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x - 1 + grow * 2, b.y - 1 + grow, PW + 2 - grow * 4, PH + 2 - grow * 2);
    ctx.strokeStyle = UI.white;
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x - 2.5 + grow * 2, b.y - 2.5 + grow, PW + 5 - grow * 4, PH + 5 - grow * 2);
    if (this.phase === 'in') return;
    drawText(ctx, tr('crane.title'), screen.W / 2, b.y + 3, { font: 'small', scale: 2, color: UI.orangeD, outline: UI.white, align: 'center' });
    if (this.phase === 'play' && this.arm.state === 'move') {
      const msg = input.lastDevice === 'keyboard' ? tr('crane.hintKey') : tr('crane.hintTouch');
      drawText(ctx, msg, screen.W / 2, b.y + PH + 6, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
    }
    this.fx.draw(ctx);
  }

  // 半分の こまかさで かく（かり の 絵）
  drawMachine() {
    const [, x] = this.canvas;
    const R = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(px), Math.round(py), w, h); };
    // 台の わく
    R(0, 0, W, H, '#e04a6a');
    R(2, 2, W - 4, H - 4, '#f080a0');
    // ガラスの 中
    R(4, 4, W - 8, H - 8, '#3a3050');
    R(5, 5, W - 10, H - 10, '#4a4068');
    // 床
    R(5, FLOOR, W - 10, H - FLOOR - 5, '#5a5080');
    // とりだし口（左）：しきりと 黒い あな
    R(5, FLOOR, WALL - 6, H - FLOOR - 5, '#1a1424');
    R(WALL - 1, FLOOR - 10, 2, H - FLOOR + 5, '#c8c8d8');
    // ガラスの ひかり
    R(8, RAIL + 3, 1, 10, '#8a80b0');
    R(10, RAIL + 3, 1, 5, '#8a80b0');
    // レール
    R(5, RAIL - 2, W - 10, 2, '#9a9aa8');
    // 景品
    for (const p of this.prizes) this.drawPrize(x, R, p);
    // アーム
    const a = this.arm;
    const ax = Math.round(a.x);
    R(ax - 3, RAIL - 3, 6, 3, '#d8d8e0'); // レールの 上の 台
    R(ax, RAIL, 1, Math.max(1, Math.round(a.y) - RAIL), '#c8c8d0'); // ワイヤー
    const ay = Math.round(a.y);
    R(ax - 3, ay, 7, 3, '#e8c040'); // アームの 頭
    const s = Math.round(2 + a.open * 3); // つめの ひらき
    R(ax - s, ay + 3, 1, 5, '#d8d8e0');
    R(ax + s, ay + 3, 1, 5, '#d8d8e0');
    R(ax - s, ay + 7, 2, 1, '#d8d8e0');
    R(ax + s - 1, ay + 7, 2, 1, '#d8d8e0');
  }

  drawPrize(x, R, p) {
    const px = Math.round(p.x - p.w / 2);
    const py = Math.round(p.y - p.h);
    const img = p.id === 'nuigurumi' ? SPR.finds?.nuigurumi : SPR.food?.okashi;
    if (img) { x.drawImage(img, Math.round(p.x - img.width / 2), Math.round(p.y - img.height)); return; }
    if (p.id === 'nuigurumi') {
      // ねこの ぬいぐるみ（かり）：白い 顔に 茶と 黒の もよう
      R(px, py + 2, p.w, p.h - 2, '#f6f2ea');
      R(px, py, 3, 3, '#e8a040');
      R(px + p.w - 3, py, 3, 3, '#2a2420');
      R(px + 2, py + 4, 1, 1, '#2a2420');
      R(px + p.w - 3, py + 4, 1, 1, '#2a2420');
    } else {
      R(px, py, p.w, p.h, '#e04a4a');
      R(px + 1, py + 2, p.w - 2, 2, '#f8d040');
    }
  }
}
