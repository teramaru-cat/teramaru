// 街の 背景の 絵（新しい 版）：地面・一軒家・店・アパート・びょういん・木・生け垣・花の はち
// きまり（docs/ドット絵の研究.md §7）：ベタ塗り・ふち 1ドット・立体の 影なし・ひとりぼっちの ドットを 作らない。
//   背景は コントラストを ひくく、ふちは こげ茶では なく その 色の こい 色（人と てらまるを めだたせる ため）。
// 大きさは 人の 背（29ドット＝165cm、1ドット≒6cm）に あわせる：ドア 34ドット≒2m、窓の 下は こしの 高さ。
// 当たり判定（建物の マス・木の 幹）は 前の 絵と 同じ。これが 既定。?art=old で 前の 絵（くらべる 用）。

import { makeCanvas, shade } from '../core/renderer.js';
import { makeRng } from '../core/rng.js';
import { drawText, textWidth } from '../core/text.js';

export const MACHI = { on: typeof location === 'undefined' || new URLSearchParams(location.search).get('art') !== 'old' };

const pen = (x) => (xx, yy, ww, hh, col) => { x.fillStyle = col; x.fillRect(xx, yy, ww, hh); };
// 文字の 表を そのまま 置く
function stamp(x, rows, px, py, pal) {
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(px + i, py + j, 1, 1); } }));
}
const hash = (a, b) => { let h = Math.imul(a + 11, 0x9e3779b1) ^ Math.imul(b + 7, 0x85ebca6b); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return (h ^ (h >>> 13)) >>> 0; };
// 木の しゅるい（場所で きまる）
export const treeKind = (p, T) => hash(Math.round(p.x / T), Math.round(p.y / T)) % 2;

// ---- 地面 ----
const G = { base: '#86b95e', patch: '#7eb157', tuft: '#5f9644', edge: '#5f9644', light: '#97c76c' };
const TUFTS = [
  ['t...t', 't.t.t', '.ttt.'],
  ['.t..', 't.t.', '.tt.'],
];
const FLOWER = ['.f.', 'fyf', '.f.'];
// 草の ふち（48ドットで ひとまわり。草が 外へ はみ出す 長さ）。ゆるい 山を 大小 まぜて、段は 1ドットずつ
const FRINGE = [...'000111122222111100000111112222333332222111110000'].map(Number);

