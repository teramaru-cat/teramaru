// あめちゃんの おばちゃん（くいだおれ どおり〜。仕様書 §10）
// 街を ゆっくり うろうろしている。てらまるが 近くに 来ると 気づいて「あら〜」と 寄ってくる（すぐ あきらめる）。
// つかまると あめちゃんを くれる（おなかが ふえる）が、おしゃべりが 長くて その間は 動けない（時間は へる）。
// あめちゃんを くれたら しばらくは 気づかない（BAL.obachan.cool）。
// トイレフィーバー中は とまらない：さわると あめちゃんだけ くれる。
// てらまりんぐ・おねだりの 相手には ならない。人数は areas.js の rules.obachan、数値は BAL.obachan、見た目は targets.js の obachan。

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';
import { TARGETS } from '../data/targets.js';

const FOOT_W = 10;
const FOOT_H = 4;

class Obachan {
  constructor(x, y) {
    this.id = 'obachan';
    this.def = TARGETS.obachan;
    this.x = x;
    this.y = y;
    this.state = 'idle'; // idle（うろうろ）| come（寄ってくる）| talk（しゃべっている）
    this.t = Math.random() * 10;
    this.cool = 0; // >0 の間は 気づかない（あめちゃんを くれた あと・あきらめた あと）
    this.flip = Math.random() < 0.5;
    this.moving = false;
    this.wx = 0;
    this.wy = 0;
    this.wtime = 0;
  }
}

export class Obachans {
  constructor(play, spots, start) {
    this.play = play;
    const n = play.rules.obachan ?? 0;
    const O = BAL.obachan;
    this.list = [];
    const pool = spots.filter((s) => Math.hypot(s.x - start.x, s.y - start.y) > O.placeDist);
    for (let i = 0; i < n && pool.length; i++) {
      const far = pool.filter((s) => this.list.every((o) => Math.hypot(s.x - o.x, s.y - o.y) > O.placeDist));
      const from = far.length ? far : pool;
      const s = from[Math.floor(Math.random() * from.length)];
      this.list.push(new Obachan(s.x, s.y));
    }
  }

  // 時間が 進んでいる間だけ よぶ。canCatch：つかまえられるか（トイレフィーバー中・ほかの 動作中は false）
  // つかまえたら その人を返す
  update(dt, cat, town, canCatch) {
    const O = BAL.obachan;
    let caught = null;
    for (const o of this.list) {
      o.t += dt;
      o.moving = false;
      if (o.cool > 0) o.cool -= dt;
      const dx = cat.x - o.x;
      const dy = cat.y - o.y;
      const d = Math.hypot(dx, dy);
      if (o.state === 'idle') {
        if (o.cool <= 0 && d < O.notice && canCatch) {
          o.state = 'come';
          o.t = 0;
          this.play.onObachanNotice?.(o);
          continue;
        }
        this.wander(o, dt, town);
      } else if (o.state === 'come') {
        if (o.t > O.giveUp || d > O.notice * 1.6) {
          o.state = 'idle';
          o.cool = O.rest;
          continue;
        }
        if (d < O.catchDist && canCatch && !caught) {
          o.state = 'talk';
          o.t = 0;
          const side = o.x < cat.x ? -1 : 1;
          o.x = cat.x + side * 13;
          o.y = cat.y + 1;
          o.flip = side > 0;
          caught = o;
          continue;
        }
        if (d > 1) this.walk(o, dx / d, dy / d, O.speed * dt, town);
      }
      // talk は play が おわらせる（done）
    }
    return caught;
  }

  // しゃべりおわった：しばらく 気づかない
  done(o) {
    o.state = 'idle';
    o.t = 0;
    o.cool = BAL.obachan.cool;
    o.wtime = 0;
  }

  // トイレフィーバー中に さわった おばちゃん（とまらずに あめちゃんだけ もらう）
  touching(cat) {
    return this.list.find((o) => o.state !== 'talk' && o.cool <= 0 && Math.hypot(cat.x - o.x, cat.y - o.y) < BAL.obachan.catchDist) ?? null;
  }

  wander(o, dt, town) {
    o.wtime -= dt;
    if (o.wtime <= 0) {
      const a = Math.random() * Math.PI * 2;
      const go = Math.random() < 0.6;
      o.wx = go ? Math.cos(a) : 0;
      o.wy = go ? Math.sin(a) : 0;
      o.wtime = 1 + Math.random() * 2;
    }
    if (o.wx || o.wy) {
      if (!this.walk(o, o.wx, o.wy, BAL.obachan.wander * dt, town, false)) o.wtime = 0;
    }
  }

  walk(o, vx, vy, step, town, slide = true) {
    const tries = slide ? [[vx, vy], [Math.sign(vx), 0], [0, Math.sign(vy)]] : [[vx, vy]];
    for (const [ax, ay] of tries) {
      if (!ax && !ay) continue;
      const nx = o.x + ax * step;
      const ny = o.y + ay * step;
      if (!town.blocked(nx, ny, FOOT_W, FOOT_H)) {
        o.x = nx;
        o.y = ny;
        o.moving = true;
        if (Math.abs(ax) > 0.2) o.flip = ax < 0;
        return true;
      }
    }
    return false;
  }

  things(ctx, cx, cy) {
    return this.list.map((o) => ({ y: o.y, draw: () => this.drawOne(ctx, o, cx, cy) }));
  }

  drawOne(ctx, o, cx, cy) {
    const fr = SPR.people[o.id];
    if (!fr) return;
    const img = o.moving ? fr[Math.floor(o.t * (o.state === 'come' ? 6 : 4)) % 2] : fr[0];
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
    // 寄ってくる ときは 頭の上に あめちゃん（ぴょこぴょこ）
    const ame = SPR.food.ame ?? SPR.food.candy;
    if (o.state === 'come' && Math.floor(o.t * 4) % 2 === 0 && ame) ctx.drawImage(ame, x - Math.floor(ame.width / 2), y - img.height - ame.height - 2);
  }
}
