// 夜の ステージ（地図に night: true）：街の 上に 夜の やみを かぶせて、あかりの ところだけ 明るく ぬく。
// あかり：小物の light（ちょうちん・屋台・街灯・自販機）、看板（ネオン・お店）、かいぬしさんの ライト（play から わたす）。
// ドット絵の きまりに あわせて、ぼかしは 使わず「まるを 2だん」で ぬく（外がわは 半分、内がわは ぜんぶ）。

import { makeCanvas, fillCircle } from '../core/renderer.js';

const TILE = 16;
const DARK = 'rgba(16,14,44,0.58)';

export class Night {
  constructor(town) {
    this.lights = [];
    for (const p of town.props) {
      const L = p.def.light;
      if (L) this.lights.push({ x: p.x, y: p.y + L.dy, r: L.r, warm: true });
    }
    // 看板の あかり（town.js の 看板の 位置と 同じ 計算）
    for (const b of town.stage.buildings) {
      if (!b.sign) continue;
      const px = b.c * TILE;
      const py = b.r * TILE;
      const w = b.w * TILE;
      const h = b.h * TILE;
      const roofH = Math.min(30, Math.floor(h * 0.3));
      const y = b.kind === 'shop' ? py + h - 28 - 12 + 5 : py + roofH + 8;
      this.lights.push({ x: px + w / 2, y, r: b.neon ? 30 : 22, warm: !b.neon, neon: b.neon });
    }
    this.canvas = null;
  }

  // extra：かいぬしさんの ライト { x, y, r }（街の 座標）
  draw(ctx, cx, cy, W, H, extra = []) {
    if (!this.canvas || this.canvas.width !== W || this.canvas.height !== H) [this.canvas, this.c] = makeCanvas(W, H);
    const c = this.c;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H);
    c.fillStyle = DARK;
    c.fillRect(0, 0, W, H);
    // やみを ぬく
    c.globalCompositeOperation = 'destination-out';
    const all = [...this.lights, ...extra.map((e) => ({ ...e, torch: true }))];
    for (const L of all) {
      const x = Math.round(L.x - cx);
      const y = Math.round(L.y - cy);
      if (x < -L.r || y < -L.r || x > W + L.r || y > H + L.r) continue;
      c.fillStyle = 'rgba(0,0,0,0.5)';
      fillCircle(c, x, y, L.r);
      c.fillStyle = 'rgba(0,0,0,1)';
      fillCircle(c, x, y, Math.round(L.r * (L.torch ? 0.85 : 0.55)));
    }
    ctx.drawImage(this.canvas, 0, 0);
    // あかりの 色（あたたかい だいだい・ネオンの 色・ライトは うすい 黄色）
    for (const L of all) {
      const x = Math.round(L.x - cx);
      const y = Math.round(L.y - cy);
      if (x < -L.r || y < -L.r || x > W + L.r || y > H + L.r) continue;
      if (L.torch) {
        ctx.fillStyle = 'rgba(255,244,170,0.30)';
        fillCircle(ctx, x, y, L.r);
      } else {
        ctx.fillStyle = L.neon ? hexA(L.neon, 0.12) : 'rgba(255,190,110,0.12)';
        fillCircle(ctx, x, y, Math.round(L.r * 0.55));
      }
    }
  }
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
