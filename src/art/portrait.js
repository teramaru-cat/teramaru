// かまって画面の大きい人（等倍で1ドットずつ描く）
// ドット絵のきまり（docs/ドット絵の研究.md）：ベタ塗り・立体の影なし・ふちは1ドット・左右対称は半分を描いて反転・
// 大きさのちがうドットをまぜない。
//
// 文字の表で描く。左半分だけ書いて mirror() で右半分を作る（顔・体が左右対称になる）。
//   h 髪  s 肌  t 上の服  B ズボン  f くつ  n ネクタイ  W 白（えり・コック帽）  A エプロン
//   K スカート  L 足（肌・タイツ）  S くつした  C 帽子  D はちまき  o ふち・線（INK）
// 最後にまわりへ1ドットのふち（INK）を付ける。

import { makeCanvas, shade } from '../core/renderer.js';
import { KIMONO_SEAM, KIMONO_OBI, apronLen, SAILOR, shortTop, EYE_SHAPES, LASH, TANZEN_COLLAR, MANNEQUIN_STAND } from './people.js';
export { KIMONO_OBI };

const INK = '#2a1d17';
const WHITE = '#f6f2ea';
const CHEEK = '#f4a8a0';
const MOUTH = '#a05a4a';

// 萌えの かわいい 描き方の スイッチ
//   eyes：'dot'（2×3の黒目）| 'moe'（4×5の大きい目。色の ひとみ・光）
//   lash：女の人に まつげ   chibi：体を短く（頭身を下げる）   shine：髪に 光の輪   bigHead：アップの頭を大きく
//   slim：肩はばを せまく、腕を 細く（すらっと）。false で 前の ゴツい 肩（見くらべ用）
//   tall：大人の 立ち姿を アップ（大きい うしろ姿）と 同じ 頭身（約4頭身）に。false で 前の 約2.7頭身（見くらべ用）
//   adultHeads：大人の 立ち姿の 頭身（ADULT_HEADS の 番号。3.5 に きまり）
//   childTall：子どもの 立ち姿の 頭身。0＝前（約2頭身）| 3＝約3頭身（きまり。大人との 背の 比が アップと 同じ）| 4＝約4頭身
export const PORTRAIT_STYLE = { eyes: 'dot', lash: false, chibi: false, shine: false, bigHead: false, slim: true, tall: true, childTall: 3, longHair: 'smooth', adultHeads: 3.5, bigHeads: 3.5 };
export function setPortraitStyle(o) { Object.assign(PORTRAIT_STYLE, o); }
const ST = PORTRAIT_STYLE;
const isFemale = (look) => !look.child && !look.male && (look.garment === 'skirt' || look.garment === 'kimono' || !!look.longHair || !!look.ponytail || !!look.bun || !!look.twinTails);
// 半そで（アロハ など）：ひじから先は 肌
export const shortSleeve = (look) => !!look.aloha || !!look.shortSleeve || look.garment === 'happi'; // はっぴの そでは ひじの 少し 下まで

// すらっと：肩を なで肩に（首から 2ドットずつ 下がる）、腕は 3ドット → 2ドット（腕と体の さかいの線の 位置は かえない）
const SLIM = {
  '..tttottttttttt': '...ttottttttttt',
  '..sssottttttttt': '...ssottttttttt',
  '...s.ottttttttt': '....sottttttttt',
  '...s.oBBBBBBBBB': '....soBBBBBBBBB',
  '..sssoBBBBBBBBB': '...ssoBBBBBBBBB',
  // 子ども
  '....tttottttttt': '.....ttottttttt',
  '....sssottttttt': '.....ssottttttt',
  '.....s.oBBBBBBB': '......soBBBBBBB',
  '....sssBBBBBBBB': '.....ssBBBBBBBB',
};
// 肩の段（首の下から）：大人は 首が 2段、子どもは 1段
const SLIM_SHOULDER = {
  adult: ['.........tttttt', '.......tttttttt', '.....tttttttttt', '....tottttttttt'],
  child: ['.........tttttt', '.......tttttttt', '......ttttttttt'],
};
const slim = (rows, child) => {
  const neck = child ? 1 : 2;
  const sh = child ? SLIM_SHOULDER.child : SLIM_SHOULDER.adult;
  return rows.map((r, i) => (i >= neck && i < neck + sh.length ? sh[i - neck] : SLIM[r] ?? r));
};

// 同じ行が3つ以上つづくところを ちぢめる（頭身を下げる）
function squash(rows, k = 0.6) {
  const out = [];
  for (let i = 0; i < rows.length;) {
    let j = i;
    while (j < rows.length && rows[j] === rows[i]) j++;
    const n = j - i;
    const keep = n >= 3 ? Math.max(2, Math.round(n * k)) : n;
    for (let m = 0; m < keep; m++) out.push(rows[i]);
    i = j;
  }
  return out;
}

const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(''));

// 下ろした 髪の 形（look.hairShape。ふつうは ST.longHair）
//   round   … 頭の 上から 少しずつ ふくらんで、そのまま 下へ（耳の 高さで 急に 横へ 出ない）
//   straight… 頭の 形に そって 耳の はばで まっすぐ 下へ
//   smooth  … 頭の 上から なめらかな カーブで 少しずつ 広がって 下へ
//   ear     … まえの 形（耳の 高さから 横に 出る。二つくくりに 見えた）
const LONG_EDGE = {
  round: [7, 5, 4, 3, 2, 1, 0], // 行ごとの 外がわの 列（頭の 左はしから。のこりは -1）
  straight: [8, 6, 5, 4, 3, 2], // のこりは 1
  smooth: [8, 6, 5, 4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0], // 段の 長さを 2・3・4・5 と のばして カーブに。のこりは -1
  ear: [13, 13, 13, 13, 13, 13, 13, 13, 13], // 9行目から -1
};
const LONG_REST = { round: -1, straight: 1, smooth: -1, ear: -1 };
const longEdge = (shape, r) => LONG_EDGE[shape][r] ?? LONG_REST[shape];
const hairShape = (look) => look.hairShape ?? ST.longHair;
// うしろ髪（頭の 左はしを 0 として x=-1 から。左右対称）
function longBackRows(shape) {
  const out = [];
  for (let r = 0; r < 32; r++) {
    const e = longEdge(shape, r);
    const right = r <= 22 ? 12 : (r < 31 ? e + 4 : e + 3);
    let row = '';
    for (let c = -1; c <= 12; c++) row += c >= e && c <= right ? 'h' : '.';
    out.push(row);
  }
  return mirror(out.map((r) => r.slice(0, 14)));
}
// 前に たれる 髪：外がわを うしろ髪の はばに そろえる
const longFrontRows = (shape) => OVER.longFront.rows.map((r, i) => {
  const e = longEdge(shape, OVER.longFront.y + i);
  if (e <= 0) return r;
  return [...r].map((ch, i) => (i < e || i >= r.length - e ? '.' : ch)).join('');
});
// 二つ結び：耳の うしろで 結んで（髪どめ Z）、肩の 前に たれる。頭の 左はしを 0 として x=-2 から
const TWIN = ['.ZZ.', '.ZZ.', 'hhh.', 'hhh.', 'hhh.', 'hhhh', 'hhhh', 'hhhh', 'hhhh', '.hhh', '.hhh', '.hhh', '.hhh', '..hh', '..hh', '..h.'];
function putTwin(put, HX, y0) {
  put(TWIN, HX - 2, y0);
  put(TWIN.map((r) => [...r].reverse().join('')), HX + HEAD_W - 2, y0);
}

// ---- 頭（はば26・高さ23）----
const HEAD = mirror([
  '........hhhhh',
  '......hhhhhhh',
  '.....hhhhhhhh',
  '....hhhhhhhhh',
  '...hhhhhhhhhh',
  '...hhhhhhhhhh',
  '..hhhhhhhhhhh',
  '..hhhhhhhhhhh',
  '..hhhhhhhhhhh',
  '..hhhhhhhhhss',
  '..hhhhhhhssss',
  '..hhhssssssss',
  '..hhsssssssss',
  '.shhsssssssss',
  '.shssssssssss',
  '.ssssssssssss',
  '.ssssssssssss',
  '..sssssssssss',
  '..sssssssssss',
  '...ssssssssss',
  '....sssssssss',
  '.....ssssssss',
  '.......ssssss',
]);
const HEAD_W = 26;
const HEAD_H = 23;

// 髪型・帽子（頭の上に重ねる。y は頭のいちばん上からの行。マイナスは頭より上）
const OVER = {
  // 肩までの髪：耳をかくす前髪の横
  // 下ろした 髪は 肩の 上に のって、胸の 前へ たれる（肩の 外に たらすと 二つくくりに 見えた）
  longFront: { y: 11, rows: mirror([
    '.hhh.........', ...Array(10).fill('hhhh.........'),
    'hhhhh........', 'hhhhhh.......', 'hhhhhhhh.....',
    ...Array(5).fill('.hhhhhhh.....'),
    '..hhhhhh.....', '..hhhhh......',
  ]) },
  bun: { y: -4, rows: mirror(['...........hh', '..........hhh', '..........hhh', '..........hhh']) },
  // ニット帽（ぼんぼん W・下の ふちの 折りかえしは 3）
  knit: {
    y: -4,
    rows: mirror([
      '...........WW',
      '..........WWW',
      '........CCCCC',
      '......CCCCCCC',
      '.....CCCCCCCC',
      '....CCCCCCCCC',
      '...CCCCCCCCCC',
      '...CCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..33333333333',
      '..33333333333',
    ]),
  },
  // 三角きん（お好み焼き屋さん）：ニット帽の 形で 折りかえし・ぼんぼん なし。おでこの 上まで
  kerchief: {
    y: -2,
    rows: mirror([
      '........CCCCC',
      '......CCCCCCC',
      '.....CCCCCCCC',
      '....CCCCCCCCC',
      '...CCCCCCCCCC',
      '...CCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..CCCCCCCCCCC',
    ]),
  },
  // 三角きんの うしろ：はしを むすんで、三角の 先が うしろ頭に たれる（頭の 上から 8段め から）
  kerchiefTail: { y: 8, rows: mirror(['..CCCCCCCCCCC', '...CCCCCCCCCC', '....CCCCCCCCC', '......CCCCCCC', '........CCCCC', '..........CCC', '...........CC']) },
  // 耳あての ついた 帽子（ゆきかき）：ニット帽の 形で、耳あてが 下へ たれる（ふちと 耳あての 内がわは ボア 4）
  earflap: {
    y: -2,
    rows: mirror([
      '........CCCCC',
      '......CCCCCCC',
      '.....CCCCCCCC',
      '....CCCCCCCCC',
      '...CCCCCCCCCC',
      '...CCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..CCCCCCCCCCC',
      '.444444444444',
      '.444444444444',
      'oCC4.........',
      'oCC4.........',
      'oCC4.........',
      'oCC4.........',
      'oCC4.........',
      'oCC4.........',
      'oCC4.........',
      'oCC4.........',
      '.oCC.........',
      '..oo.........',
    ]),
  },
  // スキーの ゴーグル（帽子の ふちの 上。レンズは 2）
  // レンズは 1まいで つながる。左上に 光（5）、下の まん中は はなの くぼみ
  goggles: {
    y: 2,
    rows: mirror([
      '....ooooooooo',
      '..ooo55222222',
      '..ooo52222222',
      '..ooo22222222',
      '....o2222222o',
      '.....ooooooo.',
    ]),
  },
  cap: {
    y: 0,
    rows: mirror([
      '........CCCCC',
      '......CCCCCCC',
      '.....CCCCCCCC',
      '....CCCCCCCCC',
      '...CCCCCCCCCC',
      '...CCCCCCCCCC',
      '..CCCCCCCCCCC',
      '..ooooooooooo',
      '.CCCCCCCCCCCC',
    ]),
  },
  chef: {
    y: -8,
    rows: mirror([
      '......WWWWWWW',
      '....WWWWWWWWW',
      '...WWWWWWWWWW',
      '...WWWWWWWWWW',
      '...WWWWWWWWWW',
      '....WWWWWWWWW',
      '....WWWWWWWWW',
      '....WWWWWWWWW',
      '....WWWWWWWWW',
      '....WWWWWWWWW',
      '....ooooooooo',
      '...WWWWWWWWWW',
      '...WWWWWWWWWW',
    ]),
  },
  band: { y: 7, rows: mirror(['..DDDDDDDDDDD', '..DDDDDDDDDDD']) },
  // あんないの おねえさんの 小さい まるい ぼうし（頭の 上に のせる。街の 絵と 同じ 形）
  pillbox: { y: -3, rows: mirror(['........CCCCC', '.......CCCCCC', '......CCCCCCC']) },
  // むぎわら帽子（つばが広い。リボンは Y）
  straw: {
    y: -4,
    rows: mirror([
      '.......CCCCCC',
      '.....CCCCCCCC',
      '....CCCCCCCCC',
      '....CCCCCCCCC',
      '....YYYYYYYYY',
      '....CCCCCCCCC',
      'CCCCCCCCCCCCC',
      '.oooooooooooo',
    ]),
  },
  // メイドの カチューシャ：頭に 白い 帯、上に フリルの 山 3つ（街の 絵と 同じ）
  headdress: { y: 1, rows: mirror(['.....W.....WW', '....WWW...WWW', '....WWW..WWWW', '...WWWWWWWWWW', '...WWWWWWWWWW']) },
  // 頭の 上の 大きな リボン（^）：左右の 輪と まん中の むすび目
  bow: { y: -3, rows: mirror(['...^^........', '..^^^^^......', '..^^^^^^^o...', '..^^^^^^^o^^^', '...^^^^^^o^^^', '....^^^^.....']) },
  // ねこみみの カチューシャ（N）
  catEars: { y: -2, rows: mirror(['.....N.......', '....NNN......', '....NpNN.....', '...NppNN.....', '...NNNNN.....']) },
};

