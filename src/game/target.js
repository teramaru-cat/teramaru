// 街にいるターゲット（人など）と、出現・補充

import { TARGETS } from '../data/targets.js';
import { STAGES } from '../data/areas.js';
import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';
import { TILE } from './town.js';
import { makeSuitcase } from '../art/people.js';

const suitcases = new Map(); // スーツケースの絵（色ごとに1回だけ作る）
const suitcaseImg = (col) => { if (!suitcases.has(col)) suitcases.set(col, makeSuitcase(col)); return suitcases.get(col); };

const FOOT_W = 10;
const FOOT_H = 4;

// おやぶん戦：ふつうの 人は おやぶんの まわり（地図の crowdOut の だ円）には 入らない
function inCrowdOut(town, x, y) {
  const z = town.stage.crowdOut;
  if (!z) return false;
  const o = town.stage.oyabun;
  return ((x - o.x) / z.rx) ** 2 + ((y - o.y) / z.ry) ** 2 < 1;
}

// その 場所に 立てるか：ぶつからない・おやぶんの まわりでない・さく（うえのの 動物園）の 決まり。
// さくの 動物（pen）は その さくの 中だけ、ほかの 人は どの さくにも 入らない
function canStand(t, town, x, y) {
  if (town.blocked(x, y, FOOT_W, FOOT_H) || inCrowdOut(town, x, y)) return false;
  if (!town.pens.length) return true;
  const hw = FOOT_W / 2 + 1;
  if (t.pen) return inPenWhole(t, x, y);
  return !town.pens.some((p) => x + hw > p.x0 && x - hw < p.x1 && y > p.y0 && y - FOOT_H < p.y1);
}

// さくの 動物は 絵 ぜんぶ（はば・頭の 先まで）が さくの 内がわに おさまる ところだけ（2026-12-16 ユーザー）。
// F は さくの あつさ（town.js の makePens）。上の 辺は 頭が さくの 根もとより 下に くる（絵が 上へ はみ出さない）
const PEN_F = 4;
function penBox(t) {
  const img = SPR.people[t.id]?.[0];
  return { hw: Math.max(FOOT_W / 2 + 1, Math.ceil((img?.width ?? 0) / 2)), ht: Math.max(FOOT_H, (img?.height ?? 0) + 1) };
}
function inPenWhole(t, x, y) {
  const p = t.pen;
  const { hw, ht } = penBox(t);
  return x - hw >= p.x0 + PEN_F && x + hw <= p.x1 - PEN_F && y - ht >= p.y0 + PEN_F && y <= p.y1 - PEN_F - 1;
}

export class Target {
  constructor(id, x, y) {
    this.id = id;
    this.def = TARGETS[id];
    this.x = x;
    this.y = y; // 足元
    this.cooldown = 0; // >0 のあいだは近づいても始まらない（途中でやめたあと）
    this.state = 'idle'; // idle | leaving | gone | sat（おやぶん戦の こぶん：メロメロで すわりこんだ）
    this.t = Math.random() * 10;
    this.leaveT = 0;
    this.wdir = { x: 0, y: 0 };
    this.wtime = 0;
    this.moving = false;
    this.flip = Math.random() < 0.5;
    this.charmed = false; // チュートリアルの飼い主：メロメロのまま、その場でハートを出す
  }

