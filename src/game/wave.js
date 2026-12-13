// なみうちぎわ（みなみの うみべ〜。仕様書 §10）
// 地図の shore { r0, r1 }：r1 の 行から 下が 海（地面 U）。波は r1（引いたとき）から r0（満ちたとき）まで、
// BAL.wave.period 秒で ゆっくり 満ちたり 引いたりする。ふちは 少し うねる。
// 水が 来ているところ（wet）では、てらまるは おそくなる（BAL.wave.slow）。
// 絵は かり（たいらな 水色と 白い あわの 線。ヴィジュアル班に おねがい中）

import { BAL } from '../data/balance.js';

const T = 16;
const STEP = 4; // ふちの うねりを 何ドットごとに 区切るか（ドットの 大きさを そろえる）
const WATER = '#7cc0e6';
const FOAM = '#f4fbff';

export class Waves {
  constructor(town) {
    this.shore = town.stage.shore ?? null;
    this.t = 0;
  }

  update(dt) { this.t += dt; }

  // 0 ＝ いちばん 引いている、1 ＝ いちばん 満ちている（引いたところから はじまる）
  level() { return (1 - Math.cos((2 * Math.PI * this.t) / BAL.wave.period)) / 2; }

  // x での 水の ふちの y（これより 下が 水）
  edge(x) {
    const { r0, r1 } = this.shore;
    const top = r0 * T;
    const bot = r1 * T;
    const sx = Math.floor(x / STEP) * STEP;
    return bot - this.level() * (bot - top) + 3 * Math.sin(sx / 37 + this.t * 1.3) + 2 * Math.sin(sx / 13 - this.t * 0.9);
  }

  wet(x, y) { return !!this.shore && y > this.edge(x); }

  draw(ctx, cx, cy, w) {
    if (!this.shore) return;
    const bot = this.shore.r1 * T;
    for (let sx = Math.floor(cx / STEP) * STEP; sx < cx + w; sx += STEP) {
      const e = Math.round(this.edge(sx));
      if (e >= bot) continue;
      ctx.fillStyle = WATER;
      ctx.fillRect(sx - cx, e - cy, STEP, bot - e);
      ctx.fillStyle = FOAM;
      ctx.fillRect(sx - cx, e - cy, STEP, 2);
    }
  }
}
