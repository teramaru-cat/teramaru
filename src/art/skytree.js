// スカイツリー（かくしステージ skytree）の 絵：足もとの ビルと 上へ のびる タワー、てんぼうだいからの ながめ
// ベタ塗り・ふちは 1ドット（INK）。
import { drawText, textWidth } from '../core/text.js';
import { shade, makeCanvas, fillCircle } from '../core/renderer.js';
import { girlArt } from './akiba.js';
import { tr } from '../i18n/index.js';

const INK = '#2a1d17';
// タワーの 色（青みの ある 白い 鉄骨。すきまから 中の 柱が 見える）
const STEEL = '#dfe8f0', STEEL_D = '#b4c4d4', CORE = '#7a90a8';

// ---- タワー（地図の いちばん 上の まん中。b.skytree）----
// 上の 半分が タワー（三本足が まとまって 上へ 細く なる。地図の 上の はしで 切れる）、下の 半分が 足もとの ビル（入口は まん中）。
export function drawSkytree(x, b, label, TILE = 16) {
  const px = b.c * TILE, py = b.r * TILE, w = b.w * TILE, h = b.h * TILE;
  const R = (a, c, ww, hh, col) => { x.fillStyle = col; x.fillRect(a, c, ww, hh); };
  const cx = px + Math.floor(w / 2);
  const baseY = py + h - 56; // ビルの 上の はし
  R(px + 2, py + h, w, 3, 'rgba(40,30,20,0.22)'); // 影

  // タワー：はばの 半分（上は 細く、足もとで ひろがる）
  const top = py, bot = baseY + 2, H = bot - top;
  const hw = (y) => Math.round(22 + 30 * Math.pow((y - top) / H, 2.2));
  for (let y = top; y < bot; y++) {
    const k = hw(y), yy = y - top;
    for (let dx = -k; dx < k; dx++) {
      let col;
      if (dx === -k || dx === k - 1) col = INK;
      else {
        const a = dx + k, bb = k - 1 - dx; // 左右 どちらの はしからも 同じ もよう（左右対称）
        const m = Math.min(a, bb);
        const ring = yy % 12 === 0 || yy % 12 === 1;
        const post = m % 9 === 1 || m % 9 === 2;
        const diag = (m + yy) % 12 === 0 || (m - yy + 1200) % 12 === 0;
        col = ring || post ? STEEL : diag ? STEEL_D : CORE;
      }
      R(cx + dx, y, 1, 1, col);
    }
  }

  // 足もとの ビル（ひくい ガラスの ビル。まん中に 入口と 看板）
  R(px, baseY, w, h - (baseY - py), INK);
  R(px + 1, baseY + 1, w - 2, h - (baseY - py) - 1, b.wall);
  R(px + 1, baseY + 1, w - 2, 3, b.roof);
  R(px + 1, baseY + 4, w - 2, 1, shade(b.roof, -0.25));
  // ガラスの かべ（よこの すじ）
  for (const [gx, gw] of [[px + 6, cx - 30 - px - 6], [cx + 30, px + w - 6 - cx - 30]]) {
    R(gx - 1, baseY + 9, gw + 2, 34, shade(b.wall, -0.4));
    R(gx, baseY + 10, gw, 32, '#a8d4e8');
    for (let yy = baseY + 17; yy < baseY + 42; yy += 8) R(gx, yy, gw, 1, shade(b.wall, -0.3));
    for (let xx = gx + 15; xx < gx + gw; xx += 16) R(xx, baseY + 10, 1, 32, shade(b.wall, -0.3));
    R(gx + 2, baseY + 12, 4, 1, '#e4f6fc');
  }
  // 入口：ひさし・看板・ガラスの 自動ドア
  R(cx - 28, baseY + 20, 56, 5, INK); R(cx - 27, baseY + 21, 54, 3, b.awning);
  const tw = textWidth(label, 'small');
  R(cx - Math.floor(tw / 2) - 5, baseY + 7, tw + 10, 11, INK);
  R(cx - Math.floor(tw / 2) - 4, baseY + 8, tw + 8, 9, '#ffffff');
  drawText(x, label, cx, baseY + 9, { font: 'small', color: b.roof, align: 'center' });
  R(cx - 16, baseY + 27, 32, h - (baseY - py) - 27, INK);
  R(cx - 15, baseY + 28, 30, h - (baseY - py) - 28, '#c8e8f4');
  R(cx, baseY + 28, 1, h - (baseY - py) - 28, INK);
  R(cx - 13, baseY + 30, 3, 1, '#ffffff'); R(cx + 3, baseY + 30, 3, 1, '#ffffff');
}

