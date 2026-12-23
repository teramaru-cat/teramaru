// スカイツリー（かくしステージ skytree）の 絵：足もとの ビルと 上へ のびる タワー、てんぼうだいからの ながめ
// ベタ塗り・ふちは 1ドット（INK）。
import { drawText, textWidth } from '../core/text.js';
import { shade } from '../core/renderer.js';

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

// ---- てんぼうだいの ながめ（360度。SPR.tenbo.drawPano(ctx, W, H, t, ang, PW)）----
// ang：まん中に 見えている 向き（0〜1。北が 0、時計まわり）。PW：1しゅうの はば。向き a は 画面の x = W/2 + wrap(a − ang)·PW。
// 遠くから：空・雲 → 山（つくば山・富士山）と 海（東京湾） → とおくの まち → まん中の まち → 川（1しゅう つながる）・橋・船 → 手前の まち・国技館・あさくさ。
// まどの わく・てすり・床は うごかない（下の 46ドットは セリフの わくが かさなる）。見どころの 向きは scenes/tenbo.js の SPOTS と 同じ。
const wrap = (d) => d - Math.round(d);
const hash = (i) => ((Math.imul(i + 7, 2654435761) >>> 0) % 1000) / 1000;
const SEA = [0.41, 0.53]; // 海が 見える 向き（南）
function drawPano(ctx, W, H, t, ang, PW) {
  const R = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(a), Math.round(c), w, h); };
  const SX = (a) => Math.round(W / 2 + wrap(a - ang) * PW); // 向き a の 画面の x
  const onScreen = (x, m = 60) => x > -m && x < W + m;
  const angAt = (x) => ang + (x - W / 2) / PW; // 画面の x の 向き
  const inSea = (a) => { const d = ((a % 1) + 1) % 1; return d > SEA[0] && d < SEA[1]; };
  const riverY = (a) => 86 + Math.round(6 * Math.sin(a * Math.PI * 2 * 3) + 3 * Math.sin(a * Math.PI * 2 * 5 + 1));
  // 空（上ほど こい。ベタの 帯）
  R(0, 0, W, H, '#8cc8f0'); R(0, 26, W, 20, '#a4d4f4'); R(0, 46, W, 14, '#bce0f6');
  // 雲（ゆっくり うごく。1しゅうに 7つ）
  for (let i = 0; i < 7; i++) {
    const x = SX(i / 7 + t * 0.002 + hash(i) * 0.05), y = 10 + Math.round(hash(i + 20) * 26), s = hash(i + 40) > 0.5 ? 2 : 1;
    if (!onScreen(x, 40)) continue;
    R(x - 9 * s, y, 18 * s, 3 * s, '#ffffff'); R(x - 5 * s, y - 3 * s, 9 * s, 3 * s, '#ffffff'); R(x - 12 * s, y + 3 * s, 24 * s, 2 * s, '#e8f4fc');
  }
  // 地平線の ひくい 山なみ（海の ほうは なし）
  for (let x = 0; x < W; x++) { if (inSea(angAt(x))) continue; const a = angAt(x); const h = 2 + Math.round(2 * Math.sin(a * Math.PI * 2 * 9) + 1.5 * Math.sin(a * Math.PI * 2 * 23)); R(x, 58 - h, 1, h + 4, '#a8bed0'); }
  // 富士山（雪の ある 大きな 山）
  { const x = SX(0.68); if (onScreen(x)) for (let i = 0; i < 24; i++) R(x - 2 - i * 2, 36 + i, 4 + i * 4, 1, i < 6 ? '#ffffff' : i < 8 && (i + (x >> 1)) % 3 === 0 ? '#ffffff' : '#90a8c0'); }
  // つくば山（あたまが ふたつ。雪なし）
  { const x = SX(0.08); if (onScreen(x)) for (let i = 0; i < 16; i++) { R(x - 10 - i * 2, 44 + i, 4 + i * 4, 1, '#8ea4b8'); R(x + 5 - i * 2, 46 + i, 4 + i * 4, 1, '#8ea4b8'); } }
  // 海（東京湾。地平線に 青い 帯と 船）
  for (let x = 0; x < W; x++) if (inSea(angAt(x))) { R(x, 54, 1, 8, '#5a9ad0'); if ((Math.floor(angAt(x) * PW) % 9) === 0) R(x, 57, 1, 1, '#8ac0e8'); }
  for (const [a, v] of [[0.45, 1], [0.5, -1]]) { const x = SX(a + v * ((t * 0.0008) % 0.02)); if (onScreen(x)) { R(x - 4, 55, 8, 2, '#ffffff'); R(x - 1, 53, 3, 2, '#e8a040'); } }
  // とおくの まち（うすい 色の 四角）
  const N1 = Math.round(PW / 8);
  for (let i = 0; i < N1; i++) {
    const a = (i + 0.5) / N1; if (inSea(a)) continue;
    const x = SX(i / N1); if (!onScreen(x, 16)) continue;
    const w = 4 + Math.round(hash(i) * 4), h = 3 + Math.round(hash(i + 300) * 8);
    R(x, 62 - h, w, h, hash(i + 600) > 0.66 ? '#a8b6c6' : '#b8c4d2');
  }
  R(0, 62, W, 12, '#b0bccb');
  // まん中の まち（窓の 点）
  const N2 = Math.round(PW / 12);
  for (let i = 0; i < N2; i++) {
    const x = SX(i / N2); if (!onScreen(x, 20)) continue;
    const w = 8 + Math.round(hash(i + 900) * 9), h = 6 + Math.round(hash(i + 1200) * 12), y = 80 - h;
    R(x, y, w, h, ['#c8ccd4', '#d8d4cc', '#b8c0cc', '#e0dcd4'][i % 4]);
    for (let wy = y + 2; wy < 79; wy += 3) for (let wx = x + 2; wx < x + w - 1; wx += 3) R(wx, wy, 1, 1, '#8a98a8');
  }
  R(0, 80, W, H - 80, '#c4c8cc');
  // 川（1しゅう つながる。くねくね）
  for (let x = 0; x < W; x++) { const y = riverY(angAt(x)); R(x, y, 1, 9, '#5a9ad0'); R(x, y, 1, 1, '#d8d4cc'); R(x, y + 9, 1, 1, '#d8d4cc'); if ((Math.floor(angAt(x) * PW) % 17) < 4) R(x, y + 3, 1, 1, '#8ac0e8'); }
  // 橋
  for (let i = 0; i < 9; i++) { const a = i / 9 + 0.03, x = SX(a); if (!onScreen(x, 8)) continue; const y = riverY(a); R(x - 1, y - 1, 6, 12, '#8a8f98'); R(x, y - 1, 4, 12, '#a8adb6'); }
  // 船（川を ゆっくり 下る）
  for (let i = 0; i < 4; i++) { const a = i / 4 + t * 0.002, x = SX(a); if (!onScreen(x, 8)) continue; const y = riverY(a); R(x, y + 3, 7, 3, '#ffffff'); R(x + 2, y + 2, 3, 1, '#e8a040'); }
  // 手前の まち（川の こちらがわ）
  const N3 = Math.round(PW / 14);
  for (let i = 0; i < N3; i++) {
    const a0 = i / N3, x = SX(a0); if (!onScreen(x, 24)) continue;
    const w = 10 + Math.round(hash(i + 1500) * 9), y = riverY(a0 + w / 2 / PW) + 12 + Math.round(hash(i + 1800) * 6);
    R(x, y, w, H - y, ['#d0ccc4', '#bcc4cc', '#e0d8cc', '#c8c0b8'][i % 4]);
    R(x, y, w, 1, '#8a8a90');
    for (let wy = y + 3; wy < H; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 4) R(wx, wy, 2, 1, '#8a98a8');
  }
  // 国技館（みどりの 大きな やね：上の だんと 下の だん、白い かべ）
  { const kx = SX(0.6); if (onScreen(kx)) {
    const ky = riverY(0.6) + 14;
    R(kx - 27, ky + 4, 54, 14, INK); R(kx - 26, ky + 5, 52, 12, '#e8e4dc');
    for (let wx = kx - 22; wx < kx + 22; wx += 6) R(wx, ky + 9, 3, 5, '#8a98a8');
    R(kx - 31, ky - 1, 62, 7, INK); R(kx - 30, ky, 60, 5, '#4a9a7a'); R(kx - 30, ky, 60, 1, '#6ab898');
    R(kx - 19, ky - 7, 38, 7, INK); R(kx - 18, ky - 6, 36, 6, '#4a9a7a'); R(kx - 18, ky - 6, 36, 1, '#6ab898');
    R(kx - 9, ky - 11, 18, 5, INK); R(kx - 8, ky - 10, 16, 4, '#5aaa8a');
    R(kx - 1, ky - 13, 2, 2, '#f0c040');
  } }
  // あさくさ（五重塔と かみなりもん。赤い 柱に こい やね）
  { const ax = SX(0.77); if (onScreen(ax)) {
    const gy = riverY(0.77) + 30;
    const px = ax - 12; // 五重塔
    R(px - 1, gy - 36, 2, 5, '#c8a040');
    for (let i = 0; i < 5; i++) { const yy = gy - 31 + i * 6, hw = 5 + i; R(px - hw - 1, yy, hw * 2 + 2, 2, INK); R(px - hw, yy, hw * 2, 1, '#4a4a52'); R(px - 3 - (i >> 1), yy + 2, 6 + (i >> 1) * 2, 4, '#c83a2a'); }
    const gx = ax + 12; // かみなりもん
    R(gx - 12, gy - 14, 24, 4, INK); R(gx - 11, gy - 13, 22, 2, '#4a4a52');
    R(gx - 10, gy - 10, 20, 10, INK); R(gx - 9, gy - 10, 18, 10, '#c83a2a');
    R(gx - 5, gy - 9, 10, 9, '#3a2a22'); R(gx - 3, gy - 8, 6, 6, INK); R(gx - 2, gy - 7, 4, 4, '#d83a2a'); // ちょうちん
  } }
  // まどの わく（うごかない）：上の はり・たての 柱・ガラスの ひかり・下の てすり と 床
  R(0, 0, W, 6, '#4a5a6a'); R(0, 6, W, 1, INK);
  for (const fx2 of [Math.round(W / 3), Math.round((W * 2) / 3)]) { R(fx2 - 2, 0, 4, H, '#4a5a6a'); R(fx2 - 3, 0, 1, H, INK); R(fx2 + 2, 0, 1, H, INK); }
  for (const gx of [12, Math.round(W / 3) + 14, Math.round((W * 2) / 3) + 12]) for (let i = 0; i < 10; i++) R(gx + i, 22 + i, 1, 1, '#d8eefa');
  R(0, H - 46, W, 3, '#4a5a6a'); R(0, H - 46, W, 1, INK);
  R(0, H - 43, W, 43, '#3a4654');
}

export const tenbo = { drawPano };