// 頭のうしろ（体より先に描く）
const BACK = {
  // ポニーテール（向かって右うしろ）
  ponytail: {
    x: 22,
    y: 3,
    rows: ['...hh..', '..hhhh.', '.hhhhhh', '.hhhhhh', '..hhhhh', '...hhhh', '...hhhh', '...hhhh', '....hhh', '....hhh', '....hhh', '.....hh', '.....h.'],
  },
};

// ---- 体（はば30）。0〜1 行目が首 ----
const ARM = '..tttottttttttt';
const BODY_ADULT = [
  '............sss',
  '............sss',
  '.....tttttttttt',
  '...tttttttttttt',
  '..ttttttttttttt',
  ...Array(14).fill(ARM),
  '..sssottttttttt',
  '..sssottttttttt',
  '...s.ottttttttt',
];
const PANTS = [...Array(4).fill('.....BBBBBBBBBB'), ...Array(12).fill('.....BBBBBBBBBo'), '....fffffffff..', '...ffffffffff..'];
const SKIRT = [
  '.....KKKKKKKKKK',
  '.....KKKKKKKKKK',
  '....KKKKKKKKKKK',
  '....KKKKKKKKKKK',
  '...KKKKKKKKKKKK',
  '...KKKKKKKKKKKK',
  '..KKKKKKKKKKKKK',
  '..KKKKKKKKKKKKK',
  '..KKKKKKKKKKKKK',
  '........LLL....',
  '........LLL....',
  '........LLL....',
  '........LLL....',
  '.......ffffff..',
  '......fffffff..',
];

// 大人の 立ち姿（tall）：頭身で 胴（腕）と 腰から下の 段を きめる（頭の 高さ 23 は そのまま）。
// 4＝前の 形（アップと 同じ 比率：頭 20・胴 22・腰から下 36）。3.5＝いま（2026-12-13 きまり。胴を 4段・腰から下を 8段 みじかく）
// arm：腕（胴）の 段。crotch：股（2本に 分かれる 所。スカートの すその 少し上）までの 段。pants：股から 下の 段。
// skirt：ひざ下までの スカートの 4つの はばの 段。legs：スカートの 下の 足。tight：タイトスカート。kimono：きものの すそ
export const ADULT_HEADS = {
  4: { arm: 24, crotch: 8, pants: 27, skirt: [2, 4, 5, 8], legs: 16, tight: 19, kimono: 31 },
  3.5: { arm: 20, crotch: 6, pants: 21, skirt: [2, 3, 4, 6], legs: 12, tight: 15, kimono: 23 },
};
const AH = () => ADULT_HEADS[ST.adultHeads] ?? ADULT_HEADS[3.5];
// 上の 服は 腰の 下まで。腕も そのぶん 長い
const bodyAdultTall = (h) => [...BODY_ADULT.slice(0, 5), ...Array(h.arm).fill(ARM), ...BODY_ADULT.slice(-3)];
const pantsTall = (h) => [...Array(h.crotch).fill('.....BBBBBBBBBB'), ...Array(h.pants).fill('.....BBBBBBBBBo'), '....fffffffff..', '...ffffffffff..'];
// スカートは ひざ下まで
const skirtTall = (h) => [
  ...Array(h.skirt[0]).fill('.....KKKKKKKKKK'),
  ...Array(h.skirt[1]).fill('....KKKKKKKKKKK'),
  ...Array(h.skirt[2]).fill('...KKKKKKKKKKKK'),
  ...Array(h.skirt[3]).fill('..KKKKKKKKKKKKK'),
  ...Array(h.legs).fill('........LLL....'),
  '.......ffffff..',
  '......fffffff..',
];
// ふわっと ひろがる 短い スカート（メイド・まほう少女。街の 絵と 同じ）：すそに ペチコートの フリル（<）。長さは ふつうの スカートと 同じ
const flareTall = (h) => {
  // パニエで 大きく ふくらんだ 短い スカート（本物の メイド服の 写真から：こしは 細く、すそは かたより 広い。ももの 半分まで）。
  // すそから 白い レースが 2だん。足は 長く：スカートの 下に 肌が 少し 見えて、ニーハイ（白）の 口に リボン（{）
  const n = h.skirt.reduce((a, b) => a + b, 0);
  const sk = n - 5;
  // はばは まん中から 何ドットか：こしから すぐ まるく ふくらみ（ドームの 形）、すそは 角を まるく
  const row = (w, ch = 'K') => '.'.repeat(15 - w) + ch.repeat(w);
  return [
    row(10), row(12), row(13),
    ...Array(sk - 5).fill(row(14)),
    row(14), row(13),
    row(13, '<'), '...<<.<<<.<<<.<',
    ...Array(3).fill('........sss....'),
    '........{{{....',
    ...Array(h.legs + 5 - 4).fill('........LLL....'),
    '.......ffffff..',
    '......fffffff..',
  ];
};
// タイトスカート（すそが ひろがらない）と パンプス
const tightTall = (h) => [
  ...Array(h.tight).fill('.....KKKKKKKKKK'),
  ...Array(h.legs).fill('........LLL....'),
  '........ffff...',
  '.......fffff...',
];
// きもの：足首までの まっすぐな すそ（下で 少し すぼまる）。白い たびを そろえて、ぞうり
const kimonoTall = (h) => [
  ...Array(h.kimono).fill('.....tttttttttt'),
  ...Array(2).fill('......ttttttttt'),
  ...Array(2).fill('..........LLLL.'),
  '.........fffff.',
  '.........fffff.',
];

const CHILD_ARM = '....tttottttttt';
const BODY_CHILD = [
  '............sss',
  '.......tttttttt',
  '.....tttttttttt',
  '....ttttttttttt',
  ...Array(7).fill(CHILD_ARM),
  '....sssottttttt',
  '....sssottttttt',
  '.......BBBBBBBB',
  '.......BBBBBBBB',
  '.......BBBBBBBo',
  '.......BBBBBBo.',
  '........LLLL...',
  '........LLLL...',
  '........LLLL...',
  '........SSSS...',
  '........SSSS...',
  '.......ffffff..',
  '......fffffff..',
];

// 子どもの 立ち姿を 長く（childTall）。腕・半ズボン・足を のばす
const childTall = (arm, shorts, legs, socks) => [
  ...BODY_CHILD.slice(0, 4),
  ...Array(arm).fill(CHILD_ARM),
  ...BODY_CHILD.slice(11, 13), // 手
  ...Array(shorts - 2).fill('.......BBBBBBBB'),
  '.......BBBBBBBo',
  '.......BBBBBBo.',
  ...Array(legs).fill('........LLLL...'),
  ...Array(socks).fill('........SSSS...'),
  ...BODY_CHILD.slice(-2), // くつ
];
const BODY_CHILD_TALL = { 3: childTall(12, 6, 14, 3), 4: childTall(19, 8, 26, 4) };

// ひざをそろえて座る（正座。正面から見ると、ひざが2つならぶ）。
// 向かって左の腕は、のばした腕を別に描くので消す
const CROUCH_ADULT = [
  '............sss',
  '............sss',
  '.....tttttttttt',
  '...tttttttttttt',
  '..ttttttttttttt',
  ...Array(7).fill(ARM),
  '..sssottttttttt',
  '...s.oBBBBBBBBB',
  '....BBBBBBBBBBB',
  '...BBBBBBBBBBBo',
  '...BBBBBBBBBBBo',
  '...BBBBBBBBBBBo',
  '....BBBBBBBBBo.',
  '......BBBBBBo..',
];
const CROUCH_CHILD = [
  '............sss',
  '.......tttttttt',
  '.....tttttttttt',
  '....ttttttttttt',
  ...Array(4).fill(CHILD_ARM),
  '....sssottttttt',
  '.....s.oBBBBBBB',
  '......BBBBBBBBB',
  '......LLLLLLLLo',
  '......LLLLLLLLo',
  '.......LLLLLLo.',
  '.........LLLo..',
];

// うしろ姿で正座（なでなで）：おしりの下に足の裏が2つ見える
const BACK_SIT_ADULT = [
  '............sss',
  '............sss',
  '.....tttttttttt',
  '...tttttttttttt',
  '..ttttttttttttt',
  ...Array(8).fill(ARM),
  '..sssottttttttt',
  '..sssoBBBBBBBBB',
  '...BBBBBBBBBBBB',
  '...BBBBBBBBBBBB',
  '....BBBBBBBBBBB',
  '.....BBBBBBBBBB',
  '.......BBBBBBBB',
  '.........fffff.', // ひざを とじて 正座：くつの裏は まん中で ならぶ（あいだは ふちの線）
];
const BACK_SIT_CHILD = [
  '............sss',
  '.......tttttttt',
  '.....tttttttttt',
  '....ttttttttttt',
  ...Array(5).fill(CHILD_ARM),
  '....sssottttttt',
  '....sssBBBBBBBB',
  '.....BBBBBBBBBB',
  '......BBBBBBBBB',
  '........BBBBBBB',
  '..........ffff.',
];

