// こぶこぶこぶん：くろい スーツの 2人組（よるの はんかがい。おやおやおやぶんの 前ぶれ）
// ときどき 2人組で 街を よこぎって いく。てらまりんぐ・おねだりの 相手には ならない（さわっても なにも おきない）。
// てらまるの そばを とおると「こぶこぶ…」と ちらっと 見る。ゆるふわ だけど ちょっと こわい。
// 数値は BAL.kuro。出るかどうかは areas.js の rules.kuro

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';

const FOOT_W = 10;
const FOOT_H = 4;

export class Kuro {
  constructor(play) {
    this.play = play;
    this.on = !!play.rules.kuro;
    this.list = [];
    this.next = BAL.kuro.first;
  }

  update(dt, cat, town, view) {
    if (!this.on) return;
    const C = BAL.kuro;
    this.next -= dt;
    if (this.next <= 0 && !this.list.length) {
      this.next = C.every;
      this.start(cat, town, view);
    }
    for (const k of this.list) {
      k.t += dt;
      const nx = k.x + k.vx * C.speed * dt;
      if (!town.blocked(nx, k.y, FOOT_W, FOOT_H)) k.x = nx;
      else k.vx = -k.vx; // かべ → ひきかえす
      k.flip = k.vx < 0;
      if (!k.said && Math.hypot(cat.x - k.x, cat.y - k.y) < C.glance) {
        k.said = true;
        this.play.onKuroGlance?.(k);
      }
    }
    // 画面の 外へ 出たら おしまい
    this.list = this.list.filter((k) => k.t < 3 || (k.x > view.x - 60 && k.x < view.x + view.w + 60));
  }

  // 画面の はしから 2人で よこぎる（てらまると 同じ 高さの あたりの 歩ける 行を さがす）
  start(cat, town, view) {
    const fromLeft = Math.random() < 0.5;
    const x0 = fromLeft ? view.x - 24 : view.x + view.w + 24;
    for (const dy of [0, 16, -16, 32, -32, 48, -48]) {
      const y = Math.round(cat.y + dy);
      if (town.blocked(x0, y, FOOT_W, FOOT_H) || town.blocked(x0, y + 12, FOOT_W, FOOT_H)) continue;
      const vx = fromLeft ? 1 : -1;
      this.list = [
        { id: 'kurofuku', x: x0, y, vx, t: 0, said: false, flip: !fromLeft },
        { id: 'kurofukuB', x: x0 - vx * 22, y: y + 12, vx, t: 0, said: false, flip: !fromLeft },
      ];
      return;
    }
  }

  things(ctx, cx, cy) {
    return this.list.map((k) => ({ y: k.y, draw: () => this.drawOne(ctx, k, cx, cy) }));
  }

  drawOne(ctx, k, cx, cy) {
    const fr = SPR.people[k.id];
    if (!fr) return;
    const img = fr[Math.floor(k.t * 4) % 2];
    const x = Math.round(k.x) - cx;
    const y = Math.round(k.y) - cy;
    const hw = Math.floor(img.width / 2);
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(x - 5, y - 1, 10, 2);
    if (k.flip) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -hw, y - img.height + 1);
      ctx.restore();
    } else {
      ctx.drawImage(img, x - hw, y - img.height + 1);
    }
  }
}
