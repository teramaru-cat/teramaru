// うえのの しかけ（3-2。2026-12-16 ユーザー）
// ・動物園の さく（地図の pens。当たりは game/town.js の makePens、動物と 人の 決まりは target.js の canStand）を 描く。
//   すき間は ない。てらまるが さくに むかって BAL.zooFence.push 秒 おしつづけると、細く なって 向こうがわへ すり ぬける
//   （play の action 'squeeze'。てらまるは 細い。2026-12-16 ユーザー）。人と 動物は 通れない。手前（下）の 辺は 動物や てらまるより 手前に、ほかの 辺は 奥に 描かれる（y で ならべる）
// ・不忍池の スワンボート（地図の boats）：池の 上を 行ったり 来たり。はしで 少し 止まって 向きを かえる。当たりは なし（池の 上なので）
// 絵は ヴィジュアル班（PROPS.swanBoat の frames、PROPS.zooFence の drawH(ctx, x0, 下端y, w, gap)・drawV(ctx, x, 上y, h, gap)。gap は すき間の [から, まで]（その 辺の はしからの ドット）か null）。ない ときは かりの 絵

import { PROPS } from '../art/props.js';
import { BAL } from '../data/balance.js';

const POST = '#4a5a48';
const RAIL = '#6a7a66';
const FENCE_H = 12; // さくの 高さ（ドット）

export class Ueno {
  constructor(play) {
    this.play = play;
    this.boats = (play.town.stage.boats ?? []).map((b, i) => ({ ...b, x: i % 2 ? b.x1 : b.x0, dir: i % 2 ? -1 : 1, wait: 0, t: 0 }));
    this.push = 0; // さくに おしつけて いる 時間
    this.pushKey = null;
  }