// 服のかざり（半分の表に重ねる。y は体の行）
function decorate(rows, look, child, pose) {
  const g = rows.map((r) => [...r]);
  const set = (x, y, ch) => { if (g[y] && g[y][x] !== undefined && g[y][x] !== '.') g[y][x] = ch; };
  if (look.tie) {
    set(12, 2, 'W'); set(13, 2, 'W'); set(13, 3, 'W');
    for (let y = 2; y <= 13; y++) set(14, y, 'n');
  }
  const top = child ? 1 : 2;
  if (look.garment === 'apron' || look.garment === 'longApron') {
    // 長さ（apronLen）：こし・ひざの 少し 下（こしから 15段）・長ぐつの 上・足もと
    const low = g.findIndex((r) => r.includes('B') || r.includes('K'));
    const end = { hip: top + 22, thigh: low + 7, knee: low + 15, shin: g.length - 10, feet: g.length - 3 }[apronLen(look)];
    for (let y = top; y < top + 5; y++) set(10, y, 'A');
    for (let y = top + 5; y <= end; y++) for (let x = 8; x <= 14; x++) set(x, y, 'A');
  }
  if (look.longCoat && !child) {
    // 冬の 長い コート：ズボンの 上 9段を コートに（足の あいだの 線は コートの すそわれ）
    const low = g.findIndex((r) => r.includes('B'));
    for (let y = low; y < low + 9 && y < g.length; y++) for (let x = 0; x < 15; x++) if (g[y][x] === 'B') g[y][x] = 't';
  }
  if (look.muffler) {
    // マフラー：首に 太く まいて（3段・ふちの 線）。たらす はしは 片方だけなので makePortrait で 描く
    for (let y = 0; y <= top; y++) { for (let x = 8; x <= 14; x++) g[y][x] = '1'; g[y][7] = 'o'; }
    for (let x = 7; x <= 14; x++) if (g[top + 1][x] !== '.') g[top + 1][x] = 'o';

  }
  if (look.boots) {
    for (let y = 0; y < g.length; y++) for (let x = 0; x < 15; x++) if (g[y][x] === 'B' && y >= g.length - 9) g[y][x] = 'f';
  }
  if (shortSleeve(look)) {
    // 半そで：腕の ひじから先（腕と体の さかいの線より 外）は 肌
    const line = child ? 7 : 5;
    for (let y = top + (child ? 4 : 7); y < g.length; y++) for (let x = 0; x < line; x++) if (g[y][x] === 't') g[y][x] = 's';
  }
  if (look.garment === 'kimono' && !child) {
    const hand = g.findIndex((r, i) => i > 2 && /^\.*s+\.?o/.test(r.join('')));
    // アップ（いちばん 大事。腰に しめる）と 背の 中の 同じ 高さ・同じ 太さに：手の 行までの 半分くらいから 7段
    const ot = Math.round(top + ((hand < 0 ? 20 : hand) - top) * KIMONO_OBI.at - KIMONO_OBI.rows / 2);
    for (let y = ot; y < ot + KIMONO_OBI.rows; y++) for (let x = 6; x <= 14; x++) if (g[y]?.[x] === 't') g[y][x] = 'x';
    const cordY = ot + Math.floor(KIMONO_OBI.rows / 2); // おびじめ（あとで 1段 通す）
    if (look.back) {
      // 背中の お太鼓（おびの むすび目）：おびより 大きい 四角。まん中に むすび目
      ['.xxxxxi', ...Array(KIMONO_OBI.rows).fill('xxxxxxi'), '.xxxxxi'].forEach((r, dy) => [...r].forEach((ch, dx) => {
        if (ch !== '.' && g[ot - 2 + dy]?.[8 + dx] !== undefined && g[ot - 2 + dy][8 + dx] !== '.') g[ot - 2 + dy][8 + dx] = ch;
      }));
    } else if (!KIMONO_SEAM.collar) {
      // 白い えりの V（首もとは 肌）。えりは 2ドット（collar 'v' の ときは kimonoBody で 2重の えりに）
      for (let y = top; y < top + 8; y++) {
        const open = Math.max(0, 3 - Math.floor((y - top) / 2));
        for (let x = 15 - open; x <= 14; x++) set(x, y, 's');
        set(15 - open - 1, y, 'W'); set(15 - open - 2, y, 'W');
      }
    }
    if (KIMONO_OBI.cord) for (let x = 0; x <= 14; x++) if (g[cordY]?.[x] === 'x' || g[cordY]?.[x] === 'i') g[cordY][x] = 'Q';
  }
  if (look.garment === 'happi' && !look.back) {
    // はっぴ（街の 絵と 同じ）：前を あけて、白い えり（e）が 首から すそまで 2本。あいだに はらがけ（g）。首もとは 肌
    const hem = g.findIndex((r) => r.includes('B'));
    for (let y = top; y < (hem < 0 ? g.length : hem); y++) {
      set(11, y, 'e'); set(12, y, 'e');
      set(13, y, y === top ? 's' : 'g'); set(14, y, y === top ? 's' : 'g');
    }
  }
  if (look.quilt) {
    // もこもこの スキーウェア：よこに ぬい目の 線（l）を 4段ごと
    const hem = g.findIndex((r) => r.includes('B'));
    for (let y = top + 4; y < (hem < 0 ? g.length : hem) - 2; y += 5) for (let x = 0; x < 15; x++) if (g[y][x] === 't') g[y][x] = 'R';
  }
  if (look.gloves) {
    // 手ぶくろ（7）：腕の 先の 肌
    const line = child ? 7 : 5;
    for (let y = top + 3; y < g.length; y++) for (let x = 0; x < line; x++) if (g[y][x] === 's') g[y][x] = '7';
  }
  if (look.hanten && look.garment === 'apron' && !look.back && !child) {
    // はんてんを 前かけの 上に はおる（街の 絵と 同じ）：えり（e）2本の 外は はんてん、内がわは 胸が inner（g）・下は 前かけ
    const hem = g.findIndex((r) => r.includes('B'));
    for (let y = top; y < (hem < 0 ? g.length : hem); y++) {
      for (let x = 8; x <= 10; x++) if (g[y][x] === 'A') g[y][x] = 't';
      set(11, y, 'e'); set(12, y, 'e');
      for (const x of [13, 14]) set(x, y, y === top ? 's' : y < top + 5 ? 'g' : 'A');
    }
  }
  if (look.hanten && !child) {
    // はんてんの がら（6）：はんてんの 色（t）の ところに 小さい 点を ななめに 散らす
    const hem = g.findIndex((r) => r.includes('B') || r.includes('K'));
    for (let y = top + 1; y < (hem < 0 ? g.length : hem); y++) for (let x = 0; x < 15; x++) if (g[y][x] === 't' && y % 4 === 0 && (x + y / 2) % 4 === 0) g[y][x] = '6';
  }
  if (look.garment === 'happi' && look.back && !child) {
    // はっぴの 背中：白い 丸の しるし（背紋）
    ['...ee', '.ee..', '.e...', 'e....', 'e....', '.e...', '.ee..', '...ee'].forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch === 'e') set(10 + dx, top + 5 + dy, 'e'); }));
  }
  if (!child && look.back) {
    // うしろ姿のセーラー服：背中に 四角い えり（ふちの内がわに 白い線）
    if (look.sailor) for (let y = top; y < top + 9; y++) for (let x = 4; x <= 14; x++) set(x, y, (x === 6 && y < top + 7) || (y === top + 6 && x >= 6) ? 'W' : 'q');
  } else if (!child) {
    // ジャケットの 胸元に ブラウス（街の 絵と 同じ V字。外がわに えりの 線）
    if (look.blouse) {
      for (let y = top; y < top + 10; y++) {
        const open = Math.max(1, 4 - Math.floor((y - top) / 2.5));
        for (let x = 15 - open; x <= 14; x++) set(x, y, y === top ? 's' : 'w');
        set(15 - open - 1, y, 'l');
      }
      // ジャケットの 前の 合わせ（まん中の 線）と すそ（スカートとの さかい）
      const hem = g.findIndex((r) => r.includes('K'));
      for (let y = top + 10; y < (hem < 0 ? g.length : hem); y++) set(14, y, 'l');
      if (hem >= 0) for (let x = 0; x < 15; x++) if (g[hem][x] === 'K') g[hem][x] = 'l';
    }
    // 学ランの金ボタン（まん中に たてに ならぶ）
    if (look.buttons) for (const y of [top + 2, top + 6, top + 10, top + 14]) if (g[y]?.[14] === 't') set(14, y, 'z');
    // セーラー服：V字の えり（えりの外がわに 白い線）と、むねの スカーフ
    if (look.sailor) {
      for (let y = top; y < top + 8; y++) {
        const open = Math.max(1, 4 - Math.floor((y - top) / 2)); // まん中の あき（半分のはば）
        for (let x = 15 - open; x <= 14; x++) set(x, y, y === top ? 's' : 'W');
        for (let x = 15 - open - 4; x < 15 - open; x++) set(x, y, x === 15 - open - 4 ? 'W' : 'q');
      }
      // 街の 絵と 同じ 形：スカーフは むすび目から 2本 長く たれる。リボンは よこに ひろがる ちょうむすび
      if (look.sailorTie === 'ribbon') {
        // 街の リボン（6×2：上は ひとつながり、下は 輪の はし と むすび目）を 2倍に
        ['rrrrrr', 'rrrrrr', 'rr..rr', 'rr..rr'].forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch === 'r') set(9 + dx, top + 7 + dy, 'r'); }));
      } else {
        // 街の スカーフ（むすび目 4・たれる 所 2）を 2倍に：むすび目 8、まん中に 4はばで 長く たれる
        for (let y = top + 7; y < top + 9; y++) for (let x = 11; x <= 14; x++) set(x, y, 'r');
        for (let y = top + 9; y < top + 16; y++) for (let x = 13; x <= 14; x++) set(x, y, 'r');
      }
    }
    // アロハの ひらいた えり
    if (look.aloha) {
      for (let y = top; y < top + 4; y++) for (let x = 15 - (4 - (y - top)); x <= 14; x++) set(x, y, 's');
      for (let y = top; y < top + 4; y++) set(14 - (4 - (y - top)), y, 'W');
    }
  }
  if (!child && !look.back) {
    if (look.vest) {
      // 三つぞろい（街の 絵と 同じ）：上着の 前の あき（V）から ベスト（@）。えりの 線（l）
      for (let y = top; y < top + 12; y++) {
        const L = 8 + Math.floor((y - top) / 2);
        for (let x = L; x <= 14; x++) if (g[y]?.[x] === 't') g[y][x] = '@';
        set(L - 1, y, 'l');
      }
    }
    if (look.neckScarf) {
      // せいふくの スカーフ（街の 絵と 同じ）：首に まいて 前で むすび、はしが 2本 たれる
      ['......rrrrr', '.......rrrr', '.........rr', '.......rr..', '.......rr..', '......rr...'].forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch === 'r') set(4 + dx, top + dy, 'r'); }));
    }
    if (look.pearl) {
      // パールの ネックレス（街の 絵と 同じ U の 形）：白い 玉を 1つおきに
      for (const [x, y] of [[7, 0], [8, 2], [9, 4], [11, 5], [13, 6]]) set(x, top + y, 'P');
    }
    if (look.dog) {
      // 小さい 犬を だっこ（街の 絵と 同じ）：むねの 前に 犬の 顔（たれ耳 &）、その 下で ひじから 先を 内がわへ まげた 両手が ささえる
      const D = [
        '..........$$$$$',
        '........$$$$$$$',
        '......&&$$$$$$$',
        '.....&&&&$$$$$$',
        '.....&&&&$$$$$$',
        '.....&&&&$oo$$$',
        '.....&&&&$oo$$$',
        '......&&&$$$$$$',
        '.......&$$$$$$o',
        '........$$$$$$$',
        '..tttttssss$$$$',
        '..tttttssss$$$$',
        '..tttttssss$$$$',
      ];
      const dy0 = top + 3;
      // ひじから 下の 腕と 手を けす（腕と 体の さかいの 線は 体の 色に）
      for (let y = dy0 + 10; y < g.length; y++) {
        if (g[y].includes('B') || g[y].includes('K') || g[y].includes('L') || g[y].includes('f')) break;
        for (let x = 0; x <= 4; x++) if ('tso'.includes(g[y][x])) g[y][x] = '.';
        if (g[y][5] === 'o' || g[y][5] === 's') g[y][5] = 't';
      }
      D.forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.' && g[dy0 + dy]?.[dx] !== undefined) g[dy0 + dy][dx] = ch; }));
    }
  }
  if (!child) costume(g, look, top, pose);
  if (shortTop(look)) {
    // セーラー服：上の 服は 腰まで（スカートを 5段 上から）、スカートは ひざの 下まで（足の 上 3段も スカート）
    const sk = g.findIndex((r) => r.includes('K'));
    for (let y = sk - 5; y < sk; y++) for (let x = 6; x <= 14; x++) if (g[y][x] === 't') g[y][x] = 'K';
    const last = g.findLastIndex((r) => r.includes('K'));
    if (g[last + 3]?.includes('L')) for (let y = last + 1; y <= last + 3; y++) g[y] = [...g[last]]; // 立つ ときだけ

  }
  return g.map((r) => r.join(''));
}

// コスプレ・メイドの 服（街の 絵と 同じ もの を 細かく）。g は 体の 左半分（まん中は 14 列）
function costume(g, look, top, pose) {
  const set = (x, y, ch) => { if (g[y] && g[y][x] !== undefined && g[y][x] !== '.') g[y][x] = ch; };
  const put = (x, y, ch) => { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; };
  const H = g.length;
  const skirtTop = g.findIndex((r) => r.includes('K') || r.includes('B'));
  const hand = g.findIndex((r, i) => i > 2 && /^\.*s+\.?o/.test(r.join('')));
  if (look.puff && !look.back) {
    // パフスリーブ：かたの そでが まるく ふくらむ。その 下に そで口（>）、ひじから 先は 肌
    ['....t', '..ttt', '.tttt', '.tttt', '.tttt', '..ttt', '..>>>'].forEach((r, dy) => [...r].forEach((ch, x) => { if (ch !== '.') put(x, top + 2 + dy, ch); }));
    for (let y = top + 9; y < H && y < (hand < 0 ? H : hand); y++) for (let x = 0; x < 5; x++) if (g[y][x] === 't') g[y][x] = 's';
  }
  if (look.cape) {
    // マント：せなかから うでの 外がわに たれて、ひざの 下まで（見えるのは うら地 ）。うしろ姿は せなか ぜんぶ
    const end = Math.min(H - 1, skirtTop < 0 ? H - 1 : skirtTop + Math.round((H - skirtTop) * 0.7));
    for (let y = top + 2; y < end; y++) {
      if (look.back) { for (let x = 0; x < 15; x++) if ('ts'.includes(g[y][x]) || (g[y][x] === 'o' && y < (hand < 0 ? H : hand))) g[y][x] = '('; }
      const first = g[y].findIndex((ch) => ch !== '.');
      const stop = first < 0 ? 15 : first;
      for (let x = Math.max(0, y < top + 4 ? 2 : 0); x < stop; x++) g[y][x] = x === 0 || y < top + 4 ? '(' : ')';
    }
  }
  // パニエの スカート（メイド・まほう少女）
  const stand = pose !== 'crouch' && pose !== 'backSit';
  const fr = g.findIndex((r) => r.includes('<')); // ペチコートの レースの 行
  // こしは 少し 高め（体の 上から 6わり）：そこから すそへ 向かって ふんわり ひろがる（高すぎると 太って 見えた）。うでは スカートの 前に たれる
  const waistY = stand && fr > 0 ? top + 16 : (hand < 0 ? skirtTop : hand) - 2;
  const skirtW = (y) => {
    const t = (y - waistY) / (fr - waistY);
    return Math.min(15, 9 + Math.round(6 * Math.pow(t, 0.8))) - (y >= fr - 1 ? 1 : 0); // こしは 細く、すそへ 向かって ふんわり ひろがる
  };
  if (look.flare && !look.back && stand && fr > 0) {
    for (let y = waistY; y < fr; y++) {
      const w = skirtW(y);
      for (let x = 0; x < 15; x++) {
        const arm = x <= 5 && 'so>'.includes(g[y][x]) && y < (hand < 0 ? skirtTop : hand) + 3;
        if (arm) continue;
        g[y][x] = x >= 15 - w ? 'K' : '.';
      }
      for (let x = 0; x < 4; x++) if (g[y][x] === 'K' && g[y][x + 1] === 's') g[y][x] = 'o'; // うでの ふち
    }
    for (let x = 0; x < 15; x++) g[fr][x] = x >= 15 - (skirtW(fr - 1)) ? '<' : '.';
  }
  if (look.back) return;
  if (look.maidApron) {
    // メイド服（秋葉原の メイドさんの 写真から。街の 絵と 同じ デザイン）：
    // 白い 丸えりと むなもとの リボン（{）・かたひもに そった 細い フリル・フリルで ふちどった むねあて・
    // こしは 服の 色・スカートより せまい まえかけ（すそは フリル）。左半分（まん中は 14 列）
    const paint = (rows, y0) => rows.forEach((r, dy) => [...r].forEach((ch, x) => { if (ch !== '.') set(x, y0 + dy, ch === 'D' ? 't' : ch); }));
    paint([
      '.........AAAAA{',
      '........AAAAAA{',
      '........AAAA{{{',
      '.........AA{{{{',
      '...........{{..',
      '...........{{..',
    ], top);
    {
      // かたの フリル（ひもに そって 細く）から ひも、フリルで ふちどった まるい むねあて（体より せまく、こしの 帯まで）
      paint([
        '.......AA',
        '......AAA',
        '......A.A',
        '.......AA',
        '........AA.....',
        '........AAAAAAA',
        ...Array(Math.max(0, waistY - top - 10)).fill(0).map((_, i) => (i % 2 ? '..........AAAAA' : '.........AAAAAA')),
        '...........AAAA',
      ], top + 3);
    }
    // こしの 帯と まえかけ（スカートより ずっと せまく、少し ひろがる。すそは まるく、フリルの でこぼこ）
    // こしは 服の 色の まま（むねあてと まえかけの あいだで 白が つながらない。白い 1本の 柱に 見えて 強そうだった）
    if (!(stand && fr > 0)) for (let y = waistY; y < waistY + 2; y++) for (let x = 6; x <= 14; x++) set(x, y, 'A');
    if (stand && fr > 0) {
      const end = fr - 2;
      for (let y = waistY + 3; y < end; y++) {
        const t = (y - waistY) / (end - waistY);
        const w = Math.min(skirtW(y) - 3, 6 + Math.round(3 * Math.sqrt(t))) - (end - y <= 1 ? 1 : 0);
        for (let x = 15 - w; x <= 14; x++) if (g[y][x] === 'K') g[y][x] = 'A';
      }
      const w = Math.min(skirtW(end) - 3, 9);
      for (let x = 15 - w; x <= 14; x++) if (g[end][x] === 'K' && (x - (15 - w)) % 4 < 2) g[end][x] = 'A'; // すその フリル
    } else if (skirtTop >= 0) for (let y = skirtTop; y < H; y++) for (let x = 8; x <= 14; x++) if (g[y][x] === 'K') g[y][x] = 'A';
  }
  if (look.armor) {
    // 銀の よろい：かたあて（:）・むねの もりあがり・板の さかい（;）・こしの ベルト（_）と 金の バックル（|）・ひざあて
    for (let y = top + 1; y < top + 7; y++) for (let x = 3; x <= 9; x++) if (g[y][x] === 't') g[y][x] = ':';
    for (let y = top + 8; y < top + 14; y++) for (let x = 12; x <= 14; x++) set(x, y, ':');
    for (let x = 6; x <= 14; x++) set(x, top + 16, ';');
    const belt = (hand < 0 ? skirtTop : hand) - 1;
    for (let y = belt; y < belt + 3; y++) for (let x = 6; x <= 14; x++) set(x, y, x >= 12 ? '|' : '_');
    if (pose !== 'crouch' && pose !== 'backSit' && skirtTop >= 0) {
      const ky = skirtTop + Math.round((H - skirtTop) / 3);
      for (let y = ky; y < ky + 3; y++) for (let x = 6; x <= 13; x++) if ('Bf'.includes(g[y]?.[x])) g[y][x] = ':';
    }
  }
}