export function drawGroundNew(x, grid, T, seed) {
  const R = pen(x);
  const rng = makeRng(seed + 7001);
  const at = (r, c) => grid[r]?.[c];
  const rows = grid.length, cols = grid[0].length;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const px = c * T, py = r * T, k = at(r, c), h = hash(c, r);
    if (k === 'S') {
      // 歩道：大きな 平板。目地は うすく。ときどき 色の ちがう 板
      R(px, py, T, T, h % 11 === 0 ? '#d4c5a6' : h % 11 === 5 ? '#dbcdae' : '#d8c9aa');
      R(px, py + 15, T, 1, '#ccbc9b'); R(px + 15, py, 1, T, '#ccbc9b');
    } else if (k === 'R') {
      R(px, py, T, T, '#666570');
      if (h % 7 === 0) { R(px + 3, py + 6, 5, 1, '#6e6d78'); R(px + 5, py + 7, 5, 1, '#6e6d78'); }
    } else if (k === 'P') {
      // れんが：目地を うすく、ときどき 色の ちがう れんが（ひとつ まるごと）
      R(px, py, T, T, '#cb9f7c');
      for (let j = 0; j < 4; j++) {
        const off = j % 2 ? 4 : 0;
        const pick = (h >> (j * 3)) % 9;
        if (pick === 0) R(px + off + 1, py + j * 4, 7, 3, '#c39470');
        if (pick === 4) R(px + (j % 2 ? 4 : 8) + 1, py + j * 4, 7, 3, '#d4aa88');
        R(px, py + j * 4 + 3, T, 1, '#b98c6a');
        R(px + off, py + j * 4, 1, 3, '#b98c6a'); R(px + off + 8, py + j * 4, 1, 3, '#b98c6a');
      }
    } else if (k === 'D') {
      R(px, py, T, T, '#e4cf9e');
      if (h % 3 === 0) { R(px + 3, py + 5, 4, 1, '#d6bf8a'); R(px + 7, py + 6, 3, 1, '#d6bf8a'); }
    } else if (k === 'W') {
      R(px, py, T, T, '#5fabd9');
    } else if (k === 'G') {
      R(px, py, T, T, G.base);
    }
  }
  // 草地：こい 草の まだら（だ円の かたまり）→ 草むら・花
  const only = (kind, px, py) => at(Math.floor(py / T), Math.floor(px / T)) === kind;
  const blob = (kind, cx, cy, rx, ry, col) => {
    for (let dy = -ry; dy <= ry; dy++) {
      const half = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) ** 2)));
      for (let xx = cx - half; xx <= cx + half; xx++) if (only(kind, xx, cy + dy)) R(xx, cy + dy, 1, 1, col);
    }
  };
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (at(r, c) === 'G') cells.push([c, r]);
  for (const [c, r] of cells) if (rng() < 0.1) {
    const cx = c * T + rng.int(T), cy = r * T + rng.int(T), rx = 9 + rng.int(9), ry = 4 + rng.int(3);
    blob('G', cx, cy, rx, ry, G.patch); blob('G', cx + rx - 3, cy + 3, rx - 4, ry - 1, G.patch);
  }
  for (const [c, r] of cells) {
    const v = rng(), ox = c * T + 1 + rng.int(9), oy = r * T + 3 + rng.int(8);
    if (v < 0.2) stamp(x, TUFTS[rng.int(2)], ox, oy, { t: G.tuft });
    else if (v < 0.25) {
      const f = ['#f6f2ea', '#f4d45a', '#f0a8bc'][rng.int(3)];
      stamp(x, FLOWER, ox, oy, { f, y: f === '#f4d45a' ? '#f6f2ea' : '#f0c040' });
      stamp(x, FLOWER, ox + 5, oy + 3, { f, y: f === '#f4d45a' ? '#f6f2ea' : '#f0c040' });
    }
  }
  // 草の ふち：となりの 地面へ 草が はみ出す（道路と 池は 縁石・岸が あるので まっすぐ）
  const soft = (k) => k === 'S' || k === 'P' || k === 'D' || k === 'I' || k === 'N' || k === 'J';
  for (const [c, r] of cells) {
    const px = c * T, py = r * T;
    for (let i = 0; i < T; i++) {
      const n = FRINGE[(c * T + i + r * 7) % 48], m = FRINGE[(c * T + i + r * 11 + 20) % 48], u = FRINGE[(r * T + i + c * 7) % 48], z = FRINGE[(r * T + i + c * 11 + 20) % 48];
      if (soft(at(r - 1, c))) { R(px + i, py - n, 1, n + 1, G.base); R(px + i, py - n - 1, 1, 1, G.edge); }
      if (soft(at(r + 1, c))) { R(px + i, py + T - 1, 1, m + 1, G.base); R(px + i, py + T + m, 1, 1, G.edge); }
      if (soft(at(r, c - 1))) { R(px - u, py + i, u + 1, 1, G.base); R(px - u - 1, py + i, 1, 1, G.edge); }
      if (soft(at(r, c + 1))) { R(px + T - 1, py + i, z + 1, 1, G.base); R(px + T + z, py + i, 1, 1, G.edge); }
    }
  }
  // 縁石（つなぎ目つき）
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (at(r, c) === 'R') {
    const px = c * T, py = r * T, not = (k) => k && k !== 'R', A = '#b4b2b8', B = '#8c8a94';
    if (not(at(r - 1, c))) { R(px, py, T, 2, A); R(px, py + 2, T, 1, B); R(px + 15, py, 1, 2, B); }
    if (not(at(r + 1, c))) { R(px, py + T - 2, T, 2, A); R(px, py + T - 3, T, 1, B); R(px + 15, py + T - 2, 1, 2, B); }
    if (not(at(r, c - 1))) { R(px, py, 2, T, A); R(px + 2, py, 1, T, B); R(px, py + 15, 2, 1, B); }
    if (not(at(r, c + 1))) { R(px + T - 2, py, 2, T, A); R(px + T - 3, py, 1, T, B); R(px + T - 2, py + 15, 2, 1, B); }
  }
  drawPond(x, grid, T, seed);
}

