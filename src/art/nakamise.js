// あさくさの なかみせの お店（新しい 版）。当たり判定と 向き（b.face）は 前と 同じ（art/asakusa.js の drawNakamise）
// ほんものの とくちょう：朱塗りの お店が ずらりと 軒を つらねる・看板の 形が そろう・季節の かざり（ここでは 桜の 枝）
// face：'south'（前が 見える）| 'east'・'west'（参道に むく。上から 屋根と、のきの 下の 台が 見える）

import { shade } from '../core/renderer.js';
import { makeRng } from '../core/rng.js';
import { drawText, textWidth } from '../core/text.js';
import { tr } from '../i18n/index.js';
import { pen, stamp, hash, GROUND_SHADE } from './machi.js';
import { shopInside } from './mise.js';

const RED = '#c8482f', RED_D = '#8a2f22', GOLD = '#d8b048', TC = '#59606c', TD = '#474d58', TL = '#7c8492', TO = '#30353e', INK = '#4a342a', BOARD = '#fff6e0', LAMP = '#d8483a', WHITE = '#fbf8f0', WOOD = '#c0946a', WOOD_D = '#7a5238';
const SAKURA = ['.p..p.', 'pyppyp', '.pgpp.', '.gpyp.', '..gp..'];
const lantern = (R, a, y) => { R(a + 1, y, 3, 1, TO); R(a, y + 1, 5, 6, LAMP); R(a, y + 3, 5, 1, RED_D); R(a + 1, y + 7, 3, 1, TO); };

// 参道の 台の 上（上から 見た 皿・箱）。はば 9。[たての 長さ, 描く(R, x, y)]
const tray = (n, col, draw) => [n, (R, a, y) => { R(a, y, 9, n, shade(col, -0.35)); R(a + 1, y + 1, 7, n - 2, col); draw(R, a + 1, y + 1); }];
const dots = (pts, w, h, c, c2) => (R, a, y) => pts.forEach(([i, j], k) => { R(a + i, y + j, w, h, c2 && k % 3 === 1 ? c2 : c); });
const shape = (R, rows, a, y, c) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') R(a + i, y + j, 1, 1, c); }));
const TOU = ['...#...', '.#####.', '..###..', '#######', '.#####.', '.#####.'];
const HATO = ['.##....', '###..##', '.#####.', '.####..', '..##...'];
const CHOCHIN = ['.###.', '#####', '#####', '#####', '#####', '#####', '.###.'];
const INAZUMA = ['..###', '.###.', '#####', '..##.', '.##..', '.#...'];
const WARES = {
  // 人形焼：黒い 鉄の 焼き型に 五重塔と はとの 形、紙の 上に ちょうちんの 形、茶色い 紙ぶくろ
  ningyoyaki: [
    tray(14, '#44444e', (R, a, y) => { shape(R, TOU, a, y, '#d8943c'); shape(R, HATO, a, y + 7, '#d8943c'); }),
    tray(9, WHITE, (R, a, y) => { shape(R, CHOCHIN, a + 1, y, '#b8702c'); R(a + 2, y + 3, 3, 1, '#7a4a20'); }),
    tray(7, '#c89a60', (R, a, y) => { R(a + 2, y + 1, 3, 3, WHITE); }),
  ],
  // 雷おこし：赤い 盆に 色ちがいの 四角い 板（白・まっ茶・黒ざとう）、口を むすんだ 透明の ふくろ、いなずまの 黄色い カン
  okoshi: [
    tray(10, '#c8402a', (R, a, y) => { ['#f6e6b8', '#9ab85a', '#6a4430'].forEach((c, i) => R(a, y + i * 3, 7, 2, c)); }),
    tray(9, '#f4cc30', (R, a, y) => shape(R, INAZUMA, a + 1, y, '#c8302a')),
    tray(10, '#cfe6ee', (R, a, y) => { R(a + 2, y, 3, 1, '#c8302a'); [['#f6e6b8', '#9ab85a'], ['#9ab85a', '#f6e6b8']].forEach((r, j) => r.forEach((c, i) => R(a + i * 4, y + 2 + j * 3, 3, 2, c))); }),
  ],
  senbei: [tray(9, '#f4e8d0', (R, a, y) => { R(a + 1, y, 5, 7, '#c88a48'); R(a, y + 1, 7, 5, '#c88a48'); R(a + 2, y + 1, 3, 5, '#4a3a34'); }), tray(13, '#a8744a', dots([[0, 0], [4, 1], [0, 4], [3, 5], [0, 8], [4, 9]], 3, 2, '#e0b070', '#c88a48')), tray(7, '#5a4a40', dots([[0, 1], [4, 1]], 3, 3, '#e0b070'))],
  omiyage: [tray(8, '#5a80b8', (R, a, y) => { R(a, y + 2, 7, 2, WHITE); }), tray(11, '#f4e8d0', (R, a, y) => { R(a, y + 1, 3, 4, '#d84040'); R(a, y, 3, 1, '#f4d4b0'); R(a + 4, y + 3, 3, 4, '#5a9a78'); R(a + 4, y + 2, 3, 1, '#f4d4b0'); }), tray(9, '#e8c040', (R, a, y) => { R(a + 1, y + 1, 5, 5, WHITE); R(a + 2, y + 2, 1, 1, INK); R(a + 4, y + 2, 1, 1, INK); R(a + 1, y + 4, 5, 1, '#d84040'); })],
  agemanju: [tray(13, '#d8d8d8', dots([[0, 0], [4, 1], [0, 4], [4, 5], [1, 8]], 3, 3, '#b87838', '#9a5e2c')), tray(8, '#5a5a62', (R, a, y) => { R(a, y, 7, 6, '#e8b840'); R(a + 1, y + 1, 3, 2, '#b87838'); R(a + 4, y + 3, 2, 2, '#b87838'); }), tray(7, '#f4e8d0', dots([[0, 1], [4, 1]], 3, 3, '#6a8a4a'))],
  dango: [tray(12, WHITE, (R, a, y) => { for (const j of [1, 4, 7]) { R(a, y + j + 0, 7, 1, WOOD_D); R(a + 1, y + j - 1, 2, 2, '#f4a0b8'); R(a + 3, y + j - 1, 2, 2, '#f4ecd8'); R(a + 5, y + j - 1, 2, 2, '#9ac870'); } }), tray(9, '#5a6a88', (R, a, y) => { for (const j of [1, 5]) { R(a, y + j, 7, 1, WHITE); R(a + 1, y + j - 1, 6, 2, '#c88438'); R(a + 3, y + j - 1, 1, 2, '#8a5424'); } }), tray(8, '#d86a8a', dots([[0, 0], [4, 1], [1, 3]], 3, 2, WHITE))],
  tenugui: [tray(7, '#3a5a9a', (R, a, y) => { R(a, y + 1, 7, 1, WHITE); R(a, y + 3, 7, 1, WHITE); }), tray(9, '#d86a8a', dots([[1, 1], [4, 0], [2, 4], [5, 5]], 2, 2, WHITE)), tray(6, '#e8a040', (R, a, y) => { R(a + 2, y, 1, 4, WHITE); R(a + 5, y, 1, 4, WHITE); }), tray(8, '#3a8a5a', (R, a, y) => { for (let i = 0; i < 6; i++) R(a + ((i * 2) % 4), y + i, 3, 1, i % 2 ? '#2f7049' : WHITE); })],
  sensu: ['#d84040', '#5a80b8', '#e8b040', '#8a6ab0'].map((c, i) => tray(i % 2 ? 9 : 8, '#f4e8d0', (R, a, y) => { R(a + 1, y, 5, 1, c); R(a, y + 1, 7, 2, c); R(a + 1, y + 3, 5, 1, c); R(a + 2, y + 1, 3, 1, i % 2 ? WHITE : '#f4d45a'); R(a + 3, y + 4, 1, 2, INK); })),
};