  update(dt, town) {
    this.t += dt;
    if (this.cooldown > 0) this.cooldown -= dt;
    this.moving = false;
    // おやぶん戦の おやぶん・こぶん：うごきは game/oyabun.js が きめる（walking）
    if (this.driven) { this.moving = !!this.walking; return; }
    // てらまるボイスで よばれた：てらまるの ところへ 歩いてくる（とどくと てらまりんぐが はじまる）
    if (this.callT > 0 && this.state === 'idle' && !this.held) {
      this.callT -= dt;
      const c = this.callTo;
      const dx = c.x - this.x;
      const dy = c.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 4) {
        const st = Math.min(d, BAL.voice.speed * dt);
        const nx = this.x + (dx / d) * st;
        const ny = this.y + (dy / d) * st;
        if (canStand(this, town, nx, ny)) { this.x = nx; this.y = ny; this.moving = true; }
        else if (canStand(this, town, nx, this.y)) { this.x = nx; this.moving = true; }
        else if (canStand(this, town, this.x, ny)) { this.y = ny; this.moving = true; }
        if (Math.abs(dx) > 1) this.flip = dx < 0;
      }
      return;
    }
    if (this.state === 'leaving') {
      // てらまりんぐされて満足して去っていく
      this.leaveT += dt;
      this.moving = true;
      const nx = this.x + this.wdir.x * 28 * dt;
      const ny = this.y + this.wdir.y * 28 * dt;
      if (canStand(this, town, nx, ny)) { this.x = nx; this.y = ny; }
      if (this.leaveT > 1.6) this.state = 'gone';
      return;
    }
    const sp = this.charmed || this.bossHold ? 0 : this.def.wander ?? 0; // ボスねこに てらまりんぐされている間は止まる
    if (sp > 0) {
      this.wtime -= dt;
      if (this.wtime <= 0) {
        const a = Math.random() * Math.PI * 2;
        const go = Math.random() < 0.7;
        this.wdir = go ? { x: Math.cos(a), y: Math.sin(a) } : { x: 0, y: 0 };
        this.wtime = 1 + Math.random() * 1.5;
      }
      if (this.wdir.x || this.wdir.y) {
        const nx = this.x + this.wdir.x * sp * dt;
        const ny = this.y + this.wdir.y * sp * dt;
        if (canStand(this, town, nx, ny)) {
          this.x = nx;
          this.y = ny;
          this.moving = true;
          if (Math.abs(this.wdir.x) > 0.3) this.flip = this.wdir.x < 0;
        } else {
          this.wtime = 0;
        }
      }
    }
  }

  leave(fromX, fromY) {
    // ランドマーク（ベンチなど）は去らずに、しばらく休むだけ
    if (this.def.once) { this.done = true; return; } // 1回 メロメロに したら おわり（あさくさの 風神・雷神。その場に のこる）
    if (!this.def.leaves) { this.cooldown = BAL.town.landmarkRest; return; }
    this.state = 'leaving';
    this.leaveT = 0;
    const dx = this.x - fromX;
    const dy = this.y - fromY;
    const d = Math.hypot(dx, dy) || 1;
    this.wdir = { x: dx / d, y: dy / d };
  }

  canRing() { return this.state === 'idle' && this.cooldown <= 0 && !this.charmed && !this.bossHold && !this.revealed && !this.busy && !this.done; } // revealed：マネキンと わかった。busy：人力車を ひいて 走って いる（game/asakusa.js）

  sprite() {
    const fr = SPR.people[this.id];
    if (this.state === 'sat') return fr[3] ?? fr[2] ?? fr[0]; // メロメロで すわりこんだ（こぶこぶこぶん）
    if (this.rest) return fr[2] ?? fr[0]; // メロメロで 人力車を おろして 休む（あさくさの 車夫さん。game/asakusa.js）
    if (this.serveT > 0) return fr[2] ?? fr[0]; // カメラを かまえる（あさくさの 観光客）も この コマ。しゃがんで 紙コップを おく（デパートの 水うり。game/mizuuri.js）
    return this.moving ? fr[Math.floor(this.t * 6) % 2] : fr[0];
  }

  draw(ctx, cx, cy) {
    const img = this.sprite();
    const x = Math.round(this.x) - cx;
    const y = Math.round(this.y) - cy;
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    const hw = Math.floor(img.width / 2);
    ctx.fillRect(x - hw + 1, y - 1, img.width - 2, 2);
    const a = this.state === 'leaving' ? Math.max(0, 1 - this.leaveT / 1.6) : this.cooldown > 0 && !this.charmed ? 0.55 : 1;
    ctx.globalAlpha = a;
    const bob = !this.moving && this.def.motion !== 'still' && Math.floor(this.t * 3) % 2 ? 1 : 0;
    if (this.def.owner) this.drawOwner(ctx, x, y, hw, img);
    if (this.def.kid) this.drawKid(ctx, x, y, hw);
    if (this.def.look.suitcase) this.drawSuitcase(ctx, x, y, hw);
    if (this.flip) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -hw, y - img.height + 1 + bob);
      ctx.restore();
    } else {
      ctx.drawImage(img, x - hw, y - img.height + 1 + bob);
    }
    ctx.globalAlpha = 1;
    if (this.charmed) {
      // メロメロ：頭の上でハートがぴょこぴょこ
      const hb = Math.floor(this.t * 3) % 2;
      ctx.drawImage(SPR.heart, x - 3, y - img.height - 8 - hb);
    }
  }

  // りょこうの人：うしろに スーツケースを 引いて歩く（向いている方の 反対がわ）。持ち手を 手で 持つ
  // 人の 絵の 手は 向かって左が 列2（反転すると 右が 列11）、足元から 8ドット上 → 持ち手の 上の 行と そろう
  drawSuitcase(ctx, x, y, hw) {
    const img = suitcaseImg(this.def.look.suitcase);
    const dir = this.flip ? -1 : 1;
    const hand = dir > 0 ? x - hw + 2 : x - hw + 11;
    const left = dir > 0 ? hand - 1 - img.grip.right : hand + 1 - img.grip.left;
    const bump = this.moving && Math.floor(this.t * 8) % 2 ? 1 : 0; // ころころ
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(left + 1, y - 1, img.width - 2, 2);
    ctx.drawImage(img, left, y - img.height + 1 - bump);
  }

  // 家族の子ども：親のとなり（向いている方）で、手をつないで歩く
  drawKid(ctx, x, y, hw) {
    const fr = SPR.kids[this.id];
    const k = this.moving ? fr[(Math.floor(this.t * 6) + 1) % 2] : fr[0];
    const dir = this.flip ? -1 : 1;
    const kx = x + dir * (hw + 3);
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(kx - 5, y - 1, 10, 2);
    if (this.flip) {
      ctx.save();
      ctx.translate(kx, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(k, -7, y - k.height + 1);
      ctx.restore();
    } else {
      ctx.drawImage(k, kx - 7, y - k.height + 1);
    }
    // つないだ手
    ctx.fillStyle = this.def.look.skin;
    ctx.fillRect(Math.min(x, kx) + hw - 2, y - 9, 4, 1);
  }

  // 犬の飼い主：犬のうしろを歩いて、リードで首輪とつながる
  drawOwner(ctx, x, y, hw, img) {
    const fr = SPR.owners[this.id];
    const o = this.moving ? fr[Math.floor(this.t * 6) % 2] : fr[0];
    const dir = this.flip ? -1 : 1; // 犬の向いている方
    const ox = x - dir * (hw + 6);
    const oy = y - 2;
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(ox - 5, oy - 1, 10, 2);
    if (this.flip) {
      ctx.save();
      ctx.translate(ox, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(o, -7, oy - o.height + 1);
      ctx.restore();
    } else {
      ctx.drawImage(o, ox - 7, oy - o.height + 1);
    }
    // リード：飼い主の手 → 犬の首輪（1ドットの線）
    const hx = ox + dir * 5;
    const hy = oy - 9;
    const cxr = x + dir * (12 - hw);
    const cyr = y - img.height + 8;
    const n = Math.max(Math.abs(cxr - hx), Math.abs(cyr - hy));
    ctx.fillStyle = '#c03030';
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const sag = Math.round(Math.sin(k * Math.PI) * 2); // 少したるませる
      ctx.fillRect(Math.round(hx + (cxr - hx) * k), Math.round(hy + (cyr - hy) * k) + sag, 1, 1);
    }
  }
}

