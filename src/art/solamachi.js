// スカイツリーの ふもとの 建物の 絵（新しい 版）：タワーと 足もとの ビル・左右の ソラマチ・押上駅の 入口。きまりと 部品は art/machi.js と 同じ
// 当たり判定・大きさは 前の 絵（art/skytree.js）と 同じ
// タワーの 色：スカイツリーホワイト＝藍白（ほんの すこし 青い 白）。足もとほど 広がる 鋼管の 骨組み

import { shade, makeCanvas } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { tr } from '../i18n/index.js';
import { pen, stamp, GLASS, SHINE, FRAME, GROUND_SHADE } from './machi.js';
import { storefront } from './denkigai.js';

const LINE = '#7f8b98', PANEL = '#f0f2f2', PANEL_D = '#dde1e3', BASE = '#b4aca0', IN = '#8fbdd2'; // IN：ガラスの おくに うっすら 見える もの
const sign = (x, R, cx, y, label, bg) => { const tw = textWidth(label, 'small'), a = cx - (tw >> 1) - 6; R(a, y, tw + 12, 13, shade(bg, -0.35)); R(a + 1, y + 1, tw + 10, 11, bg); drawText(x, label, cx - Math.floor(tw / 2), y + 3, { font: 'small', color: '#ffffff' }); };

// ---- タワーと 足もとの ビル ----
export function drawSkytreeNew(x, b, label, T = 16) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h, by = bot - 56;
  R(px + 2, bot, w, 3, GROUND_SHADE);
  // 骨組み：たての 柱 5本・よこの 輪・あいだの ななめ。左右 おなじに するため 右半分を 描いて うつす
  const H = by + 2 - py, hw = (k) => Math.round(22 + 30 * (k / H) ** 2.2), TIER = 18, BACK = '#8da3b6', PIPE = '#e6edf2', THIN = '#c3d0db';
  const mir = (dx, y, n, col) => { R(cx + dx, y, n, 1, col); R(cx - dx - n, y, n, 1, col); };
  for (let k = 0; k < H; k++) {
    const q = hw(k), y = py + k, t = (k % TIER) / TIER, half = q / 2;
    mir(0, y, q, BACK);
    for (const s of [0, 1]) { const a = s * half; mir(Math.round(a + t * half), y, 1, THIN); mir(Math.round(a + (1 - t) * half) - 1, y, 1, THIN); }
    mir(0, y, 1, PIPE); mir(Math.round(half) - 1, y, 2, PIPE); mir(q - 4, y, 3, PIPE); mir(q - 1, y, 1, LINE);
    if (k % TIER < 2) mir(0, y, q - 1, PIPE);
  }
  // 足もとの ビル：ガラスばり。左は チケットうりば、右は エレベーター
  const WL = shade(b.wall, -0.45);
  R(px, by, w, 56, WL); R(px + 1, by, w - 2, 55, b.wall);
  R(px, by, w, 6, shade(b.roof, -0.4)); R(px + 1, by + 1, w - 2, 4, b.roof); R(px + 1, by + 1, w - 2, 1, shade(b.roof, 0.3));
  R(px + 1, bot - 4, w - 2, 3, BASE);
  const gy = by + 12, gh = 38, gw = (w >> 1) - 38;
  for (const s of [0, 1]) {
    const g = s ? cx + 30 : px + 8;
    R(g - 1, gy - 1, gw + 2, gh + 2, WL); R(g, gy, gw, gh, GLASS); R(g, gy + gh - 4, gw, 4, '#cfd6d8');
    if (!s) { // チケットうりば：カウンターと 上の 画面
      for (let i = 0; i < 3; i++) { const a = g + 3 + i * 25; R(a, gy + 15, 17, 7, '#33475f'); R(a + 2, gy + 17, 9, 1, '#f0c040'); R(a + 2, gy + 19, 12 - i * 2, 1, FRAME); }
      R(g + 4, gy + gh - 14, gw - 8, 12, '#4a6f9c'); R(g + 4, gy + gh - 15, gw - 8, 2, FRAME); for (let i = 1; i < 3; i++) R(g + 4 + Math.round((gw - 8) * i / 3), gy + gh - 13, 1, 11, '#38587e');
    } else for (let i = 0; i < 3; i++) { // エレベーター：とびらと 階の 明かり
      const a = g + 3 + i * 25; R(a, gy + 12, 18, 24, '#7a8896'); R(a + 1, gy + 13, 16, 23, ['#d8b8c4', '#bcd0b0', '#e4cf98'][i]); R(a + 8, gy + 13, 2, 23, '#7a8896'); R(a + 6, gy + 9, 6, 2, i === 1 ? '#e05a4a' : '#f0c040');
    }
    for (let a = g + 24; a < g + gw - 6; a += 25) R(a, gy, 2, gh, FRAME);
    R(g, gy + 6, gw, 1, FRAME);
    for (const a of [g + 3, g + 53]) { R(a, gy + 2, 4, 1, SHINE); R(a, gy + 3, 1, 2, SHINE); }
  }
  // 入口：看板・ひさし・大きな 自動ドア
  sign(x, R, cx, by + 7, label, '#3f6a9e');
  R(cx - 28, by + 21, 56, 5, shade(b.awning, -0.4)); R(cx - 27, by + 22, 54, 3, b.awning);
  R(cx - 21, bot - 30, 42, 30, WL); R(cx - 20, bot - 30, 40, 30, FRAME);
  for (const a of [-18, -9, 1, 10]) { R(cx + a, bot - 28, 8, 27, GLASS); } R(cx - 16, bot - 26, 3, 1, SHINE); R(cx - 16, bot - 25, 1, 3, SHINE); R(cx + 3, bot - 26, 3, 1, SHINE); R(cx + 3, bot - 25, 1, 3, SHINE);
}

