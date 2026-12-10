// 街に 落ちている おとしもの（ネジなど）。ふれると ひろう。どれが出るかは src/data/finds.js
import { FINDS, FINDS_PER_PLAY } from '../data/finds.js';
import { SPR } from '../art/sprites.js';

const PICK = 10; // てらまるの 足もとから この近さで ひろう

export class Finds {
  // spots：人が出られる場所（歩道など）。have：もう ひろった数 { id: 回数 }
  constructor(spots, stageId, have, cat) {
    this.list = [];
    const pool = FINDS.filter((f) => f.stages.includes(stageId)).map((f) => f.id);
    for (let k = 0; k < FINDS_PER_PLAY && pool.length; k++) {
      // まだ ひろっていない物は 3倍 出やすい
      const w = pool.map((id) => (have[id] ? 1 : 3));
      let r = Math.random() * w.reduce((a, b) => a + b, 0);
      let i = 0;
      while (r >= w[i]) r -= w[i++];
      const id = pool.splice(i, 1)[0];
      // 出だしの場所から はなれていて、ほかの おとしものとも はなれた所
      for (let tries = 0; tries < 60; tries++) {
        const s = spots[Math.floor(Math.random() * spots.length)];
        if (!s || Math.hypot(s.x - cat.x, s.y - cat.y) < 90) continue;
        if (this.list.some((f) => Math.hypot(f.x - s.x, f.y - s.y) < 120)) continue;
        this.list.push({ id, x: s.x + Math.round((Math.random() - 0.5) * 6), y: s.y - 1, t: Math.random() * 3 });
        break;
      }
    }
  }

  update(dt) { for (const f of this.list) f.t += dt; }

  // てらまるが ふれた おとしもの（あれば 取りのぞいて 返す）
  take(cat) {
    const i = this.list.findIndex((f) => Math.abs(f.x - cat.x) < PICK && Math.abs(f.y - cat.y) < PICK * 0.7);
    return i < 0 ? null : this.list.splice(i, 1)[0];
  }

  // 奥から順に描くための一覧
  things(ctx, cx, cy) {
    return this.list.map((f) => ({ y: f.y - 4, draw: () => drawFind(ctx, f, cx, cy) }));
  }
}

function drawFind(ctx, f, cx, cy) {
  const img = SPR.finds[f.id];
  const x = Math.round(f.x - img.width / 2) - cx;
  const y = Math.round(f.y - img.height) - cy;
  ctx.drawImage(img, x, y);
  // ときどき キラッと光って、落ちているのが わかる
  const p = f.t % 1.6;
  if (p < 0.5) {
    const s = p < 0.15 || p > 0.35 ? 1 : 2;
    const sx = x + img.width - 1;
    const sy = y - 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy - s, 1, s * 2 + 1);
    ctx.fillRect(sx - s, sy, s * 2 + 1, 1);
    ctx.fillStyle = '#f8d030';
    ctx.fillRect(sx, sy, 1, 1);
  }
}
