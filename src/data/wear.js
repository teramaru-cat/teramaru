// ショップの品物（てらまるに つける 見た目）。slot が同じものは 1つだけ つけられる。
// kind：collar（首輪。bell で すずつき）／ribbon。絵の位置は src/art/wear.js
// price は てらまるコイン（1回ふつうに遊んで 10〜20まい）

export const WEAR = [
  { id: 'collarRed', slot: 'neck', kind: 'collar', price: 30, color: '#d83838' },
  { id: 'collarBlue', slot: 'neck', kind: 'collar', price: 30, color: '#3a78d8' },
  { id: 'collarBell', slot: 'neck', kind: 'collar', price: 60, color: '#d83838', bell: true },
  { id: 'ribbon', slot: 'head', kind: 'ribbon', price: 50, color: '#f878b0', dark: '#c04080' },
];

export const WEAR_BY_ID = Object.fromEntries(WEAR.map((w) => [w.id, w]));

// 保存データの wear（slot → id）から、つけている品物の一覧
export function wornItems(save) {
  return Object.values(save.wear ?? {}).map((id) => WEAR_BY_ID[id]).filter(Boolean);
}