// きもの：がら（花 y）・前の 合わせの 線（向かって左。おびの 下）・たもと（ひじから下の そでを 外へ 1ドット）
function kimonoBody(g, BX, back, step = 10, per = 8) {
  const H = g.length;
  let obiEnd = -1;
  for (let y = 0; y < H; y++) if (g[y].includes('x')) obiEnd = y;
  const obiTop = g.findIndex((r) => r.includes('x'));
  for (let y = 0; y < H; y++) for (let x = 0; x < g[y].length; x++) {
    const row = Math.floor(y / per);
    if (y % per !== 4 || (x + (row % 2) * Math.floor(step / 2)) % step !== 3) continue;
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) if (g[y + dy]?.[x + dx] === 't') g[y + dy][x + dx] = dx || dy ? 'y' : 'x';
  }
  // 上前の はし（褄）：おびの 下を 体の 横の 近く（はばの 15% くらい 内がわ）に まっすぐ。色は うすく
  const sx = BX + 8;
  const paint = (x, y) => { if (g[y]?.[x] === 't' || g[y]?.[x] === 'y') g[y][x] = 'd'; };
  if (!back && obiEnd > 0) {
    if (KIMONO_SEAM.collar === 'v') {
      // きものの えり（左右 そろった V）：首の そばに 白い 半えり、その 外に きものの えり（O）。まん中で 合わさって V の 先に なる
      const top = g.findIndex((r) => r[BX + 10] === 't');
      const c0 = BX + 14, c1 = BX + 15;
      const set = (xx, y, ch) => { if (g[y]?.[xx] !== undefined && g[y][xx] !== '.' && g[y][xx] !== 'o') g[y][xx] = ch; };
      for (let y = top; y < obiTop; y++) {
        const off = (KIMONO_SEAM.open ?? 4) - Math.floor((y - top) / 2); // V の 内がわ（肌）の 半はば。open は 首もとの あき
        const xl = c0 - off, xr = c1 + off;
        for (let xx = xl + 1; xx < xr; xx++) set(xx, y, 's');
        for (const [a, b] of [[xl, -1], [xr, 1]]) { set(a, y, 'W'); set(a + b, y, 'W'); set(a + 2 * b, y, 'O'); set(a + 3 * b, y, 'O'); }
        if (off < -1) break; // 白い えりが まん中で 合わさったら おわり
      }
    }
    for (let y = obiEnd + 1; y < H; y++) paint(sx, y);
  }
  // たもと：腕の 外がわ（ひじから 手の 上まで）
  if (obiEnd < 0) return;
  for (let y = obiEnd - 4; y <= obiEnd + 8; y++) {
    const r = g[y];
    if (!r) continue;
    const L = r.findIndex((c) => c !== '.');
    const Rr = r.length - 1 - [...r].reverse().findIndex((c) => c !== '.');
    if (L > 0 && r[L] === 't') r[L - 1] = 't';
    if (Rr < r.length - 1 && r[Rr] === 't') r[Rr + 1] = 't';
  }
}

// アロハの がら（左右対称にしない。上の服 t のところに 花 F・まん中 j・葉っぱ V）
export function alohaPrint(g, step = 9) {
  const H = g.length;
  for (let y = 0; y < H; y++) for (let x = 0; x < (g[y]?.length ?? 0); x++) {
    const row = Math.floor(y / 7);
    if (y % 7 !== 3 || (x + (row % 2) * Math.floor(step / 2)) % step !== 2) continue;
    const put = (dx, dy, ch) => { if (g[y + dy]?.[x + dx] === 't') g[y + dy][x + dx] = ch; };
    if (g[y][x] !== 't') continue;
    put(0, 0, 'j');
    put(-1, 0, 'F'); put(1, 0, 'F'); put(0, -1, 'F'); put(0, 1, 'F');
    put(2, 1, 'V'); put(3, 1, 'V'); put(2, 2, 'V');
  }
}

// ねこの シャツ：むねの まん中に ねこの顔を 1匹 ドーンと（c：顔  o：目  p：鼻）。はば 12（体の まん中に そろう 偶数）
// 目は 街の 小さい 絵と 同じ 黒い 点（大きい 絵は 2×2）。にっこり目や たての 黒目には しない
const CAT_FACE = [
  'c..........c',
  'cc........cc',
  'ccc......ccc',
  'cccccccccccc',
  'cccccccccccc',
  'ccooccccoocc',
  'ccooccccoocc',
  'cccccccccccc',
  'cccccppccccc',
  '.cccccccccc.',
  '..cccccccc..',
];
export function catFace(g, cx, y0) {
  CAT_FACE.forEach((r, dy) => [...r].forEach((ch, dx) => {
    const x = cx - 6 + dx;
    if (ch !== '.' && g[y0 + dy]?.[x] && g[y0 + dy][x] !== '.') g[y0 + dy][x] = ch;
  }));
}

function bodyRows(look, pose) {
  const child = !!look.child;
  let half;
  if (pose === 'backSit') {
    half = child ? BACK_SIT_CHILD : BACK_SIT_ADULT;
    if (look.garment === 'skirt') half = half.map((r) => r.replace(/B/g, 'K'));
    if (look.garment === 'kimono') half = half.map((r) => r.replace(/B/g, 't'));
  } else if (pose === 'crouch') {
    if (child) half = CROUCH_CHILD;
    else if (look.garment === 'skirt') half = CROUCH_ADULT.map((r) => r.replace(/B/g, 'K'));
    else if (look.garment === 'kimono') half = CROUCH_ADULT.map((r) => r.replace(/B/g, 't'));
    else half = CROUCH_ADULT;
  } else if (child) {
    half = BODY_CHILD_TALL[ST.childTall] ?? BODY_CHILD;
    // 長ズボンの 子は 足の 外がわを こしと そろえる（細く すると こしだけ ふくらんで おしりが 目立つ）
    if (look.garment === 'pants') half = half.map((r) => r.replace(/^\.{8}(L{4}|S{4})/, (m, p) => '.......' + p[0] + p));
  } else if (ST.tall) {
    const h = AH();
    const low = look.garment === 'kimono' ? kimonoTall(h) : look.garment === 'skirt' ? (look.tightSkirt ? tightTall(h) : look.flare ? flareTall(h) : skirtTall(h)) : pantsTall(h);
    half = [...bodyAdultTall(h), ...low];
  }
  else half = [...BODY_ADULT, ...(look.garment === 'skirt' ? SKIRT : PANTS)];
  if (look.socks && !child && look.garment === 'skirt') {
    // くつした（足の 下 3段。街の 絵と 同じ）
    let n = 0;
    for (let i = half.length - 1; i >= 0 && n < 3; i--) if (half[i].includes('L')) { half = half.map((r, j) => (j === i ? r.replace(/L/g, 'S') : r)); n++; }
  }
  if (ST.slim) half = slim(half, child);
  if (ST.chibi) half = squash(half);
  // 手の行（腕の先の 肌。半そでで 腕が 肌に なる 前に さがす）
  const hand = half.findIndex((r, i) => i > 2 && /^\.*s+\.?o/.test(r));
  return Object.assign(mirror(decorate(half, look, child, pose)), { hand });
}

// 顔（目・ほっぺ・口・メガネ・口ひげ）。x, y は頭の左上
function drawFace(g, x0, y0, look, happy) {
  const P = (x, y, ch) => { if (g[y0 + y]) g[y0 + y][x0 + x] = ch; };
  if (happy) {
    for (const [x, y] of [[7, 16], [8, 15], [9, 15], [10, 16], [15, 16], [16, 15], [17, 15], [18, 16]]) P(x, y, 'o');
  } else if (ST.eyes === 'moe') {
    // 大きい目：ひとみは 色、左上に 大きい光・右下に 小さい光
    const EYE = ['.oo.', 'oEIo', 'oIIo', 'oJEo', '.oo.'];
    for (const ex of [7, 15]) EYE.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') P(ex + x, 13 + y, ch); }));
    if (ST.lash && isFemale(look)) {
      // まつげ：目の上を 太く、外がわへ はねる
      for (const x of [7, 8, 9, 10, 15, 16, 17, 18]) P(x, 13, 'o');
      P(6, 13, 'o'); P(5, 12, 'o'); P(19, 13, 'o'); P(20, 12, 'o');
    }
  } else {
    // 目の 形（look.eyes。街の 絵と 同じ EYE_SHAPES）：右の 目は 左右 はんてん。光は 左上
    const sh = EYE_SHAPES[look.eyes ?? 'dot'];
    for (const ex of [8, 16]) {
      for (const [dx, dy] of sh.big) P(ex + (ex === 16 ? 1 - dx : dx), 14 + dy, 'o');
      if (sh.hi) P(ex, 14, 'E');
      if (isFemale(look) && !look.glasses && (look.eyes ?? 'dot') === 'dot') for (const [dx, dy] of LASH) P(ex + (ex === 16 ? 1 - dx : dx), 14 + dy, 'o');
    }
  }
  if (ST.eyes === 'moe') {
    for (const x of [4, 5, 6, 19, 20, 21]) P(x, 18, 'k'); // ほっぺ（よこに 長く）
    for (const [x, y] of [[12, 19], [13, 19]]) P(x, y, 'm'); // 小さい口
  } else {
    if (!look.doll) for (const x of [5, 6, 19, 20]) P(x, 18, 'k');
    for (const [x, y] of [[11, 19], [12, 20], [13, 20], [14, 19]]) P(x, y, 'm');
  }
  if (look.mustache) {
    for (let x = 9; x <= 16; x++) P(x, 18, 'M');
    for (const x of [8, 9, 10, 15, 16, 17]) P(x, 19, 'M');
  }
  if (look.glasses) {
    const moe = ST.eyes === 'moe' && !happy;
    for (const fx of [6, 14]) {
      for (let x = fx + 1; x <= fx + 4; x++) { P(x, moe ? 12 : 13, 'G'); P(x, moe ? 18 : 17, 'G'); }
      for (let y = moe ? 13 : 14; y <= (moe ? 17 : 16); y++) { P(fx, y, 'G'); P(fx + 5, y, 'G'); }
    }
    if (look.sunglasses) {
      // サングラス：レンズを 黒く ぬる（左上に 小さい 光）
      for (const fx of [6, 14]) {
        for (let y = moe ? 13 : 14; y <= (moe ? 17 : 16); y++) for (let x = fx + 1; x <= fx + 4; x++) P(x, y, 'G');
        P(fx + 1, moe ? 13 : 14, 'E');
      }
    }
    P(12, 14, 'G'); P(13, 14, 'G');
    for (const x of [3, 4, 5, 20, 21, 22]) P(x, 14, 'G');
  }
}

