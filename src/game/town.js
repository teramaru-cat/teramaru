// 街のマップ：地面と建物を1枚の画像に描いておき、当たり判定も持つ

import { STAGES } from '../data/areas.js';
import { PROPS } from '../art/props.js';
import { SPR } from '../art/sprites.js';
import { TARGETS } from '../data/targets.js';
import { drawDepatoFloor, drawBoutique, drawIsland, drawAnnai } from '../art/depato.js';
import { drawNakamise } from '../art/asakusa.js';
import { makeCanvas, shade } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { makeRng } from '../core/rng.js';
import { tr, onLangChange } from '../i18n/index.js';
import { drawSkytreeNew, drawSolamachiNew } from '../art/solamachi.js';
import { drawAkibaStationNew, drawTowerNew, drawAkibaShopNew } from '../art/denkigai.js';
import { MACHI, treeKind, drawGroundNew, drawHomeNew, drawBuildingNew } from '../art/machi.js';
import { drawStationNew, drawTempleNew, drawUminoieNew } from '../art/tatemono.js';
import { drawNakamiseNew } from '../art/nakamise.js';
import { drawTower, drawAkibaShop, AKIBA_SHOPS, drawAkibaStation } from '../art/akiba.js';
import { drawSkytree, drawSolamachi, drawBridgeRails } from '../art/skytree.js';

export const TILE = 16;
// 雪（Y）・こおり（Z）の もよう（見くらべ用に きりかえ できる）
export const SNOW_STYLE = { on: true };

const GROUND = {
  S: { base: '#d8c8a8', line: '#c4b290', dot: ['#cdbd9c', '#e2d4b6'] },
  R: { base: '#63626b', line: null, dot: ['#6d6c75', '#5a5961'] },
  G: { base: '#7fb65a', line: null, dot: ['#6aa24a', '#93c96a'] },
  P: { base: '#c99a76', line: '#b0805c', dot: ['#d4a884'] },
  W: { base: '#5aa8d8', line: null, dot: ['#6ab8e4', '#4e9acb'] }, // 池（入れない）
  D: { base: '#e2cc98', line: null, dot: ['#d4bc84', '#ecd8ac'] }, // 遊び場の砂（歩ける）
  J: { base: '#dcd6ca', line: null, dot: ['#c8c0b2', '#ece8de', '#bcb4a6'] }, // お寺の 玉砂利
  I: { base: '#b4b0a8', line: '#94908a', dot: ['#a8a49c', '#c0bcb4'] }, // 石だたみ（参道）
  Y: { base: '#eef2f6', line: null, dot: ['#dfe6ee', '#fbfdff', '#d6dee8'] }, // 雪（ゆきの きたぐに）
  Z: { base: '#bfe0f0', line: null, dot: ['#d8eef8', '#a8d0e6', '#e8f6fc'] }, // こおり（上を 歩くと すべる）
  U: { base: '#4a9ad0', line: null, dot: ['#5aaadc', '#3e8cc2', '#8ccbe8'] }, // 海（入れない。池と ちがって 岸の 石は なし。みずのみ にも ならない）
  V: { base: '#9a5a44', line: null, dot: ['#8a4c38', '#a86a52', '#6e3c2e'] }, // 火山の 砂れき（富士山。赤茶）
  O: { base: '#5e4a44', line: null, dot: ['#4e3c36', '#6e5a52'] }, // 火口（入れない）
  N: { base: '#b8aa98', line: '#a09280', dot: ['#c4b6a4', '#ac9e8c'] }, // 石を しいた 道（五合目・山頂）
  H: { base: '#f6d8e2', line: null, dot: ['#f0c0d2', '#fae6ee', '#ee98b4'] }, // 花びらの じゅうたん（奥宮の 奥の 桜の せかい）
  // 家の中（チュートリアル）
  F: { base: '#c8955a', line: '#a87840', dot: ['#d2a068', '#bb8a50'] }, // 板の床
  K: { base: '#efe6d2', line: '#d6cab0', dot: ['#f4ecdc'] }, // 台所のタイル
  C: { base: '#d88a8a', line: '#c07070', dot: ['#e09a9a', '#cc7e7e'] }, // じゅうたん
  X: { base: '#e8dcc4', line: '#8a6a4a', dot: ['#e0d2b8'] }, // 壁（入れない）
  // デパートの 中（かり。ヴィジュアル班）
  M: { base: '#ece6dc', line: '#d8d0c2', dot: ['#f4f0e8', '#e2dace'] }, // つるつるの 石の床
};
const SOLID_GROUND = ['W', 'X', 'U', 'O'];

const towns = new Map();
onLangChange(() => towns.clear()); // 看板の文字が変わるので描き直す

// ステージの id → その地図の街（作るのは1回だけ）
export function getTown(stageId) {
  if (!towns.has(stageId)) towns.set(stageId, new Town(STAGES[stageId].map));
  return towns.get(stageId);
}

