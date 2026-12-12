// 人のドット絵
// - 街で見る小さい姿（makePerson）：look から機械的に描いて、まわりに縁取りを付ける
// - てらまりんぐ画面の足元（drawLegs / drawGarment）：2倍の大きさで、足・靴・杖・すそを描く

import { makeCanvas, shade } from '../core/renderer.js';
import { UI } from './palette.js';
import { drawAnimalLeg, drawAnimalBody } from './animals.js';

export const INK = '#2a1d17';
const WHITE = '#f6f2ea';
// 半そで（アロハ など）：ひじから先は 肌
export const shortSleeve = (look) => !!look.aloha || !!look.shortSleeve;

function outline(c, ctx) {
  const w = c.width;
  const h = c.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const add = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) add.push([x, y]);
    }
  }
  ctx.fillStyle = INK;
  for (const [x, y] of add) ctx.fillRect(x, y, 1, 1);
}

// ---- 頭（顔がわかる大きさ：はば10・高さ10。目は2×2で光が入る、口・ほっぺ） ----
// y0 は髪のいちばん上。mood：'smile'（ふつう、にこっ）| 'happy'（口をあけて笑う。なでなで）
// look のオプション：glasses（メガネのふちの色。目のまわりに丸いふち）・longHair（肩までの髪）・
//   ponytail（ポニーテール）・bun（おだんご）・mustache（口ひげの色）・hat（chef | cap | band）
const CHEEK = '#f4a8a0';
const MOUTH = '#a05a4a'; // 口（赤すぎると血に見えるので、茶色がかった色）
function drawHead(R, look, y0, mood = 'smile') {
  const H = look.hair;
  // うしろ髪（顔より先に描く）
  if (look.longHair) {
    R(0, y0 + 5, 1, 6, H);
    R(11, y0 + 5, 1, 6, H);
    R(1, y0 + 4, 1, 8, H);
    R(10, y0 + 4, 1, 8, H);
  }
  if (look.ponytail) {
    R(10, y0 + 1, 2, 3, H);
    R(11, y0 + 4, 1, 5, H);
  }
  // 髪
  R(3, y0, 6, 1, H);
  R(2, y0 + 1, 8, 1, H);
  R(1, y0 + 2, 10, 1, H);
  R(1, y0 + 3, 3, 1, H); // 前髪（まん中で分ける）
  R(8, y0 + 3, 3, 1, H);
  R(1, y0 + 4, 1, 2, H);
  R(10, y0 + 4, 1, 2, H);
  // 顔
  R(4, y0 + 3, 4, 1, look.skin);
  R(2, y0 + 4, 8, 4, look.skin);
  R(1, y0 + 6, 1, 1, look.skin); // 耳
  R(10, y0 + 6, 1, 1, look.skin);
  R(3, y0 + 8, 6, 1, look.skin); // あご
  R(5, y0 + 9, 2, 1, look.skin); // 首
  if (look.longHair) { R(1, y0 + 6, 1, 1, H); R(10, y0 + 6, 1, 1, H); }
  drawFace(R, look, y0, mood);
  if (look.bun) R(5, y0 - 2, 2, 2, H);
  if (look.hat === 'chef') {
    R(2, y0 - 2, 8, 2, WHITE);
    R(3, y0, 6, 2, WHITE);
  }
  if (look.hat === 'cap') {
    R(2, y0, 8, 2, look.capColor);
    R(1, y0 + 2, 10, 1, look.capColor);
  }
  if (look.hat === 'band') R(1, y0 + 2, 10, 1, look.bandColor ?? WHITE);
  if (look.hat === 'straw') {
    // むぎわら帽子：つばが広い
    R(2, y0 - 2, 8, 3, look.capColor);
    R(0, y0 + 1, 12, 1, look.capColor);
    R(2, y0, 8, 1, look.ribbonColor ?? '#d84040');
  }
  if (look.catEars) {
    // ねこみみのカチューシャ：ねもとの広い 三角、内がわは ピンク
    const P = '#f0a0b0';
    R(3, y0 - 2, 1, 1, look.catEars);
    R(2, y0 - 1, 3, 1, look.catEars);
    R(3, y0 - 1, 1, 1, P);
    R(8, y0 - 2, 1, 1, look.catEars);
    R(7, y0 - 1, 3, 1, look.catEars);
    R(8, y0 - 1, 1, 1, P);
  }
}

