// ねこずきの人（まちなか〜。仕様書 §10）
// はじめから 街の どこかに いて、ゆっくり うろうろしている。てらまると 同じ画面に うつると 気づいて 追いかけてくる。
// つかまると その場で なでられて 動けない（時間は へる）。TP が 少し もらえるが、時間を とられるので 正味マイナス。
// 動けるのは 時間が 進んでいる間だけ（水飲み・爪とぎ・トイレの 動きの間は かたまっていて、てらまるも つかまらない）。
// トイレフィーバー中は、ほかの人と 同じように さわるだけで メロメロ（play.autoRing）。
// 追いかけて くるのは 1人ずつ（ほかの人が 追いかけている間は 気づかない）。
// にげきられたら（遠く はなれる・あきらめの 時間）「はぁ はぁ…」と つかれて 立ち止まり、そのまま 消える。
// てらまりんぐ・おねだりの 相手には ならない。人数は areas.js の rules.catlover、数値は BAL.catlover。

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';
import { TARGETS } from '../data/targets.js';

const FOOT_W = 10;
const FOOT_H = 4;

const LOOKS = ['catlover', 'catloverC']; // 見た目は 2人（じゅんばんに 置く。targets.js）

class Lover {
  constructor(x, y, id) {
    this.id = id;
    this.def = TARGETS[id];
    this.x = x;
    this.y = y;
    this.state = 'idle'; // idle（うろうろ）| come（追いかける）| pet（なでている）| tired（にげられて つかれた）| leave（帰る）| gone
    this.t = Math.random() * 10; // その状態に なってからの秒数
    this.chase = 0; // 追いかけている 秒数
    this.rest = 0; // >0 の間は 気づかない（あきらめた あと）
    this.flip = Math.random() < 0.5;
    this.moving = false;
    this.happy = false; // まんぞくして 帰る
    this.wx = 0; // 歩く・帰る 向き
    this.wy = 0;
    this.wtime = 0;
  }

  // メロメロ・なでて まんぞく → 帰っていく（play.charmAway からも よばれる）
  leave(fromX, fromY, happy = true) {
    this.state = 'leave';
    this.t = 0;
    this.happy = happy;
    const dx = this.x - fromX;
    const dy = this.y - fromY;
    const d = Math.hypot(dx, dy) || 1;
    this.wx = dx / d;
    this.wy = dy / d;
  }
}

export class CatLovers {
  constructor(play, spots, start) {
    this.play = play;
    const n = play.rules.catlover ?? 0;
    const C = BAL.catlover;
    // スタート地点から はなれた ところに ばらばらに 置く
    this.list = [];
    const pool = spots.filter((s) => Math.hypot(s.x - start.x, s.y - start.y) > C.placeDist);
    for (let i = 0; i < n && pool.length; i++) {
      const far = pool.filter((s) => this.list.every((l) => Math.hypot(s.x - l.x, s.y - l.y) > C.placeDist));
      const from = far.length ? far : pool;
      const s = from[Math.floor(Math.random() * from.length)];
      this.list.push(new Lover(s.x, s.y, LOOKS[i % LOOKS.length]));
    }
  }

