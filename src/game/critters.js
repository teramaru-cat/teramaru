// すなはまの 生きもの：カニ・ヤドカリ（みなみの うみべ〜。仕様書 §10）
// すな（地面 D）の 上だけを 歩く。カニは 横に ちょこちょこ すばやく、ヤドカリは ゆっくり。
// てらまるが ぶつかると 少し はじかれる（play.startKnock）。カニは そのあと すばやく にげ、ヤドカリは からに かくれる。
// てらまりんぐ・おねだりの 相手には ならない。数は areas.js の rules.critters（半分ずつ）、数値は BAL.critter。
// 絵は かり（ヴィジュアル班に おねがい中。SPR.critter.kani / yadokari の [歩き1, 歩き2, かくれる] が できたら そちらを 使う）

import { BAL } from '../data/balance.js';
import { SPR } from '../art/sprites.js';

const FOOT_W = 6;
const FOOT_H = 3;

class Critter {
  constructor(kind, x, y) {
    this.kind = kind; // kani | yadokari
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.t = Math.random() * 3; // いまの 動き・止まりの のこり秒数
    this.anim = Math.random() * 10;
    this.cool = 0; // >0 の間は ぶつからない（にげている・かくれている）
    this.hide = 0; // >0 の間は からに かくれている（ヤドカリ）
    this.moving = false;
    this.flip = false;
  }
}

export class Critters {
  constructor(town, start, n = 0) {
    this.list = [];
    const C = BAL.critter;
    const sand = [];
    for (let r = 0; r < town.rows; r++) {
      for (let c = 0; c < town.cols; c++) {
        if (town.grid[r][c] !== 'D') continue;
        const x = c * 16 + 8;
        const y = r * 16 + 12;
        if (Math.hypot(x - start.x, y - start.y) < C.placeDist || town.blocked(x, y, FOOT_W + 4, FOOT_H + 4)) continue;
        sand.push({ x, y });
      }
    }
    for (let i = 0; i < n && sand.length; i++) {
      const s = sand.splice(Math.floor(Math.random() * sand.length), 1)[0];
      this.list.push(new Critter(i % 2 ? 'yadokari' : 'kani', s.x, s.y));
    }
  }

  // ぶつかった 生きものを 返す（canHit：はじかれて いい ときだけ）
  update(dt, cat, town, canHit) {
    const C = BAL.critter;
    let hit = null;
    for (const k of this.list) {
      k.anim += dt;
      if (k.cool > 0) k.cool -= dt;
      if (k.hide > 0) { k.hide -= dt; k.moving = false; continue; }
      k.t -= dt;
      if (k.t <= 0) this.pick(k);
      k.moving = false;
      if (k.vx || k.vy) {
        const nx = k.x + k.vx * dt;
        const ny = k.y + k.vy * dt;
        if (town.ground(nx, ny) === 'D' && !town.blocked(nx, ny, FOOT_W, FOOT_H)) {
          k.x = nx;
          k.y = ny;
          k.moving = true;
        } else {
          k.t = 0; // すなの はし・物に ぶつかったら 向きを かえる
        }
      }
      if (!hit && canHit && k.cool <= 0 && Math.hypot(cat.x - k.x, cat.y - k.y) < C.hit) {
        hit = k;
        k.cool = C.cool;
        if (k.kind === 'yadokari') {
          k.hide = C.hide;
          k.vx = k.vy = 0;
        } else {
          // カニは てらまると はんたいへ すばやく にげる（横あるき）
          const s = k.x < cat.x ? -1 : 1;
          k.vx = s * C.kaniRun;
          k.vy = 0;
          k.t = 0.6;
        }
      }
    }
    return hit;
  }

  // つぎの 動き：カニは 横に ちょこちょこ、ヤドカリは ゆっくり どこかへ。ときどき 止まる
  pick(k) {
    const C = BAL.critter;
    if (Math.random() < 0.45) {
      k.vx = k.vy = 0;
      k.t = 0.6 + Math.random() * 1.6;
      return;
    }
    if (k.kind === 'kani') {
      k.vx = (Math.random() < 0.5 ? -1 : 1) * C.kaniSpeed;
      k.vy = (Math.random() - 0.5) * C.kaniSpeed * 0.3;
      k.t = 0.4 + Math.random() * 0.8;
    } else {
      const a = Math.random() * Math.PI * 2;
      k.vx = Math.cos(a) * C.yadoSpeed;
      k.vy = Math.sin(a) * C.yadoSpeed * 0.6;
      k.t = 1 + Math.random() * 2;
    }
    if (k.vx) k.flip = k.vx < 0;
  }

  things(ctx, cx, cy) {
    return this.list.map((k) => ({ y: k.y, draw: () => this.drawOne(ctx, k, cx, cy) }));
  }

  drawOne(ctx, k, cx, cy) {
    const x = Math.round(k.x) - cx;
    const y = Math.round(k.y) - cy;
    const step = k.moving ? Math.floor(k.anim * (k.kind === 'kani' ? 12 : 5)) % 2 : 0;
    const fr = SPR.critter?.[k.kind];
    if (fr) {
      const img = k.hide > 0 ? fr[2] : fr[step];
      const hw = Math.floor(img.width / 2);
      if (k.flip) {
        ctx.save();
        ctx.translate(x, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, -hw, y - img.height + 1);
        ctx.restore();
      } else {
        ctx.drawImage(img, x - hw, y - img.height + 1);
      }
      return;
    }
    // かりの 絵（たいらな 色の 四角）
    const R = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); };
    if (k.kind === 'kani') {
      R(-3, -4, 7, 3, '#d84030'); // こうら
      R(-2, -6, 1, 2, '#2a2a30'); // 目
      R(2, -6, 1, 2, '#2a2a30');
      R(-5, -5, 2, 2, '#e85a40'); // はさみ
      R(4, -5, 2, 2, '#e85a40');
      R(-3 + step, -1, 1, 1, '#a83020'); // 足
      R(3 - step, -1, 1, 1, '#a83020');
    } else {
      R(-3, -6, 6, 5, '#c89860'); // から
      R(-1, -5, 2, 2, '#f0d8b0');
      if (k.hide <= 0) {
        R(k.flip ? -5 : 3, -3, 2, 2, '#e08070'); // かお
        R(-2 + step, -1, 1, 1, '#c06050'); // 足
        R(1 - step, -1, 1, 1, '#c06050');
      }
    }
  }
}