// 人を描く。pose：'stand' | 'crouch'
// opts.petArm：うしろ姿で 向かって左の 腕を 描かない（ゲームで なでる ために のばす 腕は 画面の ほうで 描く）。ふだんは 両うでを 体の 横に たらす
// ネクタイの はちまき（よっぱらい）：むすび目は 頭の よこ。たらす はしは ねもとが 細く、下へ 広がって 先が とがる（ネクタイの 形）。
// T は ななめの しま。前は 向かって 右・うしろは 左
const HEAD_TIE_ROWS = [
  '.ooo.....',
  'oDDDo....',
  'oDTDo....',
  'oDDDDo...',
  '.ooDDo...',
  '...oDo...',
  '...oDo...',
  '...oDDo..',
  '...oTDo..',
  '...oDTDo.',
  '...oDDTo.',
  '...oDDDo.',
  '...oTDDo.',
  '....oDo..',
  '.....o...',
];
function headTie(g, put, HX, TOP, back) {
  for (let y = TOP + 7; y <= TOP + 8; y++) g[y].forEach((ch, x) => { if (ch === 'D' && (x + y) % 4 === 0) g[y][x] = 'T'; });
  if (back) put(HEAD_TIE_ROWS.map((r) => [...r].reverse().join('')), HX - 4, TOP + 5);
  else put(HEAD_TIE_ROWS, HX + 21, TOP + 5);
}

// たんぜん（ゆかたの 上に はおる わた入れ。8）：おびの 下 4段まで。前は あけて、えり（0）2本の あいだに ゆかたと おび。うしろは ぜんぶ たんぜん
const ROBE = 'tdOyxiQW';
function tanzenOver(g, BX, y0, back) {
  let obiEnd = -1;
  for (let y = y0; y < g.length; y++) if (g[y].filter((ch) => ch === 'x').length >= 6) obiEnd = y; // おびの 行（がらの 花の まん中の x は 数が 少ない）
  const hem = obiEnd < 0 ? y0 + 20 : obiEnd + 5;
  for (let y = y0; y < hem && y < g.length; y++) for (let x = BX; x < BX + 30; x++) {
    if (!ROBE.includes(g[y][x])) continue;
    const c = x - BX; // 0..29（まん中は 14 と 15 の あいだ）
    if (!back && c >= 12 && c <= 17) continue; // 前の あいだ：ゆかたと おびが 見える
    g[y][x] = !back && (c === 11 || c === 18) ? '0' : '8';
  }
}

// 夏の したく（なでなでの 絵・アップの うしろ姿で 同じ）。d：1ドットの 大きさ
//   shorts：大人の 半ズボン（ズボンの B の 上 4わり だけ のこし、下は 少し 細い 肌の 足 L）
//   ukiwa：こしの うきわ（+。白い しま =）  sanshin：三線（前だけ。胴の わく #・皮 %、さおは 右上へ）
function summerOver(g, look, back, d) {
  if (!look.shorts && !look.ukiwa && !look.sanshin) return;
  const ys = [];
  for (let y = 0; y < g.length; y++) if (g[y].includes('B')) ys.push(y);
  if (!ys.length) return;
  const hip = ys[0];
  if (look.shorts) {
    const knee = hip + Math.round((ys.at(-1) - hip + 1) * 0.4);
    for (let y = knee; y < g.length; y++) {
      const r = g[y];
      for (let x = 0; x < r.length; x++) {
        if (r[x] !== 'B') continue;
        let e = x; while (r[e + 1] === 'B') e++;
        for (let xx = x; xx <= e; xx++) r[xx] = xx < x + d || xx > e - d ? '.' : 'L';
        x = e;
      }
    }
  }
  const row = g[hip];
  const x0 = row.findIndex((ch) => ch !== '.');
  let x1 = row.length - 1;
  while (x1 > 0 && row[x1] === '.') x1--;
  const cx = (x0 + x1) / 2;
  if (look.sanshin && !back) {
    // 胴（わく #・皮 %）は 向かって 左の こし、さお（太さ 2）は 右上へ かたの 上まで、先は 少し うしろへ まがる
    const bw = 9 * d, bh = 8 * d, bx = Math.max(0, x0 - 2 * d), by = hip - 6 * d;
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) g[y][x] = x < bx + d || x >= bx + bw - d || y < by + d || y >= by + bh - d ? '#' : '%';
    // さおは ゆるい ななめ（右へ 2・上へ 1）で、体の 右はしより 外まで 出す
    const n = Math.min(Math.ceil((x1 + 5 * d - bx - bw) / (2 * d)), Math.floor((g[0].length - 1 - bx - bw) / (2 * d)));
    for (let i = 0; i < n; i++) for (let yy = 0; yy < 2 * d; yy++) for (let xx = 0; xx < 3 * d; xx++) {
      const y = by + d - (i + 1) * d + yy, x = bx + bw - d + 2 * i * d + xx;
      if (g[y] && x < g[y].length) g[y][x] = '#';
    }
    const tx = Math.min(g[0].length - 2 * d, bx + bw - d + 2 * (n - 1) * d + d), ty = by + d - n * d;
    for (let yy = -3 * d; yy < 0; yy++) for (let xx = 0; xx < 2 * d; xx++) if (g[ty + yy] && tx + xx < g[0].length) g[ty + yy][tx + xx] = '#';
  }
  if (look.ukiwa) {
    for (let y = hip - 2 * d; y < hip + 2 * d; y++) for (let x = x0 - 2 * d; x <= x1 + 2 * d; x++) {
      if (x < 0 || x >= g[y].length) continue;
      g[y][x] = Math.floor((x - x0 + 2 * d) / (3 * d)) % 3 === 1 ? '=' : '+';
    }
  }
}

