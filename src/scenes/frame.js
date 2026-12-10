// メニュー画面（ステージ選択・ショップ・アーカイブ）で使う 共通の部品

import { screen, makeCanvas } from '../core/renderer.js';
import { drawText, textWidth } from '../core/text.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { panel } from '../core/ui.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { getTown } from '../game/town.js';

// うすくした街の背景と、上の見出し
export function drawBackdrop(ctx, townId, title) {
  const W = screen.W;
  const bg = getTown(townId);
  ctx.drawImage(bg.image, -Math.round(bg.w / 2 - W / 2), -150);
  ctx.fillStyle = 'rgba(255,246,224,0.72)';
  ctx.fillRect(0, 0, W, screen.H);
  drawText(ctx, title, W / 2, 6, { font: 'small', scale: 2, color: UI.orangeD, align: 'center' });
}

// 右上の 「(コイン) 123」
export function drawCoins(ctx, coins, right, y) {
  const cw = digitsWidth(String(coins));
  const w = 4 + SPR.coin.width + 3 + cw + 5;
  const x = right - w;
  panel(ctx, x, y, w, 14, UI.cream);
  ctx.drawImage(SPR.coin, x + 4, y + Math.floor((14 - SPR.coin.height) / 2));
  drawDigits(ctx, coins, x + 4 + SPR.coin.width + 3, y + 4, { color: UI.ink });
}

// まん中に 2行の おしらせ（「じゅんびちゅう」など）
export function drawNotice(ctx, lines, cx, cy) {
  const w = Math.max(...lines.map((l) => textWidth(l, 'small'))) + 20;
  const h = lines.length * 11 + 10;
  panel(ctx, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h, UI.cream);
  lines.forEach((l, i) => drawText(ctx, l, cx, Math.round(cy - h / 2) + 6 + i * 11, { font: 'small', color: '#6a6258', align: 'center' }));
}

// 絵を1色で ぬりつぶした かげ（まだ会っていない相手）
const SIL = new WeakMap();
export function silhouette(img, color = '#8a8278') {
  if (SIL.has(img)) return SIL.get(img);
  const [c, x] = makeCanvas(img.width, img.height);
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, img.width, img.height);
  SIL.set(img, c);
  return c;
}

export function inside(b, p) { return p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h; }

