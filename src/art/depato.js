// デパートの 中（まちなか 2-2）：石の 床・ブランドの お店・しまの お店・あんない カウンター・エスカレーター・ウォーターサーバー・はしら
// 大きさは 人（160cm が 29ドット → 1ドット 約5.5cm）に あわせる

import { makeCanvas, shade } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { tr } from '../i18n/index.js';

const INK = '#2a1d17';
const GOLD = '#c8a040';
const GOLD_L = '#ecd488';
const WHITE = '#fbf8f0';

const rect = (x, X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
// 文字の 絵（'.' は すかし）
function put(x, X, Y, rows, pal) {
  rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (pal[ch]) rect(x, X + xx, Y + yy, 1, 1, pal[ch]); }));
}
const light = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150;
};

// ---- 床（M）：つるつるの 石 ----
export function drawDepatoFloor(x, px, py, col, row) {
  rect(x, px, py, 16, 16, '#efe9df');
  // 32ドット角の 石の 板：つなぎ目の 線
  if (col % 2 === 1) rect(x, px + 15, py, 1, 16, '#d8d0c2');
  if (row % 2 === 1) rect(x, px, py + 15, 16, 1, '#d8d0c2');
  // 板の まん中に うつりこみ（ななめの 白い すじ）
  if (col % 2 === 0 && row % 2 === 0) for (let i = 0; i < 5; i++) rect(x, px + 9 + i, py + 13 - i, 1, 1, '#fbf8f2');
}

// ---- 看板（ブランドの 色の 帯に 字） ----
function signText(x, sign, cx, y, bg) {
  const s = tr(`sign.${sign}`);
  const tw = textWidth(s, 'small');
  drawText(x, s, cx - Math.floor(tw / 2), y, { font: 'small', color: light(bg) ? shade(bg, -0.6) : GOLD_L });
}