export class Town {
  constructor(stage) {
    this.stage = stage;
    this.cols = stage.cols;
    this.rows = stage.rows;
    this.w = stage.cols * TILE;
    this.h = stage.rows * TILE;
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill('S'));
    stage.paint({
      fill: (c0, r0, c1, r1, ch) => {
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) this.grid[r][c] = ch;
      },
    });
    this.solid = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) if (SOLID_GROUND.includes(this.grid[r][c])) this.solid[r][c] = true;
    // 一軒家（三角の屋根）は、屋根の横のあいたところを通れるように、形で当たりを見る（homes）
    this.homes = [];
    for (const b of stage.buildings) {
      if (b.kind === 'home') { this.homes.push(homeShape(b)); continue; }
      for (let r = b.r; r < b.r + b.h; r++) for (let c = b.c; c < b.c + b.w; c++) this.solid[r][c] = true;
    }
    // alt：絵が まだ ない 小物の かわり（ヴィジュアル班の 絵が できたら つかわれなく なる）
    // 絵は art（1つずつ ちがう 絵）→ type → alt（絵が まだの あいだの かわり）の 順に さがす
    const propDef = (p) => (MACHI.on && PROPS[p.type]?.variants?.[treeKind(p, TILE)]) || (PROPS[p.art] ?? PROPS[p.type] ?? PROPS[p.alt]);
    this.props = stage.props.filter(propDef).map((p) => ({ ...p, def: propDef(p) }));
    this.makePens(stage.pens ?? []);
    this.image = this.render();
  }

  // ステージ選択の 小さい 絵：地面と 建物に 小物（門・塔・木…）と 動かない 像（風神・雷神）を のせた 1まい（作るのは 1回だけ）
  get preview() {
    if (this._preview) return this._preview;
    const [c, x] = makeCanvas(this.w, this.h);
    x.drawImage(this.image, 0, 0);
    const things = this.props.map((p) => ({ y: p.def.under ? -Infinity : p.y, img: p.def.frames?.[0] ?? p.def.img, x: p.x - p.def.ox, top: p.y - p.def.oy }));
    for (const t of this.stage.fixedTargets ?? []) {
      const def = TARGETS[t.id];
      const img = def?.look?.deity && SPR.people[t.id]?.[0];
      if (img) things.push({ y: t.y + (def.sortAfter ?? 0), img, x: t.x - img.width / 2, top: t.y - img.height });
    }
    things.sort((a, b) => a.y - b.y);
    for (const t of things) x.drawImage(t.img, Math.round(t.x), Math.round(t.top));
    return (this._preview = c);
  }

  // 動物園の さく（うえの。地図の pens）：まわりを すき間の ない さくで かこむ。
  // 中の 動物は さくの 外に 出ない、人は 中に 入らない（target.js の canStand）。てらまるは 細く なって すり ぬける（game/ueno.js。2026-12-16 ユーザー）
  makePens(pens) {
    const F = 4; // さくの あつさ（当たり）
    this.pens = pens.map((p) => ({ ...p, x0: p.c * TILE, y0: p.r * TILE, x1: (p.c + p.w) * TILE, y1: (p.r + p.h) * TILE }));
    this.fences = [];
    for (const p of this.pens) {
      this.fences.push({ x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y0 + F, pen: p, side: 'n' });
      this.fences.push({ x0: p.x0, x1: p.x1, y0: p.y1 - F, y1: p.y1, pen: p, side: 's' });
      this.fences.push({ x0: p.x0, x1: p.x0 + F, y0: p.y0, y1: p.y1, pen: p, side: 'w' });
      this.fences.push({ x0: p.x1 - F, x1: p.x1, y0: p.y0, y1: p.y1, pen: p, side: 'e' });
    }
  }

  // 足元の 点が どの さくの 中か（なければ null）
  penAt(x, y) { return this.pens.find((p) => x > p.x0 && x < p.x1 && y > p.y0 && y < p.y1) ?? null; }

  // 足元の箱（中心 x, 下端 y）が通れないところに重なるか
  blocked(x, y, w, h) {
    const left = x - w / 2;
    const right = x + w / 2;
    const top = y - h;
    if (left < 0 || top < 0 || right > this.w || y > this.h) return true;
    const c0 = Math.floor(left / TILE);
    const c1 = Math.floor((right - 0.01) / TILE);
    const r0 = Math.floor(top / TILE);
    const r1 = Math.floor((y - 0.01) / TILE);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (this.solid[r]?.[c]) return true;
    for (const hm of this.homes) if (hm.hits(left, right, top, y)) return true;
    for (const f of this.fences) if (right > f.x0 && left < f.x1 && y > f.y0 && top < f.y1) return true;
    for (const p of this.props) {
      const s = p.def.solid;
      if (!s) continue;
      if (right > p.x - s.w / 2 && left < p.x + s.w / 2 && y > p.y - s.h && top < p.y) return true;
    }
    return false;
  }

  // その場所の 地面の 文字（S・R・Y・Z など）
  ground(x, y) { return this.grid[Math.floor(y / TILE)]?.[Math.floor(x / TILE)]; }

  // 足元のすぐそばに池があるか（池のふちで水を飲める）。
  // 足の当たり箱（はば10・高さ6）の外がわ 3ドットくらいまで。上の池は 頭のぶん少し遠くまで
  nearPond(x, y) {
    for (const [dx, dy] of [[-8, 0], [8, 0], [0, -9], [0, 4], [-7, -7], [7, -7], [-7, 3], [7, 3]]) {
      if (this.grid[Math.floor((y + dy) / TILE)]?.[Math.floor((x + dx) / TILE)] === 'W') return true;
    }
    return false;
  }

  render() {
    const [c, x] = makeCanvas(this.w, this.h);
    const rng = makeRng(this.stage.seed);
    // 地面
    for (let r = 0; r < this.rows; r++) {
      for (let col = 0; col < this.cols; col++) {
        const t = GROUND[this.grid[r][col]];
        const px = col * TILE;
        const py = r * TILE;
        x.fillStyle = t.base;
        x.fillRect(px, py, TILE, TILE);
        for (let i = 0; i < 6; i++) {
          x.fillStyle = rng.pick(t.dot);
          x.fillRect(px + rng.int(TILE), py + rng.int(TILE), 1, 1);
        }
        if (this.grid[r][col] === 'S') {
          x.fillStyle = t.line;
          x.fillRect(px, py + TILE - 1, TILE, 1);
          x.fillRect(px + TILE - 1, py, 1, TILE);
        } else if (this.grid[r][col] === 'P') {
          x.fillStyle = t.line;
          for (let yy = 0; yy < TILE; yy += 4) {
            x.fillRect(px, py + yy + 3, TILE, 1);
            const off = (yy / 4) % 2 ? 4 : 0;
            for (let xx = off; xx < TILE; xx += 8) x.fillRect(px + xx, py + yy, 1, 3);
          }
        } else if (this.grid[r][col] === 'I') {
          // 石だたみ：横長の 石が 段ごとに 半分 ずれて ならぶ
          x.fillStyle = t.line;
          x.fillRect(px, py + 7, TILE, 1);
          x.fillRect(px, py + 15, TILE, 1);
          x.fillRect(px + 11, py, 1, 7);
          x.fillRect(px + 3, py + 8, 1, 7);
        } else if (this.grid[r][col] === 'Y' && SNOW_STYLE.on) {
          // 雪：ふきだまりの なだらかな 線（うすい 青）と、きらっと 光る つぶ
          if (rng.int(3) === 0) {
            const ax = px + rng.int(TILE - 6), ay = py + 2 + rng.int(TILE - 4);
            x.fillStyle = '#d6dee8';
            x.fillRect(ax + 1, ay, 4, 1);
            x.fillRect(ax, ay + 1, 1, 1);
            x.fillRect(ax + 5, ay + 1, 1, 1);
          }
          x.fillStyle = '#ffffff';
          x.fillRect(px + rng.int(TILE), py + rng.int(TILE), 1, 1);
        } else if (this.grid[r][col] === 'Z' && SNOW_STYLE.on) {
          // こおり：ななめに 光る すじ（白）。ひびは 入れない（われそうで あぶなく 見える）
          if (rng.int(2) === 0) {
            const ax = px + 2 + rng.int(TILE - 6), ay = py + 4 + rng.int(TILE - 6);
            x.fillStyle = '#f2fbff';
            for (let i = 0; i < 4; i++) x.fillRect(ax + i, ay - i, 1, 1);
            x.fillRect(ax + 2, ay + 1, 1, 1);
          }
        } else if (this.grid[r][col] === 'J') {
          // 玉砂利：小さい 石の つぶを 多めに
          for (let i = 0; i < 10; i++) {
            x.fillStyle = rng.pick(t.dot);
            x.fillRect(px + rng.int(TILE), py + rng.int(TILE), 1, 1);
          }
        } else if (this.grid[r][col] === 'G' && rng() < 0.35) {
          x.fillStyle = '#5e9a40';
          const gx = px + rng.int(12);
          const gy = py + rng.int(12);
          x.fillRect(gx, gy + 1, 1, 2);
          x.fillRect(gx + 2, gy, 1, 3);
          x.fillRect(gx + 4, gy + 1, 1, 2);
        }
        // 家の中：床板・タイル・じゅうたん・壁
        if (this.grid[r][col] === 'M') drawDepatoFloor(x, px, py, col, r); // デパートの 石の 床（art/depato.js）
        else if (this.grid[r][col] === 'F') {
          // 板の床：横長の板が、段ごとに半分ずれて並ぶ（決まったパターン）
          x.fillStyle = t.base;
          x.fillRect(px, py, TILE, TILE); // 点々を消して、のっぺりした板に
          x.fillStyle = t.line;
          x.fillRect(px, py + 7, TILE, 1);
          x.fillRect(px, py + 15, TILE, 1);
          x.fillRect(px + 15, py, 1, 7); // 上の段の板のつなぎ目
          x.fillRect(px + 7, py + 8, 1, 7); // 下の段は半分ずらす
          x.fillStyle = '#d4a26a'; // 板の明るいすじ
          x.fillRect(px, py, TILE, 1);
          x.fillRect(px, py + 8, TILE, 1);
        } else if (this.grid[r][col] === 'K') {
          x.fillStyle = t.line;
          x.fillRect(px, py + 7, TILE, 1);
          x.fillRect(px + 7, py, 1, TILE);
          x.fillRect(px, py + 15, TILE, 1);
          x.fillRect(px + 15, py, 1, TILE);
        } else if (this.grid[r][col] === 'C') {
          const g = (rr, cc) => this.grid[rr]?.[cc];
          x.fillStyle = '#f0c8a0'; // ふちの模様
          if (g(r - 1, col) !== 'C') x.fillRect(px, py + 2, TILE, 1);
          if (g(r + 1, col) !== 'C') x.fillRect(px, py + TILE - 3, TILE, 1);
          if (g(r, col - 1) !== 'C') x.fillRect(px + 2, py, 1, TILE);
          if (g(r, col + 1) !== 'C') x.fillRect(px + TILE - 3, py, 1, TILE);
        } else if (this.grid[r][col] === 'X') {
          // 下も壁なら壁の上（こげ茶）、下が床なら壁の正面（壁紙と幅木）
          const below = this.grid[r + 1]?.[col];
          if (below === 'X' || below === undefined) {
            x.fillStyle = '#6a5040';
            x.fillRect(px, py, TILE, TILE);
            x.fillStyle = '#7a5e4c';
            x.fillRect(px, py, TILE, 1);
          } else {
            x.fillStyle = '#efe4cc';
            x.fillRect(px, py, TILE, TILE);
            x.fillStyle = '#e2d4b8';
            for (let xx = 2; xx < TILE; xx += 6) x.fillRect(px + xx, py, 1, TILE - 4);
            x.fillStyle = t.line;
            x.fillRect(px, py + TILE - 4, TILE, 4); // 幅木
            x.fillStyle = '#a8845e';
            x.fillRect(px, py + TILE - 4, TILE, 1);
          }
        }
        // 池：さざなみと、岸の石
        if (this.grid[r][col] === 'W') {
          x.fillStyle = '#9ad4f0';
          if (rng() < 0.5) x.fillRect(px + rng.int(10), py + rng.int(14), 5, 1);
          const g = (rr, cc) => this.grid[rr]?.[cc];
          x.fillStyle = '#b8b0a0';
          if (g(r - 1, col) && g(r - 1, col) !== 'W') { x.fillRect(px, py, TILE, 3); x.fillStyle = '#8a8478'; x.fillRect(px, py + 3, TILE, 1); x.fillStyle = '#b8b0a0'; }
          if (g(r + 1, col) && g(r + 1, col) !== 'W') x.fillRect(px, py + TILE - 3, TILE, 3);
          if (g(r, col - 1) && g(r, col - 1) !== 'W') x.fillRect(px, py, 3, TILE);
          if (g(r, col + 1) && g(r, col + 1) !== 'W') x.fillRect(px + TILE - 3, py, 3, TILE);
        }
        // 道路のふち（縁石）
        if (this.grid[r][col] === 'R') {
          x.fillStyle = '#a9a7ae';
          const g = (rr, cc) => this.grid[rr]?.[cc];
          if (g(r - 1, col) && g(r - 1, col) !== 'R') x.fillRect(px, py, TILE, 2);
          if (g(r + 1, col) && g(r + 1, col) !== 'R') x.fillRect(px, py + TILE - 2, TILE, 2);
          if (g(r, col - 1) && g(r, col - 1) !== 'R') x.fillRect(px, py, 2, TILE);
          if (g(r, col + 1) && g(r, col + 1) !== 'R') x.fillRect(px + TILE - 2, py, 2, TILE);
        }
      }
    }
    if (MACHI.on) drawGroundNew(x, this.grid, TILE, this.stage.seed); // 新しい 背景（art/machi.js。?art=old で 前の 絵）
    // 中央線
    x.fillStyle = '#e8e4d8';
    for (const l of this.stage.centerLines) {
      if (l.dir === 'h') {
        for (let px = l.c0 * TILE; px < (l.c1 + 1) * TILE; px += 16) {
          const cc = Math.floor(px / TILE);
          if (cc >= l.skip[0] && cc <= l.skip[1]) continue;
          x.fillRect(px + 2, l.r * TILE - 1, 9, 2);
        }
      } else {
        for (let py = l.r0 * TILE; py < (l.r1 + 1) * TILE; py += 16) {
          const rr = Math.floor(py / TILE);
          if (rr >= l.skip[0] && rr <= l.skip[1]) continue;
          x.fillRect(l.c * TILE - 1, py + 2, 2, 9);
        }
      }
    }
    // 横断歩道（白い帯は歩道と平行。渡る向きに帯が並ぶ）
    x.fillStyle = '#f2f0ea';
    for (const cw of this.stage.crosswalks) {
      const px = cw.c * TILE;
      const py = cw.r * TILE;
      if (cw.dir === 'v') {
        // 縦に渡る（道路は横向き）→ 横長の帯が縦に並ぶ
        for (let yy = 3; yy < cw.h * TILE - 3; yy += 6) x.fillRect(px + 3, py + yy, cw.w * TILE - 6, 3);
      } else {
        // 横に渡る（道路は縦向き）→ 縦長の帯が横に並ぶ
        for (let xx = 3; xx < cw.w * TILE - 3; xx += 6) x.fillRect(px + xx, py + 3, 3, cw.h * TILE - 6);
      }
    }
    // 地面だけの絵（てらまりんぐ画面の床に使う。建物の壁が後ろに見えないように）
    const [g, gctx] = makeCanvas(this.w, this.h);
    gctx.drawImage(c, 0, 0);
    this.groundImage = g;
    // 橋の てすり（地図の bridges。スカイツリーの おしなり橋）
    for (const br of this.stage.bridges ?? []) drawBridgeRails(x, br, TILE);
    // 建物
    for (const b of this.stage.buildings) drawBuilding(x, b);
    return c;
  }
}