// 体の上の かざり（学ランのボタン・セーラーのえり・ねこの顔のシャツ・ねこじゃらし）。top〜bot は体の行
function drawDeco(R, look, top, bot) {
  if (look.buttons) for (const y of [top + 1, top + 4]) R(5, y, 2, 1, look.buttons);
  if (look.sailor) {
    R(2, top, 3, 2, look.sailor);
    R(7, top, 3, 2, look.sailor);
    R(5, top + 2, 2, 2, look.scarf);
  }
  if (look.catShirt) {
    // ねこがら：小さい ねこの顔（耳 2つ ＋ 顔）を ずらして ならべる
    const C = look.catShirt;
    for (const [x, y] of [[2, 2], [6, 4], [3, 6]]) {
      if (top + y + 1 >= bot) continue;
      R(x, top + y, 1, 1, C);
      R(x + 2, top + y, 1, 1, C);
      R(x, top + y + 1, 3, 1, C);
    }
  }
  if (look.aloha) {
    // アロハ：ひらいた えり と、花・葉っぱの がら
    const A = look.aloha;
    R(5, top, 2, 2, look.skin);
    R(4, top, 1, 1, A.collar ?? WHITE);
    R(7, top, 1, 1, A.collar ?? WHITE);
    for (const [x, y] of [[2, 2], [8, 1], [5, 4], [3, 6], [9, 5], [7, 7]]) if (top + y < bot) R(x, top + y, 1, 1, A.flower);
    for (const [x, y] of [[3, 2], [8, 2], [6, 4], [2, 6], [9, 4], [8, 7]]) if (top + y < bot) R(x, top + y, 1, 1, A.leaf);
  }
}

// ねこじゃらし（ふちを付けたあとに描く）。x0 は絵の左の すき間（PAD）。手は 向かって右（x=11）
// teaserStyle：'grass'（草の ねこじゃらし：ふさふさの 細長い 穂が 先で ななめに かたむく）| 'feather'（おもちゃ：棒の先に はねの たば）
// 穂・はねは 小さい表で 描いて、まわりに ふちを つける。くきは ほそい 1ドットで ふちなし
const TEASER = {
  // y：穂（うす黄緑）  Y：穂の すじ（こい めの 黄緑）  g：くき。穂は 先も ねもとも まるい 細長い 形で、つぶつぶ（葉っぱに 見えないように すじは 入れない）
  grass: { dx: 11, dy: -12, rows: [
    '..yy.',
    '.yYyy',
    '.yyyY',
    'yYyy.',
    'yyyY.',
    'yYyy.',
    '.yy..',
    '.g...',
    'g....',
    'g....',
    'g....',
  ] },
  // a・b：はね（2色）  g：棒
  feather: { dx: 11, dy: -11, rows: [
    'a.b.a',
    'aabaa',
    '.aba.',
    '..a..',
    '.g...',
    '.g...',
    'g....',
    'g....',
  ] },
};
function drawTeaser(ctx, look, top, bot, x0) {
  const style = look.teaserStyle === 'feather' || look.teaserStyle === 'toy' ? 'feather' : 'grass';
  const T = TEASER[style];
  // teaser は 色（文字）か true（既定の色）
  const tc = typeof look.teaser === 'string' ? look.teaser : null;
  const col = style === 'grass'
    ? { y: tc ?? '#c8dc78', Y: shade(tc ?? '#c8dc78', -0.25), g: '#5a8a3a' }
    : { a: tc ?? '#f07890', b: look.teaser2 ?? '#f6f2ea', g: '#b07a48' };
  const ox = x0 + 1 + T.dx;
  const oy = top + DY + 1 + T.dy;
  const fill = (x, y) => { const ch = T.rows[y]?.[x]; return ch && ch !== '.' && ch !== 'g'; };
  // 穂・はねの ふち（くき・棒には つけない）
  ctx.fillStyle = INK;
  for (let y = -1; y <= T.rows.length; y++) for (let x = -1; x <= 8; x++) {
    if (fill(x, y) || T.rows[y]?.[x] === 'g') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => fill(x + dx, y + dy))) ctx.fillRect(ox + x, oy + y, 1, 1);
  }
  T.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { ctx.fillStyle = col[ch]; ctx.fillRect(ox + x, oy + y, 1, 1); } }));
  // くき・棒は 手まで のばす
  ctx.fillStyle = col.g;
  const sx = ox + [...T.rows[T.rows.length - 1]].indexOf('g');
  for (let y = oy + T.rows.length; y < top + DY + 1 + (bot - top) - 1; y++) ctx.fillRect(sx, y, 1, 1);
}