// ---- ショーウィンドウの 中の しなもの（ix, iy, iw, ih は ガラスの 内がわ。下の 4ドットは 台） ----
const GOODS = {
  // 服：トルソーに ワンピース 2まい
  fuku(x, ix, iy, iw, ih) {
    const dress = ['...nn...', '..oooo..', '.oooooo.', '.oooooo.', '..oooo..', '..oooo..', '..rrrr..', '..oooo..', '.oooooo.', '.oooooo.', 'oooooooo', 'oooooooo', 'oooooooo', '...nn...', '...nn...', '..nnnn..'];
    const cx = ix + Math.floor(iw / 2);
    for (const [X, col] of [[cx - 12, '#d86a7a'], [cx + 4, '#3a4a6a']]) put(x, X, iy + ih - 4 - dress.length, dress, { o: col, r: shade(col, -0.3), n: '#8a8478' });
  },
  // バッグ：たなに 1つ、台に 2つ（もち手の わ）
  bag(x, ix, iy, iw, ih) {
    const bag = ['..kkkk..', '.k....k.', '.k....k.', 'oooooooo', 'oooooooo', 'oooggooo', 'oooooooo', 'oooooooo', 'oooooooo'];
    const B = (X, Y, col) => put(x, X, Y, bag, { k: shade(col, -0.35), o: col, g: GOLD });
    rect(x, ix + 2, iy + 16, iw - 4, 1, '#b8a888'); // たな
    B(ix + Math.floor(iw / 2) - 4, iy + 7, '#8a5a3a');
    B(ix + 3, iy + ih - 13, '#2a2a32');
    B(ix + iw - 11, iy + ih - 13, '#c84a5a');
  },
  // コスメ：たなに びん と 口紅が ならぶ
  cosme(x, ix, iy, iw, ih) {
    const cols = ['#e86a8a', '#f0b8c8', '#c84a6a', '#f6e0a8', '#a8c8e8', '#e8a0b0'];
    for (let s = 0; s < 3; s++) {
      const sy = iy + 12 + s * 13;
      rect(x, ix + 1, sy, iw - 2, 1, '#b8a888');
      for (let i = 0, X = ix + 3; X + 3 <= ix + iw - 2; i++, X += 5) {
        const col = cols[(i + s * 2) % cols.length];
        const tall = (i + s) % 2 ? 6 : 4;
        rect(x, X, sy - tall, 3, tall, col);
        rect(x, X + 1, sy - tall - 1, 1, 1, (i + s) % 2 ? GOLD : '#2a2a32'); // ふた
      }
    }
  },
  // ほうせき：こい 青の 中に、くびの 台に ネックレス と ゆびわの はこ
  hoseki(x, ix, iy, iw, ih) {
    rect(x, ix, iy, iw, ih - 4, '#2a3050');
    const cx = ix + Math.floor(iw / 2);
    // くびの 台（ビロード）
    put(x, cx - 6, iy + 8, ['....vvvv....', '....vvvv....', '....vvvv....', '..vvvvvvvv..', '.vvvvvvvvvv.', 'vvvvvvvvvvvv', 'vvvvvvvvvvvv', 'vvvvvvvvvvvv', 'vvvvvvvvvvvv', 'vvvvvvvvvvvv'], { v: '#4a5070' });
    // ネックレス（金の くさりに 光る 石）
    put(x, cx - 4, iy + 11, ['g......g', '.g....g.', '..gggg..', '...ww...'], { g: GOLD_L, w: '#ffffff' });
    // ゆびわの はこ（左右）
    for (const X of [ix + 3, ix + iw - 9]) {
      put(x, X, iy + ih - 12, ['.pppp.', 'pppppp', 'pp..pp', '.p..p.', '..ww..', 'rrrrrr', 'rrrrrr', 'rrrrrr'], { p: GOLD_L, w: '#ffffff', r: '#8a2a3a' });
    }
    // きらきら
    for (const [dx, dy] of [[4, 4], [iw - 6, 6], [8, 22], [iw - 10, 24]]) {
      rect(x, ix + dx, iy + dy, 1, 3, '#ffffff');
      rect(x, ix + dx - 1, iy + dy + 1, 3, 1, '#ffffff');
    }
  },
  // くつ：たなに ハイヒール と ローファー
  kutsu(x, ix, iy, iw, ih) {
    const heel = ['.....oo', 'o...ooo', 'ooooooo', 'o.....o'];
    const loafer = ['..oooo.', 'ooooooo', 'ooooooo'];
    const cols = ['#c84a5a', '#2a2a32', '#f6e0c8', '#8a5a3a', '#3a5a8a', '#e8b8c8'];
    for (let s = 0; s < 3; s++) {
      const sy = iy + 12 + s * 13;
      rect(x, ix + 1, sy, iw - 2, 1, '#b8a888');
      for (let i = 0, X = ix + 3; X + 7 <= ix + iw - 2; i++, X += 10) {
        const col = cols[(i * 2 + s) % cols.length];
        if ((i + s) % 2) put(x, X, sy - 3, loafer, { o: col });
        else put(x, X, sy - 4, heel, { o: col });
      }
    }
  },
  // とけい：こい 木の 板に うでどけい 4つ、上に かけどけい
  tokei(x, ix, iy, iw, ih) {
    rect(x, ix, iy, iw, ih - 4, '#4a3428');
    const cx = ix + Math.floor(iw / 2);
    put(x, cx - 5, iy + 3, ['..gggggg..', '.gwwwwwwg.', 'gwwwwkwwwg', 'gwwwwkwwwg', 'gwwwwkwwwg', 'gwwwwkkkwg', 'gwwwwwwwwg', 'gwwwwwwwwg', '.gwwwwwwg.', '..gggggg..'], { g: GOLD, w: WHITE, k: INK });
    const watch = ['.ss.', '.ss.', 'gggg', 'gwwg', 'gwwg', 'gggg', '.ss.', '.ss.'];
    const straps = ['#8a5a3a', '#2a2a32', '#c8c4bc', '#6a3a3a'];
    for (let i = 0; i < 4; i++) {
      const X = ix + 3 + Math.floor((i * (iw - 10)) / 3);
      put(x, X, iy + 20 + (i % 2) * 12, watch, { s: straps[i], g: i % 2 ? GOLD : '#c8c4bc', w: WHITE });
    }
  },
  annai() {},
};