// さくの 動物を、地図の 場所に いちばん 近くて 絵 ぜんぶが さくに おさまる ところへ（木や 池に かさならない）
function placeInPen(t, town) {
  if (canStand(t, town, t.x, t.y)) return;
  const p = t.pen;
  let best = null;
  for (let y = p.y0; y <= p.y1; y += 2) {
    for (let x = p.x0; x <= p.x1; x += 2) {
      const d = Math.hypot(x - t.x, y - t.y);
      if ((!best || d < best.d) && canStand(t, town, x, y)) best = { x, y, d };
    }
  }
  if (best) { t.x = best.x; t.y = best.y; }
}

// ターゲットの出し入れ
export class Spawner {
  constructor(town, stageId) {
    this.town = town;
    // 出てくるターゲットと人数は、ステージの表（areas.js）の targets
    this.quota = Object.fromEntries(Object.entries(STAGES[stageId].targets).filter(([id]) => SPR.people[id] && !TARGETS[id].fixed));
    this.ids = Object.keys(this.quota);
    // 決まった場所にずっといるターゲット（ベンチなど）
    // pen：その 動物の さく（うえのの 動物園。地図の pens の id）。絵が まだ ない 相手は 出さない
    this.fixed = (town.stage.fixedTargets ?? []).filter((f) => SPR.people[f.id]).map((f) => {
      const t = new Target(f.id, f.x, f.y);
      t.flip = false;
      if (f.pen) {
        t.pen = town.pens.find((p) => p.id === f.pen) ?? null;
        if (t.pen) placeInPen(t, town);
      }
      return t;
    });
    this.targets = [];
    this.waiting = 0; // 補充待ちの数
    this.timers = [];
    // 出られる場所：歩道・広場・小道・芝生で、ぶつからないところ
    this.spots = [];
    for (let r = 0; r < town.rows; r++) {
      for (let c = 0; c < town.cols; c++) {
        const g = town.grid[r][c];
        if (g !== 'S' && g !== 'P' && g !== 'G' && g !== 'Y' && g !== 'D' && g !== 'M') continue; // Y：雪 D：すな（すなはま） M：デパートの 床
        const x = c * TILE + TILE / 2;
        const y = r * TILE + TILE - 2;
        if (!town.blocked(x, y, FOOT_W + 4, FOOT_H + 4) && !inCrowdOut(town, x, y) && !town.penAt(x, y)) this.spots.push({ x, y }); // さくの 中には 出ない
      }
    }
    // お店の人（targets.js の shop）は、その看板の お店の 前（すぐ下の 1マス）に 出る。
    // 建物に stalls が あれば、はばを その数で 等分して、左から じゅんに それぞれの shop の 前（海の家：看板は うみのいえ、左と 右で 別の お店）
    this.shopSpots = {};
    for (const b of town.stage.buildings) {
      // 横を むいた お店（あさくさの なかみせ face: east | west）：店先の 横の 1マス（参道の はし）
      if (b.sign && (b.face === 'east' || b.face === 'west')) {
        const x = b.face === 'east' ? (b.c + b.w) * TILE + TILE / 2 : b.c * TILE - TILE / 2;
        (this.shopSpots[b.sign] ??= []).push({ x, y: (b.r + b.h) * TILE - 4 });
        continue;
      }
      const y0 = (b.r + b.h) * TILE;
      const parts = b.stalls ?? (b.sign ? [{ shop: b.sign }] : []);
      parts.forEach((p, i) => {
        const x0 = (b.c + (b.w * i) / parts.length) * TILE;
        const x1 = (b.c + (b.w * (i + 1)) / parts.length) * TILE;
        const near = this.spots.filter((s) => s.y > y0 && s.y < y0 + TILE && s.x > x0 && s.x < x1);
        (this.shopSpots[p.shop] ??= []).push(...near);
      });
    }
    // 屋台（小物の yataiRamen・yataiOden など）も その 名前の お店に なる（yataiOden → oden）。屋台の 前（下）の 近く
    for (const p of town.props) {
      const m = /^yatai(\w+)$/.exec(p.type);
      if (!m) continue;
      const near = this.spots.filter((s) => s.y > p.y && s.y < p.y + TILE * 1.5 && Math.abs(s.x - p.x) < TILE * 1.5);
      (this.shopSpots[m[1].toLowerCase()] ??= []).push(...near);
    }
  }