// 一軒家の形：上は屋根の台形（上ほどせまい）、下は壁。足元の箱がその形に重なるか
const ROOF_K = 0.55; // 屋根の斜め（1ドット下がるごとに、はしが何ドット広がるか）
function homeShape(b) {
  const px = b.c * TILE;
  const py = b.r * TILE;
  const w = b.w * TILE;
  const h = b.h * TILE;
  const roofH = Math.floor(h * 0.48);
  return {
    hits(left, right, top, bottom) {
      if (right <= px || left >= px + w || bottom <= py || top >= py + h) return false;
      // 箱のいちばん下の行で見る（そこが屋根のいちばん広いところ）
      const yy = Math.min(bottom, py + h) - py;
      if (yy >= roofH) return true;
      const inset = Math.round((roofH - yy) * ROOF_K);
      return right > px + inset && left < px + w - inset;
    },
  };
}

// 一軒家（住宅地）：大きな瓦の屋根、窓2つ、玄関
function drawHome(x, b) {
  const px = b.c * TILE;
  const py = b.r * TILE;
  const w = b.w * TILE;
  const h = b.h * TILE;
  x.fillStyle = 'rgba(40,30,20,0.22)';
  x.fillRect(px + 2, py + h, w, 3); // 影
  // 壁
  const roofH = Math.floor(h * 0.48);
  const wallY = py + roofH - 2;
  const wallH = h - roofH + 2;
  x.fillStyle = shade(b.wall, -0.3);
  x.fillRect(px + 3, wallY, w - 6, wallH);
  x.fillStyle = b.wall;
  x.fillRect(px + 4, wallY, w - 8, wallH);
  x.fillStyle = shade(b.wall, -0.1);
  x.fillRect(px + 4, wallY, w - 8, 3); // 軒下のかげ
  // 屋根：上がせまい台形（両はしは壁より少しはみ出す）。瓦の横すじ
  for (let yy = 0; yy < roofH; yy++) {
    const inset = Math.round((roofH - yy) * ROOF_K);
    x.fillStyle = yy % 4 === 3 ? shade(b.roof, -0.2) : b.roof;
    x.fillRect(px + inset, py + yy, w - inset * 2, 1);
  }
  x.fillStyle = shade(b.roof, 0.3);
  x.fillRect(px + Math.round(roofH * ROOF_K), py, w - Math.round(roofH * ROOF_K) * 2, 1); // 棟
  x.fillStyle = shade(b.roof, -0.4);
  x.fillRect(px, py + roofH - 2, w, 2); // 軒先
  // 窓（左右に1つずつ。カーテン）
  const winY = wallY + 7;
  for (const wx of [px + 10, px + w - 26]) {
    x.fillStyle = shade(b.wall, -0.45);
    x.fillRect(wx - 1, winY - 1, 18, 14);
    x.fillStyle = '#a8d4e8';
    x.fillRect(wx, winY, 16, 12);
    x.fillStyle = '#d8f0fa';
    x.fillRect(wx + 1, winY + 1, 4, 1);
    x.fillStyle = '#f0e0e8';
    x.fillRect(wx, winY, 3, 12); // カーテン
    x.fillRect(wx + 13, winY, 3, 12);
    x.fillStyle = shade(b.wall, -0.45);
    x.fillRect(wx + 7, winY, 1, 12);
    x.fillStyle = shade(b.wall, -0.25);
    x.fillRect(wx - 2, winY + 13, 20, 2); // 窓台
  }
  // 玄関（ひさし・扉・表札）
  const dx = px + Math.floor(w / 2) - 6;
  x.fillStyle = shade(b.roof, -0.2);
  x.fillRect(dx - 3, py + h - 22, 18, 3);
  x.fillStyle = '#4a3222';
  x.fillRect(dx - 1, py + h - 19, 14, 19);
  x.fillStyle = '#8a5a3a';
  x.fillRect(dx, py + h - 18, 12, 18);
  x.fillStyle = '#a87048';
  x.fillRect(dx + 2, py + h - 16, 3, 6);
  x.fillRect(dx + 7, py + h - 16, 3, 6);
  x.fillStyle = '#f0d070';
  x.fillRect(dx + 9, py + h - 8, 1, 2);
  x.fillStyle = '#f6f2ea';
  x.fillRect(dx + 15, py + h - 14, 4, 3); // 表札
}