// 小さい姿の顔（目・ほっぺ・口・口ひげ・メガネ）
function drawFace(R, look, y0, mood) {
  if (mood === 'happy') {
    // にっこり目（^ ^）
    for (const ex of [2, 7]) {
      R(ex, y0 + 6, 1, 1, INK);
      R(ex + 1, y0 + 5, 1, 1, INK);
      R(ex + 2, y0 + 6, 1, 1, INK);
    }
  } else {
    for (const ex of [3, 7]) {
      R(ex, y0 + 5, 2, 2, INK);
      R(ex, y0 + 5, 1, 1, '#ffffff');
    }
  }
  R(2, y0 + 7, 1, 1, CHEEK);
  R(9, y0 + 7, 1, 1, CHEEK);
  R(5, y0 + 8, 2, 1, MOUTH); // 口（笑顔は目であらわす）
  if (look.mustache) R(4, y0 + 7, 4, 1, look.mustache); // 口ひげ
  // メガネ：目のまわりに丸いふち（左右の四角の角を落とす）
  if (look.glasses) {
    const G = look.glasses;
    for (const gx of [2, 6]) {
      R(gx + 1, y0 + 4, 2, 1, G);
      R(gx + 1, y0 + 7, 2, 1, G);
      R(gx, y0 + 5, 1, 2, G);
      R(gx + 3, y0 + 5, 1, 2, G);
    }
    R(1, y0 + 5, 1, 1, G); // つる
    R(10, y0 + 5, 1, 1, G);
  }
}

export const PERSON_W = 14;
export const PERSON_H = 29;
const DY = 3; // 頭を大きくした分、体と足を下げる

// 街の姿（14×29、足元が下の真ん中）。step=true で片足を上げたコマ
// ねこじゃらしを持つ人は、絵のはばを 左右に 4ドットずつ ひろげる（まん中は かわらない）
const PAD = (look) => (look.teaser ? 4 : 0);

export function makePerson(look, step = false) {
  const [c, ctx] = makeCanvas(PERSON_W + PAD(look) * 2, PERSON_H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1 + PAD(look), y + 1, w, h); };
  const R = (x, y, w, h, col) => R0(x, y + DY, w, h, col); // 体と足
  const lift = step ? 1 : 0;

  // 足
  if (look.child) {
    R(3, 19, 6, 2, look.bottom); // 半ズボン
    R(3, 21, 2, 1 - lift, look.legs);
    R(7, 21, 2, 1, look.legs);
    R(3, 22 - lift, 2, 1, look.socks);
    R(7, 22, 2, 1, look.socks);
    R(2, 23 - lift, 4, 1, look.shoes);
    R(6, 23, 4, 1, look.shoes);
  } else if (look.garment === 'skirt') {
    R(2, 15, 8, 5, look.skirt);
    R(3, 20, 2, 3 - lift, look.legs);
    R(7, 20, 2, 3, look.legs);
    if (look.socks) { R(3, 22 - lift, 2, 1, look.socks); R(7, 22, 2, 1, look.socks); }
    R(2, 23 - lift, 4, 1, look.shoes);
    R(6, 23, 4, 1, look.shoes);
  } else {
    R(3, 17, 3, 6 - lift, look.bottom);
    R(6, 17, 3, 6, shade(look.bottom, -0.15));
    if (look.boots) {
      R(3, 19, 3, 4 - lift, look.shoes);
      R(6, 19, 3, 4, look.shoes);
    }
    R(2, 23 - lift, 4, 1, look.shoes);
    R(6, 23, 4, 1, look.shoes);
  }

  // 体
  const top = look.child ? 15 : 9; // 子どもは体が短くて、背が低い
  const bot = look.child ? 19 : 17;
  R(2, top, 8, bot - top, look.top);
  R(1, top + 1, 1, bot - top - 2, look.top);
  R(10, top + 1, 1, bot - top - 2, look.top);
  R(1, bot - 1, 1, 1, look.skin);
  R(10, bot - 1, 1, 1, look.skin);
  if (shortSleeve(look)) { R(1, top + 3, 1, bot - top - 4, look.skin); R(10, top + 3, 1, bot - top - 4, look.skin); } // 半そで
  if (look.tie) {
    R(4, top, 1, 1, WHITE);
    R(7, top, 1, 1, WHITE);
    R(5, top, 2, 5, look.tie);
  }
  if (look.garment === 'apron') R(3, top + 2, 6, bot - top - 1, look.apron);
  if (look.garment === 'longApron') R(3, top + 2, 6, 12, look.apron);
  if (look.cane) R(11, 15, 1, 9, look.cane);
  drawDeco(R, look, top, bot);

  // 頭（首が体のいちばん上に付く）
  drawHead(R0, look, top + DY - 10);

  outline(c, ctx);
  if (look.teaser) drawTeaser(ctx, look, top, bot, PAD(look));
  return c;
}