export function drawNakamiseNew(x, b, T) {
  const px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, awn = b.awning ?? RED, sign = b.sign ? tr(`sign.${b.sign}`) : '', seed = hash(b.c, b.r);
  if ((b.face ?? 'south') === 'south') {
    const R = pen(x), cx = px + (w >> 1), bot = py + h, side = (b.r / 6 + b.c / 4 | 0) % 2;
    R(px + 2, bot, w, 3, GROUND_SHADE);
    // 店先（うしろの たなと 台）
    R(px, py + 14, w, h - 14, RED_D); shopInside(x, b.sign, px + 4, bot - 25, w - 8, side, seed, b); R(px + 1, bot - 1, w - 2, 1, '#8e8a80');
    // 柱・のれん
    for (const a of [px, px + w - 5]) { R(a, py + 14, 5, h - 14, RED_D); R(a + 1, py + 14, 3, h - 15, RED); R(a + 1, bot - 4, 3, 3, '#8e8a80'); }
    for (let a = px + 5; a < px + w - 5; a += 9) { const n = Math.min(9, px + w - 5 - a); R(a, py + 17, n, 8, shade(awn, -0.4)); R(a, py + 17, n - 1, 7, awn); }
    // 屋根（本瓦の たての すじ）と のき、朱の はり
    R(px, py, w, 15, TO); R(px + 1, py + 1, w - 2, 13, TC); R(px + 1, py + 1, w - 2, 2, TL);
    for (let a = px + 4; a < px + w - 2; a += 6) R(a, py + 4, 1, 7, TD);
    R(px + 1, py + 11, w - 2, 2, TL); for (let a = px + 3; a < px + w - 2; a += 6) R(a, py + 11, 2, 2, TD);
    R(px, py + 14, w, 4, RED_D); R(px + 1, py + 15, w - 2, 2, RED); for (const a of [px + 8, px + w - 12]) R(a, py + 15, 4, 2, GOLD);
    // そろいの 看板（のきの 上）・ちょうちん・桜の かざり
    if (sign) { const sw = Math.max(36, textWidth(sign, 'small') + 10), a = cx - (sw >> 1); R(a, py + 3, sw, 13, INK); R(a + 1, py + 4, sw - 2, 11, BOARD); R(a + 1, py + 4, sw - 2, 1, RED); R(a + 1, py + 14, sw - 2, 1, RED); drawText(x, sign, cx - Math.floor(textWidth(sign, 'small') / 2), py + 6, { font: 'small', color: INK }); }
    for (const a of [px + 6, px + w - 11]) lantern(R, a, py + 18);
    return;
  }
  // 参道に むく（右が 参道の つもりで 描き、west は 左右 はんてん）
  const flip = b.face === 'west', P = pen(x), R = (a, y, ww, hh, col) => P(flip ? px + w - a - ww : px + a, py + y, ww, hh, col);
  const rw = w - 22;
  // 屋根：むね（はし）→ 参道へ 下がる。かわらの すじは 下がる 向き、2けん ごとの つぎめ
  R(0, 0, rw, h, TO); R(1, 0, rw - 2, h, TC);
  for (let y = 3; y < h; y += 6) R(5, y, rw - 9, 1, TD);
  R(1, 0, 3, h, TL); R(4, 0, 1, h, TO);
  R(rw - 5, 0, 4, h, TL); for (let y = 2; y < h; y += 6) R(rw - 5, y, 4, 2, TD);
  R(5, 0, rw - 10, 2, TL); R(5, 2, rw - 10, 1, TO); // となりとの さかい（くだりむね）
  // 店先の 石だたみ・のれん（まるい すそ）・朱の 柱と はり
  R(rw, 0, 22, h, '#cfc6b4'); R(rw, h - 1, 22, 1, '#b8ae9a');
  R(rw, 0, 2, h, RED); R(rw + 2, 0, 3, h, shade(awn, -0.4)); for (let y = 5; y < h; y += 7) R(rw + 2, y, 3, Math.min(6, h - y), awn);
  // 台：長さの ちがう 皿を すきまを かえて ならべる
  const rng = makeRng(seed + 3), wares = WARES[b.sign] ?? WARES.omiyage;
  R(rw + 6, 7, 12, h - 10, WOOD_D); R(rw + 7, 8, 10, h - 12, WOOD);
  let y = 9, k = rng.int(wares.length);
  while (y < h - 5) { let q = 0; while (q < wares.length && y + wares[(k + q) % wares.length][0] > h - 4) q++; if (q === wares.length) break; const [n, draw] = wares[(k + q) % wares.length]; draw(R, rw + 7 + (rng.int(2)), y); y += n + 1 + rng.int(2); k += q + 1; }
  R(rw - 1, 0, 7, 6, RED_D); R(rw, 1, 5, 4, RED); R(rw + 1, 2, 3, 2, GOLD); // 柱の 頭
  stamp({ set fillStyle(v) { this.c = v; }, fillRect(a, yy) { R(a, yy, 1, 1, this.c); } }, SAKURA, rw + 7, 1, { p: '#f4b0c4', y: '#e87a9a', g: '#6a9a4c' });
  lantern(R, rw + 15, 0);
  // 看板：たて書き（字は はんてん しない）。英語などは 横長の 板
  if (sign && /^[\x00-\x7f]*$/.test(sign)) {
    const bw = textWidth(sign, 'small') + 8, bx = rw + 4 - bw;
    R(bx, 9, bw, 13, INK); R(bx + 1, 10, bw - 2, 11, BOARD); drawText(x, sign, (flip ? px + w - bx - bw : px + bx) + 4, py + 12, { font: 'small', color: INK });
  } else if (sign) {
    const ch = [...sign].slice(0, 4), bh = ch.length * 9 + 5, bx = rw - 13, by = 6 + ((h - 6 - bh) >> 1);
    R(bx, by, 12, bh, INK); R(bx + 1, by + 1, 10, bh - 2, BOARD); R(bx + 1, by + 1, 10, 1, RED); R(bx + 1, by + bh - 2, 10, 1, RED);
    ch.forEach((c, i) => drawText(x, c, (flip ? px + w - bx - 12 : px + bx) + 2, py + by + 3 + i * 9, { font: 'small', color: INK }));
  }
}