// ---- かべぞいの ブランドの お店（kind：'boutique'。sign で しなものが かわる。awning は ブランドの 色） ----
export function drawBoutique(x, b, px, py, w, h) {
  const brand = b.awning ?? '#2a2a32';
  // 上の 看板の 帯（ブランドの 色に 金の 線）
  rect(x, px, py, w, 16, brand);
  rect(x, px, py + 15, w, 1, GOLD);
  rect(x, px, py, w, 1, shade(brand, light(brand) ? -0.2 : 0.25));
  if (b.sign) signText(x, b.sign, px + Math.floor(w / 2), py + 4, brand);
  // かべ（白い 石）
  rect(x, px, py + 16, w, h - 16, b.wall ?? WHITE);
  rect(x, px, py + 16, 1, h - 16, '#d8d0c2');
  rect(x, px + w - 1, py + 16, 1, h - 16, '#d8d0c2');
  // 入り口（まん中。中は ブランドの 色の じゅうたん と たな）
  const dw = 24, dx = px + Math.floor((w - dw) / 2), dy = py + 26;
  rect(x, dx - 1, dy - 1, dw + 2, h - 26 + 1, GOLD);
  rect(x, dx, dy, dw, h - 26, '#efe4d0');
  rect(x, dx, dy + 8, dw, 1, '#b8a888');
  rect(x, dx + 3, dy + 4, 4, 4, shade(brand, light(brand) ? -0.1 : 0.3));
  rect(x, dx + dw - 7, dy + 3, 4, 5, shade(brand, light(brand) ? -0.25 : 0.45));
  rect(x, dx, py + h - 14, dw, 14, light(brand) ? shade(brand, 0.45) : shade(brand, 0.55));
  // ショーウィンドウ（左右）
  const wy = py + 21, wh = h - 21 - 7;
  for (const [wx, ww] of [[px + 5, dx - 1 - 4 - (px + 5)], [dx + dw + 1 + 4, px + w - 5 - (dx + dw + 1 + 4)]]) {
    rect(x, wx - 1, wy - 1, ww + 2, wh + 2, GOLD);
    rect(x, wx, wy, ww, wh, '#f8f0de');
    GOODS[b.sign]?.(x, wx, wy, ww, wh);
    rect(x, wx, wy + wh - 4, ww, 4, brand); // 台
    rect(x, wx + 2, wy + 2, 4, 1, '#ffffff'); // ガラスの 光
    rect(x, wx + 2, wy + 3, 1, 2, '#ffffff');
  }
  // はばき（下の 帯）
  rect(x, px, py + h - 4, dx - 1 - px, 4, brand);
  rect(x, dx + dw + 1, py + h - 4, px + w - dx - dw - 1, 4, brand);
}