// 池：かどを まるく（段は 5,3,2,1,1）、岸は 石を ならべる。水面は さざなみ・はすの 葉
const CORNER = [7, 5, 4, 3, 2, 1, 1];
function drawPond(x, grid, T, seed) {
  const R = pen(x), rng = makeRng(seed + 99), at = (r, c) => grid[r]?.[c];
  const wet = (r, c) => at(r, c) === 'W' || at(r, c) === undefined;
  const STONE = ['#c6bfb0', '#b8b0a0', '#cfc9bc'], LINE = '#8a8478', DEEP = '#4f9aca';
  const list = [];
  grid.forEach((row, r) => row.forEach((k, c) => { if (k === 'W') list.push([r, c]); }));
  for (const [r, c] of list) {
    const px = c * T, py = r * T, up = !wet(r - 1, c), dn = !wet(r + 1, c), lf = !wet(r, c - 1), rt = !wet(r, c + 1);
    for (let i = 0; i < 2; i++) { // 石は 8ドットずつ
      const s = STONE[hash(c * 2 + i, r) % 3], q = i * 8;
      if (up) { R(px + q, py, 8, 4, s); R(px + q + 7, py, 1, 4, LINE); }
      if (dn) { R(px + q, py + T - 4, 8, 4, s); R(px + q + 7, py + T - 4, 1, 4, LINE); }
      if (lf) { R(px, py + q, 4, 8, s); R(px, py + q + 7, 4, 1, LINE); }
      if (rt) { R(px + T - 4, py + q, 4, 8, s); R(px + T - 4, py + q + 7, 4, 1, LINE); }
    }
    if (up) { R(px, py + 4, T, 1, LINE); R(px, py + 5, T, 3, DEEP); }
    if (dn) R(px, py + T - 5, T, 1, LINE);
    if (lf) R(px + 4, py + (up ? 4 : 0), 1, T - (up ? 4 : 0) - (dn ? 4 : 0), LINE);
    if (rt) R(px + T - 5, py + (up ? 4 : 0), 1, T - (up ? 4 : 0) - (dn ? 4 : 0), LINE);
    // 外の かどを となりの 地面の 色で けずり、内がわにも 石を たす
    const land = { G: G.base, P: '#cb9f7c', S: '#d8c9aa', D: '#e4cf9e' };
    for (const [v, sv, hz, sh] of [[up, -1, lf, -1], [up, -1, rt, 1], [dn, 1, lf, -1], [dn, 1, rt, 1]]) {
      if (!v || !hz) continue;
      const col = land[at(r + sv, c)] ?? land.G;
      const cut = CORNER.length;
      const rowY = (j) => (sv < 0 ? py + j : py + T - 1 - j);
      const colX = (i, w) => (sh < 0 ? px + i : px + T - i - w);
      for (let j = 0; j < cut + 4; j++) {
        const a = CORNER[j] ?? 0, b = j < 4 ? 16 : Math.max(5, (CORNER[j - 4] ?? 0) + 4);
        R(colX(0, a), rowY(j), a, 1, col);
        R(colX(a, 1), rowY(j), 1, 1, LINE);
        if (j >= 4) { R(colX(a + 1, b - a - 1), rowY(j), b - a - 1, 1, STONE[0]); R(colX(b, 1), rowY(j), 1, 1, LINE); }
      }
    }
  }
  for (const [r, c] of list) {
    if (!wet(r - 1, c) || !wet(r + 1, c) || !wet(r, c - 1) || !wet(r, c + 1)) continue;
    const ox = c * T + rng.int(7), oy = r * T + 3 + rng.int(8), v = rng();
    if (v < 0.35) { R(ox, oy, 5, 1, '#93cdec'); R(ox + 5, oy + 1, 4, 1, '#93cdec'); }
    else if (v < 0.45) {
      stamp(x, ['..oooo..', '.ollllo.', 'olllooo.', 'ollllllo', '.oooooo.'], ox, oy, { o: '#3f7d4c', l: '#6db062' });
      if (v < 0.4) stamp(x, ['.p.', 'pyp', '.p.'], ox + 1, oy - 1, { p: '#f8d0dc', y: '#f4d45a' });
    }
  }
}

