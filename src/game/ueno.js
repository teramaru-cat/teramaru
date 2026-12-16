// うえのの しかけ（3-2。2026-12-16 ユーザー）
// ・動物園の さく（地図の pens。当たりは game/town.js の makePens、動物と 人の 決まりは target.js の canStand）を 描く。
//   すき間の ところは 柱が ない。手前（下）の 辺は 動物や てらまるより 手前に、ほかの 辺は 奥に 描かれる（y で ならべる）
// ・不忍池の スワンボート（地図の boats）：池の 上を 行ったり 来たり。はしで 少し 止まって 向きを かえる。当たりは なし（池の 上なので）
// 絵は ヴィジュアル班（PROPS.swanBoat の frames、PROPS.zooFence）。ない ときは かりの 絵

import { PROPS } from '../art/props.js';

const POST = '#4a5a48';
const RAIL = '#6a7a66';
const FENCE_H = 12; // さくの 高さ（ドット）

export class Ueno {
  constructor(play) {
    this.play = play;
    this.boats = (play.town.stage.boats ?? []).map((b, i) => ({ ...b, x: i % 2 ? b.x1 : b.x0, dir: i % 2 ? -1 : 1, wait: 0, t: 0 }));
  }

  update(dt) {
    for (const b of this.boats) {
      b.t += dt;
      if (b.wait > 0) { b.wait -= dt; continue; }
      b.x += b.dir * b.speed * dt;
      if (b.x > b.x1) { b.x = b.x1; b.dir = -1; b.wait = 2; }
      if (b.x < b.x0) { b.x = b.x0; b.dir = 1; b.wait = 2; }
    }
  }

  things(ctx, cx, cy) {
    const out = [];
    for (const b of this.boats) out.push({ y: b.y, draw: () => this.drawBoat(ctx, b, cx, cy) });
    // さく：横の 辺は 1本ずつ、たての 辺は 1マスずつ（手前と 奥の 重なりを y で きめる）
    for (const f of this.play.town.fences) {
      if (f.x1 - f.x0 >= f.y1 - f.y0) out.push({ y: f.y1, draw: () => drawFenceH(ctx, f, cx, cy) });
      else for (let y = f.y0; y < f.y1; y += 16) { const y1 = Math.min(f.y1, y + 16); out.push({ y: y1, draw: () => drawFenceV(ctx, f.x0, y, y1, cx, cy) }); }
    }
    return out;
  }

  drawBoat(ctx, b, cx, cy) {
    const x = Math.round(b.x) - cx;
    const y = Math.round(b.y) - cy;
    const d = PROPS.swanBoat;
    if (d) {
      const img = d.frames ? d.frames[Math.floor(b.t / 0.3) % d.frames.length] : d.img;
      ctx.save();
      ctx.translate(x, 0);
      if (b.dir < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -d.ox, y - d.oy);
      ctx.restore();
      return;
    }
    // かりの 絵：白い 船と 首、黄色い くちばし
    const s = b.dir;
    ctx.fillStyle = '#f6f4ee';
    ctx.fillRect(x - 12, y - 8, 24, 8);
    ctx.fillRect(x + s * 8 - 2, y - 20, 4, 12);
    ctx.fillStyle = '#e8a030';
    ctx.fillRect(x + s * 8 + (s > 0 ? 2 : -5), y - 19, 3, 2);
    ctx.fillStyle = '#d8d4ca';
    ctx.fillRect(x - 12, y - 1, 24, 1);
  }
}

// 横の さく：下の はしが f.y1。柱は 4ドット おき、上と まん中に よこ木
function drawFenceH(ctx, f, cx, cy) {
  const z = PROPS.zooFence;
  const x0 = Math.round(f.x0) - cx;
  const w = Math.round(f.x1 - f.x0);
  const yb = Math.round(f.y1) - cy;
  if (z?.drawH) { z.drawH(ctx, x0, yb, w); return; }
  ctx.fillStyle = POST;
  for (let x = 0; x < w; x += 4) ctx.fillRect(x0 + x + 1, yb - FENCE_H, 2, FENCE_H);
  ctx.fillStyle = RAIL;
  ctx.fillRect(x0, yb - FENCE_H, w, 2);
  ctx.fillRect(x0, yb - 6, w, 1);
}

// たての さく（1マスぶん）：よこから 見た 柱が かさなって 見える
function drawFenceV(ctx, fx, y0, y1, cx, cy) {
  const z = PROPS.zooFence;
  const x = Math.round(fx) - cx;
  const top = Math.round(y0) - cy;
  const h = Math.round(y1 - y0);
  if (z?.drawV) { z.drawV(ctx, x, top, h); return; }
  ctx.fillStyle = POST;
  ctx.fillRect(x + 1, top - FENCE_H + 4, 2, h);
  ctx.fillStyle = RAIL;
  ctx.fillRect(x, top - FENCE_H + 4, 4, 2);
}
