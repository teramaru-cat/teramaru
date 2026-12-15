// あさくさの しかけ（3-1。2026-12-16 ユーザー）
// ・人力車：車夫さん（targets.js の shafu。地図の fixedTargets）が 人力車を ひいて 道路を 行ったり 来たり する（地図の rickshaw）。
//   走っている あいだは てらまりんぐ できず、てらまるが ぶつかると はじかれる（play.startKnock）。
//   かみなりもんの 前（rickshaw.stopX）と 道の はしで しばらく 止まる。止まって いる ときだけ てらまりんぐ できる。
//   メロメロに すると 人力車を おろして 休む（leaves: false → BAL.town.landmarkRest 秒）。休みおわると また 走りだす。
// ・写真：外国からの 観光客（def.photo）は、てらまるが 近くに 来ると カメラを かまえて「パシャ！」（フラッシュは なし。点や TP は かわらない）
// 数値は BAL.rickshaw・BAL.photo。絵は ヴィジュアル班（PROPS.jinrikisha の frames、SPR.people.shafu・kankokyaku の [2]）

import { BAL } from '../data/balance.js';
import { PROPS } from '../art/props.js';

export class Asakusa {
  constructor(play) {
    this.play = play;
    const R = play.town.stage.rickshaw;
    this.r = R ? { ...R, x: R.x0, dir: 1, wait: 0, anim: 0, moving: false, hitCool: 0 } : null;
    if (this.r) {
      const s = this.shafu();
      if (s) { s.x = R.x0; s.y = R.y; }
    }
  }

  shafu() { return this.play.spawner.targets.find((t) => t.def.rickshaw && t.state !== 'gone') ?? null; }

  // ぶつかった 人力車を かえす（play が はじく）
  update(dt, catActive) {
    this.updatePhotos(dt);
    const r = this.r;
    if (!r) return null;
    const B = BAL.rickshaw;
    const s = this.shafu();
    if (!s) return null;
    s.driven = true; // うごきは ここで きめる（target.update は さわらない）
    if (r.hitCool > 0) r.hitCool -= dt;
    const resting = s.cooldown > 0 || s.held; // メロメロで 休んで いる・てらまりんぐ ちゅう
    s.rest = s.cooldown > 0 && !s.held;
    r.moving = false;
    if (!resting) {
      if (r.wait > 0) r.wait -= dt;
      else {
        const goal = r.dir > 0 ? r.x1 : r.x0;
        const step = B.speed * dt;
        const passStop = r.stopX != null && !r.stopped && (r.x - r.stopX) * (r.x + r.dir * step - r.stopX) <= 0;
        if (passStop) { r.x = r.stopX; r.wait = B.stop; r.stopped = true; } // かみなりもんの 前で 止まる
        else if (Math.abs(goal - r.x) <= step) { r.x = goal; r.dir = -r.dir; r.wait = B.turn; r.stopped = false; } // はしで 向きを かえる
        else { r.x += r.dir * step; r.moving = true; r.anim += dt; }
      }
    }
    s.x = r.x;
    s.y = r.y;
    s.flip = r.dir < 0;
    s.walking = r.moving;
    s.busy = r.moving; // 走って いる あいだは てらまりんぐ できない（target.canRing）
    if (!catActive || !r.moving || r.hitCool > 0) return null;
    const c = this.play.cat;
    const cartX = r.x + r.dir * (B.hand - B.cartBack); // 人力車の まん中（車夫さんの うしろ）
    const hitShafu = Math.abs(c.x - r.x) < B.hitW && Math.abs(c.y - r.y) < B.hitH;
    const hitCart = Math.abs(c.x - cartX) < B.cartW && Math.abs(c.y - r.y) < B.hitH;
    if (!hitShafu && !hitCart) return null;
    r.hitCool = BAL.critter.cool;
    return { x: hitCart ? cartX : r.x, y: r.y + (c.y < r.y ? 4 : -4) };
  }

  updatePhotos(dt) {
    const P = BAL.photo;
    const c = this.play.cat;
    for (const t of this.play.spawner.targets) {
      if (!t.def.photo) continue;
      if (t.photoCool > 0) t.photoCool -= dt;
      if (t.serveT > 0) { t.serveT -= dt; continue; }
      if (t.photoCool > 0 || !t.canRing() || t.held) continue;
      if (Math.hypot(c.x - t.x, c.y - t.y) > P.near) continue;
      t.serveT = P.pose; // カメラを かまえる（target.sprite の [2]）
      t.photoCool = P.again;
      t.flip = c.x < t.x;
      this.play.onPhoto(t);
    }
  }

  things(ctx, cx, cy) {
    const r = this.r;
    if (!r || !this.shafu()) return [];
    return [{ y: r.y - 1, draw: () => this.drawCart(ctx, cx, cy) }];
  }

  // 人力車（車夫さんの うしろ。かじ棒の はしを 車夫さんの 手に）
  drawCart(ctx, cx, cy) {
    const r = this.r;
    const B = BAL.rickshaw;
    const d = PROPS.jinrikisha;
    const s = this.shafu();
    const hx = Math.round(r.x + r.dir * (s?.rest ? -B.restBack : B.hand)) - cx; // かじ棒の はし（休む ときは 人力車を おろして 車夫さんの うしろへ）
    const gy = Math.round(r.y) - cy;
    if (d?.img) {
      const v = r.moving && d.ride ? d.ride : d; // 走って いる ときは お客さんを のせた 絵（ride。絵が 上に 高いぶん oy も 大きい）
      const img = v.frames ? v.frames[Math.floor(r.anim * 8) % v.frames.length] : v.img;
      ctx.save();
      ctx.translate(hx, 0);
      if (r.dir < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -v.ox, gy - v.oy);
      ctx.restore();
      return;
    }
    // 絵が まだ ないときの かり（赤い 座席・黒い 車輪・かじ棒）
    const L = B.cartBack * 2;
    const x0 = r.dir > 0 ? hx - L : hx;
    const seatX = r.dir > 0 ? x0 : x0 + L - 26;
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(x0, gy - 22, L, 2); // かじ棒
    ctx.fillRect(seatX, gy - 34, 26, 18);
    ctx.fillStyle = '#c8402a';
    ctx.fillRect(seatX + 1, gy - 33, 24, 16);
    ctx.fillStyle = '#2a2a30';
    const wx = seatX + 13;
    ctx.fillRect(wx - 9, gy - 18, 18, 18);
    ctx.fillStyle = '#c8a060';
    ctx.fillRect(wx - 7, gy - 16, 14, 14);
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(wx - 1, gy - 10, 2, 2);
  }
}