// ---- 建物の 部品 ----
// 屋根の かわら：段ごとに 半分 ずらした U字（ベタ塗り＋1色の 線）
function tiles(R, x0, x1, y, k, col) { // k：上から なんドット目か
  if (k % 5 === 4) R(x0, y, x1 - x0, 1, col);
  else { const off = Math.floor(k / 5) % 2 ? 4 : 0; for (let xx = Math.ceil((x0 - off) / 8) * 8 + off; xx < x1; xx += 8) R(xx, y, 1, 1, col); }
}
const GLASS = '#a9d2e4', SHINE = '#d6edf6', FRAME = '#fbf8f0';
// 窓（白い わく・カーテン）
function windowNew(R, wx, wy, w, h, line, curtain) {
  R(wx - 2, wy - 2, w + 4, h + 4, line); R(wx - 1, wy - 1, w + 2, h + 2, FRAME); R(wx, wy, w, h, GLASS);
  if (curtain) { R(wx, wy, 3, h, curtain); R(wx + w - 3, wy, 3, h, curtain); R(wx, wy, w, 2, curtain); }
  const m = wx + (w >> 1);
  if (!curtain) { R(wx + 2, wy + 2, 3, 1, SHINE); R(wx + 2, wy + 3, 1, 2, SHINE); }
  R(m - 1, wy, 2, h, FRAME);
}
// 木の ドア（34ドット＝2m）
function door(R, cx, bottom, col, h = 34, glass = false) {
  const w = 14, x0 = cx - 7, y0 = bottom - h, D = shade(col, -0.45), L = shade(col, -0.2);
  R(x0 - 1, y0 - 1, w + 2, h + 1, D); R(x0, y0, w, h, col);
  if (glass) { R(x0 + 2, y0 + 2, 10, h - 8, D); R(x0 + 3, y0 + 3, 8, h - 10, GLASS); R(x0 + 4, y0 + 5, 3, 1, SHINE); R(x0 + 4, y0 + 6, 1, 3, SHINE); }
  else { R(x0 + 3, y0 + 4, 8, 9, L); R(x0 + 4, y0 + 5, 6, 7, GLASS); R(x0 + 3, y0 + 17, 8, 1, L); R(x0 + 3, y0 + 29, 8, 1, L); R(x0 + 3, y0 + 17, 1, 12, L); R(x0 + 10, y0 + 17, 1, 12, L); }
  R(x0 + 11, y0 + 19 - (34 - h >> 1), 2, 3, '#f0d070');
}
const GROUND_SHADE = 'rgba(40,30,20,0.2)';

// 一軒家：りんかくは 前と 同じ 台形（当たり判定も 同じ）。家ごとに 壁・窓まわり・庭先が かわる（4しゅるい）
export function drawHomeNew(x, b, T) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, v = hash(b.c, b.r) % 4;
  const cx = px + (w >> 1), bot = py + h, roofH = Math.floor(h * 0.48), wallY = py + roofH;
  const WL = shade(b.wall, -0.45), WS = shade(b.wall, -0.1), RL = shade(b.roof, -0.45), RT = shade(b.roof, -0.16);
  R(px + 2, bot, w, 3, GROUND_SHADE);
  R(px + 4, wallY, w - 8, h - roofH, WL); R(px + 5, wallY, w - 10, h - roofH - 1, b.wall);
  if (v === 0) for (let yy = wallY + 6; yy < bot - 2; yy += 5) R(px + 5, yy, w - 10, 1, WS); // 板ばり
  if (v === 1) { R(px + 5, bot - 14, w - 10, 13, shade(b.roof, 0.55)); R(px + 5, bot - 15, w - 10, 1, WL); } // こしかべ
  if (v === 2) for (const xx of [px + 5, px + w - 8]) R(xx, wallY, 3, h - roofH - 1, shade(b.wall, -0.25)); // はしら
  R(px + 5, bot - 4, w - 10, 3, '#b4aca0'); // きそ
  // 屋根
  for (let k = 0; k < roofH; k++) {
    const ins = Math.floor((roofH - k) / 2), x0 = px + ins, x1 = px + w - ins, yy = py + k;
    R(x0, yy, x1 - x0, 1, b.roof);
    if (k > 4) tiles(R, x0 + 1, x1 - 1, yy, k - 5, RT);
    R(x0, yy, 1, 1, RL); R(x1 - 1, yy, 1, 1, RL);
  }
  const t = Math.floor(roofH / 2), RH = shade(b.roof, 0.25);
  R(px + t - 3, py, w - t * 2 + 6, 5, RL); R(px + t - 2, py + 1, w - t * 2 + 4, 3, RH); // むね
  R(px, wallY - 4, w, 5, RL); R(px + 1, wallY - 3, w - 2, 3, RH);
  for (let xx = px + 7; xx < px + w - 2; xx += 8) R(xx, wallY - 3, 1, 3, RT); // のき先の かわら
  // 天窓・テレビの アンテナ
  if (v === 1 || v === 3) { const sx = v === 1 ? px + w - t - 16 : px + t + 4; R(sx - 1, py + 15, 16, 13, RL); R(sx, py + 16, 14, 11, FRAME); R(sx + 1, py + 17, 12, 9, GLASS); R(sx + 3, py + 19, 3, 1, SHINE); R(sx + 3, py + 20, 1, 2, SHINE); }
  // 玄関：ひさし・ドア・だん・表札
  const DOOR = ['#8f6242', '#5f7f8e', '#a4714a', '#6f7d55'][v];
  door(R, cx, bot - 2, DOOR);
  R(cx - 11, bot - 40, 22, 5, RL); R(cx - 10, bot - 39, 20, 3, b.roof);
  R(cx - 10, bot - 2, 20, 3, '#8a8478'); R(cx - 9, bot - 2, 18, 2, '#cfc8ba');
  R(cx + 10, bot - 23, 6, 5, WL); R(cx + 11, bot - 22, 4, 3, FRAME);
  // 窓：左右 おなじ 大きさ
  const cur = ['#f4dfe4', '#f6ecc8', '#dcead2', '#f2dcc8'][v], ww = 16, wh = 14, wy = wallY + 9;
  for (const wx of [px + 12, px + w - 12 - ww]) {
    windowNew(R, wx, wy, ww, wh, WL, cur);
    if (v % 2 === 0) { // 花の はこ
      R(wx - 2, wy + wh + 4, ww + 4, 5, '#7a4a30'); R(wx - 1, wy + wh + 5, ww + 2, 3, '#b87850');
      for (let i = 0; i < 4; i++) { R(wx + i * 4, wy + wh + 2, 4, 2, '#5f9644'); R(wx + 1 + i * 4, wy + wh + 1, 2, 2, i % 2 ? '#f4d45a' : '#ee8098'); }
    } else R(wx - 3, wy + wh + 2, ww + 6, 2, WL);
  }
}