// ---- しまの お店（kind：'island'。まわりが 通路。sign：cosme | hoseki） ----
// 上：ブランドの 色の かざり板（しなもの の たな と 看板）、下：カウンター（上は ガラス）
export function drawIsland(x, b, px, py, w, h) {
  const brand = b.awning ?? '#e8a8b8';
  rect(x, px + 2, py + h, w - 2, 3, 'rgba(40,30,20,0.18)');
  // かざり板（まん中に 立つ）
  const bw = w - 32, bx = px + 16, bh = 34;
  rect(x, bx, py, bw, bh, brand);
  rect(x, bx, py + 13, bw, 1, GOLD);
  if (b.sign) signText(x, b.brand ?? b.sign, px + Math.floor(w / 2), py + 3, brand); // brand：かべぞいとは べつの お店の 名前
  rect(x, bx + 3, py + 15, bw - 6, bh - 15, b.sign === 'hoseki' ? '#2a3050' : '#f8f0de');
  if (b.sign === 'hoseki') {
    // ネックレスを 3つ かける
    for (let i = 0; i < 3; i++) put(x, bx + 12 + Math.floor((i * (bw - 32)) / 2), py + 18, ['g......g', '.g....g.', '..gggg..', '...ww...'], { g: GOLD_L, w: i === 1 ? '#e86a8a' : '#ffffff' });
  } else {
    // たなに びん と 口紅
    const cols = ['#e86a8a', '#f0b8c8', '#c84a6a', '#f6e0a8', '#a8c8e8', '#e8a0b0'];
    const sy = py + bh - 4;
    rect(x, bx + 3, sy, bw - 6, 1, '#b8a888');
    for (let i = 0, X = bx + 6; X + 3 <= bx + bw - 5; i++, X += 5) {
      const tall = i % 2 ? 7 : 5;
      rect(x, X, sy - tall, 3, tall, cols[i % cols.length]);
      rect(x, X + 1, sy - tall - 1, 1, 1, i % 2 ? GOLD : '#2a2a32');
    }
    rect(x, bx + Math.floor(bw / 2) - 5, py + 16, 10, 4, '#d8eef6'); // かがみ
  }
  // カウンター（上は ガラス、前は ブランドの 色）
  const cy = py + bh;
  rect(x, px, cy, w, 10, GOLD);
  rect(x, px + 1, cy + 1, w - 2, 8, b.sign === 'hoseki' ? '#2a3050' : '#e8f4f8');
  if (b.sign === 'hoseki') {
    for (let X = px + 6; X < px + w - 6; X += 12) { rect(x, X, cy + 4, 3, 1, GOLD_L); rect(x, X + 1, cy + 3, 1, 3, '#ffffff'); rect(x, X + 6, cy + 6, 2, 1, '#e86a8a'); }
  } else {
    const cols = ['#e86a8a', '#f6e0a8', '#c84a6a', '#a8c8e8'];
    for (let i = 0, X = px + 6; X < px + w - 6; i++, X += 8) rect(x, X, cy + 3, 2, 4, cols[i % 4]);
  }
  rect(x, px + 3, cy + 2, 6, 1, '#ffffff');
  const fy = cy + 10, fh = h - bh - 10;
  rect(x, px, fy, w, fh, brand);
  rect(x, px, fy, w, 1, shade(brand, -0.25));
  rect(x, px, py + h - 3, w, 1, GOLD);
}

// ---- あんない カウンター（kind：'annai'。入り口の 上） ----
export function drawAnnai(x, b, px, py, w, h) {
  const brand = b.awning ?? '#3a5a8a';
  rect(x, px + 2, py + h, w - 2, 3, 'rgba(40,30,20,0.18)');
  // 天板（白い 石）
  rect(x, px, py, w, 9, '#d8d0c2');
  rect(x, px + 1, py + 1, w - 2, 7, WHITE);
  // 花びん と パンフレット
  put(x, px + 8, py - 6, ['.r.y.', 'rgrgy', '.ggg.', '..b..', '.bbb.', '.bbb.', '.bbb.'], { r: '#e86a8a', y: '#f6d060', g: '#5a9a4a', b: '#a8c8e8' });
  rect(x, px + w - 20, py + 3, 10, 4, '#e8d8a8');
  rect(x, px + w - 19, py + 3, 3, 4, '#a8c8e8');
  // 前の 板（ブランドの 色に 金の 線、まん中に 看板）
  rect(x, px, py + 9, w, h - 9, brand);
  rect(x, px, py + 9, w, 1, GOLD);
  rect(x, px, py + h - 3, w, 1, GOLD);
  if (b.sign) {
    const s = tr(`sign.${b.sign}`);
    const tw = textWidth(s, 'small'), sw = tw + 8, sx = px + Math.floor((w - sw) / 2), sy = py + 13;
    rect(x, sx - 1, sy - 1, sw + 2, 12, GOLD);
    rect(x, sx, sy, sw, 10, WHITE);
    drawText(x, s, sx + 4, sy + 1, { font: 'small', color: brand });
  }
}