export function makePortrait(look, pose = 'stand', opts = {}) {
  // pose：'stand'（立ち）| 'crouch'（正座でなでる）| 'standPet'（立ったまま なでる。腰の悪いおばあちゃん）
  //       'backSit'（うしろ姿で正座してなでる）| 'backStand'（うしろ姿で立ってなでる）
  const back = pose === 'backSit' || pose === 'backStand';
  const happy = pose !== 'stand';
  // うしろ姿：ネクタイ・エプロンの前は見えない
  const bodyLook = back ? { ...look, back: true, tie: null, garment: look.garment === 'apron' || look.garment === 'longApron' ? 'coat' : look.garment } : look;
  const body = bodyRows(bodyLook, pose === 'standPet' || pose === 'backStand' ? 'stand' : pose);
  const TOP = 9; // 帽子・おだんごの分
  const W = 34;
  const BX = 2; // 体の左はし
  const HX = BX + 2; // 頭の左はし
  const stand = look.doll && !back && pose === 'stand'; // マネキンの 台座（街の 絵と 同じ）
  const H = TOP + HEAD_H + body.length + 1 + (stand ? 2 : 0);
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const put = (rows, x0, y0) => rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch !== '.' && g[y0 + y] && x0 + x >= 0 && x0 + x < W) g[y0 + y][x0 + x] = ch;
  }));

  if (!back && look.longHair) put(longBackRows(hairShape(look)), HX - 1, TOP);
  if (!back && look.ponytail) put(BACK.ponytail.rows, HX + BACK.ponytail.x, TOP + BACK.ponytail.y);
  put(body, BX, TOP + HEAD_H - 1);
  if (look.muffler && !back) {
    // マフラーの はしを 1本、向かって 右の むねに たらす（うしろ姿には たれない）
    const y0 = TOP + HEAD_H - 1 + (look.child ? 2 : 3);
    for (let y = y0; y < y0 + 8; y++) { g[y][BX + 17] = 'o'; g[y][BX + 18] = '1'; g[y][BX + 19] = '1'; g[y][BX + 20] = 'o'; }
    g[y0 + 8][BX + 18] = 'o'; g[y0 + 8][BX + 19] = 'o';
  }
  if (look.aloha) alohaPrint(g);
  if (look.garment === 'kimono') kimonoBody(g, BX, back);
  if (look.tanzen) tanzenOver(g, BX, TOP + HEAD_H - 1, back);
  if (look.towel && !back) {
    // タオル（向かって 右の 手に さげる）
    const hy = TOP + HEAD_H - 1 + body.hand;
    for (let y = hy + 1; y < hy + 9 && y < H - 1; y++) for (const x of [BX + 26, BX + 27, BX + 28]) g[y][x] = '9';
  }
  summerOver(g, look, back, 1);
  if (look.backpack && !back) {
    // リュック（街の 絵と 同じ）：かたの ベルト 2本は 首の よこから むねを 下り、あばらの 下で 細い ひもに なって わきの 下へ
    const y0 = TOP + HEAD_H - 1;
    const set = (x, y) => { if (g[y]?.[x] && !'.o'.includes(g[y][x])) g[y][x] = 'U'; };
    const sy = y0 + Math.round(body.hand * 0.65); // ベルトの 下の はし（街の 絵と 同じ わりあい：体の 上から 6わりくらい）
    for (let y = y0; y < sy; y++) for (const sx of [BX + 8, BX + 9, BX + 10, BX + 19, BX + 20, BX + 21]) set(sx, y); // かたの ベルト（3ドット）
    for (let i = 0; i < 4; i++) for (const k of [0, 1]) { set(BX + 8 - i + k, sy + i); set(BX + 21 + i - k, sy + i); } // 下の ひも（2ドット）
  }
  if (look.camera && !back) {
    // 首から さげた カメラ（ひもは かたから、カメラは むねの まん中）
    const y0 = TOP + HEAD_H - 1, cx = BX + 15, CY = 11; // CY：カメラの 上の 行（首から 下へ）
    // ひもは かたから カメラの 左右の はし（cx-5・cx+4）まで つなぐ
    for (let i = 0; i <= CY; i++) { const k = Math.min(3, Math.floor((i * 3) / (CY - 1))); for (const sx of [cx - 8 + k, cx + 7 - k]) if (g[y0 + i]?.[sx] && !'.U'.includes(g[y0 + i][sx])) g[y0 + i][sx] = '#'; } // リュックの ベルトの ところは ベルトを 見せる
    ['..####....', '##########', '#!!!###!!#', '#!!#??#!!#', '#!!#??#!!#', '#!!!###!!#', '##########'].forEach((r, dy) => [...r].forEach((ch, dx) => { const yy = y0 + CY + dy, xx = cx - 5 + dx; if (ch !== '.' && g[yy]?.[xx] !== undefined) g[yy][xx] = ch; }));
  }
  if (look.catShirt && !back) catFace(g, BX + 15, TOP + HEAD_H - 1 + (look.child ? 4 : 6));
  const handRow = body.hand + 1; // 手の行（体の上から）
  if (pose !== 'stand' && opts.petArm) {
    // 向かって左の腕（と手）を消して、体のはしにする（なでる 腕は ゲームの 画面で 描く）
    const y0 = TOP + HEAD_H - 1;
    const armEnd = look.child ? 7 : 5; // 腕と体のさかいの線の列
    const last = handRow + 3;
    for (let y = y0 + 2; y < y0 + last; y++) for (let x = BX; x <= BX + armEnd; x++) {
      if (!'tso'.includes(g[y][x])) continue;
      g[y][x] = x === BX + armEnd && g[y][x + 1] !== '.' && g[y][x + 1] !== 'o' ? g[y][x + 1] : '.';
    }
  }
  if (back && !look.child) {
    // うしろ姿：腕と 体の さかいの 線は わきの 下から（肩から 線が あると 腕が ちぎれそうに 見える）
    for (const col of [BX + 5, BX + 24]) {
      const y1 = g.findIndex((r, y) => y > TOP + HEAD_H && r[col] === 'o');
      for (let y = y1; y1 >= 0 && y < y1 + ARM_LINE.rows; y++) if (g[y][col] === 'o') g[y][col] = g[y][col === BX + 5 ? col + 1 : col - 1];
    }
  }
  if (back) {
    // うしろ姿の頭：髪でおおわれ、耳だけ肌（首のうしろは体の首の行）
    put(HEAD.map((r) => r.replace(/s/g, 'h')), HX, TOP);
    for (const ex of [1, HEAD_W - 2]) for (let y = 13; y <= 16; y++) if (!look.longHair) g[TOP + y][HX + ex] = 's';
    if (look.longHair) { put(mirror(Array(12).fill('...hhhhhhhhhh')), HX, TOP + 17); put(longBackRows(hairShape(look)), HX - 1, TOP); } // 肩までの髪
    if (look.twinTails) putTwin(put, HX, TOP + 12);
    // ポニーテール：前の 絵と 同じ 高さ（頭の 上から 3段め）で 結んで（髪どめ Z）、頭の うしろを 通って 首まで たれる（ふちの 線で 頭の 髪と 分ける）
    if (look.ponytail) put(mirror(['..........ZZZ', '..........ZZZ', ...Array(16).fill('..........ohh'), '...........oh', '...........oo']), HX, TOP + 2);
    if (look.bun) put(OVER.bun.rows, HX, TOP + OVER.bun.y);
    if (look.bun && look.garment === 'kimono') put(['xx', 'xx'], HX + 16, TOP - 3); // かんざし（街の 絵と 同じ 所）
    if (look.hat === 'cap') put(OVER.cap.rows.slice(0, 8), HX, TOP);
    else if (look.hat) put(OVER[look.hat].rows, HX, TOP + OVER[look.hat].y);
    if (look.catEars) put(OVER.catEars.rows, HX, TOP + OVER.catEars.y);
    if (look.bow) put(OVER.bow.rows, HX, TOP + OVER.bow.y);
    if (look.goggles) put(mirror(['..ooooooooooo', '..ooooooooooo']), HX, TOP + OVER.goggles.y + 2); // うしろは ゴーグルの ベルト
    if (look.hat === 'kerchief') put(OVER.kerchiefTail.rows, HX, TOP + OVER.kerchiefTail.y);
    if (look.hat === 'earflap') for (let y = TOP + 8; y < TOP + HEAD_H; y++) for (let x = HX; x < HX + HEAD_W; x++) if (g[y][x] === 'h') g[y][x] = 'C'; // 耳あての 帽子は うしろ頭も おおう
    if (look.headTie) headTie(g, put, HX, TOP, true);
  } else {
    put(HEAD, HX, TOP);
    if (look.longHair) put(longFrontRows(hairShape(look)), HX, TOP + OVER.longFront.y);
    if (look.twinTails) putTwin(put, HX, TOP + 12);
    if (look.bun) put(OVER.bun.rows, HX, TOP + OVER.bun.y);
    if (look.bun && look.garment === 'kimono') put(['xx', 'xx'], HX + 16, TOP - 3); // かんざし（街の 絵と 同じ 所）
    if (look.hat) put(OVER[look.hat].rows, HX, TOP + OVER[look.hat].y);
    if (look.catEars) put(OVER.catEars.rows, HX, TOP + OVER.catEars.y);
    if (look.bow) put(OVER.bow.rows, HX, TOP + OVER.bow.y);
    if (look.goggles) put(OVER.goggles.rows, HX, TOP + OVER.goggles.y);
    if (look.headTie) headTie(g, put, HX, TOP, false);
    drawFace(g, HX, TOP, look, happy);
  }
  if (ST.shine && !look.hat) {
    // 髪の 光の輪（頭の上の方に 明るい線）
    const ring = [[6, 4], [7, 3], [8, 3], [9, 3], [16, 3], [17, 3], [18, 3], [19, 4]];
    for (const [x, y] of ring) if (g[TOP + y]?.[HX + x] === 'h') g[TOP + y][HX + x] = 'H';
  }

  if (stand) {
    // 足の 下に まるい 台（くつの はばより 左右 2ドット ひろい・2段）と 支えの 棒
    const fy = TOP + HEAD_H - 1 + body.length - 1;
    const xs = g[fy].map((ch, x) => (ch !== '.' ? x : -1)).filter((x) => x >= 0);
    for (const y of [fy + 1, fy + 2]) for (let x = xs[0] - 2; x <= xs[xs.length - 1] + 2; x++) g[y][x] = '~';
    // 支えの 棒（スカートの 人だけ。足の あいだの まん中を 上へ。ズボンの 人は 足の うしろで 見えない）
    const mid = BX + 15;
    if (look.garment === 'skirt') for (const x of [mid - 2, mid - 1, mid, mid + 1]) for (let y = fy; y > TOP && g[y][x] === '.'; y--) g[y][x] = '~';
  }

  // 杖（向かって右の手に）
  if (look.cane) {
    const cx = BX + 29;
    const handY = TOP + HEAD_H - 1 + handRow;
    for (let y = handY - 1; y < H - 1; y++) g[y][cx] = 'X';
    g[handY - 2][cx - 1] = 'X'; g[handY - 2][cx - 2] = 'X';
  }
  if (look.wand && !back && pose === 'stand') {
    // まほうの ステッキ（向かって 右の 手で 持つ。街の 絵と 同じ：先の 星は かたより 上）
    // 星は 顔の よこ（街の 絵と 同じ 高さ）。さおは うでの 外がわを 手まで（うでとの あいだは ふちの 線）
    const sx = BX + 28, hy = TOP + HEAD_H - 1 + handRow;
    const ty = TOP + 8;
    for (let y = ty + 4; y <= hy + 2; y++) g[y][sx] = ',';
    ['..*..', '.***.', '*****', '.***.', '.*.*.'].forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.') g[ty + dy][sx - 2 + dx] = '*'; }));
  }

  // まわりに1ドットのふち
  const add = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] && g[y + dy][x + dx] !== '.')) add.push([x, y]);
  }
  for (const [x, y] of add) g[y][x] = 'o';

  // ねこじゃらし（街の 絵と 同じ もの。向かって右の 手に 持つ。ふちなし）。大きさは 現実：人 160cm が 約100ドット → くき 40cm は 25ドット
  if (look.teaser && !back && pose === 'stand') {
    const hx = BX + 26;
    const hy = TOP + HEAD_H - 1 + handRow - 1;
    const feather = look.teaserStyle === 'feather' || look.teaserStyle === 'toy';
    for (let i = 1; i <= 25; i++) { const y = hy - i; if (g[y]) g[y][hx + (i > 18 ? 1 : 0)] = 'u'; }
    const ty = hy - 26;
    const tip = feather
      ? ['ab', 'aab', 'aa.', 'a..'] // はね（2色）
      : ['.v', 'vv', 'vv', 'v.']; // 穂
    tip.forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.' && g[ty - 3 + dy]) g[ty - 3 + dy][hx + 1 + dx] = ch; }));
  }

  // いちばん上のあいている行をけずる
  let top = 0;
  while (top < H && g[top].every((ch) => ch === '.')) top++;

  const pal = {
    o: INK, h: look.hair, s: look.skin, t: look.top, B: look.bottom ?? look.top, f: look.shoes, n: look.tie, W: WHITE,
    A: look.apron ?? look.maidApron, T: look.bandColor && shade(look.bandColor, -0.3), K: look.skirt,
    1: look.muffler, 2: look.goggles, 5: '#f6faff', 4: look.lining ?? '#e8dcc8', 3: look.capColor && shade(look.capColor, -0.2), L: look.legs ?? look.skin, S: look.socks ?? WHITE, C: look.capColor, D: look.bandColor ?? WHITE, Z: look.hairTie ?? '#e07a8a', e: look.happi, 6: look.hanten, 7: look.gloves, 8: look.tanzen, R: shade(look.top, -0.12), 0: look.tanzenCollar ?? TANZEN_COLLAR, 9: look.towel ?? WHITE, g: look.inner ?? '#2a2a30', x: look.obi, i: look.obi && shade(look.obi, -0.25), y: look.kimono,
    E: '#ffffff', k: CHEEK, m: MOUTH, M: look.mustache, G: look.glasses, X: look.cane,
    U: look.backpack, '~': MANNEQUIN_STAND, P: look.pearl, '@': look.vest, $: look.dog, '&': look.dogEar ?? look.dog, // パール・ベスト・だっこした 犬（耳）
    Y: look.ribbonColor ?? '#d84040', N: look.catEars, p: '#f0a0b0',
    q: look.sailor, r: look.scarf, z: look.buttons, c: look.catShirt,
    '^': look.bow, '<': look.flare, '>': look.puff, '{': look.ribbon ?? look.top, '(': look.cape, ')': look.capeIn ?? look.cape,
    ':': shade(look.top, 0.25), ';': shade(look.top, -0.25), _: look.armor, '|': '#e8c040', '*': look.wand, ',': look.wandStick ?? WHITE,
    w: look.blouse, d: shade(look.top, KIMONO_SEAM.shade), O: shade(look.top, KIMONO_SEAM.collarShade ?? -0.18), Q: look.obijime ?? look.top, l: shade(look.top, -0.3), // ブラウス・ジャケットの えり
    F: look.aloha?.flower, j: '#f0d040', V: look.aloha?.leaf,
    '+': look.ukiwa, '=': WHITE, '#': '#2a1d17', '%': look.sanshin, '!': look.camera, '?': '#6a7a9a',
    H: shade(look.hair, 0.35), I: '#4a2c20', J: '#9a6440',
    // ねこじゃらし（色は 街の 絵と 同じ）
    u: look.teaserStyle === 'feather' || look.teaserStyle === 'toy' ? '#b07a48' : '#5a8a3a',
    v: typeof look.teaser === 'string' ? look.teaser : '#a8c060',
    a: typeof look.teaser === 'string' ? look.teaser : '#f07890', b: look.teaser2 ?? WHITE,
  };
  const [c, ctx] = makeCanvas(W, H - top);
  for (let y = top; y < H; y++) for (let x = 0; x < W; x++) {
    const col = pal[g[y][x]];
    if (!col) continue;
    ctx.fillStyle = col;
    ctx.fillRect(x, y - top, 1, 1);
  }
  c.hd = true;
  c.standing = pose !== 'crouch' && pose !== 'backSit';
  // 肩（のばす腕の付け根）と、手の位置（おもちゃ）
  const bodyTop = TOP + HEAD_H - 1 - top;
  c.shoulder = { x: BX + 4, y: bodyTop + 4 };
  c.hand = { x: BX + 3, y: bodyTop + handRow };
  return c;
}