// ---- ソラマチ ----
// 白い パネルと 横長の まど（ユーザーが えらんだ「かべ 1」）。1かい分を 30ドットほど（人の 背より 高い）に して 2だん。1かいは 店
export function drawSolamachiNew(x, b, T = 16) {
  const R = pen(x), px = b.c * T, py = b.r * T, w = b.w * T, h = b.h * T, cx = px + (w >> 1), bot = py + h, up = bot - 58;
  R(px + 2, bot, w, 3, GROUND_SHADE);
  R(px, py, w, h, LINE); R(px + 1, py, w - 2, h - 1, PANEL);
  R(px, py, w, 6, shade(b.roof, -0.4)); R(px + 1, py + 1, w - 2, 4, b.roof); R(px + 1, py + 1, w - 2, 1, shade(b.roof, 0.3));
  for (const d of [-90, -30, 30, 90]) R(cx + d - (d < 0 ? 0 : 1), py + 6, 1, up - py - 6, PANEL_D); // パネルの つぎめ
  [py + 12, py + 42].forEach((y, f) => {
    R(px + 1, y - 1, w - 2, 22, LINE); R(px + 1, y, w - 2, 20, GLASS);
    // まどの おく：服の ラック・テーブルと いす・はち植え（ガラスごしの うすい 色）
    for (let i = 0, a = px + 9; a + 18 < px + w; i++, a += 30) {
      const k = (i * 2 + f * 3 + b.c) % 5;
      if (k === 0) { R(a, y + 6, 16, 1, IN); for (const [d, l] of [[1, 8], [4, 10], [7, 8], [11, 9]]) R(a + d, y + 7, 2 + (d % 2), l, IN); }
      else if (k === 1) { R(a + 4, y + 12, 9, 1, IN); R(a + 8, y + 13, 1, 7, IN); R(a, y + 10, 2, 10, IN); R(a + 15, y + 10, 2, 10, IN); R(a + 2, y + 15, 2, 5, IN); R(a + 13, y + 15, 2, 5, IN); }
      else if (k === 2) { R(a + 5, y + 16, 6, 4, IN); R(a + 7, y + 12, 2, 4, IN); R(a + 4, y + 9, 3, 2, IN); R(a + 9, y + 9, 3, 2, IN); R(a + 6, y + 7, 4, 2, IN); R(a + 5, y + 11, 6, 1, IN); R(a + 3, y + 12, 3, 2, IN); R(a + 10, y + 12, 3, 2, IN); }
      else if (k === 3) { R(a + 1, y + 13, 14, 2, IN); R(a + 2, y + 15, 2, 5, IN); R(a + 12, y + 15, 2, 5, IN); R(a + 3, y + 9, 4, 4, IN); R(a + 9, y + 11, 4, 2, IN); }
    }
    for (let d = 15; d < w / 2; d += 30) { R(cx + d - 1, y, 2, 20, FRAME); R(cx - d - 1, y, 2, 20, FRAME); }
    R(px + 1, y + 4, w - 2, 1, FRAME);
    for (let d = 0, i = 0; cx + d < px + w - 8; d += 60, i++) for (const s of d ? [-1, 1] : [1]) { const a = cx + s * d - 11; R(a, y + 7, 4, 1, SHINE); R(a, y + 8, 1, 3, SHINE); }
  });
  // さかいの ひさしと 1かいの かべ
  R(px, up + 4, w, 5, LINE); R(px + 1, up + 5, w - 2, 3, '#fbfbf9');
  R(px + 1, up + 9, w - 2, bot - up - 10, b.wall); R(px + 1, bot - 4, w - 2, 3, BASE);
  const doors = b.doors ?? [];
  for (const d of doors) {
    const sx = d.c * T + 4, sw = d.w * T - 8; // しま 11本（左右 おなじ 色で おわる）
    storefront(x, { ...b, sign: d.sign, awning: d.awning, c: d.c }, sx, sw, bot, 'shima');
    sign(x, R, sx + (sw >> 1), bot - 53, tr(`sign.${d.sign}`), shade(d.awning, -0.28));
  }
  // 店の あいだ：フロアの あんない板。はしは うえこみ
  if (doors.length > 1) { const m = Math.round((doors[0].c + doors[0].w + doors[1].c) * T / 2); R(m - 9, bot - 34, 18, 27, LINE); R(m - 8, bot - 33, 16, 25, FRAME); R(m - 8, bot - 33, 16, 5, '#3f6a9e'); ['#e8985a', '#6ab070', '#e890b0', '#6a8ac8'].forEach((c, i) => { R(m - 6, bot - 26 + i * 4, 3, 2, c); R(m - 1, bot - 26 + i * 4, [7, 5, 6, 4][i], 1, '#9aa4ae'); }); R(m - 6, bot - 7, 2, 6, LINE); R(m + 4, bot - 7, 2, 6, LINE); }
  const first = doors[0], last = doors[doors.length - 1];
  if (first) for (const m of [Math.round((px + first.c * T) / 2) + 1, Math.round(((last.c + last.w) * T + px + w) / 2) - 1]) stamp(x, ['...gg.gg...', '..gggggggg.', '.gglgggglg.', '.ggggglggg.', '..gglgggg..', '...gggggg..', '.ooooooooo.', '.obbbbbbbo.', '.obbbbbbbo.', '..obbbbbo..', '..ooooooo..'], m - 5, bot - 12, { g: '#5f9644', l: '#86b95e', o: '#5a4034', b: '#c07a50' });
}

