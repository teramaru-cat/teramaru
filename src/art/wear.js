// てらまるに つける 見た目（首輪・リボン）。ショップで買って つける。
// 絵は てらまるの ドット絵の 行（文字の並び）に 上がきして作る。だから どの画面の てらまるにも 同じように のる。
// 見え方（view）ごとに、首輪の 位置（行と列）と リボンの 位置を 決めておく。
//   front：正面（16×18） back：うしろ side：横（右向き。左向きは 反転） lying：寝そべり
//   bigFront：かまっての大きい正面 bigPaw：大きい正面で前足を上げた絵 bigSide：大きい横 bigBack：大きいうしろ
// 上がきの文字：K＝首輪の色 Y＝すず（金） y＝すずの かげ Q＝リボンの色 q＝リボンの こい色 o＝ふち

// 首輪：ふちの o は そのまま、中だけ K に。[行, 左の列, 右の列]
const COLLAR = {
  front: [[8, 5, 10]],
  back: [[8, 5, 10]],
  side: [[8, 10, 10], [9, 11, 11], [10, 12, 13]],
  lying: [[8, 12, 17]],
  bigFront: [[16, 7, 16]],
  bigPaw: [[16, 10, 19]],
  bigSide: [[10, 18, 18], [11, 19, 19], [12, 20, 21], [13, 22, 24]],
  bigBack: [[16, 7, 16]],
};

// すず（首輪の まん中の下）：[行, 列, 文字]
const BELL = {
  front: [[9, 7, 'Y'], [9, 8, 'y']],
  back: [],
  side: [[11, 13, 'Y']],
  lying: [[9, 14, 'Y'], [9, 15, 'y']],
  bigFront: [[17, 11, 'Y'], [17, 12, 'Y'], [18, 11, 'y'], [18, 12, 'y']],
  bigPaw: [[17, 14, 'Y'], [17, 15, 'Y'], [18, 14, 'y'], [18, 15, 'y']],
  bigSide: [[14, 24, 'Y'], [14, 25, 'Y'], [15, 24, 'y'], [15, 25, 'y']],
  bigBack: [],
};

// リボン（向かって 左の 耳の つけね）：左上の [行, 列] と 形
const BOW_S = ['QoQ', 'QQQ'];
const BOW_L = ['QQ.QQ', 'QqoqQ', 'QQ.QQ'];
const RIBBON = {
  front: [2, 2, BOW_S],
  back: [2, 11, BOW_S], // うしろからは 右がわに 見える
  side: [3, 11, BOW_S],
  lying: [2, 10, BOW_S],
  bigFront: [3, 3, BOW_L],
  bigPaw: [3, 6, BOW_L],
  bigSide: [2, 17, BOW_L],
  bigBack: [3, 15, BOW_L],
};

function put(rows, r, c, ch) {
  if (!rows[r] || c < 0 || c >= rows[r].length) return;
  rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1);
}

// rows に wear（つけている品物の一覧）を 上がきした 新しい rows を返す
export function dress(view, rows, items) {
  const out = [...rows];
  for (const it of items) {
    if (it.kind === 'collar') {
      for (const [r, a, b] of COLLAR[view] ?? []) {
        for (let c = a; c <= b; c++) if (out[r]?.[c] && out[r][c] !== 'o' && out[r][c] !== '.') put(out, r, c, 'K');
      }
      if (it.bell) for (const [r, c, ch] of BELL[view] ?? []) put(out, r, c, ch);
    }
    if (it.kind === 'ribbon' && RIBBON[view]) {
      const [r0, c0, shape] = RIBBON[view];
      shape.forEach((line, dy) => [...line].forEach((ch, dx) => { if (ch !== '.') put(out, r0 + dy, c0 + dx, ch); }));
    }
  }
  return out;
}

// 上がきの文字の色（品物の色から）
export function wearPal(items) {
  const pal = { Y: '#f8d030', y: '#b08010' };
  for (const it of items) {
    if (it.kind === 'collar') pal.K = it.color;
    if (it.kind === 'ribbon') { pal.Q = it.color; pal.q = it.dark; }
  }
  return pal;
}

// ショップの たなに出す、品物だけの絵（てらまるに つけない）。文字は 上と同じ
const RING = [
  '....oooooo....',
  '..ooKKKKKKoo..',
  '.oKKooooooKKo.',
  'oKKo......oKKo',
  'oKo........oKo',
  'oKKo......oKKo',
  '.oKKooooooKKo.',
  '..ooKKKKKKoo..',
  '....oooooo....',
];
const BELL_ICON = [
  '.....oYYo.....',
  '....oYYYYo....',
  '....oYyyYo....',
  '.....oooo.....',
];
const BOW_ICON = [
  '.oo.......oo.',
  'oQQo.....oQQo',
  'oQQQo...oQQQo',
  'oQQQQoooQQQQo',
  'oQQQQoqoQQQQo',
  'oQQQQoooQQQQo',
  '.oQQoQoQoQQo.',
  '..oooQoQooo..',
  '....oQoQo....',
  '....oo.oo....',
];

// 品物の絵の 行
export function itemRows(item) {
  if (item.kind === 'collar') return item.bell ? [...RING.slice(0, 8), '....ooYYoo....', ...BELL_ICON.slice(1)] : RING;
  if (item.kind === 'ribbon') return BOW_ICON;
  return ['o'];
}
