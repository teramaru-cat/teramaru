// なみうちぎわ（みなみの うみべ〜。仕様書 §10）
// 地図の shore { r0, r1 }：r1 の 行から 下が 海（地面 U）。波は r1（引いたとき）から r0（満ちたとき）まで、
// BAL.wave.period 秒で ゆっくり 満ちたり 引いたりする。ふちは 少し うねる。
// 水が 来ているところ（wet）では、てらまるは おそくなる（BAL.wave.slow）。
// 絵：水色の 水、ふちの 近くは あさい 明るい 水色、白い あわ（ところどころ もりあがる）。引く ときは ぬれた すなを のこす

import { BAL } from '../data/balance.js';

const T = 16;
const STEP = 4; // ふちの うねりを 何ドットごとに 区切るか（ドットの 大きさを そろえる）
const WATER = '#7cc0e6';
const FOAM = '#f4fbff';
const SHALLOW = '#a8dcf4'; // ふちの 近くの あさい 水
const WET = '#cdb27e'; // ぬれた すな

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
    // 引いて いく ときは、水の ふちの 上に ぬれた すな（こい 色）を のこす
    const ebb = Math.sin((2 * Math.PI * this.t) / BAL.wave.period) < 0;
    for (let sx = Math.floor(cx / STEP) * STEP; sx < cx + w; sx += STEP) {
      const e = Math.round(this.edge(sx) / 2) * 2; // 2ドット ごとに そろえる
      if (ebb) { ctx.fillStyle = WET; ctx.fillRect(sx - cx, Math.min(e, bot) - 6 - cy, STEP, 6); }
      if (e >= bot) continue;
      ctx.fillStyle = WATER;
      ctx.fillRect(sx - cx, e - cy, STEP, bot - e);
      ctx.fillStyle = SHALLOW; // ふちの 近くは あさくて 明るい
      ctx.fillRect(sx - cx, e - cy, STEP, Math.min(6, bot - e));
      // あわ：ところどころ 1ドット もりあがる（なみの つぶ）
      const bump = Math.sin(sx * 0.9 + Math.floor(this.t * 3)) > 0.3 ? 2 : 0;
      ctx.fillStyle = FOAM;
      ctx.fillRect(sx - cx, e - bump - cy, STEP, 2 + bump);
    }
  }
}
