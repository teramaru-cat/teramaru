// デパートの ウォーターサーバーの 売る人（targets.js の mizuuri。地図の fixedTargets で サーバーの 横に 立つ）。
// てらまるが 近づくと、紙コップに 水を くんで しゃがみ、床に おいて くれる → てらまるは その 紙コップから のむ（play.waterNear）。
// 紙コップは しばらく のこって、のんだら すぐ なくなる。売る人は てらまりんぐ も できる（去らない）。2026-12-16 ユーザー
// 絵：売る人の look と 紙コップ（小物 paperCup）は ヴィジュアル班

import { BAL } from '../data/balance.js';
import { PROPS } from '../art/props.js';
import { audio } from '../core/audio.js';

export class WaterSellers {
  constructor(play) {
    this.play = play;
    this.cups = [];
  }

  sellers() { return this.play.spawner.targets.filter((t) => t.def.mizuuri); }

  update(dt) {
    const B = BAL.mizuuri;
    const c = this.play.cat;
    for (const t of this.sellers()) {
      if (t.serveCool > 0) t.serveCool -= dt;
      if (t.serveT > 0) {
        t.serveT -= dt;
        if (t.serveT <= 0) this.place(t);
        continue;
      }
      const near = Math.hypot(c.x - t.x, (c.y - t.y) * 1.4) < B.near;
      if (near && !t.cup && !(t.serveCool > 0) && t.state === 'idle' && !t.held && !t.charmed) {
        t.serveT = B.crouch; // しゃがんで くむ（target.sprite）
        t.flip = c.x < t.x;
      }
    }
    for (const cup of this.cups) cup.t -= dt;
    this.cups = this.cups.filter((cup) => {
      if (cup.t > 0) return true;
      cup.seller.cup = null;
      cup.seller.serveCool = B.again;
      return false;
    });
  }

  // 売る人の 足もと、てらまるの がわに 紙コップを おく
  place(t) {
    const B = BAL.mizuuri;
    const c = this.play.cat;
    const cup = { type: 'paperCup', x: t.x + Math.max(-B.side, Math.min(B.side, c.x - t.x)), y: t.y + B.front, t: B.life, seller: t, def: PROPS.paperCup ?? {} };
    t.cup = cup;
    this.cups.push(cup);
    audio.sfx('drink');
  }

  // てらまるの 足もとに 紙コップが あるか（play.waterNear）
  cupNear(cat) { return this.cups.find((cup) => cup.t > BAL.mizuuri.fade && Math.hypot(cat.x - cup.x, cat.y - cup.y) < BAL.mizuuri.reach) ?? null; }

  // のみはじめた：のみおわる ころに なくなる
  drunk(cup) { cup.t = Math.min(cup.t, BAL.water.drink + BAL.mizuuri.fade); }

  things(ctx, cx, cy) {
    return this.cups.map((cup) => ({ y: cup.y - 1, draw: () => drawCup(ctx, cup, cx, cy) }));
  }
}

function drawCup(ctx, cup, cx, cy) {
  if (cup.t < BAL.mizuuri.fade && Math.floor(cup.t * 10) % 2) return; // きえる まえは ちかちか
  const d = cup.def;
  if (d.img) { ctx.drawImage(d.img, Math.round(cup.x - d.ox) - cx, Math.round(cup.y - d.oy) - cy); return; }
  // 絵が まだ ないときの かり（白い 紙コップ）
  const x = Math.round(cup.x) - cx;
  const y = Math.round(cup.y) - cy;
  ctx.fillStyle = '#f6f2ea';
  ctx.fillRect(x - 2, y - 5, 5, 5);
  ctx.fillStyle = '#7ac0ec';
  ctx.fillRect(x - 2, y - 5, 5, 1);
}