// ---- 大きいうしろ姿（人のなでなで・アップ用）----
// てらまるより ずっと大きい人（本物に近い比率：頭は小さめ、肩はばが広い）。
// 小さい絵を拡大せず、この大きさで形（だ円・四角）から1ドットずつ描く。ベタ塗り・ふち1ドット・左右対称。
// pose：'sit'（正座）| 'stand'（立つ。腰の悪いおばあちゃん）。向かって左の腕は、のばす腕を別に描くので描かない
// うしろ姿の 腕と 体の さかいの 線は わきの 下から：armpit は アップの 肩から 何 R 下か、rows は なでなで（うしろ）の 絵で 肩から 線を 消す 段
export const ARM_LINE = { armpit: 8, rows: 5 };
export function makeBigBack(look, pose = 'sit', scale = 1.4, opts = {}) {
  const k = (look.child ? 0.78 : 1) * scale; // てらまる（4kgもない猫）より ずっと大きく。子どもは小さめ
  const W = Math.ceil(54 * scale);
  const H = Math.ceil(100 * scale);
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const cx = W / 2; // まん中（ドットのさかい）
  const set = (x, y, ch) => { if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = ch; };
  // だ円（ドットの中心が中に入るところを塗る）
  const ell = (ex, ey, rx, ry, ch, yMax = Infinity) => {
    for (let y = Math.floor(ey - ry); y <= Math.ceil(ey + ry); y++) for (let x = Math.floor(ex - rx); x <= Math.ceil(ex + rx); x++) {
      const dx = (x + 0.5 - ex) / rx;
      const dy = (y + 0.5 - ey) / ry;
      if (dx * dx + dy * dy <= 1 && y <= yMax) set(x, y, ch);
    }
  };
  // 左右対称の段（y ごとの半はば）
  const rows = (y0, halfs, ch) => halfs.forEach((hw, i) => { for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) set(x, y0 + i, ch); });

  const R = (v) => Math.round(v * k);
  const TOP = 10; // 帽子・おだんごの分
  const headR = R(ST.bigHead ? 12.5 : 10);
  const headY = TOP + headR + 1; // 頭のまん中
  const neckY = headY + headR - 1;
  const shY = neckY + 3; // 肩の上
  const female = !look.male && (look.garment === 'skirt' || look.garment === 'kimono' || look.longHair || look.ponytail || look.bun || look.twinTails);
  // 大人は なでなで（前・うしろ）の 小さい 絵と 同じ 比（2026-12-13）：u は 小さい 絵の 1ドットが アップで 何ドットか（頭の はば 26 → 2×headR）。
  // 肩の 半はば 12・体（腕の 内がわ）10・腕 2。男女とも 同じ（小さい 絵と 同じ）
  const same = !look.child && ST.slim;
  const u = (2 * headR) / 26;
  const shW = same ? Math.round(12 * u) : R(ST.slim ? (female ? 9.5 : 11.5) : (female ? 11 : 14)); // 肩の半はば
  // 頭身（bigHeads）：4＝前の 形。3.5＝なでなで（前）の 3.5頭身と 同じ 比で 胴と 腰から下を みじかく（子どもは そのまま）
  const short = !look.child && ST.bigHeads === 3.5;
  const TS = short ? 0.88 : 1, LS = short ? 0.78 : 1;
  const torsoH = R(look.child ? 22 : 26 * TS); // 上の 服は 腰の 下まで（前の 絵と 同じ）
  const waistW = same ? Math.round(10 * u) : R(ST.slim ? (female ? 8.5 : 10) : (female ? 9.5 : 12));
  // 腕のはば：なでなで（うしろ）の 小さい 絵と 同じ 比（腕 2ドット：肩の 半はば 12ドット＝6分の1）。
  // 腕は ほとんど 体の 前に あり、うしろから 見えるのは はみ出た 外がわだけ（2026-12-13）。ST.slim が false の ときは 前の 太い 腕
  const armW = same ? shW - waistW : ST.slim ? Math.max(2, Math.round(shW / 6)) : R(female ? 4 : 5);

  // 髪（うしろ）：肩までの髪・ポニーテールは体より先に
  // 下ろした 髪（前の 絵と 同じ 形）：round は 頭の 上から ふくらむ、straight は 頭の はばで まっすぐ
  const shape = look.longHair ? hairShape(look) : null;
  if (shape === 'round') ell(cx, headY, headR + 1, headR + 1.5, 'h');
  // smooth：耳の あたりから なめらかに 広がる（頭の はば → 1まわり 大きく）
  const hairW = (i) => (shape === 'straight' ? headR + 0.5 : shape === 'smooth' ? headR + 0.5 + Math.min(1, i / R(12)) * (R(11) - headR) : R(11));
  if (shape) rows(headY, Array(R(20)).fill(0).map((_, i, a) => (i > a.length - 3 ? hairW(i) - 1 : hairW(i))), 'h');

  // 体
  const torso = [];
  for (let i = 0; i < torsoH; i++) {
    const t = i / torsoH;
    if (same) {
      // 小さい 絵と 同じ なで肩：首の 下から 6・8・10・11 と 広がって 12（1段は 胴の 26分の1）
      const sr = Math.floor(i / (torsoH / 26));
      torso.push(Math.round((sr < 4 ? [6, 8, 10, 11][sr] : 12) * u));
      continue;
    }
    // 肩は丸く（はじめの3段で広がる）、そこから腰へ少しすぼまる
    const hw = i < 3 ? shW - [4, 2, 1][i] : shW - (shW - waistW) * Math.max(0, (t - 0.2) / 0.8);
    torso.push(hw);
  }
  rows(neckY, Array(3).fill(same ? Math.round(3 * u) : R(3)), 's'); // 首のうしろ
  rows(shY, torso, 't');
  if (same && opts.petArm) {
    // なでる 腕（向かって左）は 画面で 描くので、こちらの 体は 腕の 内がわまで（小さい 絵と 同じ）
    for (let y = shY; y < shY + torsoH; y++) for (let x = 0; x < Math.round(cx - waistW); x++) if (g[y][x] === 't') g[y][x] = '.';
  }
  // 向かって右の腕（体の横にたらす）。腕と体のさかいに線
  const armX = Math.round(cx + shW) - armW;
  const armTop = same ? shY + Math.ceil((4 * torsoH) / 26) : shY + 3; // 腕は なで肩が 広がりきった ところから（小さい 絵と 同じ）
  for (let y = armTop; y < shY + torsoH + 2; y++) {
    const bare = shortSleeve(look) && y >= shY + R(9); // 半そで：ひじから先は 肌
    for (let x = armX; x < armX + armW; x++) set(x, y, bare ? 's' : 't');
    if (y >= shY + R(ARM_LINE.armpit)) set(armX - 1, y, 'o'); // さかいの 線は わきの 下から（肩は 体と つながる）
  }
  // 手：腕は ほとんど 体の 前に あるので、うしろから 見えるのは 体から はみ出た 外がわだけ。
  // 手も 半分より 多くは 体に かくれる（腕の 外がわの 1ドットより 外だけ 描く）
  const hand = () => {
    const hx = armX + armW / 2, hy = shY + torsoH + 3, rx = R(1.6), ry = R(2);
    const vis = armX + armW - 1;
    for (let y = Math.floor(hy - ry); y <= Math.ceil(hy + ry); y++) for (let x = vis; x <= Math.ceil(hx + rx); x++) {
      const dx = (x + 0.5 - hx) / rx, dy = (y + 0.5 - hy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      set(x, y, 's');
      if (!opts.petArm) set(W - 1 - x, y, 's');
    }
  };
  hand();
  if (!opts.petArm) {
    // 向かって左の 腕も 同じ 形で（左右 対称。ゲームでは この 腕は なでる ために のばすので 描かない）
    const mx = (x) => W - 1 - x;
    for (let y = armTop; y < shY + torsoH + 2; y++) {
      const bare = shortSleeve(look) && y >= shY + R(9);
      for (let x = armX; x < armX + armW; x++) set(mx(x), y, bare ? 's' : 't');
      if (y >= shY + R(ARM_LINE.armpit)) set(mx(armX - 1), y, 'o');
    }
  }
  const lArmX = Math.round(cx - shW);
  const baseY = shY + torsoH;
  if (pose === 'sit') {
    // 正座（うしろから）：まるいおしりが かかとの上にのる。おしりの下に くつの裏が2つ、つま先を内がわに向けてならぶ
    const sole = 'U';
    ell(cx - R(5), baseY + R(7), R(5), R(2.2), sole);
    ell(cx + R(5), baseY + R(7), R(5), R(2.2), sole);
    const lowW = waistW + R(2);
    rows(baseY - 2, [waistW, waistW + 1, lowW, lowW, lowW, lowW, lowW - 1, lowW - 2, lowW - 4], look.garment === 'skirt' ? 'K' : look.garment === 'kimono' ? 't' : 'B');
  } else {
    // 立つ：スカート（すそが広がる）と足。ズボンの人は 2本の足
    const fl = !!look.flare && !look.child; // パニエの 短い スカート：すそが 上がった ぶん 足が 長い
    const skirtH = R(look.child ? 22 : (fl ? 13 : 18) * LS);
    const LEG = R(14 * LS) + (fl ? R(18 * LS) - R(13 * LS) : 0); // 足の 長さ
    const ly = baseY - 1 + skirtH;
    if (look.garment === 'kimono') {
      // きもの：足首までの まっすぐな すそ（下で 少し すぼまる）。白い たびを そろえて、ぞうり
      const hemY = ly + LEG - R(2);
      const sk = [];
      for (let y = baseY - 1; y < hemY; y++) sk.push(y > hemY - R(4) ? waistW : waistW + 1);
      rows(baseY - 1, sk, 't');
      for (const lx of [cx - R(4), cx + R(0.5)]) {
        for (let y = hemY; y < ly + LEG; y++) for (let x = Math.round(lx); x < Math.round(lx + R(3.5)); x++) set(x, y, 'L');
        ell(lx + R(1.75), ly + LEG + 1, R(2.5), R(1.2), 'f');
      }
    } else if (look.garment === 'skirt') {
      const sail = (!!look.sailor || !!look.shortTop) && !look.child && SAILOR.long;
      const ext = sail ? R(3) : 0; // セーラー服：スカートを ひざの 下まで のばす
      if (sail) {
        // 上の 服は 腰まで：胴の 下 R(5) を スカートに（腕と さかいの 線は そのまま）
        for (let y = baseY - 1 - R(5); y < baseY - 1; y++) for (let x = 0; x < W; x++) if (g[y][x] === 't' && Math.abs(x + 0.5 - cx) <= waistW + 1 && x < armX - 1 && x > cx - (armX - 1 - cx) - 1) g[y][x] = 'K';
      }
      const sk = [];
      const hi = fl ? Math.round(torsoH * 0.35) : 0; // パニエの スカート：こしが 高い（体の 半分から）
      for (let i = 0; i < skirtH + ext + hi; i++) {
        const t = i / (skirtH + ext + hi);
        // タイトは ひろがらない。パニエの スカートは ドームの 形（こしから すぐ まるく ふくらみ、すその 角は まるい）
        const add = look.tightSkirt ? 0 : look.flare ? Math.round(Math.pow(t, 0.8) * R(7)) - (i >= skirtH + ext + hi - 2 ? i - (skirtH + ext + hi - 3) : 0) : Math.round(t * R(5));
        sk.push(waistW + 1 + add);
      }
      rows(baseY - 1 - hi, sk, 'K');
      if (look.flare) {
        // すそに ペチコートの フリル（でこぼこ）
        const fy = baseY - 1 + skirtH + ext - R(3);
        rows(fy, Array(R(3)).fill(sk[sk.length - 1]), '<');
        const fw = sk[sk.length - 1], bump = R(3);
        for (let x = Math.round(cx - fw); x < Math.round(cx + fw); x++) if (Math.floor((x - Math.round(cx - fw)) / bump) % 2 === 0) set(x, fy + R(3), '<');
      }
      if (look.blouse) rows(baseY - 1, [waistW + 1], 'l'); // ジャケットの すそ（スカートとの さかい）
      for (const lx of [cx - R(7), cx + R(3)]) {
        for (let y = ly + ext; y < ly + LEG; y++) for (let x = Math.round(lx); x < Math.round(lx + R(4)); x++) set(x, y, fl && y < ly + R(3) ? 's' : fl && y < ly + R(4) ? '{' : look.socks && y >= ly + LEG - R(3) ? 'S' : 'L'); // くつした（前の 絵と 同じ）。短い スカートは ニーハイの 上に 肌
        ell(lx + R(2), ly + LEG + 1, R(look.pumps ? 2.5 : 3.5), R(look.pumps ? 1.5 : 2), 'f'); // パンプスは 細く 浅い
      }
    } else {
      rows(baseY - 1, Array(R(look.child ? 6 : 10 * LS)).fill(waistW), 'B'); // こし（股まで）
      const legW = Math.round(waistW - R(0.5));
      for (const [lx, side] of [[cx - waistW, -1], [cx + waistW - legW, 1]]) {
        for (let y = baseY - 1 + R(6); y < ly + LEG; y++) for (let x = Math.round(lx); x < Math.round(lx + legW); x++) set(x, y, 'B');
        ell(lx + legW / 2 + side * R(0.5), ly + LEG + 1, legW / 2 + R(1), R(2), 'f');
      }
      // 足のあいだ：股は スカートの すその 少し上（前の 絵と 同じ）
      const crotch = baseY - 1 + R(look.child ? 6 : 10 * LS);
      for (let y = crotch; y < ly + LEG; y++) set(Math.round(cx) - 1, y, '.');
      for (let y = crotch; y < ly + LEG; y++) set(Math.round(cx), y, '.');
      if (look.child && look.garment !== 'pants') {
        // 子どもは 前の 絵と 同じ 半ズボン（長ズボンの 子は 足を 細く しない。こしだけ ふくらんで おしりが 目立つため）：ひざの 上から 下は 肌の 足（細め）と くつした
        const knee = baseY - 1 + R(9.5);
        const kidW = Math.max(2, Math.round(legW * 0.7));
        for (const lx of [cx - waistW, cx + waistW - legW]) {
          for (let y = knee; y < ly + LEG; y++) for (let x = Math.round(lx); x < Math.round(lx + legW); x++) set(x, y, '.');
          const kx = Math.round(lx + (legW - kidW) / 2);
          for (let y = knee; y < ly + LEG; y++) for (let x = kx; x < kx + kidW; x++) set(x, y, look.socks && y >= ly + LEG - R(4.5) ? 'S' : 'L');
        }
      }
    }
    hand(); // 手は スカートの 外がわに はみ出た ところだけ 見える
    if (look.cane) {
      const x = armX + R(7);
      for (let y = shY + torsoH + 2; y < ly + LEG + R(1); y++) set(x, y, 'X');
      set(x - 1, shY + torsoH + 1, 'X'); set(x - 2, shY + torsoH + 1, 'X');
    }
  }

  if (look.puff) {
    // パフスリーブ：かたの そでが まるく ふくらむ
    for (const sd of opts.petArm ? [1] : [-1, 1]) ell(cx + sd * (shW - R(1)), shY + R(4), R(3.5), R(4), 't');
  }
  if (look.maidApron) {
    // メイドの エプロン：うしろの こしで リボン むすび（輪 2つと たれる はし）
    const by = look.flare ? shY + Math.round(torsoH * 0.65) : shY + torsoH - R(3); // こしの 高さ
    for (const sd of [-1, 1]) {
      ell(cx + sd * R(3.5), by, R(3.5), R(2.2), 'A');
      for (let y = by; y < by + R(9); y++) for (let x = 0; x < R(2.5); x++) set(Math.round(cx + sd * R(1.5) + (sd < 0 ? -x - 1 : x)), y, 'A');
    }
    ell(cx, by, R(1.5), R(1.8), 'A');
    for (let y = Math.round(by - R(2)); y <= by + R(2); y++) { set(Math.round(cx - R(1.5)) - 1, y, 'o'); set(Math.round(cx + R(1.5)), y, 'o'); }
  }
  if (look.cape) {
    // マント：かたから せなか ぜんぶを おおって、ひざの 下まで（うでも かくれる）
    const capeEnd = baseY + R(18 * LS) + Math.round(R(14 * LS) * 0.55);
    const hs = [];
    for (let y = shY; y < capeEnd; y++) {
      const i = y - shY;
      hs.push(i < 3 ? shW - [3, 1, 0][i] : shW + 1 + Math.round(((y - shY) / (capeEnd - shY)) * R(3)));
    }
    rows(shY, hs, '(');
  }
  // 頭（うしろは髪。耳だけ肌）
  if (shape !== 'straight' && shape !== 'smooth') {
    ell(cx - headR - 0.5, headY + 1, 2, 3, look.longHair ? 'h' : 's');
    ell(cx + headR + 0.5, headY + 1, 2, 3, look.longHair ? 'h' : 's');
  }
  ell(cx, headY, headR, headR + 0.5, 'h');
  if (look.ponytail) {
    // ポニーテール：前の 絵・街の 絵と 同じ 高さ（頭の てっぺん近く）で 結んで、頭の うしろを 通って 首まで たれる。
    // 頭の 髪と 同じ 色なので、ふちの 線で 分ける
    const tieY = headY - headR * 0.68;
    const tail = R(15);
    for (let i = 0; i < tail; i++) {
      const y = Math.round(tieY + R(1.5) + i);
      const hw = i > tail - 4 ? R(1.6) : R(2.2);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x < x1; x++) set(x, y, x === x0 || x === x1 - 1 ? 'o' : 'h');
      if (i === tail - 1) for (let x = x0; x < x1; x++) set(x, y + 1, 'o');
    }
    ell(cx, tieY, R(2.5), R(1.8), 'D'); // 髪どめ
  }
  if (look.bun) ell(cx, headY - headR, R(4), R(3.5), 'h');
  if (look.bun && look.garment === 'kimono') ell(cx - R(4), headY - headR, R(1.3), R(1.3), 'x'); // かんざし（うしろから 見ると 向かって左）
  if (look.twinTails) {
    // 二つ結び：耳の うしろで 結んで（髪どめ Z）、肩へ たれる
    for (const sd of [-1, 1]) {
      const tx = cx + sd * (headR + 0.5);
      ell(tx, headY + R(3), R(1.5), R(1.2), 'Z');
      for (let i = 0; i < R(13); i++) {
        const hw = R(i < R(9) ? 1.8 : 1.2);
        for (let x = Math.round(tx + sd * R(0.5) - hw); x < Math.round(tx + sd * R(0.5) + hw); x++) set(x, headY + R(4.5) + i, 'h');
      }
    }
  }
  if (look.hat === 'cap') {
    ell(cx, headY, headR + 0.5, headR + 1, 'C', headY - 2);
    rows(headY - 2, [headR + 0.5], 'o');
  }
  if (look.hat === 'chef') {
    ell(cx, headY - headR - 2, headR + 2, R(7), 'W');
    rows(headY - headR + 1, Array(R(5)).fill(headR - 0.5), 'W');
    rows(headY - headR + 1, [headR - 0.5], 'o');
  }
  if (look.hat === 'band') rows(headY - R(3), [headR, headR], 'D');
  if (look.hat === 'pillbox') ell(cx, headY - headR - R(0.5), R(7), R(2.5), 'C'); // あんないの おねえさんの 小さい ぼうし
  if (look.hat === 'kerchief') {
    // 三角きん（前の 絵と 同じ）：頭の 上を おおい、三角の 先が うしろ頭に たれる
    ell(cx, headY, headR + 0.5, headR + 1, 'C', headY - R(1));
    const n = R(8);
    for (let i = 0; i < n; i++) { const w = (headR + 0.5) * (1 - i / n); for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) set(x, headY - R(1) + i, 'C'); }
  }
  if (look.hat === 'knit' || look.hat === 'earflap') {
    // ニット帽（前の 絵と 同じ）：頭の 上を おおう。knit は 折りかえしの 線と てっぺんの ぼんぼん、earflap は うしろ頭も おおう
    const low = look.hat === 'earflap' ? headY + R(6) : headY - R(1);
    ell(cx, headY, headR + 0.5, headR + 1, 'C', low);
    if (look.hat === 'knit') {
      rows(headY - R(3), [headR + 0.5], 'o');
      ell(cx, headY - headR - R(1), R(2.5), R(2), 'P');
    }
  }
  if (look.headTie) {
    // ネクタイの はちまき：うしろ姿なので むすび目は 向かって 左。太い はしを たらす
    const kx = cx - headR + R(1), ky = headY - R(2.5);
    ell(kx, ky, R(2), R(1.8), 'D');
    // たらす はし：ねもとは 細く、下へ 広がって、先は とがる
    const n = R(11);
    for (let i = 0; i < n; i++) { const w = i < n - R(2) ? R(0.6) + (R(1.2) * i) / n : R(1.4) * (n - i) / R(2); for (let x = Math.round(kx - R(2) - w); x < Math.round(kx - R(2) + w); x++) set(x, ky + R(1.5) + i, 'D'); }
  }
  if (look.hat === 'straw') {
    ell(cx, headY - R(2), headR + R(5), R(2.5), 'C');
    ell(cx, headY - R(5), headR - R(1), R(5), 'C', headY - R(3));
    rows(headY - R(4), [headR - R(1)], 'Y');
  }
  if (look.catEars) {
    // ねこみみ：頭の上の 左右に 三角（内がわ ピンク）
    for (const side of [-1, 1]) {
      const ex = cx + side * R(6);
      const by = headY - headR + R(5.5);
      const hh = R(6);
      for (let i = 0; i < hh; i++) {
        const hw = (i / hh) * R(4);
        for (let x = Math.round(ex - hw); x <= Math.round(ex + hw); x++) {
          const inner = i > 1 && Math.abs(x - ex) < hw - 1;
          set(x, by - hh + i, inner ? 'p' : 'N');
        }
      }
    }
  }
  if (look.hat === 'headdress') {
    // メイドの カチューシャ：頭の 上に 白い 帯と フリルの 山 3つ
    rows(headY - headR + R(4), [headR - R(2.5), headR - R(2.5)], 'W');
    ell(cx, headY - headR + R(2.5), R(2.6), R(2), 'W');
    for (const sd of [-1, 1]) ell(cx + sd * R(6), headY - headR + R(3.5), R(2.2), R(1.8), 'W');
  }
  if (look.bow) {
    // 頭の 上の 大きな リボン（輪 2つと むすび目）
    for (const sd of [-1, 1]) ell(cx + sd * R(4.5), headY - headR + R(1), R(4.5), R(3), '^');
    ell(cx, headY - headR + R(1.5), R(1.6), R(2), '^');
    for (let y = Math.round(headY - headR - R(0.5)); y <= headY - headR + R(3.5); y++) { set(Math.round(cx - R(1.6)) - 1, y, 'o'); set(Math.round(cx + R(1.6)), y, 'o'); }
  }
  // セーラー服：背中の 四角い えり（白い線）
  if (look.sailor) {
    const fw = shW - R(2);
    const fh = R(12);
    for (let y = shY; y < shY + fh; y++) for (let x = Math.round(cx - fw); x < Math.round(cx + fw); x++) {
      if (g[y]?.[x] !== 't') continue;
      const edge = Math.min(x - (cx - fw), cx + fw - 1 - x, shY + fh - 1 - y);
      set(x, y, edge >= R(1.5) && edge < R(1.5) + 1 ? 'W' : 'q');
    }
  }
  if (look.aloha) alohaPrint(g, 12);
  if (look.garment === 'kimono') {
    // きもの（うしろ）：おびと お太鼓（前の 絵の うしろ姿と 同じ）・たもと・がら
    const oh = R(KIMONO_OBI.bigRows);
    const ot = shY + Math.round(R(KIMONO_OBI.bigMid * TS) - oh / 2); // おびは 腰（前の 絵と 同じ 高さ。上すぎると すそが はだける）
    for (let y = ot; y < ot + oh; y++) for (let x = 0; x < W; x++) if (g[y]?.[x] === 't') g[y][x] = 'x';
    for (let y = ot - R(2); y < ot + oh + R(2); y++) for (let x = Math.round(cx - R(6)); x < Math.round(cx + R(6)); x++) {
      const corner = (y === ot - R(2) || y === ot + oh + R(2) - 1) && (x === Math.round(cx - R(6)) || x === Math.round(cx + R(6)) - 1);
      if (!corner && g[y]) g[y][x] = Math.abs(x + 0.5 - cx) < R(1) ? 'i' : 'x';
    }
    if (KIMONO_OBI.cord) {
      const cy = ot + Math.floor(oh / 2);
      for (let y = cy; y < cy + R(1); y++) for (let x = 0; x < W; x++) if (g[y]?.[x] === 'x' || g[y]?.[x] === 'i') g[y][x] = 'Q';
    }
    kimonoBody(g, 0, true, 16, 12);
  }
  if (look.tanzen) {
    // たんぜん（前の 絵と 同じ：おびの 下 4段ぶん まで）
    let obiEnd = -1;
    for (let y = shY; y < H; y++) if (g[y].filter((ch) => ch === 'x').length >= 6) obiEnd = y;
    const hem = obiEnd < 0 ? shY + R(20) : obiEnd + Math.round(5 * u);
    for (let y = 0; y < hem && y < H; y++) for (let x = 0; x < W; x++) if ('tdOyxiQW'.includes(g[y][x]) && y >= shY - 2) g[y][x] = '8';
  }
  if (look.quilt) {
    const hem = g.findIndex((r, i) => i > shY && r.includes('B'));
    const p = Math.round(5 * u), d = Math.max(1, Math.round(u));
    for (let y = shY + p; y < (hem < 0 ? H : hem) - 2 * d; y += p) for (let yy = y; yy < y + d; yy++) for (let x = 0; x < W; x++) if (g[yy][x] === 't') g[yy][x] = 'R';
  }
  if (look.gloves) for (let y = shY + 4; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 's') g[y][x] = '7';
  if (look.hanten) {
    // はんてんの がら（前の 絵と 同じ 間かく・同じ 1ドットを アップの 大きさで）：はんてんの 色（t）の ところに ななめに 散らす
    const d = Math.max(1, Math.round(u)), p = d * 4;
    const hem = g.findIndex((r, i) => i > shY && r.includes('B'));
    for (let i = 0, y = shY + d; y < (hem < 0 ? H : hem) - d; i++, y += p) for (let j = -12; j <= 12; j++) {
      const x0 = Math.round(cx + (j + (i % 2) * 0.5) * p - d / 2);
      let ok = true;
      for (let yy = y; yy < y + d; yy++) for (let xx = x0; xx < x0 + d; xx++) if (g[yy]?.[xx] !== 't') ok = false;
      if (ok) for (let yy = y; yy < y + d; yy++) for (let xx = x0; xx < x0 + d; xx++) g[yy][xx] = '6';
    }
  }
  if (look.garment === 'happi') {
    // はっぴの 背中：白い 丸の しるし（背紋。前の 絵の うしろ姿と 同じ）
    const cy = shY + R(10);
    const rr = R(4.5);
    for (let y = Math.floor(cy - rr - 1); y <= cy + rr + 1; y++) for (let x = Math.floor(cx - rr - 1); x <= cx + rr + 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d <= rr && d > rr - 1.6 && g[y]?.[x] === 't') g[y][x] = 'e';
    }
  }

  summerOver(g, look, true, Math.max(1, Math.round(u)));

  // まわりに1ドットのふち
  const add = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] && g[y + dy][x + dx] !== '.')) add.push([x, y]);
  }
  for (const [x, y] of add) g[y][x] = 'o';
  let top = 0;
  while (top < H && g[top].every((ch) => ch === '.')) top++;
  let bot = H;
  while (bot > top && g[bot - 1].every((ch) => ch === '.')) bot--;

  const pal = {
    o: INK, h: look.hair, s: look.skin, t: look.top, B: look.bottom ?? look.top, f: look.shoes, W: WHITE,
    K: look.skirt, L: look.legs ?? look.skin, C: look.capColor, D: look.bandColor ?? (look.ponytail ? '#e07a8a' : WHITE), Z: look.hairTie ?? '#e07a8a', e: look.happi, 6: look.hanten, 7: look.gloves, 8: look.tanzen, R: shade(look.top, -0.12), P: look.pompom ?? WHITE, x: look.obi, i: look.obi && shade(look.obi, -0.25), y: look.kimono, Q: look.obijime ?? look.top, X: look.cane,
    U: '#8a7868', // くつの裏
    S: look.socks ?? WHITE,
    l: shade(look.top, -0.3), // ジャケットの すそ
    Y: look.ribbonColor ?? '#d84040', N: look.catEars, p: '#f0a0b0', q: look.sailor, c: look.catShirt,
    F: look.aloha?.flower, j: '#f0d040', V: look.aloha?.leaf,
    '+': look.ukiwa, '=': WHITE,
    A: look.apron ?? look.maidApron, '^': look.bow, '<': look.flare, '(': look.cape, '{': look.ribbon ?? look.top,
  };
  const [c, ctx] = makeCanvas(W, bot - top);
  for (let y = top; y < bot; y++) for (let x = 0; x < W; x++) {
    const col = pal[g[y][x]];
    if (!col) continue;
    ctx.fillStyle = col;
    ctx.fillRect(x, y - top, 1, 1);
  }
  c.hd = true;
  c.big = true;
  c.standing = pose === 'stand';
  // のばす腕のつけね（向かって左の肩。体の内がわ：腕は体のうしろから出てくる）
  c.shoulder = { x: lArmX + armW, y: shY - top + R(4) };
  c.armR = Math.max(1, Math.round(armW / 2)); // 腕の太さ（半分）
  c.dot = Math.max(1, Math.round(u)); // 小さい 絵の 1ドットが この 絵で 何ドットか（はんてんの がらの 大きさ）
  c.sideX = same && opts.petArm ? Math.round(cx - waistW) : lArmX; // 体の左はし（腕はここから出てくる）
  return c;
}