// 店先に ならぶ もの（看板ごと）。棚の 上に おく：1つ はば 8
const GOODS = {
  fish: [['...ooo..o', '.obbbboo.', 'obbbbbbo.', '.owwwwoo.', '..oooo..o'], [{ b: '#6f9cc0', w: '#e8eef4' }, { b: '#e07868', w: '#f8d8d0' }]],
  bakery: [['.oooooo.', 'obcbcbbo', 'obbbbbbo', '.oooooo.'], [{ b: '#d9984e', c: '#f0c888' }, { b: '#c07a3c', c: '#e8b070' }]],
  flowers: [['.bb.bb..', 'bybbyb..', '.bbgbb..', '..ggg...', '..ooo...', '..ooo...'], [{ b: '#f08aa4', y: '#f8e080', g: '#5f9644' }, { b: '#f6d060', y: '#fff6e0', g: '#5f9644' }, { b: '#b898dc', y: '#fff6e0', g: '#5f9644' }]],
  books: [['bbccbbww', 'bbccbbww', 'bbccbbww', 'bbccbbww', 'bbccbbww', 'bbccbbww'], [{ b: '#c85a5a', c: '#5a80b8', w: '#e8c860' }, { b: '#5a9a78', c: '#e0a050', w: '#8a6ab0' }]],
  market: [['..gg....', '.obbbbo.', 'obbbbbbo', 'obbbbbbo', '.oooooo.'], [{ b: '#e05a4a', g: '#5f9644' }, { b: '#f0a030', g: '#5f9644' }, { b: '#8cc060', g: '#4a7a3a' }]],
  cafe: [['..ww....', '........', 'owwwwoo.', 'owwwwo.o', 'owwwwoo.', '.oooo...'], [{ w: '#fbf8f0' }]],
  ramen: [['........', 'oyyyyyyo', 'obbbbbbo', '.obwwbo.', '..oooo..'], [{ y: '#f0d080', b: '#d8483c', w: '#fbf8f0' }]],
  box: [['.oooooo.', '.obccbo.', '.obccbo.', '.obccbo.', '.oooooo.'], [{ b: '#5a9ac8', c: '#fbf8f0' }, { b: '#e8a040', c: '#fbf8f0' }, { b: '#6ab070', c: '#fbf8f0' }]],
};
GOODS.takoyaki = GOODS.okonomiyaki = GOODS.udon = GOODS.oden = GOODS.ramen;
GOODS.kaisen = GOODS.fish;