  // てらまるが 入力の 向きに さくを おして いるか。push 秒 つづいたら すり ぬけた 先の 場所を かえす（play が action 'squeeze' に する）
  squeeze(dt, cat, mv) {
    const town = this.play.town;
    const hit = town.fences.length ? fenceAhead(town, cat, mv) : null;
    const key = hit && `${town.fences.indexOf(hit.f)}:${hit.to.x > cat.x ? 1 : hit.to.x < cat.x ? -1 : 0}:${hit.to.y > cat.y ? 1 : -1}`;
    if (!hit || key !== this.pushKey) { this.push = 0; this.pushKey = key; if (!hit) return null; }
    this.push += dt;
    if (this.push < BAL.zooFence.push) return null;
    this.push = 0;
    this.pushKey = null;
    return { to: hit.to, via: hit.via };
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
    // さく：横の 辺は 1本ずつ、たての 辺は 1マスずつ（手前と 奥の 重なりを y で きめる）。
    // すき間の ところも よこ木は つながって いて、柱と 柱の あいだが そこだけ 広い（てらまるが 通れる はば）
    for (const p of this.play.town.pens) {
      const F = 4;
      const gh = () => null; // すき間は ない（絵の 関数には null を わたす）
      out.push({ y: p.y0 + F, draw: () => drawFenceH(ctx, p.x0, p.x1, p.y0 + F, gh('n'), cx, cy) });
      out.push({ y: p.y1, draw: () => drawFenceH(ctx, p.x0, p.x1, p.y1, gh('s'), cx, cy) });
      for (const [x, side] of [[p.x0, 'w'], [p.x1 - F, 'e']]) {
        for (let y = p.y0; y < p.y1; y += 16) {
          const y1 = Math.min(p.y1, y + 16);
          out.push({ y: y1, draw: () => drawFenceV(ctx, x, y, y1, gh(side), cx, cy) });
        }
      }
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

// 横の さく：下の はしが yb。柱は 4ドット おき、上と まん中に よこ木。gap [から, まで] の あいだは 柱を ぬく
function drawFenceH(ctx, X0, X1, YB, gap, cx, cy) {
  const z = PROPS.zooFence;
  const x0 = Math.round(X0) - cx;
  const w = Math.round(X1 - X0);
  const yb = Math.round(YB) - cy;
  const g = gap && [Math.round(gap[0] - X0), Math.round(gap[1] - X0)];
  if (z?.drawH) { z.drawH(ctx, x0, yb, w, g); return; }
  ctx.fillStyle = POST;
  for (let x = 0; x < w; x += 4) if (!g || x + 3 <= g[0] || x + 1 >= g[1]) ctx.fillRect(x0 + x + 1, yb - FENCE_H, 2, FENCE_H);
  ctx.fillStyle = RAIL;
  ctx.fillRect(x0, yb - FENCE_H, w, 2);
  // まん中の よこ木は すき間で きれる（てらまるが くぐる ところ）
  if (g) { ctx.fillRect(x0, yb - 6, g[0], 1); ctx.fillRect(x0 + g[1], yb - 6, w - g[1], 1); }
  else ctx.fillRect(x0, yb - 6, w, 1);
}

// たての さく（1マスぶん）：よこから 見た 柱が かさなって 見える。gap の ところは 柱を ぬく
function drawFenceV(ctx, fx, Y0, Y1, gap, cx, cy) {
  const z = PROPS.zooFence;
  const x = Math.round(fx) - cx;
  const top = Math.round(Y0) - cy;
  const h = Math.round(Y1 - Y0);
  const g = gap && [Math.round(gap[0] - Y0), Math.round(gap[1] - Y0)];
  if (z?.drawV) { z.drawV(ctx, x, top, h, g); return; }
  ctx.fillStyle = POST;
  if (g && g[0] < h && g[1] > 0) {
    if (g[0] > 0) ctx.fillRect(x + 1, top - FENCE_H + 4, 2, g[0]);
    if (g[1] < h) ctx.fillRect(x + 1, top - FENCE_H + 4 + g[1], 2, h - g[1]);
  } else ctx.fillRect(x + 1, top - FENCE_H + 4, 2, h);
  ctx.fillStyle = RAIL;
  ctx.fillRect(x, top - FENCE_H + 4, 4, 2);
}

// 入力の 向きの すぐ 先に さくが あれば、その さくと、こえた 向こうがわの 足元の 場所。
// 横の さくは 上下に、たての さくは 左右に だけ こえる。向こうがわが ふさがって いれば null
function fenceAhead(town, cat, mv) {
  const len = Math.hypot(mv.x, mv.y);
  if (len < 0.3) return null;
  const { footW: W, footH: H } = BAL.cat;
  const vert = Math.abs(mv.y) > Math.abs(mv.x);
  const sx = vert ? 0 : Math.sign(mv.x);
  const sy = vert ? Math.sign(mv.y) : 0;
  const px = cat.x + sx * 3;
  const py = cat.y + sy * 3;
  for (const f of town.fences) {
    const horiz = f.side === 'n' || f.side === 's';
    if (horiz !== vert) continue;
    if (!(px + W / 2 > f.x0 && px - W / 2 < f.x1 && py > f.y0 && py - H < f.y1)) continue;
    // 柱と 柱の あいだの まん中を 通る（2026-12-16 ユーザー）。柱は さくの はしから 3 + 8k に はば 2（art/ueno.js）なので、あいだの まん中は はしから 8 の 倍数。
    // 横の さくは x を、たての さくは 足元の y を そこに よせる。近い ほうから ためして、向こうがわが ふさがって いない ところ
    const along = vert ? cat.x : cat.y;
    const a0 = vert ? f.x0 : f.y0;
    const a1 = vert ? f.x1 : f.y1;
    const k0 = Math.round((along - a0) / 8);
    for (const k of [k0, k0 + 1, k0 - 1]) {
      const a = a0 + k * 8;
      if (a < a0 + 8 || a > a1 - 8 || Math.abs(a - along) > 8) continue;
      const to = vert
        ? { x: a, y: sy > 0 ? f.y1 + H + 1 : f.y0 - 1 }
        : { x: sx > 0 ? f.x1 + W / 2 + 1 : f.x0 - W / 2 - 1, y: a };
      if (town.blocked(to.x, to.y, W, H)) continue;
      return { f, to, via: vert ? { x: a, y: cat.y } : { x: cat.x, y: a } };
    }
    return null;
  }
  return null;
}