// 駅：平らな屋根、上に 横長の窓、まん中に 大きい看板と時計、下に 改札（入口の中に 改札機が ならぶ）
function drawStation(x, b) {
  const px = b.c * TILE;
  const py = b.r * TILE;
  const w = b.w * TILE;
  const h = b.h * TILE;
  x.fillStyle = 'rgba(40,30,20,0.22)';
  x.fillRect(px + 2, py + h, w, 3);
  // 屋根
  x.fillStyle = '#7a7e88';
  x.fillRect(px, py, w, 12);
  x.fillStyle = '#9a9ea8';
  x.fillRect(px, py, w, 2);
  x.fillStyle = '#5a5e68';
  x.fillRect(px, py + 10, w, 2);
  // 壁
  const wallY = py + 12;
  x.fillStyle = '#ece6da';
  x.fillRect(px, wallY, w, h - 12);
  x.fillStyle = '#d4ccbc';
  x.fillRect(px, wallY, 1, h - 12);
  x.fillRect(px + w - 1, wallY, 1, h - 12);
  // 横長の窓（ガラスの帯）
  x.fillStyle = '#5a6a7a';
  x.fillRect(px + 6, wallY + 6, w - 12, 14);
  x.fillStyle = '#a8d4e8';
  x.fillRect(px + 7, wallY + 7, w - 14, 12);
  x.fillStyle = '#5a6a7a';
  for (let xx = px + 7 + 15; xx < px + w - 8; xx += 16) x.fillRect(xx, wallY + 7, 1, 12);
  x.fillStyle = '#d8f0fa';
  for (let xx = px + 9; xx < px + w - 10; xx += 16) x.fillRect(xx, wallY + 8, 4, 1);
  // 看板（こい青に 白い字）
  const sign = tr(`sign.${b.sign ?? 'station'}`); // あきはばら駅は sign: 'akibaEki'
  const tw = textWidth(sign, 'small');
  const sw = tw + 12;
  const sx = px + Math.floor((w - sw) / 2);
  const sy = wallY + 26;
  x.fillStyle = '#2a3a6a';
  x.fillRect(sx, sy, sw, 13);
  x.fillStyle = '#3a5a9a';
  x.fillRect(sx + 1, sy + 1, sw - 2, 11);
  drawText(x, sign, sx + 6, sy + 3, { font: 'small', color: '#ffffff' });
  // 時計（看板の 左と右）
  for (const cxk of [sx - 14, sx + sw + 14]) {
    x.fillStyle = INK_T;
    x.fillRect(cxk - 6, sy - 1, 13, 13);
    x.fillStyle = '#f6f2ea';
    x.fillRect(cxk - 5, sy, 11, 11);
    x.fillStyle = INK_T;
    x.fillRect(cxk, sy + 1, 1, 5);
    x.fillRect(cxk, sy + 5, 4, 1);
  }
  // 改札の 入口
  const ew = Math.min(112, w - 48);
  const ex = px + Math.floor((w - ew) / 2);
  const eh = 34;
  const ey = py + h - eh;
  x.fillStyle = '#4a4e58';
  x.fillRect(ex - 2, ey - 2, ew + 4, eh + 2);
  x.fillStyle = '#2e323a';
  x.fillRect(ex, ey, ew, eh);
  x.fillStyle = '#3e4450';
  x.fillRect(ex, ey, ew, 10); // 奥の かべ
  // 改札機（ならんだ 箱。上に 青い 光）
  for (let gx = ex + 4; gx + 6 <= ex + ew - 2; gx += 14) {
    x.fillStyle = '#b8bcc4';
    x.fillRect(gx, ey + 16, 6, 18);
    x.fillStyle = '#8a8e98';
    x.fillRect(gx, ey + 16, 6, 2);
    x.fillStyle = '#5ab0f0';
    x.fillRect(gx + 2, ey + 19, 2, 2);
  }
  // 入口の 横の はしら
  x.fillStyle = '#c8c0b0';
  x.fillRect(ex - 8, ey, 4, eh);
  x.fillRect(ex + ew + 4, ey, 4, eh);
}
const INK_T = '#2a1d17';