// しゃがんだ姿（なでなで用。14×29、足元が下の真ん中）。向かって左の腕は、のばした腕を別に描くので無し。
// 返す canvas の shoulderY に、肩の高さ（ドット）を入れておく
export const isFemale = (look) => !look.child && (look.garment === 'skirt' || !!look.longHair || !!look.ponytail || !!look.bun);

// style：'wide'（ひざを左右にひらく。男の人・子ども）| 'together'（ひざをそろえて まっすぐ）| 'side'（ひざをそろえて 横へ流す）
//        なければ 女の人は together、ほかは wide
export function makeCrouch(look, style) {
  const [c, ctx] = makeCanvas(PERSON_W + PAD(look) * 2, PERSON_H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1 + PAD(look), y + 1, w, h); };
  const R = (x, y, w, h, col) => R0(x, y + DY, w, h, col);
  const child = !!look.child;
  const top = child ? 15 : 12;
  const bot = child ? 19 : 17;
  style = style ?? (isFemale(look) ? 'together' : 'wide');
  const skirt = look.garment === 'skirt';
  const legCol = skirt ? look.legs : look.bottom;
  const legDark = skirt ? look.legs : shade(look.bottom, -0.15);

  if (style === 'together') {
    // ひざをそろえて まっすぐ しゃがむ（ひざ・すねが まん中で くっつく）
    // 肌の足は 1ドット あけて、ふちの線で 2本に 見せる（くっつけると 1本に 見える）
    const gap = skirt ? 1 : 0;
    if (skirt) {
      R(2, bot - 1, 8, 4, look.skirt);
    } else {
      R(3, bot, 3, 3, legCol);
      R(6, bot, 3, 3, legDark);
    }
    R(4 - gap, bot + 3, 2, 3, legCol);
    R(6 + gap, bot + 3, 2, 3, legDark);
    if (look.socks) { R(4 - gap, 22, 2, 1, look.socks); R(6 + gap, 22, 2, 1, look.socks); }
    R(3 - gap, 23, 3, 1, look.shoes);
    R(6 + gap, 23, 3, 1, look.shoes);
  } else if (style === 'side') {
    // ひざをそろえて 横（向かって右）へ流す。足先は 左にそろえる
    if (skirt) {
      R(2, bot - 1, 8, 3, look.skirt);
      R(5, bot + 2, 6, 1, look.skirt);
      R(7, bot + 3, 4, 1, legCol);
      R(5, bot + 4, 4, 1, legCol);
      R(4, bot + 5, 4, 1, legCol);
    } else {
      R(3, bot, 7, 2, legCol);
      R(6, bot + 2, 4, 2, legDark);
      R(5, bot + 4, 4, 1, legCol);
      R(4, bot + 5, 4, 1, legCol);
    }
    if (look.socks) R(4, 22, 4, 1, look.socks);
    R(2, 23, 7, 1, look.shoes);
  } else {
    // 足：ひざを左右に開いてしゃがむ
    if (skirt) {
      R(1, bot - 1, 10, 4, look.skirt);
      R(2, bot + 3, 2, 3, look.legs);
      R(8, bot + 3, 2, 3, look.legs);
    } else {
      const thigh = child ? look.legs : look.bottom;
      if (child) {
        R(2, bot - 1, 8, 2, look.bottom); // 半ズボン
      }
      R(1, bot, 4, 2, child ? look.bottom : thigh);
      R(7, bot, 4, 2, child ? look.bottom : shade(thigh, -0.15));
      R(1, bot + 2, 3, 4, thigh);
      R(8, bot + 2, 3, 4, child ? thigh : shade(thigh, -0.15));
      if (look.socks) { R(1, 22, 3, 1, look.socks); R(8, 22, 3, 1, look.socks); }
      if (look.boots) { R(1, 20, 3, 3, look.shoes); R(8, 20, 3, 3, look.shoes); }
    }
    R(0, 23, 4, 1, look.shoes);
    R(8, 23, 4, 1, look.shoes);
  }

  // 体（少し前かがみで短く）
  R(2, top, 8, bot - top, look.top);
  R(10, top + 1, 1, bot - top - 1, look.top); // 右腕はひざの上
  R(10, bot, 1, 1, look.skin);
  if (shortSleeve(look)) R(10, top + 3, 1, bot - top - 3, look.skin); // 半そで
  if (look.tie) {
    R(4, top, 1, 1, WHITE);
    R(7, top, 1, 1, WHITE);
    R(5, top, 2, Math.min(5, bot - top), look.tie);
  }
  if (look.garment === 'apron' || look.garment === 'longApron') R(3, top + 2, 6, bot - top, look.apron);
  if (look.cane) R(12, 14, 1, 10, look.cane);
  drawDeco(R, look, top, bot);

  // 頭（にっこり口をあけて笑う）
  drawHead(R0, look, top + DY - 10, 'happy');

  outline(c, ctx);
  if (look.teaser) drawTeaser(ctx, look, top, bot, PAD(look));
  c.shoulderY = top + DY + 2;
  return c;
}