// ---- ソラマチ（タワーの 左右に つながる 長い たてもの。b.sola。2026-12-24 ユーザー：かべ 1）----
// 本物の 外がわに ちかく：白い パネルの あいだに 横長の まど（上の 階）。1かいは 店（b.doors：{ c, w, sign, awning }）の 看板・しまの ひさし・ガラスの ドア
export function drawSolamachi(x, b, TILE = 16) {
  const R = (a, c, ww, hh, col) => { x.fillStyle = col; x.fillRect(a, c, ww, hh); };
  const px = b.c * TILE, py = b.r * TILE, w = b.w * TILE, h = b.h * TILE;
  const shopH = 46; // 1かいの 店の 高さ
  const upY = py + 6, upB = py + h - shopH; // 上の 階
  R(px + 2, py + h, w, 3, 'rgba(40,30,20,0.22)'); // 影
  R(px, py, w, h, INK);
  R(px + 1, py + 1, w - 2, 4, '#8aa0b8'); // やね
  R(px + 1, py + 5, w - 2, 1, '#6a8098');
  // 上の 階：白い パネルと 横長の まど
  R(px + 1, upY, w - 2, upB - upY, '#f2f4f6');
  for (let yy = upY + 5; yy + 8 < upB; yy += 15) {
    R(px + 1, yy, w - 2, 8, '#7a98b4');
    R(px + 1, yy + 1, w - 2, 6, '#a8d4e8');
    for (let xx = px + 8; xx < px + w - 2; xx += 12) R(xx, yy + 1, 1, 6, '#7a98b4');
  }
  // 1かいと 上の 階の さかいの 白い 帯、店の ない ところは うすい グレーの かべ
  R(px + 1, upB, w - 2, 4, '#e4e8ec'); R(px + 1, upB + 4, w - 2, 1, '#b8c0c8');
  R(px + 1, upB + 5, w - 2, shopH - 5, '#d8dce0');
  for (const d of b.doors ?? []) {
    const sx = d.c * TILE + 2, sw = d.w * TILE - 4, top = upB + 5, mid = sx + Math.floor(sw / 2);
    const label = tr(`sign.${d.sign}`);
    const tw = textWidth(label, 'small');
    R(mid - Math.floor(tw / 2) - 4, top + 2, tw + 8, 11, INK); // 看板
    R(mid - Math.floor(tw / 2) - 3, top + 3, tw + 6, 9, '#ffffff');
    drawText(x, label, mid, top + 4, { font: 'small', color: d.awning, align: 'center' });
    R(sx, top + 15, sw, 6, INK); // ひさし（しま）
    for (let xx = 0; xx < sw - 2; xx++) R(sx + 1 + xx, top + 16, 1, 4, Math.floor(xx / 4) % 2 ? '#ffffff' : d.awning);
    R(sx, top + 21, sw, py + h - (top + 21), INK); // ショーウィンドウ
    R(sx + 1, top + 22, sw - 2, py + h - (top + 22), '#a8d4e8');
    R(mid - 7, top + 23, 14, py + h - (top + 23), INK); // ドア
    R(mid - 6, top + 24, 12, py + h - (top + 24), '#d0ecf6');
    R(mid, top + 24, 1, py + h - (top + 24), INK);
    R(sx + 3, top + 24, 3, 1, '#e4f6fc');
  }
}

// ---- キッチンカー（地図の 小物 yataiTaiyaki・yataiSoftcream：前に お店の 人が 立つ。game/target.js）----
// 軽トラックの キッチンカー：長さ 約3.4m・高さ 約2.3m（1ドット 約5.5cm → 62×41）。横から 見て 左が 運転席、右の 荷台の 横が ひらいて カウンター。やねに 品物の 看板
export function kitchenCarProp(body, label, goods) {
  const [c, x] = makeCanvas(66, 54);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const B = (a, b, w, h, col) => { R(a, b, w, h, INK); R(a + 1, b + 1, w - 2, h - 2, col); };
  const tw = textWidth(label, 'small');
  B(33 - Math.floor(tw / 2) - 4, 0, tw + 8, 12, '#ffffff'); // 看板
  drawText(x, label, 33, 2, { font: 'small', color: shade(body, -0.35), align: 'center' });
  B(20, 12, 44, 35, body); // 荷台
  B(2, 22, 20, 25, body); // 運転席
  B(5, 25, 13, 9, '#a8d4e8'); R(7, 27, 3, 1, '#e4f6fc'); // まど
  R(2, 39, 3, 3, '#f8e8a0'); // ライト
  R(23, 15, 38, 5, INK); // ひさし（しま）
  for (let i = 0; i < 36; i++) R(24 + i, 16, 1, 3, Math.floor(i / 4) % 2 ? '#ffffff' : shade(body, -0.25));
  B(25, 20, 34, 14, '#5a4a40'); // ひらいた 窓（中は くらい）
  B(23, 33, 38, 4, '#ffffff'); // カウンター
  goods(R);
  R(3, 43, 60, 2, shade(body, -0.25)); // 下の 帯と タイヤ
  x.fillStyle = INK; fillCircle(x, 12, 47, 5); fillCircle(x, 52, 47, 5);
  x.fillStyle = '#8a8e96'; fillCircle(x, 12, 47, 2); fillCircle(x, 52, 47, 2);
  return { img: c, ox: 33, oy: 52, solid: { w: 60, h: 8 } };
}
export const TAIYAKI_GOODS = (R) => { for (const gx of [28, 39, 50]) { R(gx, 29, 8, 4, INK); R(gx + 1, 30, 6, 2, '#e0a050'); R(gx + 2, 30, 1, 1, INK); } };
export const SOFT_GOODS = (R) => { for (const gx of [30, 40, 50]) { R(gx, 23, 5, 6, INK); R(gx + 1, 24, 3, 4, '#fbf8f0'); R(gx + 1, 29, 3, 4, '#e4ac64'); R(gx + 1, 29, 3, 1, INK); } };