// ---- エスカレーター ----
// 横から：左下から 右上へ のぼる（くつの 板の だん・ガラスの てすり・黒い 手すり）。下は 白い かべで ふさぐ
export function escalatorProp() {
  const W = 112, H = 72;
  const [c, x] = makeCanvas(W, H);
  const lo = [4, 66], hi = [80, 18]; // のぼり口・おり口（だんの 上の 線）
  const k = (lo[1] - hi[1]) / (hi[0] - lo[0] - 16); // かたむき
  const stepY = (X) => (X < lo[0] + 16 ? lo[1] : X > hi[0] ? hi[1] : Math.round(lo[1] - (X - lo[0] - 16) * k));
  // 下の かべ（のぼりの 下を ふさぐ 白い 板）
  for (let X = 0; X < W - 4; X++) {
    const y = Math.min(stepY(X) + 6, H);
    rect(x, X, y, 1, H - y, '#e8e2d8');
  }
  rect(x, 0, H - 2, W - 4, 2, '#b8b0a0');
  for (let X = 0; X < W - 4; X++) rect(x, X, Math.min(stepY(X) + 6, H - 1), 1, 1, '#b8b0a0');
  rect(x, W - 5, hi[1] + 6, 1, H - hi[1] - 6, '#b8b0a0');
  // だん（銀の 板。かどに 黄色い 線）
  for (let X = 0; X < W - 4; X++) {
    const y = stepY(X);
    rect(x, X, y, 1, 6, '#8a8e98');
  }
  for (let X = lo[0] + 16; X < hi[0]; X += 4) {
    const y = stepY(X);
    rect(x, X, y - 3, 4, 3, '#8a8e98');
    rect(x, X, y - 3, 4, 1, '#e8c030');
  }
  // ガラスの てすり（だんの 上 16ドット）と 黒い 手すり
  for (let X = 0; X < W - 4; X++) {
    const y = stepY(X);
    rect(x, X, y - 16, 1, 13, '#d8eef6');
    rect(x, X, y - 18, 1, 2, INK);
  }
  // ガラスの 光（ななめの 白い 線）
  for (const X0 of [30, 56]) for (let i = 0; i < 6; i++) { const X = X0 + i; rect(x, X, stepY(X) - 12 + i, 1, 1, '#ffffff'); }
  return { img: c, ox: Math.floor(W / 2), oy: H - 1, solid: { w: W - 8, h: 12 } };
}
// ---- ウォーターサーバー（白い 体に 青い ボトル。水の 口は 赤と 青）。よこに 売る 人が 立つ ----
export function waterServerProp() {
  const W = 10, H = 24; // ボトルまで 約130cm（人は 160cm で 29ドット）
  const [c, x] = makeCanvas(W, H);
  put(x, 0, 0, [
    '..oooooo..', '.obbbbbbo.', '.oBbbbbbo.', '.oBbbbbbo.', '.obbbbbbo.', '..obbbbo..',
    'oooooooooo', 'owwwwwwwwo', 'owwwwwwwwo', 'owggggggwo', 'owgrggblwo', 'owgrggblwo', 'owggggggwo', 'owggggggwo', 'owttttttwo',
    ...Array(8).fill('owwwwwwwwo'), 'oooooooooo',
  ], { o: INK, b: '#8cc8ec', B: '#d8f0fa', w: WHITE, g: '#c8c4bc', r: '#d85a5a', l: '#4a8ad0', t: '#8a8e98' });
  return { img: c, ox: 5, oy: H - 1, solid: { w: 10, h: 4 } };
}

// ---- 紙コップ（売る 人が 水を 入れて 床に おく。上から 水が 見える） ----
export function paperCupProp() {
  const [c, x] = makeCanvas(5, 5);
  put(x, 0, 0, ['.ooo.', 'obbbo', 'owwwo', 'owwwo', '.ooo.'], { o: INK, b: '#8cc8ec', w: WHITE });
  return { img: c, ox: 2, oy: 4, solid: null };
}

// ---- はしら（白い 石の 四角い はしら。下に 麻ひもを まいて 爪とぎ） ----
export function pillarProp() {
  const W = 14, H = 60;
  const [c, x] = makeCanvas(W, H);
  rect(x, 1, 0, 12, H, '#d8d0c2');
  rect(x, 2, 0, 10, H, WHITE);
  rect(x, 0, 0, 14, 3, GOLD); // 上の かざり
  rect(x, 0, H - 3, 14, 3, GOLD); // 下の かざり
  // 麻ひも
  rect(x, 1, 40, 12, 16, '#dcc488');
  for (let y = 41; y < 56; y += 2) rect(x, 1, y, 12, 1, '#b89a5c');
  rect(x, 1, 40, 1, 16, '#8a7040');
  rect(x, 12, 40, 1, 16, '#8a7040');
  return { img: c, ox: 7, oy: H - 1, solid: { w: 10, h: 4 } };
}