// ---- てらまりんぐ画面（2倍） ----

export const E = (v) => Math.round(v / 2) * 2; // 2ドット単位にそろえる

export function box(ctx, x, y, w, h, col) {
  ctx.fillStyle = INK;
  ctx.fillRect(E(x) - 2, E(y) - 2, E(w) + 4, E(h) + 4);
  ctx.fillStyle = col;
  ctx.fillRect(E(x), E(y), E(w), E(h));
}

// 足の太さ（2ドット単位）。skin：肌・タイツの足（スカート・子ども）  pants：ズボン。くつは 16
// 前は skin 8・pants 12 で、細すぎた。12・14 の 案より もっと 太い 14・16 に（見くらべ sample/ekimae-people.html）
export const LEG_W = { skin: 14, pants: 16 };

// 1本の足（x, y は地面に着いている点。lift は持ち上がっている高さ）
export function drawLeg(ctx, look, leg, x, y, lift, topY) {
  if (leg.pair) {
    // 2本でひとまとまり（家族の1人の足）
    // lift が [左, 右] なら、1本ずつ上げる（子どもの足ぶみ）
    leg.pair.forEach((dx, i) => drawLeg(ctx, look, { ...leg, pair: null }, x + dx, y, Array.isArray(lift) ? lift[i] : lift, topY));
    return;
  }
  if (look.type) { drawAnimalLeg(ctx, look, leg, x, y, lift); return; }
  const fy = y - lift;
  if (lift > 0.5) {
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(E(x) - 8, E(y) - 2, 16, 4);
  }
  if (leg.suitcase) {
    // スーツケース（立てて置く）：上に のばした取っ手、下に車輪
    const sc = look.suitcase;
    const top = fy - 46;
    box(ctx, x - 9, topY, 2, top - topY, '#8a8a92');
    box(ctx, x + 7, topY, 2, top - topY, '#8a8a92');
    box(ctx, x - 14, top, 28, 40, sc);
    ctx.fillStyle = shade(sc, -0.22);
    for (const lx of [-6, 4]) ctx.fillRect(E(x + lx), E(top) + 4, 2, 32);
    box(ctx, x - 12, fy - 4, 4, 4, INK);
    box(ctx, x + 8, fy - 4, 4, 4, INK);
    return;
  }
  if (leg.cane) {
    box(ctx, x - 2, topY, 4, fy - topY - 4, look.cane);
    box(ctx, x - 2, fy - 4, 4, 4, INK);
    return;
  }
  const legCol = look.garment === 'skirt' || look.child ? look.legs : look.bottom;
  const legW = look.garment === 'skirt' || look.child ? LEG_W.skin : LEG_W.pants;
  box(ctx, x - legW / 2, topY, legW, fy - topY - 6, legCol);
  ctx.fillStyle = shade(legCol, -0.18);
  ctx.fillRect(E(x - legW / 2) + legW - 2, E(topY), 2, E(fy - topY - 6));
  if (look.socks) {
    ctx.fillStyle = look.socks;
    ctx.fillRect(E(x - legW / 2), E(fy) - 12, legW, 6);
  }
  if (look.boots) {
    box(ctx, x - 7, fy - 30, 14, 24, look.shoes);
    ctx.fillStyle = shade(look.shoes, 0.25);
    ctx.fillRect(E(x - 7) + 2, E(fy - 30) + 2, 2, 20);
  }
  // 靴（つま先が手前）
  box(ctx, x - 8, fy - 8, 16, 8, look.shoes);
  ctx.fillStyle = shade(look.shoes, 0.3);
  ctx.fillRect(E(x - 8) + 2, E(fy - 8), 6, 2);
}