// お寺の 本堂（temple）と 小さな 神社（shrine）：かわらの 大きな 屋根（下ほど 広がる）、朱色の 柱、
// まん中に おさいせん箱と すず。神社は 屋根が 茶色で、しめなわ。
function drawTemple(x, b) {
  const px = b.c * TILE;
  const py = b.r * TILE;
  const w = b.w * TILE;
  const h = b.h * TILE;
  const shrine = b.kind === 'shrine';
  x.fillStyle = 'rgba(40,30,20,0.22)';
  x.fillRect(px + 2, py + h, w, 3);
  // 屋根（上が せまく、下で はしまで 広がる。のき先は 少し そり上がる）
  const roofH = Math.floor(h * 0.5);
  const roof = shrine ? '#7a5a3a' : '#4a4e58';
  const inset = Math.floor(w * 0.18);
  for (let yy = 0; yy < roofH; yy++) {
    const k = Math.floor(inset * (1 - yy / (roofH - 1)));
    x.fillStyle = yy % 4 === 3 ? shade(roof, -0.25) : roof;
    x.fillRect(px + k, py + yy, w - k * 2, 1);
  }
  x.fillStyle = shade(roof, 0.3);
  x.fillRect(px + inset, py, w - inset * 2, 2); // むね
  x.fillStyle = shade(roof, -0.4);
  x.fillRect(px, py + roofH - 2, w, 2);
  x.fillRect(px, py + roofH - 4, 2, 2); // のき先の そり
  x.fillRect(px + w - 2, py + roofH - 4, 2, 2);
  // 壁と 柱
  const wallY = py + roofH;
  const wallH = h - roofH;
  x.fillStyle = shrine ? '#f2ead8' : '#e8dcc4';
  x.fillRect(px + 4, wallY, w - 8, wallH);
  x.fillStyle = '#c8402a';
  const posts = shrine ? 3 : 5;
  for (let i = 0; i < posts; i++) {
    const cx = px + 4 + Math.round((w - 12) * i / (posts - 1));
    x.fillRect(cx, wallY, 4, wallH);
  }
  x.fillRect(px + 4, wallY, w - 8, 3); // はり
  // おくの くらい 入口（まん中）
  const ew = shrine ? 24 : 48;
  const ex = px + Math.floor((w - ew) / 2);
  x.fillStyle = '#3a2a22';
  x.fillRect(ex, wallY + 6, ew, wallH - 6);
  // すずと ひも（しめなわ）
  const cx = px + Math.floor(w / 2);
  if (shrine) {
    x.fillStyle = '#e8d8a0';
    x.fillRect(ex - 2, wallY + 4, ew + 4, 3);
    x.fillStyle = '#f6f2ea';
    for (let xx = ex + 2; xx < ex + ew; xx += 6) x.fillRect(xx, wallY + 7, 2, 4);
  }
  x.fillStyle = '#e8b830';
  x.fillRect(cx - 2, wallY + 7, 5, 5);
  x.fillStyle = '#d84040';
  x.fillRect(cx, wallY + 12, 1, 8);
  // おさいせん箱
  const bw = shrine ? 18 : 30;
  x.fillStyle = INK_T;
  x.fillRect(cx - bw / 2 - 1, py + h - 12, bw + 2, 12);
  x.fillStyle = '#8a5a34';
  x.fillRect(cx - bw / 2, py + h - 11, bw, 11);
  x.fillStyle = '#5a3a24';
  for (let xx = cx - bw / 2 + 2; xx < cx + bw / 2 - 1; xx += 3) x.fillRect(xx, py + h - 11, 1, 4);
}

// 海の家（すなはま）：トタンの 屋根、のき下に 看板、前は ひらいていて 中が 見える（木の 柱・板の ゆか）。
// b.stalls：左から じゅんの 売り場（建物の はばを 等分）。それぞれ のれん（noren：売っている もの）と 店先（shop で かわる）を 描く。
// 左右の はしには よしず（あしの すだれ）を 上から 下まで たらす
function drawUminoie(x, b) {
  const px = b.c * TILE, py = b.r * TILE, w = b.w * TILE, h = b.h * TILE;
  const WOOD = b.wall, POST = '#8a6038', DARK = '#4a3426', DECK = '#b8885a';
  const YOSHI = '#d0b070', YOSHI2 = '#a88848';
  x.fillStyle = 'rgba(40,30,20,0.22)';
  x.fillRect(px + 2, py + h, w, 3);
  // トタンの 屋根（たての すじ）
  const roofH = 20;
  x.fillStyle = b.roof; x.fillRect(px, py, w, roofH);
  x.fillStyle = shade(b.roof, -0.18);
  for (let xx = 2; xx < w; xx += 4) x.fillRect(px + xx, py, 1, roofH);
  x.fillStyle = shade(b.roof, 0.25); x.fillRect(px, py, w, 1);
  x.fillStyle = shade(b.roof, -0.35); x.fillRect(px, py + roofH - 2, w, 2);
  // のき（板）
  const eaveY = py + roofH, eaveH = 9;
  x.fillStyle = WOOD; x.fillRect(px, eaveY, w, eaveH);
  x.fillStyle = shade(WOOD, -0.2); x.fillRect(px, eaveY + eaveH - 1, w, 1);
  // 中（ひらいた 前）
  const inY = eaveY + eaveH, deckY = py + h - 8;
  x.fillStyle = DARK; x.fillRect(px, inY, w, deckY - inY);
  x.fillStyle = shade(DARK, 0.15); x.fillRect(px, inY + 10, w, deckY - inY - 10); // おくの かべの 下
  const stalls = b.stalls ?? [{ shop: b.sign, noren: [] }];
  const sw = Math.floor(w / stalls.length);
  stalls.forEach((st, i) => drawStall(x, st.shop, px + i * sw, sw, deckY));
  // 板の ゆか（前の だん）
  x.fillStyle = DECK; x.fillRect(px, deckY, w, 8);
  x.fillStyle = shade(DECK, -0.2);
  x.fillRect(px, deckY, w, 1);
  for (let xx = 8; xx < w; xx += 12) x.fillRect(px + xx, deckY + 1, 1, 7);
  x.fillStyle = shade(DECK, -0.35); x.fillRect(px, py + h - 1, w, 1);
  // 柱（両はしと 売り場の さかい）
  x.fillStyle = POST;
  for (let i = 0; i <= stalls.length; i++) x.fillRect(Math.min(px + w - 3, px + i * sw - (i ? 1 : 0)), inY, 3, deckY - inY);
  // よしず：左右の はしに 上から 下まで
  const yoshi = (x0, y0, ww, hh) => {
    x.fillStyle = YOSHI; x.fillRect(x0, y0, ww, hh);
    x.fillStyle = YOSHI2;
    for (let xx = 1; xx < ww; xx += 2) x.fillRect(x0 + xx, y0, 1, hh - (xx % 4 === 1 ? 0 : 1));
    x.fillRect(x0, y0 + 2, ww, 1);
  };
  yoshi(px + 3, inY, 10, deckY - inY); yoshi(px + w - 13, inY, 10, deckY - inY);
  // のれん：売り場ごとに、売っている ものを 1まいに 1つずつ（屋根の 色に 白い 字）。はばは 字に あわせ、売り場の まん中に そろえる
  const NC = shade(b.roof, -0.1), NH = 13;
  stalls.forEach((st, si) => {
    const words = (st.noren ?? []).map((id) => tr(`sign.${id}`));
    if (!words.length) return;
    const tws = words.map((t) => textWidth(t, 'small'));
    const room = sw - 6;
    let pad = 6;
    const sum = () => tws.reduce((a, t) => a + t + pad, 0) + (words.length - 1) * 2;
    while (pad > 2 && sum() > room) pad--;
    let nx = px + si * sw + Math.floor((sw - sum()) / 2);
    words.forEach((t, i) => {
      const nw = tws[i] + pad;
      x.fillStyle = shade(NC, -0.35); x.fillRect(nx - 1, inY, nw + 2, NH + 1);
      x.fillStyle = NC; x.fillRect(nx, inY, nw, NH);
      x.fillStyle = shade(NC, -0.35);
      for (let k = nx + 8; k < nx + nw - 4; k += 10) x.fillRect(k, inY + NH - 4, 1, 4); // きれめ
      drawText(x, t, nx + Math.floor(pad / 2), inY + 3, { font: 'small', color: '#ffffff' });
      nx += nw + 2;
    });
  });
  // 看板（のきの まん中）
  if (b.sign) {
    const sign = tr(`sign.${b.sign}`);
    const gw = textWidth(sign, 'small') + 8;
    const sx = px + Math.floor((w - gw) / 2), sy = eaveY - 2;
    x.fillStyle = '#3a2a20'; x.fillRect(sx, sy, gw, 11);
    x.fillStyle = '#fff6e0'; x.fillRect(sx + 1, sy + 1, gw - 2, 9);
    drawText(x, sign, sx + 4, sy + 2, { font: 'small', color: '#3a2a20' });
  }
}

