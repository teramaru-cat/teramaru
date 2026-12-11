// てらまるに つける 見た目（首輪・リボン）。ショップで買って つける。
// 絵は てらまるの ドット絵の 行（文字の並び）に 上がきして作る。だから どの画面の てらまるにも 同じように のる。
// 見え方（view）ごとに、首輪の 位置（行と列）と リボンの 位置を 決めておく。
//   front：正面（16×18） back：うしろ side：横（右向き。左向きは 反転） lying：寝そべり
//   bigFront：かまっての大きい正面 bigPaw：大きい正面で前足を上げた絵 bigSide：大きい横 bigRear：大きい横で 後ろ足で 立つ（パンチ。頭は bigSide を 左へ5・下へ3） bigBack：大きいうしろ
// 上がきの文字：K＝首輪の色 Y＝すず（金） y＝すずの かげ Q＝リボンの色 q＝リボンの こい色 o＝ふち
//               T＝ぼうしの色 U＝ぼうしの 2つめの色（シルクハットの 帯・とんがりぼうしの しま）

// 首輪：ふちの o は そのまま、中だけ K に。[行, 左の列, 右の列]
const COLLAR = {
  front: [[8, 5, 10]],
  back: [[8, 5, 10]],
  side: [[8, 10, 10], [9, 11, 11], [10, 12, 13]],
  lying: [[8, 12, 17]],
  bigFront: [[13, 7, 16]],
  bigPaw: [[13, 10, 19]],
  bigSide: [[8, 27, 29], [9, 28, 29], [10, 29, 29], [11, 30, 30], [12, 30, 31], [13, 31, 32]],
  bigBack: [[13, 8, 15]],
};

// すず（首輪の まん中の下）：[行, 列, 文字]
const BELL = {
  front: [[9, 7, 'Y'], [9, 8, 'y']],
  back: [],
  side: [[11, 13, 'Y']],
  lying: [[9, 14, 'Y'], [9, 15, 'y']],
  bigFront: [[14, 11, 'Y'], [14, 12, 'Y'], [15, 11, 'y'], [15, 12, 'y']],
  bigPaw: [[14, 14, 'Y'], [14, 15, 'Y'], [15, 14, 'y'], [15, 15, 'y']],
  bigSide: [[14, 32, 'Y'], [14, 33, 'Y'], [15, 32, 'y'], [15, 33, 'y']],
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
  bigSide: [2, 28, BOW_L],
  bigBack: [3, 15, BOW_L],
};

// ぼうし（耳と 耳の あいだに ちょこんと のる）：いちばん下の行（つば）を 頭の てっぺんの ふちの 行に 合わせる。
// [つばの 行, まん中の 列（つばの 右半分の 左はし）, 大きさ S／L]
const HAT = {
  front: [2, 8, 'S'],
  back: [2, 8, 'S'],
  side: [3, 13, 'S'], // 横からは 耳の 先が つばに かくれる
  lying: [2, 16, 'S'],
  bigFront: [3, 12, 'L'],
  bigPaw: [3, 15, 'L'],
  bigSide: [3, 34, 'L'],
  bigBack: [3, 12, 'L'],
};
// 形（下の行が つば）。'.' は もとの絵の まま
const HAT_SHAPE = {
  top: {
    S: ['.oooo.', '.oTTo.', 'oTTTTo'],
    L: ['.oooooo.', '.oTTTTo.', '.oUUUUo.', 'oTTTTTTo'],
  },
  party: {
    S: ['..oo..', '.oTTo.', 'oUUUUo'],
    L: ['...oo...', '..oTTo..', '.oUUUUo.', 'oTTTTTTo'],
  },
};

// 後ろ足で 立つ 横向き（パンチ）は、頭を 横向きの 絵から 左へ 5・下へ 3 ずらして 描いているので、位置も ずらす
const REAR = { dx: -5, dy: 3 };
COLLAR.bigRear = COLLAR.bigSide.map(([r, a, b]) => [r + REAR.dy, a + REAR.dx, b + REAR.dx]);
BELL.bigRear = BELL.bigSide.map(([r, c, ch]) => [r + REAR.dy, c + REAR.dx, ch]);
RIBBON.bigRear = [RIBBON.bigSide[0] + REAR.dy, RIBBON.bigSide[1] + REAR.dx, RIBBON.bigSide[2]];
// パンチの 頭の 上の方は 上げる 前足の 絵（あとから 重ねる）に 入っているので、ぼうしは 1行 上（つばが 頭の てっぺんの ふちに のる）
HAT.bigRear = [HAT.bigSide[0] + REAR.dy - 2, HAT.bigSide[1] + REAR.dx, HAT.bigSide[2]];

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
    if (it.kind === 'hat' && HAT[view]) {
      const [brim, mid, size] = HAT[view];
      const shape = HAT_SHAPE[it.shape][size];
      const r0 = brim - shape.length + 1;
      shape.forEach((line, dy) => [...line].forEach((ch, dx) => { if (ch !== '.') put(out, r0 + dy, mid - line.length / 2 + dx, ch); }));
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
    if (it.kind === 'hat') { pal.T = it.color; pal.U = it.color2; }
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

const TOP_ICON = [
  '..oooooooo..',
  '..oTTTTTTo..',
  '..oTTTTTTo..',
  '..oTTTTTTo..',
  '..oUUUUUUo..',
  '..oTTTTTTo..',
  'oooTTTTTTooo',
  'oTTTTTTTTTTo',
  '.oooooooooo.',
];
const PARTY_ICON = [
  '....oo....',
  '...oTTo...',
  '...oUUo...',
  '..oTTTTo..',
  '..oUUUUo..',
  '.oTTTTTTo.',
  '.oUUUUUUo.',
  'oTTTTTTTTo',
  'oooooooooo',
];

// 品物の絵の 行
export function itemRows(item) {
  if (item.kind === 'collar') return item.bell ? [...RING.slice(0, 8), '....ooYYoo....', ...BELL_ICON.slice(1)] : RING;
  if (item.kind === 'ribbon') return BOW_ICON;
  if (item.kind === 'hat') return item.shape === 'top' ? TOP_ICON : PARTY_ICON;
  return ['o'];
}