// 店・アパート・家（平屋根の 建物）・びょういん。前と 同じ マスいっぱいの 四角。extras：前の 絵から ひきつぐ 店先（サーフボードなど）
export function drawBuildingNew(x, b, T, sign, extras) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h;
  const shop = b.kind === 'shop', hosp = b.kind === 'hospital', apart = b.kind === 'apart';
  const WL = shade(b.wall, b.neon ? -0.55 : -0.45), WS = shade(b.wall, -0.12), RL = shade(b.roof, -0.45), RT = shade(b.roof, -0.16), RH = shade(b.roof, 0.25);
  const roofH = Math.min(30, Math.floor(h * 0.28)), wallY = py + roofH;
  R(px + 2, bot, w, 3, GROUND_SHADE);
  R(px, wallY, w, h - roofH, WL); R(px + 1, wallY, w - 2, h - roofH - 1, b.wall);
  // 屋根
  R(px, py, w, roofH, RL); R(px + 1, py + 1, w - 2, roofH - 2, b.roof);
  if (apart || hosp) { // 屋上：手すりの ある 平らな 屋根
    R(px + 4, py + 4, w - 8, roofH - 10, RT); R(px + 1, py + roofH - 5, w - 2, 3, RH);
    if (roofH > 20) { R(px + w - 27, py + 5, 17, 9, RL); R(px + w - 26, py + 6, 15, 7, '#d8d4cc'); R(px + w - 23, py + 8, 9, 1, '#a8a49c'); R(px + w - 23, py + 10, 9, 1, '#a8a49c'); }
  } else {
    for (let k = 0; k < roofH - 8; k++) tiles(R, px + 1, px + w - 1, py + 4 + k, k, RT);
    R(px + 1, py + 1, w - 2, 2, RH); R(px + 1, py + roofH - 4, w - 2, 3, RH);
  }
  const DOOR = hosp ? '#7fb9c6' : '#94694a';
  if (apart) {
    // 1かい 40〜54ドット（ドア 34）。かべの 高さを 等分。へや＝ドア＋窓。2かいより 上は ろうかの 手すり
    const floors = Math.max(1, Math.floor((h - roofH - 2) / 40)), FL = Math.min(54, Math.floor((h - roofH - 2) / floors)), n = Math.max(1, Math.floor((w - 8) / 44)), gap = Math.floor((w - n * 44) / 2);
    for (let f = 0; f < floors; f++) {
      const fb = bot - 2 - f * FL;
      for (let i = 0; i < n; i++) {
        const rx = px + gap + i * 44 + 3;
        windowNew(R, rx + 2, fb - 30, 14, 13, WL, (i + f) % 3 === 0 ? '#f4dfe4' : (i + f) % 3 === 1 ? '#dcead2' : null);
        door(R, rx + 30, fb, ['#7d8f9c', '#94694a'][(b.c + b.r) % 2]);
      }
      if (f > 0) { // ろうかの 床と 手すり
        R(px, fb, w, 4, WL); R(px + 1, fb + 1, w - 2, 2, WS);
        R(px, fb - 13, w, 13, WL); R(px + 1, fb - 12, w - 2, 12, shade(b.wall, 0.35));
        for (let xx = px + 5; xx < px + w - 2; xx += 6) R(xx, fb - 10, 1, 8, WS);
      }
    }
  } else {
    const storeH = Math.min(46, h - roofH - 1), storeY = bot - storeH;
    // 2かいの 窓：はしから 同じ あき
    if (storeY - wallY >= 20) {
      const n = Math.max(1, Math.floor((w - 12) / 26)), step = (w - 12) / n;
      const keep = hosp && sign ? textWidth(sign, 'small') / 2 + 16 : 0; // びょういんの 看板に かさなる 窓は なし
      for (let i = 0; i < n; i++) if (Math.abs(6 + step * (i + 0.5) - w / 2) >= keep) windowNew(R, Math.round(px + 6 + step * (i + 0.5) - 7), wallY + 5, 14, Math.min(13, storeY - wallY - 10 - (b.sign ? 6 : 0)), WL, hosp ? null : '#f6ecc8');
    }
    if (shop) {
      const top = bot - 36, open = w >= 64;
      const [rows, pals] = GOODS[b.sign] ?? GOODS.box;
      // ショーウィンドウ：ドアの 左右 同じ。たなに 売りもの
      for (const s of [0, 1]) {
        const x0 = s ? cx + 10 : px + 5, x1 = s ? px + w - 5 : cx - 10, ww = x1 - x0;
        R(x0 - 1, top + 6, ww + 2, 26, WL); R(x0, top + 7, ww, 24, b.neon ? '#5a4a78' : '#cfe6ee');
        R(x0, top + 20, ww, 2, '#94694a'); R(x0, top + 29, ww, 2, '#94694a');
        const n = Math.floor((ww - 1) / 10), pad = Math.floor((ww - n * 10 + 2) / 2);
        for (let sh = 0; sh < 2; sh++) for (let i = 0; i < n; i++) {
          const g = rows.map((r) => r.slice(0, 9));
          stamp(x, g, x0 + pad + i * 10, top + (sh ? 29 : 20) - rows.length, { o: '#5a4034', ...pals[(i + sh + s) % pals.length] });
        }
      }
      door(R, cx, bot, DOOR, 28, true);
      // 日よけ：しま（8ドット）と まるい すそ
      const AL = shade(b.awning, -0.4);
      for (let xx = 0; xx < w; xx += 8) {
        const c = (xx / 8) % 2 ? '#fbf8f0' : b.awning, ww = Math.min(8, w - xx);
        R(px + xx, top - 3, ww, 9, AL); R(px + xx, top - 2, ww, 7, c); R(px + xx, top + 5, 1, 1, AL);
        R(px + xx + 1, top + 5, Math.max(1, ww - 2), 2, c); R(px + xx + 1, top + 7, Math.max(1, ww - 2), 1, AL); R(px + xx, top + 6, 1, 1, AL); R(px + xx + ww - 1, top + 5, 1, 2, AL);
      }
      if (open && w >= 96 && !b.neon) for (const q of [cx - 15, cx + 10]) stamp(x, ['.gg.g.', 'gglgg.', '.ggglg', 'oooooo', 'obbbbo', '.obbo.', '.oooo.'], q, bot - 7, { g: '#5f9644', l: '#86b95e', o: '#5a4034', b: '#c07a50' });
    } else if (hosp) {
      const top = bot - 34, M = '#8fcabb';
      R(px + 1, bot - 8, w - 2, 7, M); R(px + 1, bot - 9, w - 2, 1, WL);
      for (const s of [0, 1]) { const x0 = s ? cx + 16 : px + 8, ww = (w >> 1) - 24; if (ww > 8) windowNew(R, x0, top + 5, ww, 14, WL, null); }
      R(cx - 13, top - 2, 26, 36, WL); R(cx - 12, top - 1, 24, 35, FRAME); R(cx - 10, top + 1, 20, 33, GLASS); R(cx - 1, top + 1, 2, 33, FRAME); R(cx - 8, top + 4, 3, 1, SHINE); R(cx - 8, top + 5, 1, 3, SHINE);
      R(cx - 16, top - 6, 32, 5, WL); R(cx - 15, top - 5, 30, 3, M);
      // 十字は 屋上の かんばん
      R(cx - 8, py + 1, 17, 17, WL); R(cx - 7, py + 2, 15, 15, FRAME); R(cx - 1, py + 4, 3, 11, '#e04848'); R(cx - 5, py + 8, 11, 3, '#e04848');
    } else {
      door(R, cx, bot - 1, DOOR);
      for (const wx of [px + 9, px + w - 9 - 14]) if (Math.abs(wx + 7 - cx) > 18) windowNew(R, wx, bot - 31, 14, 13, WL, '#dcead2');
      R(px + 1, bot - 4, w - 2, 3, '#b4aca0'); door(R, cx, bot - 1, DOOR);
    }
  }
  extras?.(px, py, w, h);
  if (sign) {
    const sw = textWidth(sign, 'small') + 10, sx = cx - (sw >> 1);
    const sy = shop ? bot - 52 : apart ? py + ((roofH - 13) >> 1) : wallY + (hosp ? -1 : 2); // ホテルは 屋上に（窓・ドアに かさならない）
    const line = b.neon ?? '#4a342a', face = b.neon ? '#2a1a3a' : '#fff6e0';
    R(sx, sy, sw, 13, line); R(sx + 1, sy + 1, sw - 2, 11, face);
    drawText(x, sign, sx + 5, sy + 3, { font: 'small', color: b.neon ?? '#4a342a' });
  }
}