  // 時間が 進んでいる間だけ よぶ。view：いまの画面（街の座標 x, y, w, h）。canCatch：つかまえられるか
  // つかまえたら その人を返す
  update(dt, cat, town, view, canCatch) {
    const C = BAL.catlover;
    let caught = null;
    for (const l of this.list) {
      l.t += dt;
      l.moving = false;
      if (l.state === 'idle') {
        if (l.rest > 0) l.rest -= dt;
        // 画面に うつったら 気づく
        const seen = l.x > view.x + 4 && l.x < view.x + view.w - 4 && l.y - 20 > view.y && l.y < view.y + view.h;
        const other = this.list.some((o) => o !== l && (o.state === 'come' || o.state === 'pet' || o.state === 'tired'));
        if (seen && l.rest <= 0 && !other) {
          l.state = 'come';
          l.t = 0;
          l.chase = 0;
          this.play.onLoverNotice?.(l);
          continue;
        }
        this.wander(l, dt, town);
      } else if (l.state === 'come') {
        l.chase += dt;
        const dx = cat.x - l.x;
        const dy = cat.y - l.y;
        const d = Math.hypot(dx, dy);
        // にげきられた：はぁ はぁ…（つかれて 立ち止まり、そのあと 消える）
        if (l.chase > C.giveUp || d > C.escapeDist) {
          l.state = 'tired';
          l.t = 0;
          this.play.onLoverTired?.(l);
          continue;
        }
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
      } else if (l.state === 'tired') {
        if (l.t >= C.tired) l.leave(cat.x, cat.y, false);
      } else if (l.state === 'pet') {
        if (l.t >= C.pet) l.leave(cat.x, cat.y);
      } else if (l.state === 'leave') {
        this.walk(l, l.wx, l.wy, 28 * dt, town);
        if (l.t > 1.6) l.state = 'gone';
      }
    }
    this.list = this.list.filter((l) => l.state !== 'gone');
    return caught;
  }

  // トイレフィーバー中に さわった 人（メロメロに できる）
  touching(cat) {
    return this.list.find((l) => (l.state === 'idle' || l.state === 'come') && Math.hypot(cat.x - l.x, cat.y - l.y) < BAL.catlover.catchDist) ?? null;
  }

  // ふだんは ゆっくり うろうろ
  wander(l, dt, town) {
    l.wtime -= dt;
    if (l.wtime <= 0) {
      const a = Math.random() * Math.PI * 2;
      const go = Math.random() < 0.6;
      l.wx = go ? Math.cos(a) : 0;
      l.wy = go ? Math.sin(a) : 0;
      l.wtime = 1 + Math.random() * 2;
    }
    if (l.wx || l.wy) {
      if (!this.walk(l, l.wx, l.wy, BAL.catlover.wander * dt, town, false)) l.wtime = 0;
    }
  }

  // かべに ぶつかったら、横・たてだけでも 進む（slide：false なら そのまま 止まる）。
  // よける 向きは その 成分の ぶんだけ（ほとんど まっすぐ 向こうなら よけずに 止まる。さくの むこうの てらまるの 前で 左右に ブレないように）
  walk(l, vx, vy, step, town, slide = true) {
    const side = (v) => (Math.abs(v) < 0.3 ? 0 : v);
    const tries = slide ? [[vx, vy], [side(vx), 0], [0, side(vy)]] : [[vx, vy]];
    for (const [ax, ay] of tries) {
      if (!ax && !ay) continue;
      const nx = l.x + ax * step;
      const ny = l.y + ay * step;
      if (!town.blocked(nx, ny, FOOT_W, FOOT_H)) {
        l.x = nx;
        l.y = ny;
        l.moving = true;
        if (Math.abs(ax) > 0.2) l.flip = ax < 0;
        return true;
      }
    }
    return false;
  }

  things(ctx, cx, cy) {
    return this.list.map((l) => ({ y: l.y, draw: () => this.drawOne(ctx, l, cx, cy) }));
  }

  drawOne(ctx, l, cx, cy) {
    const fr = SPR.people[l.id];
    if (!fr) return;
    const img = l.state === 'pet' ? fr[2] : l.state === 'tired' ? fr[Math.floor(l.t * 3) % 2] : l.moving ? fr[Math.floor(l.t * (l.state === 'come' ? 7 : 5)) % 2] : fr[0];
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
    // 追いかけているときは 頭の上に ハートの目じるし（ぴょこぴょこ）。なでている・まんぞくして帰るときは ハートが ふわふわ
    if (l.state === 'come' && Math.floor(l.t * 4) % 2 === 0) ctx.drawImage(SPR.heart, x - 3, y - img.height - 7);
    if (l.state === 'pet' || (l.state === 'leave' && l.happy)) {
      const k = (l.t * 1.5) % 1;
      ctx.globalAlpha = 1 - k;
      ctx.drawImage(SPR.heart, x - 3 + Math.round(Math.sin(l.t * 5) * 3), y - img.height - 4 - Math.round(k * 10));
      ctx.globalAlpha = 1;
    }
  }
}