// 足の上にかぶさる服のすそ（体ごと動くので bx でずらす）
export function drawGarment(ctx, look, cx, bx, by = 0, ground = 112) {
  if (look.type) { drawAnimalBody(ctx, look, cx, bx, by, ground); return; }
  const x = cx + bx;
  switch (look.garment) {
    case 'coat':
      box(ctx, x - 34, -4, 68, 30, look.top);
      if (look.aloha) {
        // アロハの がら（2ドットで 花と葉っぱ）
        const fl = (fx, fy) => {
          const X = E(x + fx);
          ctx.fillStyle = look.aloha.flower;
          for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillRect(X + dx, fy + dy, 2, 2);
          ctx.fillStyle = '#f0d040';
          ctx.fillRect(X, fy, 2, 2);
          ctx.fillStyle = look.aloha.leaf;
          ctx.fillRect(X + 4, fy + 2, 4, 2);
          ctx.fillRect(X + 4, fy + 4, 2, 2);
        };
        for (const [fx, fy] of [[-26, 2], [-8, 14], [10, 2], [24, 16], [-30, 18]]) fl(fx, fy);
        break;
      }
      if (look.catShirt) {
        // ねこがら（ねこの顔：耳 2つ・顔・目は 服の色）
        for (const [fx, fy] of [[-28, 0], [-6, 10], [16, 0], [-20, 16], [20, 16]]) {
          const X = E(x + fx);
          ctx.fillStyle = look.catShirt;
          ctx.fillRect(X, fy, 2, 2);
          ctx.fillRect(X + 8, fy, 2, 2);
          ctx.fillRect(X, fy + 2, 10, 6);
          ctx.fillRect(X + 2, fy + 8, 6, 2);
          ctx.fillStyle = look.top;
          ctx.fillRect(X + 2, fy + 4, 2, 2);
          ctx.fillRect(X + 6, fy + 4, 2, 2);
        }
        break;
      }
      ctx.fillStyle = shade(look.top, -0.25);
      ctx.fillRect(E(x) - 2, 0, 2, 24);
      break;
    case 'apron':
      box(ctx, x - 32, -4, 64, 22, look.top);
      box(ctx, x - 26, -4, 52, 34, look.apron);
      break;
    case 'longApron':
      box(ctx, x - 30, -4, 60, 18, look.top);
      box(ctx, x - 28, -4, 56, 50, look.apron);
      ctx.fillStyle = shade(look.apron, 0.2);
      ctx.fillRect(E(x - 28) + 4, 0, 2, 40);
      break;
    case 'skirt':
      box(ctx, x - 36, -4, 66, 42, look.skirt);
      ctx.fillStyle = shade(look.skirt, -0.2);
      for (let i = 0; i < 5; i++) ctx.fillRect(E(x - 30 + i * 12), 6, 2, 30);
      break;
    case 'shorts':
      box(ctx, x - 22, -4, 44, 26, look.bottom);
      ctx.fillStyle = shade(look.bottom, -0.25);
      ctx.fillRect(E(x) - 2, 8, 2, 14);
      break;
    default:
      break;
  }
}

// 街で 人が引いている スーツケース（7×12、下の真ん中が足元）
export function makeSuitcase(col) {
  const [c, ctx] = makeCanvas(9, 15);
  const R = (x, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + 1, y + 1, w, h); };
  R(2, 0, 1, 4, '#8a8a92'); // 取っ手
  R(4, 0, 1, 4, '#8a8a92');
  R(2, 0, 3, 1, '#8a8a92');
  R(0, 4, 7, 8, col);
  R(2, 5, 1, 6, shade(col, -0.22));
  R(4, 5, 1, 6, shade(col, -0.22));
  outline(c, ctx);
  ctx.fillStyle = INK;
  ctx.fillRect(1, 13, 1, 1); // 車輪
  ctx.fillRect(7, 13, 1, 1);
  return c;
}