// ---- 小物 ----
// 葉の かたまり：まるを いくつか かさねた 形 → 外がわに ふち 1ドット → 葉の もよう（全体に 同じ ように ちらす。光の 向きは つけない）
function foliage(w, h, balls, pal, seed, step = 8) {
  const [c, x] = makeCanvas(w, h), R = pen(x);
  const inn = (i, j) => balls.some(([bx, by, r]) => (i - bx) ** 2 + (j - by) ** 2 <= r * r + r * 0.4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (inn(i, j)) R(i, j, 1, 1, pal.leaf);
    else if (inn(i - 1, j) || inn(i + 1, j) || inn(i, j - 1) || inn(i, j + 1)) R(i, j, 1, 1, pal.line);
  }
  const LEAF = ['m..m', '.mm.'], LIT = ['.ll.', 'l..l'], rng = makeRng(seed);
  for (let j = 4, row = 0; j < h - 5; j += 5, row++) for (let i = (row % 2) * (step >> 1) + 2; i < w - 5; i += step) {
    const ox = i + rng.int(2), oy = j + rng.int(2);
    if (![[-2, -2], [5, -2], [-2, 3], [5, 3]].every(([a, d]) => inn(ox + a, oy + d))) continue;
    stamp(x, (row + Math.floor(i / step)) % 3 ? LEAF : LIT, ox, oy, { m: pal.dark, l: pal.light });
  }
  return c;
}
const GREEN = { leaf: '#5fa14a', dark: '#4a873b', light: '#80bd62', line: '#2f5530' };
const LIME = { leaf: '#7fb350', dark: '#669a3e', light: '#9fcb6c', line: '#42602c' };
const TREES = [
  [GREEN, [[18, 11, 9], [10, 14, 8], [26, 14, 8], [9, 22, 7], [27, 22, 7], [18, 22, 10]], 3],
  [LIME, [[18, 9, 7], [13, 14, 8], [23, 14, 8], [10, 23, 8], [26, 23, 8], [18, 24, 9]], 5],
];
export function treeNew(k = 0) {
  const [pal, balls, seed] = TREES[k % TREES.length];
  const [c, x] = makeCanvas(37, 48), R = pen(x);
  // 幹（根もとが 左右に 1ドットずつ 広がる）
  R(14, 28, 9, 18, '#4e3526'); R(13, 44, 11, 3, '#4e3526'); R(15, 28, 7, 18, '#8a6244'); R(14, 45, 9, 1, '#8a6244');
  R(17, 34, 1, 4, '#6e4c34'); R(19, 39, 1, 4, '#6e4c34');
  x.drawImage(foliage(37, 36, balls, pal, seed), 0, 0);
  return { img: c, ox: 18, oy: 46, solid: { w: 6, h: 4 } };
}
export function hedgeNew() {
  const [c, x] = makeCanvas(16, 14), R = pen(x);
  R(0, 1, 16, 12, GREEN.line); R(0, 2, 16, 10, GREEN.leaf); R(0, 13, 16, 1, '#4e3526');
  // 横に つながる ように、もようは 16ドットで ひとまわり
  for (const [i, j, k] of [[1, 3, 0], [9, 3, 1], [5, 6, 0], [12, 7, 0], [1, 9, 1], [8, 9, 0]]) stamp(x, k ? ['.ll.', 'l..l'] : ['m..m', '.mm.'], i, j, { m: GREEN.dark, l: GREEN.light });
  return { img: c, ox: 8, oy: 13, solid: { w: 16, h: 4 } };
}
export function flowerpotNew() {
  const [c, x] = makeCanvas(13, 16);
  stamp(x, ['...ff...ee...', '..fyyf.eyye..', '..fyyf.eyye..', '...ffg.gee...', '..gg.ggg.gg..', '.gggdgggdggg.', '..ggggdgggg..', '.ooooooooooo.', '.obbbbbbbbbo.', '.ooooooooooo.', '..obbbbbbbo..', '..obbbbbbbo..', '..obbbbbbbo..', '...obbbbbo...', '...ooooooo...'], 0, 1,
    { f: '#ee8098', e: '#f6f2ea', y: '#f4d45a', g: '#5fa14a', d: '#3f7a35', o: '#5a3424', b: '#c4784e' });
  return { img: c, ox: 6, oy: 15, solid: { w: 8, h: 4 } };
}
