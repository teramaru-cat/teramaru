// かいぬしさんの さがしもの（よるの はんかがい〜。仕様書 §10）
// よるの 街に 出てきた てらまるを、かいぬしさん（ownerA・ownerB）が 懐中電灯で さがして 歩いている。
// ライトの 光の 輪に 入ると「みつけた！」→ おうちに つれて かえられて おしまい（一発アウト）。
// てらまるが 光の 輪の すぐ そばに いると「ん？」と 立ち止まって、そっちへ ライトを むける（にげる ひまは ある）。
// 動けるのは 時間が 進んでいる間だけ（水飲み・爪とぎ・トイレの 動きの間は かたまる。ねこずきの人と 同じ）。
// てらまりんぐ・おねだり・トイレフィーバーの 相手には ならない。人数は areas.js の rules.owners、数値は BAL.owners。

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';
import { TARGETS } from '../data/targets.js';

const FOOT_W = 10;
const FOOT_H = 4;
const LOOKS = ['ownerA', 'ownerB'];

class Owner {
  constructor(x, y, id) {
    this.id = id;
    this.def = TARGETS[id];
    this.x = x;
    this.y = y;
    this.t = Math.random() * 10;
    this.state = 'walk'; // walk（さがして 歩く）| huh（ん？ 立ち止まって 見る）| found（みつけた）
    const a = Math.random() * Math.PI * 2;
    this.dx = Math.cos(a); // ライトの 向き（なめらかに まわる）
    this.dy = Math.sin(a);
    this.wx = this.dx; // 歩きたい 向き
    this.wy = this.dy;
    this.wtime = 0;
    this.moving = false;
    this.flip = this.dx < 0;
  }

  // ライトの 光の 輪の まん中
  light() {
    const C = BAL.owners;
    return { x: this.x + this.dx * C.ahead, y: this.y - 6 + this.dy * C.ahead * 0.8, r: C.lightR };
  }
}

export class Owners {
  constructor(play, spots, start) {
    this.play = play;
    const n = play.rules.owners ?? 0;
    const C = BAL.owners;
    this.list = [];
    const pool = spots.filter((s) => Math.hypot(s.x - start.x, s.y - start.y) > C.placeDist);
    for (let i = 0; i < n && pool.length; i++) {
      const far = pool.filter((s) => this.list.every((o) => Math.hypot(s.x - o.x, s.y - o.y) > C.placeDist));
      const from = far.length ? far : pool;
      const s = from[Math.floor(Math.random() * from.length)];
      this.list.push(new Owner(s.x, s.y, LOOKS[i % LOOKS.length]));
    }
  }

  // 時間が 進んでいる間だけ よぶ。みつかったら その かいぬしさんを 返す
  update(dt, cat, town) {
    const C = BAL.owners;
    for (const o of this.list) {
      o.t += dt;
      o.moving = false;
      const L = o.light();
      const dl = Math.hypot(cat.x - L.x, cat.y - 3 - L.y);
      const near = Math.hypot(cat.x - o.x, cat.y - o.y);
      // 光の 輪に 入った・すぐ となりに いる → みつけた
      if (dl < L.r || near < C.touch) {
        o.state = 'found';
        o.t = 0;
        this.turnTo(o, cat.x - o.x, cat.y - o.y, 1);
        return o;
      }
      if (o.state === 'walk' && dl < L.r + C.huhDist) {
        o.state = 'huh';
        o.t = 0;
        o.hx = cat.x; // あやしいと 思った ところ
        o.hy = cat.y;
        this.play.onOwnerHuh?.(o);
      }
      if (o.state === 'huh') {
        // 立ち止まって、あやしい ところへ ゆっくり ライトを むける
        this.turnTo(o, o.hx - o.x, o.hy - o.y, dt * C.huhTurn);
        if (o.t > C.huh) { o.state = 'walk'; o.wtime = 0; }
        continue;
      }
      // さがして 歩く：ときどき 向きを かえる。かべに ぶつかったら すぐ かえる
      o.wtime -= dt;
      if (o.wtime <= 0) {
        const a = Math.random() * Math.PI * 2;
        o.wx = Math.cos(a);
        o.wy = Math.sin(a);
        o.wtime = C.turnEvery * (0.6 + Math.random() * 0.8);
      }
      if (this.walk(o, o.wx, o.wy, C.speed * dt, town)) o.moving = true;
      else o.wtime = 0;
      this.turnTo(o, o.wx, o.wy, dt * 3);
    }
    return null;
  }

  // ライトの 向きを (vx, vy) へ k の 割合だけ まわす
  turnTo(o, vx, vy, k) {
    const d = Math.hypot(vx, vy) || 1;
    const ax = o.dx + (vx / d - o.dx) * Math.min(1, k);
    const ay = o.dy + (vy / d - o.dy) * Math.min(1, k);
    const n = Math.hypot(ax, ay) || 1;
    o.dx = ax / n;
    o.dy = ay / n;
    if (Math.abs(o.dx) > 0.2) o.flip = o.dx < 0;
  }

  walk(o, vx, vy, step, town) {
    const nx = o.x + vx * step;
    const ny = o.y + vy * step;
    if (town.blocked(nx, ny, FOOT_W, FOOT_H)) return false;
    o.x = nx;
    o.y = ny;
    return true;
  }

  // 夜の やみに あける 光（play の 夜の 描画が つかう）
  lights() {
    return this.list.map((o) => o.light());
  }

  things(ctx, cx, cy) {
    return this.list.map((o) => ({ y: o.y, draw: () => this.drawOne(ctx, o, cx, cy) }));
  }

  drawOne(ctx, o, cx, cy) {
    const fr = SPR.people[o.id];
    if (!fr) return;
    const img = o.moving ? fr[Math.floor(o.t * 5) % 2] : fr[0];
    const x = Math.round(o.x) - cx;
    const y = Math.round(o.y) - cy;
    const hw = Math.floor(img.width / 2);
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(x - 5, y - 1, 10, 2);
    if (o.flip) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -hw, y - img.height + 1);
      ctx.restore();
    } else {
      ctx.drawImage(img, x - hw, y - img.height + 1);
    }
    // 懐中電灯（手もとの 黄色い 点）
    ctx.fillStyle = '#2a1d17';
    ctx.fillRect(x + Math.round(o.dx * 7) - 2, y - 14 + Math.round(o.dy * 3) - 1, 4, 3);
    ctx.fillStyle = '#f8e070';
    ctx.fillRect(x + Math.round(o.dx * 7) - 1, y - 14 + Math.round(o.dy * 3), 2, 1);
  }
}