// 海の家の 売り場の 店先（sx から はば sw。のれんの 下に 見える ところ）
//   yakisoba 鉄板／kakigori 氷けずり機と シロップ／karaage あげなべと からあげ・フランクフルト／nomimono 氷の たるに ラムネと ビールの ジョッキ
//   ramen 大なべと どんぶり／sandal（ビーチグッズ）ビーサンの たなと バケツ・スコップ
function drawStall(x, shop, sx, sw, deckY) {
  const R = (xx, yy, ww, hh, col) => { x.fillStyle = col; x.fillRect(xx, yy, ww, hh); };
  if (shop === 'sandal') {
    R(sx + 5, deckY - 6, sw - 10, 6, '#8a6038');
    const cols = ['#e04040', '#3a8ad0', '#f0c020', '#40a860', '#f070a0'];
    let xx = sx + 8, i = 0;
    for (; xx + 7 < sx + sw / 2 - 2; i++, xx += 8) { R(xx, deckY - 5, 3, 4, cols[i % 5]); R(xx + 4, deckY - 5, 3, 4, cols[i % 5]); R(xx + 1, deckY - 5, 1, 2, '#ffffff'); R(xx + 5, deckY - 5, 1, 2, '#ffffff'); }
    for (const bc of ['#f0c020', '#3a8ad0']) { // バケツと スコップ
      R(xx + 1, deckY - 8, 7, 7, bc); R(xx + 1, deckY - 8, 7, 1, shade(bc, -0.3));
      R(xx + 2, deckY - 10, 5, 1, '#2a2a30'); R(xx + 1, deckY - 9, 1, 1, '#2a2a30'); R(xx + 7, deckY - 9, 1, 1, '#2a2a30');
      R(xx + 9, deckY - 9, 1, 5, '#e04040'); R(xx + 8, deckY - 4, 3, 3, '#e04040');
      xx += 13;
    }
    for (; xx + 7 < sx + sw - 6; i++, xx += 8) { R(xx, deckY - 5, 3, 4, cols[i % 5]); R(xx + 4, deckY - 5, 3, 4, cols[i % 5]); R(xx + 1, deckY - 5, 1, 2, '#ffffff'); R(xx + 5, deckY - 5, 1, 2, '#ffffff'); }
    return;
  }
  // カウンター
  const kx = sx + 8, kw = sw - 16;
  R(kx, deckY - 9, kw, 9, '#c8b090');
  R(kx, deckY - 9, kw, 1, shade('#c8b090', -0.25)); R(kx, deckY - 1, kw, 1, shade('#c8b090', -0.25));
  const top = deckY - 9;
  if (shop === 'yakisoba') {
    R(kx + 4, top - 4, kw - 8, 4, '#5a5a62'); // 鉄板
    for (let xx = kx + 7; xx < kx + kw - 8; xx += 3) R(xx, top - 5 + (xx % 2), 2, 2, '#b8743a'); // めん
    for (let xx = kx + 10; xx < kx + kw - 8; xx += 14) R(xx, top - 4, 1, 1, '#40a860'); // キャベツ
  } else if (shop === 'kakigori') {
    // 氷けずり機（赤い 台に 氷）と シロップの びん 3本
    R(kx + 6, top - 12, 10, 12, '#d84040'); R(kx + 8, top - 10, 6, 4, '#e8f6fc'); R(kx + 6, top - 12, 10, 1, shade('#d84040', -0.3));
    let xx = kx + 22;
    for (const c of ['#e83a4a', '#5ac040', '#3a9ae8']) { R(xx, top - 7, 4, 7, c); R(xx + 1, top - 9, 2, 2, '#f6f2ea'); xx += 7; }
    for (; xx + 7 < kx + kw - 2; xx += 9) { R(xx, top - 4, 7, 4, '#a8d8f0'); R(xx + 1, top - 6, 5, 2, '#fbfdff'); } // かき氷の うつわ
  } else if (shop === 'karaage') {
    R(kx + 4, top - 5, 16, 5, '#5a5a62'); R(kx + 5, top - 5, 14, 2, '#e0b040'); // あげなべ
    R(kx + 24, top - 3, Math.min(28, kw - 30), 3, '#d8d8d8'); // バット
    for (let xx = kx + 25; xx < kx + 24 + Math.min(28, kw - 30) - 2; xx += 4) R(xx, top - 5 + (xx % 3 === 0 ? 0 : 1), 3, 2, '#b86a2a');
    for (let xx = kx + kw - 6; xx > kx + 56 && xx > kx + kw - 22; xx -= 5) { R(xx, top - 8, 1, 8, '#c8a070'); R(xx - 1, top - 8, 3, 5, '#c8603a'); } // フランクフルト
  } else if (shop === 'nomimono') {
    // 氷の たる（ラムネの びん）と ビールの ジョッキ
    R(kx + 4, top - 5, 20, 5, '#3a8ad0'); R(kx + 5, top - 5, 18, 1, '#e8f4fc');
    for (let xx = kx + 6; xx < kx + 22; xx += 4) R(xx, top - 9, 2, 4, '#7ad0e8');
    for (let xx = kx + 30; xx + 6 < kx + kw - 2; xx += 9) { R(xx, top - 7, 6, 7, '#f0b030'); R(xx, top - 8, 6, 2, '#fbfdff'); R(xx + 6, top - 5, 2, 3, '#e8e0c8'); }
  } else if (shop === 'ramen') {
    // 大なべ（ゆげ）と どんぶり
    R(kx + 4, top - 8, 16, 8, '#8a8a92'); R(kx + 4, top - 8, 16, 1, '#b8b8c0');
    R(kx + 8, top - 11, 1, 2, '#e8ecf4'); R(kx + 14, top - 12, 1, 2, '#e8ecf4');
    for (let xx = kx + 26; xx + 8 < kx + kw - 2; xx += 11) { R(xx, top - 4, 8, 4, '#d84040'); R(xx + 1, top - 5, 6, 1, '#f0d070'); R(xx + 2, top - 3, 4, 1, '#f6f2ea'); }
  }
}