// ---- 押上駅の 入口（イーストヤードの 東の はし。地下へ おりる かいだんの 屋根と 看板。はば 約3m → 54ドット）----
export function subwayEntranceProp(label) {
  const [c, x] = makeCanvas(56, 46);
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const tw = textWidth(label, 'small');
  R(28 - Math.floor(tw / 2) - 3, 0, tw + 6, 11, INK);
  R(28 - Math.floor(tw / 2) - 2, 1, tw + 4, 9, '#ffffff');
  drawText(x, label, 28, 2, { font: 'small', color: '#2a5a9a', align: 'center' });
  R(0, 11, 56, 5, INK); R(1, 12, 54, 3, '#8a96a4'); // 屋根
  R(2, 16, 2, 28, INK); R(52, 16, 2, 28, INK); // 柱
  R(4, 17, 48, 27, INK); R(5, 18, 46, 26, '#5a5a62'); // 中は くらい
  for (let i = 0; i < 6; i++) R(5, 21 + i * 4, 46, 1, '#8a8a92'); // かいだん
  R(2, 43, 52, 3, INK);
  return { img: c, ox: 28, oy: 45, solid: { w: 52, h: 6 } };
}

// ---- 橋の てすり（地図の bridges：{ c0, c1, r0, r1 }。左右の はしに、川の 上だけ）----
export function drawBridgeRails(x, br, TILE = 16) {
  for (const cx of [br.c0 * TILE, (br.c1 + 1) * TILE - 3]) {
    x.fillStyle = INK; x.fillRect(cx, br.r0 * TILE, 3, (br.r1 - br.r0 + 1) * TILE);
    x.fillStyle = '#e8e4dc'; x.fillRect(cx + 1, br.r0 * TILE, 1, (br.r1 - br.r0 + 1) * TILE);
  }
}