  fill(cat) {
    for (const t of this.fixed) if (!this.targets.includes(t)) this.targets.push(t);
    const total = Object.values(this.quota).reduce((a, b) => a + b, 0);
    while (this.roaming() + this.timers.length < total) {
      const t = this.spawn(cat, true);
      if (!t) break;
    }
    // 置き場所が なくて 出られなかった 人は、すこし あとで 出る
    while (this.roaming() + this.timers.length < total) this.timers.push(1 + Math.random() * 2);
  }

  roaming() { return this.targets.filter((t) => !t.def.fixed).length; }

  spawn(cat, initial = false) {
    // 決まった人数より少ない種類を優先（足りない割合が大きいものから。同じなら ばらばらに）。
    // その人の 置き場所が ない（お店の 前が うまっている など）ときは、つぎの 種類を ためす
    const counts = Object.fromEntries(this.ids.map((id) => [id, 0]));
    for (const t of this.targets) if (t.id in counts) counts[t.id] += 1;
    const lack = (id) => counts[id] / this.quota[id];
    const order = this.ids.map((id) => ({ id, k: lack(id), r: Math.random() })).filter((o) => o.k < 1)
      .sort((a, b) => a.k - b.k || a.r - b.r);
    for (const { id } of order) {
      const t = this.spawnOne(id, cat, initial);
      if (t) return t;
    }
    return null;
  }

  spawnOne(id, cat, initial) {
    const shop = TARGETS[id].shop;
    const spots = (shop && this.shopSpots[shop]?.length) ? this.shopSpots[shop] : this.spots;
    for (let tries = 0; tries < 40; tries++) {
      const s = spots[Math.floor(Math.random() * spots.length)];
      const dc = Math.hypot(s.x - cat.x, s.y - cat.y);
      if (dc < (initial ? 60 : 110)) continue;
      if (this.targets.some((t) => Math.hypot(t.x - s.x, t.y - s.y) < 56)) continue;
      const t = new Target(id, s.x + (shop ? 0 : (Math.random() - 0.5) * 6), s.y);
      this.targets.push(t);
      return t;
    }
    return null;
  }

  update(dt, cat) {
    for (const t of this.targets) t.update(dt, this.town);
    const before = this.targets.length;
    this.targets = this.targets.filter((t) => t.state !== 'gone');
    for (let i = this.targets.length; i < before; i++) this.timers.push(BAL.town.respawn);
    this.timers = this.timers.map((x) => x - dt);
    while (this.timers.length && this.timers[0] <= 0) {
      this.timers.shift();
      if (!this.spawn(cat)) this.timers.push(1); // 置き場所が なければ 1秒後に もう一度
    }
  }

  // てらまるが触れているターゲット
  touching(cat, skip = null) {
    let best = null;
    let bestD = BAL.town.touchDist;
    for (const t of this.targets) {
      if (!t.canRing() || skip?.(t)) continue;
      const d = Math.hypot(t.x - cat.x, (t.y - cat.y) * 1.4);
      if (d < bestD) { best = t; bestD = d; }
    }
    return best;
  }
}