// サーフボード（たて。bx は 左はし、by は 下はし。はば bw、高さ bh）。ふちは こい 線、まん中に 1本 線（ストリンガー）
function surfBoard(x, bx, by, bw, bh, col, line) {
  const shape = (ox, oy, ww, hh, c) => {
    x.fillStyle = c;
    for (let yy = 0; yy < hh; yy++) {
      const ins = yy === 0 ? 2 : yy === 1 || yy === hh - 1 ? 1 : 0;
      x.fillRect(ox + ins, oy + yy, ww - ins * 2, 1);
    }
  };
  shape(bx, by - bh, bw, bh, '#2a2a30');
  shape(bx + 1, by - bh + 1, bw - 2, bh - 2, col);
  x.fillStyle = line;
  x.fillRect(bx + Math.floor(bw / 2), by - bh + 3, 1, bh - 5);
}
// サーフショップ（sign: 'surf'）の 店先（ボードの 長さ 180cm ほど＝31ドット、はば 7ドット）
const BOARDS = [['#f0c030', '#f6f2ea'], ['#40b8d8', '#f6f2ea'], ['#f07080', '#f6f2ea'], ['#f6f2ea', '#3a8ad0']];
function drawSurfFront(x, b, px, py, w, h) {
  // 左に 木の ラック。ボードを 4まい ならべて 立てる
  const by = py + h, rx = px + 4, rw = 38;
  for (let i = 0; i < 4; i++) surfBoard(x, rx + 2 + i * 9, by - 1, 7, 31, ...BOARDS[i]);
  x.fillStyle = '#2a2a30'; x.fillRect(rx, by - 12, rw, 4); x.fillRect(rx, by - 12, 3, 12); x.fillRect(rx + rw - 3, by - 12, 3, 12);
  x.fillStyle = '#a8784a'; x.fillRect(rx + 1, by - 11, rw - 2, 2); x.fillRect(rx + 1, by - 11, 1, 11); x.fillRect(rx + rw - 2, by - 11, 1, 11);
}
// 魚市場（sign: 'kaisen'）の 店先：トロ箱の 氷の 上に 魚
// 魚の 絵（右むき。o ふち・B 体・W おなか・e 目）。大きさは 現実に あわせて すこし 大きめ（30cm ほど＝はば 11）
const FISH_ROWS = {
  s: ['.....oooo..', 'oo..oBBBBo.', 'oBooBBBBBeo', 'oo..oWWWWo.', '.....oooo..'],
};
const FISH_COL = [['#7a9ab8', '#e8eef4'], ['#e05a5a', '#f6c8c0'], ['#5a7a9a', '#d8e4ec'], ['#c8a070', '#f0e4d0']];
function fish(x, fx, fy, k, size = 's') {
  const [B, W] = FISH_COL[k % FISH_COL.length];
  const pal = { o: '#2a2a30', B, W, e: '#ffffff' };
  FISH_ROWS[size].forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = pal[ch]; x.fillRect(fx + xx, fy + yy, 1, 1); } }));
}
// トロ箱（ななめ 上から：手前の 木の 面と、上に 氷と 魚）。by は 下はし
function troBox(x, bx, by, bw, k, size = 's') {
  const fh = size === 's' ? 5 : 7, top = by - 4 - fh - 2;
  x.fillStyle = '#2a2a30'; x.fillRect(bx, top, bw, by - top);
  x.fillStyle = '#d8f0f8'; x.fillRect(bx + 1, top + 1, bw - 2, fh + 1);
  x.fillStyle = '#c8945a'; x.fillRect(bx + 1, by - 4, bw - 2, 3);
  const fw = FISH_ROWS[size][0].length + 1, n = Math.max(1, Math.floor((bw - 1) / fw)); // 魚と 魚の あいだは 1ドット あける
  for (let i = 0; i < n; i++) fish(x, bx + 1 + Math.floor((bw - 1 - n * fw) / 2) + i * fw, top + 1, k + i, size);
}
function drawKaisenFront(x, b, px, py, w, h) {
  // ドアの 左右に トロ箱（ななめ 上から 見て、氷に 魚 2ひき ずつ）
  const by = py + h, dl = px + Math.floor(w / 2) - 7, dr = px + Math.floor(w / 2) + 7;
  troBox(x, px + 3, by, 26, 0); troBox(x, dl - 27, by, 26, 2);
  troBox(x, dr + 1, by, 26, 1); troBox(x, px + w - 29, by, 26, 3);
}