// ---- てんぼうだいの ながめ（360度。SPR.tenbo.drawPano(ctx, W, H, t, ang, PW)）----
// ang：まん中に 見えている 向き（0〜1。北が 0、時計まわり）。PW：1しゅうの はば。向き a は 画面の x = W/2 + wrap(a − ang)·PW。
// 遠くから：空・雲 → 山（つくば山・富士山）と 海（東京湾） → とおくの まち → まん中の まち → 川（隅田川・荒川）・橋・船 → 手前の まち・国技館・あさくさ。
// 向きは じっさいの 方角（スカイツリーから 見た 方位÷360。きょりは だいたい）：
//   つくば山 0.069（63km）・東京湾 0.40〜0.58・羽田空港 0.525（18km）・レインボーブリッジ 0.577（9km）・東京タワー 0.627（8km）
//   国技館 0.631（2km。東京タワーの 手前。隅田川の こちらがわ）・富士山 0.691（105km）・あきはばら 0.692（4km。富士山の 手前）
//   しんじゅく 0.717（11km）・東京ドーム 0.735（5km）・うえの 0.758〜0.78（4km）・浅草寺 0.812（1.4km。隅田川の むこう）
// まどの わく・てすり・床は うごかない（下の 46ドットは セリフの わくが かさなる）。見どころの 向きは scenes/tenbo.js の SPOTS と 同じ。
const wrap = (d) => d - Math.round(d);
const ctxClip = (ctx, x, y, w, h, f) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); f(); ctx.restore(); };
const hash = (i) => ((Math.imul(i + 7, 2654435761) >>> 0) % 1000) / 1000;
const SEA = [0.40, 0.58]; // 東京湾が 見える 向き（南南東〜南南西。葛西 0.42〜お台場 0.56）
const RIVER = [0.55, 0.93]; // 隅田川が 見える 向き（南西の 両国から 西の 浅草・北西へ）
const ARAKAWA = [0.1, 0.4]; // 荒川（東。3kmほど 先を 南北に ながれる 大きな 川）
const norm = (a) => ((a % 1) + 1) % 1;
// 隅田川の 高さ（向き a）。国技館の やねも これで きまる（scenes/tenbo.js の 目じるしも 使う）
const riverY = (a) => 86 + Math.round(6 * Math.sin(a * Math.PI * 2 * 3) + 3 * Math.sin(a * Math.PI * 2 * 5 + 1));
function drawPano(ctx, W, H, t, ang, PW) {
  const R = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(a), Math.round(c), w, h); };
  const SX = (a) => Math.round(W / 2 + wrap(a - ang) * PW); // 向き a の 画面の x
  const onScreen = (x, m = 60) => x > -m && x < W + m;
  const angAt = (x) => ang + (x - W / 2) / PW; // 画面の x の 向き
  const inSea = (a) => { const d = ((a % 1) + 1) % 1; return d > SEA[0] && d < SEA[1]; };
  // 空（上ほど こい。ベタの 帯）
  R(0, 0, W, H, '#8cc8f0'); R(0, 26, W, 20, '#a4d4f4'); R(0, 46, W, 14, '#bce0f6');
  // 雲（ゆっくり うごく。1しゅうに 7つ）
  for (let i = 0; i < 7; i++) {
    const x = SX(i / 7 + t * 0.002 + hash(i) * 0.05), y = 10 + Math.round(hash(i + 20) * 26), s = hash(i + 40) > 0.5 ? 2 : 1;
    if (!onScreen(x, 40)) continue;
    R(x - 9 * s, y, 18 * s, 3 * s, '#ffffff'); R(x - 5 * s, y - 3 * s, 9 * s, 3 * s, '#ffffff'); R(x - 12 * s, y + 3 * s, 24 * s, 2 * s, '#e8f4fc');
  }
  // ひこうき（羽田空港 0.525 へ ゆっくり おりていく。くりかえし）
  { const k = (t * 0.05) % 1, a = 0.51 + k * 0.02, x = SX(a), y = 14 + Math.round(k * 30); if (onScreen(x, 20)) {
    R(x - 8, y, 16, 3, '#ffffff'); R(x - 9, y + 1, 1, 1, '#ffffff'); R(x + 8, y + 1, 2, 1, '#c8ccd4'); // どう
    R(x - 2, y + 2, 5, 2, '#c8ccd4'); R(x - 1, y + 4, 3, 1, '#c8ccd4'); // つばさ
    R(x - 8, y - 3, 2, 3, '#3a6ad0'); // しっぽ
    R(x - 5, y + 1, 9, 1, '#7a9ac8'); // まど
  } }
  // 鳥（ゆっくり とぶ。はねは コマで 上下）
  for (let i = 0; i < 5; i++) { const a = i / 5 + 0.05 + t * 0.006, x = SX(a), y = 30 + Math.round(hash(i + 70) * 16) + Math.round(Math.sin(t * 0.8 + i) * 2); if (!onScreen(x, 4)) continue; const up = Math.floor(t * 4 + i) % 2; R(x - 2, y - up, 2, 1, '#4a4a52'); R(x + 1, y - up, 2, 1, '#4a4a52'); R(x, y, 1, 1, '#4a4a52'); }
  // 地平線の ひくい 山なみ（海の ほうは なし）
  for (let x = 0; x < W; x++) { if (inSea(angAt(x))) continue; const a = angAt(x); const h = 2 + Math.round(2 * Math.sin(a * Math.PI * 2 * 9) + 1.5 * Math.sin(a * Math.PI * 2 * 23)); R(x, 58 - h, 1, h + 4, '#a8bed0'); }
  // 富士山（雪の ある 大きな 山）
  { const x = SX(0.691); if (onScreen(x)) for (let i = 0; i < 24; i++) R(x - 2 - i * 2, 36 + i, 4 + i * 4, 1, i < 6 ? '#ffffff' : i < 8 && (i + (x >> 1)) % 3 === 0 ? '#ffffff' : '#90a8c0'); }
  // つくば山（あたまが ふたつ。雪なし）
  { const x = SX(0.069); if (onScreen(x)) for (let i = 0; i < 16; i++) { R(x - 10 - i * 2, 44 + i, 4 + i * 4, 1, '#8ea4b8'); R(x + 5 - i * 2, 46 + i, 4 + i * 4, 1, '#8ea4b8'); } }
  // 海（東京湾。地平線に 青い 帯と 船）
  for (let x = 0; x < W; x++) if (inSea(angAt(x))) { R(x, 54, 1, 8, '#5a9ad0'); if ((Math.floor(angAt(x) * PW) % 9) === 0) R(x, 57, 1, 1, '#8ac0e8'); }
  for (const [a, v] of [[0.45, 1], [0.5, -1]]) { const x = SX(a + v * ((t * 0.0008) % 0.02)); if (onScreen(x)) { R(x - 4, 55, 8, 2, '#ffffff'); R(x - 1, 53, 3, 2, '#e8a040'); } }
  // レインボーブリッジ（海の 手前に かかる 白い つり橋：2本の 塔と たれる ケーブル）
  { const x = SX(0.577); if (onScreen(x, 50)) {
    R(x - 40, 60, 80, 2, '#f4f0ea'); R(x - 40, 62, 80, 1, '#8a8e96'); // 橋の みち
    for (const tx of [x - 14, x + 13]) { R(tx - 1, 47, 3, 15, '#f4f0ea'); R(tx - 1, 47, 3, 1, '#c8ccd4'); R(tx - 1, 52, 3, 1, '#c8ccd4'); } // 塔
    for (let dx = -40; dx <= 40; dx++) { // ケーブル（塔の 上から たれる）
      const u = dx < -14 ? (dx + 40) / 26 : dx > 13 ? (40 - dx) / 27 : null;
      const y = u !== null ? Math.round(60 - u * 13) : Math.round(48 + 9 * (1 - Math.pow((dx + 0.5) / 13.5, 2)));
      R(x + dx, y, 1, 1, '#f4f0ea');
    }
  } }
  // とおくの まち（うすい 色の 四角）
  const N1 = Math.round(PW / 8);
  for (let i = 0; i < N1; i++) {
    const a = (i + 0.5) / N1; if (inSea(a)) continue;
    const x = SX(i / N1); if (!onScreen(x, 16)) continue;
    const w = 4 + Math.round(hash(i) * 4), h = 3 + Math.round(hash(i + 300) * 8);
    R(x, 62 - h, w, h, hash(i + 600) > 0.66 ? '#a8b6c6' : '#b8c4d2');
  }
  R(0, 62, W, 12, '#b0bccb');
  // しんじゅく（とおくに あつまった 高い ビル。うすい 色）
  { const x = SX(0.717); if (onScreen(x)) {
    for (const [dx, bw, bh, col] of [[-22, 7, 16, '#98a8bc'], [-14, 8, 24, '#a4b2c4'], [-5, 5, 20, '#90a0b4'], [1, 10, 28, '#9cacc0'], [12, 6, 18, '#a8b6c8'], [19, 8, 22, '#94a4b8']]) {
      R(x + dx, 62 - bh, bw, bh, col);
      if (bw >= 10) { R(x + dx, 62 - bh - 4, 4, 4, col); R(x + dx + bw - 4, 62 - bh - 4, 4, 4, col); } // ふたごの とう
    }
  } }
  // まん中の まち（窓の 点）
  const N2 = Math.round(PW / 12);
  for (let i = 0; i < N2; i++) {
    const x = SX(i / N2); if (!onScreen(x, 20)) continue;
    const w = 8 + Math.round(hash(i + 900) * 9), h = 6 + Math.round(hash(i + 1200) * 12), y = 80 - h;
    R(x, y, w, h, ['#c8ccd4', '#d8d4cc', '#b8c0cc', '#e0dcd4'][i % 4]);
    for (let wy = y + 2; wy < 79; wy += 3) for (let wx = x + 2; wx < x + w - 1; wx += 3) R(wx, wy, 1, 1, '#8a98a8');
  }
  R(0, 80, W, H - 80, '#c4c8cc');
  // 東京タワー（とおいが 目立つ。4本足の アーチ・大展望台・特別展望台・アンテナ。赤（だいだい）と 白の だん）
  { const x = SX(0.627); if (onScreen(x, 30)) {
    const y0 = 76, OR = '#e8552a', ORD = '#c8401e', WH = '#f4f0ea';
    const prof = (i) => i < 22 ? Math.round(11 * Math.pow(1 - i / 27, 1.9)) + 1 : i < 40 ? Math.max(1, Math.round(3.2 - (i - 22) * 0.13)) : i < 52 ? 0 : -1;
    for (const pass of [0, 1]) for (let i = 0; i < 52; i++) {
      const hw = prof(i), y = y0 - i; if (hw < 0) continue;
      const inner = i < 7 ? hw - 3 - Math.round(i / 3) : 0; // 足の あいだの アーチ（うしろの まちが 見える）
      if (pass === 0) { if (inner > 0) { R(x - hw - 1, y, hw - inner + 1, 1, INK); R(x + inner + 1, y, hw - inner + 1, 1, INK); } else R(x - hw - 1, y, hw * 2 + 3, 1, INK); continue; }
      const col = (i < 22 ? Math.floor(i / 4) : Math.floor((i - 22) / 3)) % 2 ? WH : OR;
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.abs(dx) <= inner - 1) continue;
        R(x + dx, y, 1, 1, col === OR && (dx + i) % 3 === 0 ? ORD : col);
      }
    }
    R(x - 8, y0 - 25, 17, 5, INK); R(x - 7, y0 - 24, 15, 3, WH); R(x - 6, y0 - 23, 13, 1, '#5a6a7a'); // 大展望台
    R(x - 4, y0 - 41, 9, 4, INK); R(x - 3, y0 - 40, 7, 2, WH); // 特別展望台
    for (let i = 0; i < 12; i++) R(x, y0 - 41 - i - 1, 1, 1, Math.floor(i / 3) % 2 ? WH : OR); // アンテナ
  } }
  // あきはばら（電気街：たての 色の 看板で うまった ビルの かたまり。いちばん 高い ビルの 上に アニメの 女の子の 大きな 看板）
  { const x = SX(0.692); if (onScreen(x, 40)) {
    const by = 80;
    [[-30, 11, 10], [-19, 12, 13], [-7, 14, 16], [7, 12, 12], [19, 11, 9]].forEach(([dx, bw, bh], i) => {
      R(x + dx - 1, by - bh - 1, bw + 2, bh + 1, INK); R(x + dx, by - bh, bw, bh, ['#f4f0e8', '#e8eef4', '#fff0f4', '#f8f4e0', '#eef4e8'][i]);
      for (let k = 0, sx = x + dx + 1; sx + 2 < x + dx + bw; sx += 3, k++) R(sx, by - bh + 2 + (k % 2), 2, bh - 7, ['#e03a3a', '#f0c020', '#3a8ad0', '#f080a8', '#40a860'][(k + i * 2) % 5]);
      R(x + dx + 1, by - 4, bw - 2, 3, '#fff4c8'); // 1かいの あかるい 店先
    });
    R(x - 12, by - 29, 24, 14, INK); R(x - 11, by - 28, 22, 12, '#fff0a0'); // 屋上の 大きな 看板（ビルより 少し ひろい）
    ctxClip(ctx, x - 11, by - 28, 22, 12, () => girlArt(ctx, x - 9, by - 29, 18, 14));
    
  } }
  // 東京ドーム（白い まるい 屋根。ひくく ひらたい）
  { const x = SX(0.735); if (onScreen(x, 30)) {
    const by = 79;
    for (const pass of [0, 1]) for (let yy = 0; yy < 9; yy++) {
      const hw = Math.round(20 * Math.sqrt(1 - Math.pow((8 - yy) / 9, 2)));
      if (pass === 0) R(x - hw - 1, by - 9 + yy - 1, hw * 2 + 2, 2, INK);
      else R(x - hw, by - 9 + yy, hw * 2, 1, yy % 3 === 1 ? '#d8dce4' : '#f4f6f8');
    }
    R(x - 22, by, 44, 2, INK); R(x - 21, by - 1, 42, 2, '#c8ccd4'); // 下の かべ
  } }
  // うえの（動物園の 森と 不忍池。こんもりした 木の 森の 手前に 池、池に はすの 葉）
  { const x = SX(0.77); if (onScreen(x, 50)) {
    const by = riverY(0.77) - 1;
    R(x - 34, by - 12, 68, 12, '#3a7a3a');
    const crowns = [[-28, 6], [-18, 8], [-6, 9], [6, 8], [17, 9], [28, 6]];
    for (const pass of [0, 1]) for (const [dx, r] of crowns) for (let yy = -r; yy <= 0; yy++) { // まるい 木の あたま（外がわを ふちに）
      const hw = Math.round(Math.sqrt(r * r - yy * yy));
      if (pass === 0) R(x + dx - hw - 1, by - 10 + yy - 1, hw * 2 + 2, 2, INK);
      else R(x + dx - hw, by - 10 + yy, hw * 2, 1, yy < -r + 3 && hw < r - 1 ? '#6aaa5a' : '#4a8a4a');
    }
    R(x - 34, by - 12, 68, 10, '#4a8a4a');
    R(x - 22, by - 7, 40, 7, INK); R(x - 21, by - 6, 38, 6, '#6aa8d8');
    for (const [dx, dy] of [[-17, -4], [-12, -2], [-6, -4], [0, -2], [6, -4], [11, -2]]) R(x + dx, by + dy, 3, 1, '#5a9a4a');
    R(x + 13, by - 9, 2, 3, '#c83a2a'); // 池の しまの お堂
  } }
  // 川（隅田川。南から 西に だけ 見える。はしは 細く なって まちに かくれる）
  for (let x = 0; x < W; x++) {
    const a = norm(angAt(x)); if (a < RIVER[0] || a > RIVER[1]) continue;
    const edge = Math.min(a - RIVER[0], RIVER[1] - a), rw = Math.max(1, Math.min(5, Math.round(edge * 120)));
    const y = riverY(angAt(x)) + 2;
    R(x, y, 1, rw, '#5a9ad0'); if (rw > 3 && (Math.floor(angAt(x) * PW) % 17) < 3) R(x, y + 2, 1, 1, '#8ac0e8');
  }
  // 荒川（東。ひろい 川を とおくに 細く）
  for (let x = 0; x < W; x++) { const a = norm(angAt(x)); if (a < ARAKAWA[0] || a > ARAKAWA[1]) continue; const edge = Math.min(a - ARAKAWA[0], ARAKAWA[1] - a), rw = Math.max(1, Math.min(3, Math.round(edge * 80))); R(x, 85 + Math.round(2 * Math.sin(a * 40)), 1, rw, '#5a9ad0'); }
  // 橋（川の 上だけ）
  for (const a of [0.6, 0.7, 0.8]) { const x = SX(a); if (!onScreen(x, 8)) continue; const y = riverY(a) + 1; R(x - 1, y, 5, 7, '#8a8f98'); R(x, y, 3, 7, '#a8adb6'); }
  // 船（川の 上を ゆっくり 行き来する）
  for (let i = 0; i < 3; i++) { const a = RIVER[0] + 0.05 + ((i * 0.31 + t * 0.002) % 1) * (RIVER[1] - RIVER[0] - 0.1), x = SX(a); if (!onScreen(x, 8)) continue; const y = riverY(a) + 2; R(x, y + 1, 5, 2, '#ffffff'); R(x + 1, y, 2, 1, '#e8a040'); }
  // 高架の 線路（まちを よこに つらぬく。はしらの 上を 電車が 走る）
  R(0, 81, W, 2, '#9a9ea6'); R(0, 83, W, 1, '#6a6e76');
  for (let x = 0; x < W; x++) if (Math.floor(angAt(x) * PW) % 14 === 0) R(x, 84, 2, 5, '#8a8e96');
  for (let i = 0; i < 3; i++) {
    const a = i / 3 + t * 0.004 * (i === 1 ? -1 : 1), x = SX(a); if (!onScreen(x, 30)) continue;
    R(x - 15, 76, 30, 5, INK); R(x - 14, 77, 28, 4, '#d8dce4'); R(x - 14, 79, 28, 1, i === 1 ? '#f0c020' : '#5ab040');
    for (let wx = x - 12; wx < x + 12; wx += 4) R(wx, 77, 2, 1, '#4a5a6a');
  }
  // 公園の 緑（じっさいの 公園を その 方角に。スカイツリーから 見た 方位÷360・きょり・はばは 大きさ÷きょり。2026-12-24 ユーザー）
  //   東白鬚公園 0.020（2.6km。川ぞいの 細長い 森）・向島百花園 0.043（1.6km。小さな 庭）・亀戸中央公園 0.316（2.6km）
  //   錦糸公園 0.437（1.3km）の むこうに 猿江恩賜公園 0.445（2.3km）・木場公園 0.507（3.8km）・隅田公園 0.865（0.9km。浅草がわの 川ぞいの さくら並木）
  //   横網町公園・旧安田庭園（0.633〜0.638）は 国技館の かげで 見えない。手前の まちの ビルの あいだから 木の あたまが のぞく（とおいほど 上・小さい）
  for (const [a, wa, dy, r, h] of [[0.02, 0.016, 3, 3, 12], [0.043, 0.008, 5, 3, 12], [0.316, 0.045, 3, 3, 12], [0.445, 0.03, 2, 3, 12], [0.437, 0.034, 7, 4, 12], [0.507, 0.022, 0, 2, 12], [0.865, 0.04, -5, 3, 6]]) {
    const x0 = SX(a - wa / 2), w = Math.round(wa * PW); if (x0 > W + 4 || x0 + w < -4) continue;
    const y = riverY(a) + dy;
    R(x0, y, w, h, '#4a8a4a'); // 林の ベタ（隅田公園は 川の むこう岸に 細く）
    for (let k = 0, tx = x0; tx < x0 + w - r; tx += r * 2, k++) R(tx, y - r + (k % 2), r * 2, r - (k % 2), k % 3 === 1 ? '#5a9a4a' : '#4a8a4a'); // 木の あたま（でこぼこ）
  }
  // 手前の まち（川の こちらがわ）
  const N3 = Math.round(PW / 14);
  for (let i = 0; i < N3; i++) {
    const a0 = i / N3, x = SX(a0); if (!onScreen(x, 24)) continue;
    const w = 10 + Math.round(hash(i + 1500) * 9), y = riverY(a0 + w / 2 / PW) + 12 + Math.round(hash(i + 1800) * 6);
    R(x, y, w, H - y, ['#d0ccc4', '#bcc4cc', '#e0d8cc', '#c8c0b8'][i % 4]);
    R(x, y, w, 1, '#8a8a90');
    for (let wy = y + 3; wy < H; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 4) R(wx, wy, 2, 1, '#8a98a8');
  }
  // 高速道路（手前の まちを よこぎる 高架。車が 走る）
  for (let x = 0; x < W; x++) { const a = ((angAt(x) % 1) + 1) % 1; if (a < 0.15 || a > 0.36) continue; const y = riverY(angAt(x)) + 24; R(x, y, 1, 4, '#9a9ea6'); R(x, y + 4, 1, 1, '#6a6e76'); if (Math.floor(angAt(x) * PW) % 24 === 0) R(x, y + 5, 2, 6, '#8a8e96'); }
  for (let i = 0; i < 8; i++) { const a = 0.15 + ((i / 8 + t * 0.003 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * 0.21, x = SX(a); if (!onScreen(x, 4)) continue; R(x, riverY(a) + 25, 3, 2, ['#e03a3a', '#ffffff', '#3a6ad0', '#f0c020'][i % 4]); }
  // 国技館（みどりの 大きな やね：上の だんと 下の だん、白い かべ）
  { const kx = SX(0.631); if (onScreen(kx)) {
    const ky = riverY(0.631) + 14;
    R(kx - 27, ky + 4, 54, 14, INK); R(kx - 26, ky + 5, 52, 12, '#e8e4dc');
    for (let wx = kx - 22; wx < kx + 22; wx += 6) R(wx, ky + 9, 3, 5, '#8a98a8');
    R(kx - 31, ky - 1, 62, 7, INK); R(kx - 30, ky, 60, 5, '#4a9a7a'); R(kx - 30, ky, 60, 1, '#6ab898');
    R(kx - 19, ky - 7, 38, 7, INK); R(kx - 18, ky - 6, 36, 6, '#4a9a7a'); R(kx - 18, ky - 6, 36, 1, '#6ab898');
    R(kx - 9, ky - 11, 18, 5, INK); R(kx - 8, ky - 10, 16, 4, '#5aaa8a');
    R(kx - 1, ky - 13, 2, 2, '#f0c040');
  } }
  // あさくさ（五重塔と かみなりもん。赤い 柱に こい やね）
  { const ax = SX(0.812); if (onScreen(ax)) {
    const gy = riverY(0.812) + 1; // 川の すぐ むこう（西岸）
    const px = ax - 12; // 五重塔
    R(px - 1, gy - 36, 2, 5, '#c8a040');
    for (let i = 0; i < 5; i++) { const yy = gy - 31 + i * 6, hw = 5 + i; R(px - hw - 1, yy, hw * 2 + 2, 2, INK); R(px - hw, yy, hw * 2, 1, '#4a4a52'); R(px - 3 - (i >> 1), yy + 2, 6 + (i >> 1) * 2, 4, '#c83a2a'); }
    const gx = ax + 12; // かみなりもん
    R(gx - 12, gy - 14, 24, 4, INK); R(gx - 11, gy - 13, 22, 2, '#4a4a52');
    R(gx - 10, gy - 10, 20, 10, INK); R(gx - 9, gy - 10, 18, 10, '#c83a2a');
    R(gx - 5, gy - 9, 10, 9, '#3a2a22'); R(gx - 3, gy - 8, 6, 6, INK); R(gx - 2, gy - 7, 4, 4, '#d83a2a'); // ちょうちん
  } }
  // まどの わく：たての 柱と ガラスの ひかりは ながめと いっしょに 流れる（てんぼうだいを 歩いて まわる ように。とまって 見えると 柱が ついてくる ように 見えた。2026-12-24 ユーザー）。
  // 上の はり・下の てすりと 床は よこに つながって いるので うごかない
  R(0, 0, W, 6, '#4a5a6a'); R(0, 6, W, 1, INK);
  const PANES = Math.max(6, Math.round(PW / 128)); // 1しゅうの まどの かず
  for (let i = 0; i < PANES; i++) {
    const fx2 = SX(i / PANES);
    if (!onScreen(fx2, 150)) continue;
    R(fx2 - 2, 0, 4, H, '#4a5a6a'); R(fx2 - 3, 0, 1, H, INK); R(fx2 + 2, 0, 1, H, INK);
    for (let k = 0; k < 10; k++) R(fx2 + 14 + k, 22 + k, 1, 1, '#d8eefa'); // ガラスの ひかり（柱の すぐ 右）
  }
  R(0, H - 46, W, 3, '#4a5a6a'); R(0, H - 46, W, 1, INK);
  R(0, H - 43, W, 43, '#3a4654');
}

// ---- ガラス床（足もとの ガラスごしに 真下の まちを 見る。SPR.tenbo.drawFloor(ctx, W, H, t)）----
// 真上から 見た まち：道の ます目・屋根・電車の 線路・公園・小さな 川（うごく ものは なし：小さな 車が 虫の ように 見えるので。2026-12-24 ユーザー）。まわりは くらい 床、ガラスは 鉄の わくで 4まいに 分かれる。
function drawFloor(ctx, W, H, t) {
  const R = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(a), Math.round(c), w, h); };
  // まち（真下）
  R(0, 0, W, H, '#b8b4ac'); // 道
  const BW = 46, BH = 34, RD = 6; // ブロックの 大きさと 道の はば
  for (let by = -4, j = 0; by < H; by += BH + RD, j++) for (let bx = -10, i = 0; bx < W; bx += BW + RD, i++) {
    const k = hash(i * 31 + j * 7);
    if (k > 0.86) { // 公園
      R(bx, by, BW, BH, '#7ab86a');
      for (let n = 0; n < 6; n++) { const tx = bx + 4 + Math.round(hash(n + i * 9 + j) * (BW - 10)), ty = by + 4 + Math.round(hash(n + 50 + i + j * 3) * (BH - 10)); R(tx, ty, 6, 6, '#4a8a4a'); R(tx + 1, ty + 1, 2, 2, '#6aaa5a'); }
      continue;
    }
    R(bx, by, BW, BH, '#d8d4cc'); // 歩道
    // 屋根（大小の 四角。屋上の 機械）
    for (let n = 0; n < 4; n++) {
      const rx = bx + 2 + (n % 2) * Math.floor(BW / 2), ry = by + 2 + (n >> 1) * Math.floor(BH / 2);
      const rw = Math.floor(BW / 2) - 3, rh = Math.floor(BH / 2) - 3;
      const col = ['#e8e4dc', '#c8ccd4', '#a8b0bc', '#d8c8b8', '#8a9aaa', '#e0d0c0'][Math.floor(hash(n + i * 4 + j * 13) * 6)];
      R(rx, ry, rw, rh, INK); R(rx + 1, ry + 1, rw - 2, rh - 2, col);
      if (hash(n + 90 + i + j) > 0.5) R(rx + 3, ry + 3, 4, 3, '#8a8e96');
    }
  }
  // 道の まん中の 線（車は 350mの 上からは 小さすぎて 見えない）
  for (let y = -4 + BH; y < H; y += BH + RD) for (let x = 0; x < W; x += 8) R(x, y + 3, 4, 1, '#f4f0ea');
  // 電車の 線路（ななめに 横ぎる）
  const ry = (x) => Math.round(H * 0.15 + x * 0.35);
  for (let x = 0; x < W; x++) { R(x, ry(x) - 3, 1, 7, '#8a8e96'); R(x, ry(x) - 2, 1, 1, '#5a5e68'); R(x, ry(x) + 2, 1, 1, '#5a5e68'); if (x % 4 === 0) R(x, ry(x) - 1, 1, 3, '#6a6e76'); }
  // 小さな 川（下の ほうを よこに）
  const cy = Math.round(H * 0.7);
  R(0, cy, W, 9, '#5a9ad0'); R(0, cy - 1, W, 1, '#8a8e96'); R(0, cy + 9, W, 1, '#8a8e96');
  for (let x = 6; x < W; x += 19) R(x, cy + 3, 5, 1, '#8ac0e8');
  // ガラスの わく（うごかない）：まわりの くらい 床・十字の 鉄の わく・ガラスの ひかり
  const fw = 10;
  R(0, 0, W, fw, '#3a4654'); R(0, H - fw, W, fw, '#3a4654'); R(0, 0, fw, H, '#3a4654'); R(W - fw, 0, fw, H, '#3a4654');
  R(fw, fw, W - fw * 2, 1, INK); R(fw, H - fw - 1, W - fw * 2, 1, INK); R(fw, fw, 1, H - fw * 2, INK); R(W - fw - 1, fw, 1, H - fw * 2, INK);
  R(Math.round(W / 2) - 2, fw, 4, H - fw * 2, '#5a6a7a'); R(fw, Math.round(H / 2) - 2, W - fw * 2, 4, '#5a6a7a');
  for (const [gx, gy] of [[fw + 10, fw + 10], [Math.round(W / 2) + 10, fw + 10], [fw + 10, Math.round(H / 2) + 10], [Math.round(W / 2) + 10, Math.round(H / 2) + 10]]) for (let i = 0; i < 12; i++) R(gx + i, gy + 12 - i, 1, 1, '#e4f6fc');
}

export const tenbo = { drawPano, drawFloor, riverY };