// 落とし物（ご飯）の小さい絵
// てらまりんぐ画面では2倍で描く
export const FOOD_ROWS = {
  // パン屋さん：食パン（1枚）
  bread: {
    rows: [
      '.oooooooo.',
      'occcccccco',
      'ocwwwwwwco',
      'ocwlwwwwco',
      '.ocwwwwco.',
      '.ocwwwwco.',
      '.ocwwwwco.',
      '.occcccco.',
      '.oooooooo.',
    ],
    pal: { o: INK, c: '#c8823a', w: '#fbecc8', l: '#fff8e8' },
  },
  // おばあちゃん：おにぎり
  onigiri: {
    rows: [
      '....oo....',
      '...owwo...',
      '..owwwwo..',
      '.owlwwwwo.',
      '.owwwwwwo.',
      'owwbbbbwwo',
      'owbbbbbbwo',
      'owbbbbbbwo',
      '.oooooooo.',
    ],
    pal: { o: INK, w: '#fbf8f0', l: '#ffffff', b: '#2f3a30' },
  },
  // 子ども：包み紙のあめ
  candy: {
    rows: [
      'oo..ooo..oo',
      'oyoorrrooyo',
      'oyyrwrrryyo',
      'oyoorrrooyo',
      'oo..ooo..oo',
    ],
    pal: { o: INK, r: '#f07890', w: UI.white, y: '#f0d040' },
  },
  // 魚屋さん：おさかな
  fish: {
    rows: [
      '....oooo....',
      '..oobbbboo.o',
      '.oebbbbbbobo',
      'obbbbbbbbbto',
      '.ollllllloto',
      '..oolllloo.o',
      '....oooo....',
    ],
    pal: { o: INK, b: '#5a88b8', l: '#d8e4ee', e: '#fbf8f0', t: '#7aa0c8' },
  },
};

// お肉屋さん：ほねつき肉
FOOD_ROWS.meat = {
  rows: [
    '..oooooo.....',
    '.ommmlmmo....',
    'ommmmmmmmo.oo',
    'ommmmmmmmwwwo',
    'ommmmmmmmo.oo',
    '.ommmmmmo....',
    '..oooooo.....',
  ],
  pal: { o: INK, m: '#c0503a', l: '#e88a6a', w: '#f4ead8' },
};

// 八百屋さん：トマト
FOOD_ROWS.tomato = {
  rows: [
    '...o.o...',
    '..ogggo..',
    '.oorgroo.',
    'orrrrrrro',
    'orwrrrrro',
    'orrrrrrro',
    'orrrrrrro',
    '.orrrrro.',
    '..ooooo..',
  ],
  pal: { o: INK, r: '#e04030', g: '#3a9a3a', w: '#ff9a8a' },
};

// 犬：ジャーキー
FOOD_ROWS.jerky = {
  rows: [
    '.ooooooo...',
    'ojjjjjjjoo.',
    'ojljjjjjjjo',
    '.ojjjjjjjjo',
    '..oojjjjjjo',
    '....ooooo..',
  ],
  pal: { o: INK, j: '#a0522d', l: '#c87850' },
};

// 鳩：パンくず（小さなかけらが3つ）
FOOD_ROWS.crumbs = {
  rows: [
    '.oo......',
    'occo..oo.',
    'olco.occo',
    '.oo..oclo',
    '..oo..oo.',
    '.occo....',
    '.oooo....',
  ],
  pal: { o: INK, c: '#d8a868', l: '#f4dca8' },
};

// りょこうの人：えきべん（ふたに ひもを かけた 四角い おべんとう）
FOOD_ROWS.ekiben = {
  rows: [
    '.oooooooooo.',
    'ollllrlllllo',
    'ollllrlllllo',
    'orrrrrrrrrro',
    'ollllrlllllo',
    'oddddrdddddo',
    '.oooooooooo.',
  ],
  pal: { o: INK, l: '#e8d4a8', r: '#d84040', d: '#8a5a3a' },
};

// HUD の「ご飯」アイコン（猫のごはん皿）
export const FOOD_ICON = {
  rows: ['..c.c.c..', '.ccccccc.', 'ooooooooo', 'orrrrrrro', '.orrrrro.', '..ooooo..'],
  pal: { o: INK, c: '#b8783a', r: '#e05050' },
};
