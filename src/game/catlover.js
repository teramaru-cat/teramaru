// ねこずきの人（まちなか〜。仕様書 §10）
// 時間の とちゅうで 街に やってきて、てらまるを 追いかける。つかまると その場で なでられて 動けない（時間は へる）。
// なでられると TP が 少し もらえるが、時間を とられるので 正味マイナス。にげきると あきらめて 帰る。
// てらまりんぐ・おねだりの 相手には ならない。出てくる回数は areas.js の rules.catlover、数値は BAL.catlover。

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';

const FOOT_W = 10;
const FOOT_H = 4;

const LOOKS = ['catlover', 'catloverC']; // 見た目は 2人（かわりばんこに 出てくる。targets.js）

class Lover {
  constructor(x, y, id) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.state = 'come'; // come（追いかける）| pet（なでている）| leave（帰る）| gone
    this.t = 0; // その状態になってからの秒数
    this.life = 0; // 出てきてからの秒数
    this.flip = false;
    this.moving = false;
    this.happy = false; // なでて まんぞく
    this.wx = 0; // 帰る向き
    this.wy = 0;
  }
}

export class CatLovers {
  constructor(play) {
    this.play = play;
    const n = play.rules.catlover ?? 0;
    const C = BAL.catlover;
    // のこり時間が この秒数に なったら 1人ずつ 出てくる
    this.schedule = C.appear.slice(0, n);
    this.list = [];
  }

  get active() { return this.list.find((l) => l.state === 'pet') ?? null; }

  // てらまるから はなれた 歩けるところ（画面の外くらい）から 出てくる
  spawn(cat, spots) {
    const C = BAL.catlover;
    const far = spots.filter((s) => { const d = Math.hypot(s.x - cat.x, s.y - cat.y); return d > C.spawnDist[0] && d < C.spawnDist[1]; });
    const pool = far.length ? far : spots;
    if (!pool.length) return null;
    const s = pool[Math.floor(Math.random() * pool.length)];
    this.count = (this.count ?? Math.floor(Math.random() * LOOKS.length)) + 1;
    const l = new Lover(s.x, s.y, LOOKS[this.count % LOOKS.length]);
    this.list.push(l);
    return l;
  }

  // 毎フレーム。canCatch：いま つかまえられるか（動けない動作中・フィーバー中は つかまらない）
  // つかまえたら その人を返す
  update(dt, cat, town, timeLeft, spots, canCatch) {
    const C = BAL.catlover;
    let caught = null;
    while (this.schedule.length && timeLeft <= this.schedule[0]) {
      this.schedule.shift();
      const l = this.spawn(cat, spots);
      if (l) this.play.onLoverAppear?.(l);
    }
    for (const l of this.list) {
      l.t += dt;
      l.life += dt;
      l.moving = false;
      if (l.state === 'come') {
        if (l.life > C.giveUp) { this.leave(l, cat, false); continue; }
        const dx = cat.x - l.x;
        const dy = cat.y - l.y;
        const d = Math.hypot(dx, dy);
        if (d < C.catchDist && canCatch) {
          l.state = 'pet';
          l.t = 0;
          // てらまるの となり（右か左）に しゃがむ
          const side = l.x < cat.x ? -1 : 1;
          l.x = cat.x + side * 11;
          l.y = cat.y + 1;
          l.flip = side > 0; // てらまるの方を向く
          caught = l;
          continue;
        }
        if (d > 1) this.walk(l, dx / d, dy / d, C.speed * dt, town);
      } else if (l.state === 'pet') {
        if (l.t >= C.pet) this.leave(l, cat, true);
      } else if (l.state === 'leave') {
        this.walk(l, l.wx, l.wy, C.speed * dt, town);
        if (l.t > 1.6) l.state = 'gone';
      }
    }
    this.list = this.list.filter((l) => l.state !== 'gone');
    return caught;
  }

  // かべに ぶつかったら、横・たてだけでも 進む
  walk(l, vx, vy, step, town) {
    const tries = [[vx, vy], [Math.sign(vx), 0], [0, Math.sign(vy)]];
    for (const [ax, ay] of tries) {
      if (!ax && !ay) continue;
      const nx = l.x + ax * step;
      const ny = l.y + ay * step;
      if (!town.blocked(nx, ny, FOOT_W, FOOT_H)) {
        l.x = nx;
        l.y = ny;
        l.moving = true;
        if (Math.abs(ax) > 0.2) l.flip = ax < 0;
        return;
      }
    }
  }

  leave(l, cat, happy) {
    l.state = 'leave';
    l.t = 0;
    l.happy = happy;
    const dx = l.x - cat.x;
    const dy = l.y - cat.y;
    const d = Math.hypot(dx, dy) || 1;
    l.wx = dx / d;
    l.wy = dy / d;
  }

  things(ctx, cx, cy) {
    return this.list.map((l) => ({ y: l.y, draw: () => this.drawOne(ctx, l, cx, cy) }));
  }

  drawOne(ctx, l, cx, cy) {
    const fr = SPR.people[l.id];
    if (!fr) return;
    const img = l.state === 'pet' ? fr[2] : l.moving ? fr[Math.floor(l.t * 7) % 2] : fr[0];
    const x = Math.round(l.x) - cx;
    const y = Math.round(l.y) - cy;
    const hw = Math.floor(img.width / 2);
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(x - 5, y - 1, 10, 2);
    ctx.globalAlpha = l.state === 'leave' ? Math.max(0, 1 - l.t / 1.6) : 1;
    if (l.flip) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -hw, y - img.height + 1);
      ctx.restore();
    } else {
      ctx.drawImage(img, x - hw, y - img.height + 1);
    }
    ctx.globalAlpha = 1;
    // 追いかけているときは 頭の上に ハートの目じるし（ぴょこぴょこ）。なでているときは ハートが ふわふわ
    if (l.state === 'come' && Math.floor(l.life * 4) % 2 === 0) ctx.drawImage(SPR.heart, x - 3, y - img.height - 7);
    if (l.state === 'pet' || (l.state === 'leave' && l.happy)) {
      const k = (l.t * 1.5) % 1;
      ctx.globalAlpha = 1 - k;
      ctx.drawImage(SPR.heart, x - 3 + Math.round(Math.sin(l.t * 5) * 3), y - img.height - 4 - Math.round(k * 10));
      ctx.globalAlpha = 1;
    }
  }
}