// ---- 押上駅の 入口（地下へ おりる 階段）----
export function subwayEntranceNew(label) {
  const tw = textWidth(label, 'small'), W = Math.max(56, (tw >> 1) * 2 + 10), [c, x] = makeCanvas(W, 46), R = pen(x), D = '#4a5666'; // 英語の 長い 名前は 看板だけ はみ出す
  x.translate((W - 56) >> 1, 0);
  R(0, 12, 56, 6, D); R(1, 13, 54, 4, '#a3acb8'); R(1, 13, 54, 1, '#c4cad0'); // 屋根
  R(28 - (tw >> 1) - 4, 0, tw + 8, 13, '#233e6a'); R(28 - (tw >> 1) - 3, 1, tw + 6, 11, FRAME); drawText(x, label, 28 - Math.floor(tw / 2), 3, { font: 'small', color: '#2a5a9a' });
  R(2, 18, 52, 27, D); R(3, 18, 3, 26, '#a3acb8'); R(50, 18, 3, 26, '#a3acb8'); // 柱
  R(7, 18, 42, 26, '#3c4654'); // おくの くらい ところ
  for (let i = 0; i < 6; i++) { const q = 5 - i; R(7 + q, 24 + i * 3 + (i > 2 ? 1 : 0), 42 - q * 2, 4, ['#59616c', '#69717b', '#7b828b', '#8e949b', '#a3a8ad', '#b8bcbf'][i]); R(7 + q, 24 + i * 3 + (i > 2 ? 1 : 0), 42 - q * 2, 1, '#d8c060'); } // 階段（ふちに 黄色い すべり止め）
  R(27, 24, 2, 20, D); R(26, 23, 4, 2, '#c4cad0'); // まん中の 手すり
  R(2, 44, 52, 1, D);
  return { img: c, ox: W >> 1, oy: 45, solid: { w: 52, h: 6 } };
}