function drawBuilding(x, b) {
  if (MACHI.on) { // 駅・お寺・海の家（art/tatemono.js）
    if (b.kind === 'uminoie') { drawUminoieNew(x, b, TILE); return; }
    if (b.kind === 'station' && b.sign !== 'akibaEki') { drawStationNew(x, b, TILE); return; }
    if (b.kind === 'temple' || b.kind === 'shrine') { drawTempleNew(x, b, TILE); return; }
    // あきはばら（art/denkigai.js）
    if (b.sola) { drawSolamachiNew(x, b, TILE); return; } // art/solamachi.js
    if (b.skytree) { drawSkytreeNew(x, b, tr(`sign.${b.sign}`), TILE); return; }
    if (b.sign === 'akibaEki') { drawAkibaStationNew(x, b, tr('sign.akibaEki'), TILE); return; }
    if (b.tower) { drawTowerNew(x, b, tr(`sign.${b.sign}`), TILE); return; }
    if (b.kind === 'shop' && AKIBA_SHOPS.includes(b.sign)) { drawAkibaShopNew(x, b, tr(`sign.${b.sign}`), TILE); return; }
  }
  if (b.kind === 'uminoie') { drawUminoie(x, b); return; }
  if (b.kind === 'home') { if (MACHI.on) drawHomeNew(x, b, TILE); else drawHome(x, b); return; }
  if (b.kind === 'station' && b.sign === 'akibaEki') { drawAkibaStation(x, b, tr('sign.akibaEki'), TILE); return; } // あきはばら駅（高架の 電車と 広告。art/akiba.js）
  if (b.kind === 'station') { drawStation(x, b); return; }
  if (b.kind === 'temple' || b.kind === 'shrine') { drawTemple(x, b); return; }
  // デパートの 中（art/depato.js）
  if (b.kind === 'boutique') { drawBoutique(x, b, b.c * TILE, b.r * TILE, b.w * TILE, b.h * TILE); return; }
  if (b.kind === 'island') { drawIsland(x, b, b.c * TILE, b.r * TILE, b.w * TILE, b.h * TILE); return; }
  if (b.kind === 'nakamise' && MACHI.on) { drawNakamiseNew(x, b, TILE); return; } // art/nakamise.js
  if (b.kind === 'nakamise') { drawNakamise(x, b, b.c * TILE, b.r * TILE, b.w * TILE, b.h * TILE); return; } // あさくさの なかみせ（art/asakusa.js）
  if (b.kind === 'annai') { drawAnnai(x, b, b.c * TILE, b.r * TILE, b.w * TILE, b.h * TILE); return; }
  if (b.sola) { drawSolamachi(x, b, TILE); return; } // スカイツリーの 左右の ソラマチ（長い たてもの。art/skytree.js）
  if (b.skytree) { drawSkytree(x, b, tr(`sign.${b.sign}`), TILE); return; } // スカイツリーの 足もとの ビルと タワー（art/skytree.js）
  if (b.tower) { drawTower(x, b, tr(`sign.${b.sign}`), TILE); return; } // あきはばらの 電気街の 高い ビル（縦長の 看板。art/akiba.js）
  if (b.kind === 'shop' && AKIBA_SHOPS.includes(b.sign)) { drawAkibaShop(x, b, tr(`sign.${b.sign}`), TILE); return; } // 電気街の 小さな 店（ロボット・メイドカフェ・パーツ・ジャンク・パソコン・アニメ。art/akiba.js）
  const px = b.c * TILE;
  const py = b.r * TILE;
  const w = b.w * TILE;
  const h = b.h * TILE;
  if (MACHI.on && b.h >= 4) { // 新しい 背景（art/machi.js。?art=old で 前の 絵）
    const front = b.sign === 'surf' ? drawSurfFront : b.sign === 'kaisen' ? drawKaisenFront : null;
    drawBuildingNew(x, b, TILE, b.sign && tr(`sign.${b.sign}`), front && ((...a) => front(x, b, ...a)));
    return;
  }

  // 影
  x.fillStyle = 'rgba(40,30,20,0.22)';
  x.fillRect(px + 2, py + h, w, 3);

  // 屋根
  const roofH = Math.min(30, Math.floor(h * 0.3));
  x.fillStyle = b.roof;
  x.fillRect(px, py, w, roofH);
  x.fillStyle = shade(b.roof, -0.18);
  for (let yy = 3; yy < roofH - 2; yy += 4) x.fillRect(px, py + yy, w, 1);
  x.fillStyle = shade(b.roof, 0.25);
  x.fillRect(px, py, w, 1);
  x.fillStyle = shade(b.roof, -0.35);
  x.fillRect(px, py + roofH - 2, w, 2);

  // 壁
  const wallY = py + roofH;
  const wallH = h - roofH;
  x.fillStyle = b.wall;
  x.fillRect(px, wallY, w, wallH);
  x.fillStyle = shade(b.wall, -0.12);
  x.fillRect(px, wallY, 1, wallH);
  x.fillRect(px + w - 1, wallY, 1, wallH);
  x.fillRect(px, wallY, w, 1);

  const storeH = b.kind === 'shop' || b.kind === 'hospital' ? 28 : 18;
  const upperH = wallH - storeH;

  // 上の階の窓
  const winRows = Math.max(0, Math.floor((upperH - 6) / 14));
  for (let row = 0; row < winRows; row++) {
    for (let wx = px + 6; wx + 10 <= px + w - 4; wx += 18) {
      const wy = wallY + 5 + row * 14;
      x.fillStyle = shade(b.wall, -0.4);
      x.fillRect(wx - 1, wy - 1, 12, 10);
      x.fillStyle = '#a8d4e8';
      x.fillRect(wx, wy, 10, 8);
      x.fillStyle = '#d8f0fa';
      x.fillRect(wx + 1, wy + 1, 3, 1);
      x.fillRect(wx + 1, wy + 2, 1, 2);
      x.fillStyle = shade(b.wall, -0.4);
      x.fillRect(wx + 5, wy, 1, 8);
    }
  }

  const storeY = py + h - storeH;
  if (b.kind === 'shop') {
    // 日よけ（しま模様、下はギザギザ）
    for (let xx = 0; xx < w; xx++) {
      x.fillStyle = Math.floor(xx / 4) % 2 ? '#ffffff' : b.awning;
      x.fillRect(px + xx, storeY, 1, 7);
      if (xx % 2 === 0) x.fillRect(px + xx, storeY + 7, 1, 1);
    }
    x.fillStyle = shade(b.awning, -0.3);
    x.fillRect(px, storeY, w, 1);
    // ショーウィンドウ
    x.fillStyle = shade(b.wall, -0.45);
    x.fillRect(px + 4, storeY + 10, w - 8, 13);
    x.fillStyle = '#9fcfe2';
    x.fillRect(px + 5, storeY + 11, w - 10, 11);
    x.fillStyle = '#d8f0fa';
    for (let xx = px + 7; xx < px + w - 8; xx += 12) x.fillRect(xx, storeY + 12, 4, 1);
  }
  if (b.kind === 'hospital') {
    x.fillStyle = '#9fd8c8';
    x.fillRect(px + 4, storeY + 6, w - 8, 18);
    x.fillStyle = '#d8f4ec';
    x.fillRect(px + 6, storeY + 8, w - 12, 2);
    // 赤十字
    const cx = px + Math.floor(w / 2);
    const cy = wallY + Math.floor(upperH / 2);
    x.fillStyle = '#ffffff';
    x.fillRect(cx - 9, cy - 9, 18, 18);
    x.fillStyle = '#e04848';
    x.fillRect(cx - 2, cy - 7, 5, 15);
    x.fillRect(cx - 7, cy - 2, 15, 5);
  }
  // 扉
  const dx = px + Math.floor(w / 2) - 5;
  x.fillStyle = '#4a3222';
  x.fillRect(dx - 1, py + h - 17, 12, 17);
  x.fillStyle = b.kind === 'hospital' ? '#7ab8c8' : '#7a5236';
  x.fillRect(dx, py + h - 16, 10, 16);
  x.fillStyle = '#f0d070';
  x.fillRect(dx + 7, py + h - 9, 1, 2);

  if (b.sign === 'surf') drawSurfFront(x, b, px, py, w, h);
  if (b.sign === 'kaisen') drawKaisenFront(x, b, px, py, w, h);

  // 看板
  if (b.sign) {
    const sign = tr(`sign.${b.sign}`);
    const tw = textWidth(sign, 'small');
    const sw = tw + 8;
    const sx = px + Math.floor((w - sw) / 2);
    const sy = b.kind === 'shop' ? storeY - 12 : wallY + 3;
    if (b.neon) {
      // ネオンの 看板（よるの はんかがい）：こい 地に 光る 色の ふちと 字
      x.fillStyle = b.neon;
      x.fillRect(sx - 1, sy - 1, sw + 2, 13);
      x.fillStyle = '#2a1a3a';
      x.fillRect(sx + 1, sy + 1, sw - 2, 9);
      drawText(x, sign, sx + 4, sy + 2, { font: 'small', color: b.neon });
    } else {
      x.fillStyle = '#3a2a20';
      x.fillRect(sx, sy, sw, 11);
      x.fillStyle = '#fff6e0';
      x.fillRect(sx + 1, sy + 1, sw - 2, 9);
      drawText(x, sign, sx + 4, sy + 2, { font: 'small', color: '#3a2a20' });
    }
  }
}
