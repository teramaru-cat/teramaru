// ドット絵（文字で描いて、起動時に画像にする）
// 1文字＝1ドット。'.' は透明。

import { CAT } from './palette.js';
import { makeCanvas } from '../core/renderer.js';
import { makeDeity, makeDeityBig } from './asakusa.js';
import { makePerson, makeShafuRun, makeSunbather, makeCrouch, makeBigPerson, makeBigCrouch, makeSumo, SUMO_BIG, BIG_PERSON, BIG_KOBUN, FOOD_ROWS, FOOD_ICON } from './people.js';
import { makePortrait, makeBigBack } from './portrait.js';
import { TARGETS } from '../data/targets.js';
import { ANIMAL_ROWS, ANIMAL_HD_ROWS } from './animals.js';
import { MACHI } from './machi.js';
import { benchNew } from './yugu.js';
import { ZOO, makeZooAnimal, makeZooAnimalHD } from './zoo.js';
import { bossSprites } from './bosscat.js';
import { dress, wearPal, itemRows } from './wear.js';
import { FIND_ROWS } from './finds.js';
import { capsuleSprite, makeRobo, makeRoboHD } from './akiba.js';
import { tenbo } from './skytree.js';
import { makeSakurabito } from './fuji.js';

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function makeSprite(rows, pal, { flip = false } = {}) {
  const h = rows.length;
  const w = rows[0].length;
  rows.forEach((r, i) => {
    if (r.length !== w) console.warn(`sprite row ${i} の長さが ${r.length}（${w} のはず）: ${r}`);
  });
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][flip ? w - 1 - x : x];
      const col = pal[ch];
      if (!col) continue;
      const [r, g, b] = hexToRgb(col);
      const i = (y * w + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// ---- てらまる（16×18、足元が下の真ん中） ----
// 写真を参考に：小顔・首は短く・足は白くて長め。背中は茶に黒の縞、おなかと胸は白。

// 正面（写真を参考に）：頭のてっぺんは茶、額から鼻へ白い筋。
// 向かって左は大きな黒い模様に茶色の目（左耳の内側はピンク）。右は目の周りが黒で黄緑の目、ほおは白。
// 口の両わきに茶のぶち、胸から下は白。
const FRONT_TOP = [
  '....o......o....',
  '...obo....obo...',
  '...opcoooocbo...',
  '...obbcwwccbo...',
  '...obbbwwcbbo...',
  '...obebwwbgbo...',
  '...obbwppwbwo...',
  '....owcwwcwo....',
  '....owwwwwwo....',
  '...ocwwwwwwbo...',
  '...ocwwwwwwbo...',
  '...owwwwwwwwo...',
  '...owwwwwwwwo...',
];

// 後ろ姿：頭の後ろは左右で茶と黒、背中は茶に黒の縞、両わきにおなかの白（大きさは正面と同じ）
const BACK_TOP = [
  '....o......o....',
  '...oco....obo...',
  '...occoooobbo...',
  '...occccbbbbo...',
  '...occcccbbbo...',
  '...occcccbbbo...',
  '...occccccbbo...',
  '....owccbbwo....',
  '....occccbbo....',
  '...occbbccbbo...',
  '...occcbbcbco...',
  '...owccbbccwo...',
  '...owcbbccbwo...',
];

const FB_LEGS = {
  idle: ['...owoooooowo...', '...owo....owo...', '...owo....owo...', '...owo....owo...', '...ooo....ooo...'],
  a: ['...owoooooowo...', '...owo....owo...', '...owo....owo...', '...ooo....owo...', '..........ooo...'],
  b: ['...owoooooowo...', '...owo....owo...', '...owo....owo...', '...owo....ooo...', '...ooo..........'],
};

// 横向き（右向き）。H＝耳・頭の後ろ、F＝目の周り、E＝目。頭は背中の高さにそのまま付く（首は短い）。
// 右を向くと、てらまるの右側（黒・茶色の目）が見える。左を向くと左側（目の周りが茶・黄緑の目）。
const SIDE_TOP = [
  '................',
  '................',
  '................',
  '...........o..o.',
  '..........oHooHo',
  '..........oHFFFo',
  '..o.......oHFEwo',
  '.oco.oooooHFwwpo',
  '.ocoocccbcbbwwwo', // しっぽの つけねの 背中にも ふち
  '..oocbccbcccwwo.',
  '...ocbccbbccwwo.',
  '...owwcccbbwwwo.',
  '...owwwwwwwwwwo.',
];

const SIDE_LEGS = {
  idle: ['...owooooooowo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
  a: ['...owooooooowo..', '..owo.......owo.', '..owo.......owo.', '.owo.........owo', '.oo...........oo'],
  b: ['...owooooooowo..', '....owo...owo...', '....owo...owo...', '....owo...owo...', '....ooo...ooo...'],
};

const RIGHT_PAL = { ...CAT, H: CAT.b, F: CAT.b, E: CAT.e };
const LEFT_PAL = { ...CAT, H: CAT.b, F: CAT.c, E: CAT.g };

// パンチの コマ（てらまりんぐ画面）
// 正面：向かって 左の 前足を むねから 顔の 高さまで 上げる（肉球の ピンクが 見える。足は むねの 前に かさなり、ねもとは むねに つながる）。16×18
//   上げた 前足の うしろに かくれていた 後ろ足（n：奥の 足の 色）が 見える（上げているのは 1本だけ）
// うしろ：見えている 足は 後ろ足なので そのまま。上げた 前足は 体の 前なので、頭の よこから 足先と うでの 外がわが 少し のぞく
// ふちは 体と 外の さかいだけ（体の 中には ひかない）
function punchFB(top, front) {
  const legs = front ? ['...onoooooowo...', '...ono....owo...', '...ono....owo...', '...ono....owo...', '...ooo....ooo...'] : FB_LEGS.idle;
  const g = [...top, ...legs].map((r) => [...r]);
  const put = (x, y, rows) => rows.forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.') g[y + dy][x + dx] = ch; }));
  if (front) put(2, 5, ['.ooo.', 'owwwo', 'owpwo', 'owwwo', '.owo.', '.owo.']);
  else put(0, 3, ['.oo', 'oww', 'oww', 'oww', '.ow', '.ow', '.ow', '..o']); // 足先と、体の かげから のぞく うで
  return g.map((r) => r.join(''));
}
// よこ：前足を むねから 前へ つき出す。絵の はばを 左右 3ドットずつ ひろげる（まん中は かわらない。22×18）
//   PUNCH_SIDE：'long'（まっすぐ 前へ 長く）| 'up'（ななめ 上へ）| 'short'（前の 形）
export const PUNCH_SIDE = { style: 'up' }; // 2026-12-14 ユーザー B
const PUNCH_ARM = {
  short: [17, 9, ['.oo.', 'wwwo', 'wwwo', 'ooo.']],
  long: [17, 9, ['.ooo.', 'wwwwo', 'wwwwo', 'oooo.']],
  up: [17, 7, ['..oo.', '.owwo', 'owwwo', 'wwwo.', 'wwo..', 'oo...']],
};
function punchSide(top, style = PUNCH_SIDE.style) {
  const legs = ['...owoooooooWo..', '...owo.....oWo..', '...owo.....oWo..', '...owo.....oWo..', '...ooo.....ooo..']; // おなかの 下は ふち。手前の 前足を 上げると 奥の 前足（W）が 見える
  const g = [...top, ...legs].map((r) => [...('...' + r + '...')]);
  const put = (x, y, rows) => rows.forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.') g[y + dy][x + dx] = ch; }));
  put(...PUNCH_ARM[style]);
  return g.map((r) => r.join(''));
}
function frames(top, legs, pal, flip = false) {
  return ['idle', 'a', 'b'].map((k) => makeSprite([...top, ...legs[k]], pal, { flip }));
}

// 寝そべったてらまる（22×11。「よこにしてね」の画面用）：獲物をねらう低い姿勢、顔は正面、前足2本を顔の下に出す。
// 後ろ足は、おしりの下に足先だけ出す（体の途中から足が生えて見えないように）。
// しっぽは動かすので別に描く（rotateCat.js）
const LYING = [
  '............o......o..',
  '...........obo....obo.',
  '...........opcoooocbo.',
  '...oooooooobbcwwccbo..',
  '..occbccbccbbbwwcbbo..',
  '.ocbbccbccobebwwbgbo..',
  '.ocbccbcccobbwppwbwo..',
  '.owwccwwwwoowcwwcwo...',
  '.owwwwwwwwwowwwwwwoo..',
  '.owwwowwwwwowwwowwwo..',
  '.oooooooooooooooooo...',
];

// かまって画面の大きい てらまる（等倍・1ドットずつ）。もようは小さい絵と同じ：
// 向かって左は黒い模様に茶色の目（耳の内側ピンク）、右は目のまわりが黒で黄緑の目、頭のてっぺんは茶、額から鼻へ白い筋。W＝目の光
const BIG_PAL = { ...CAT, W: '#ffffff', m: '#ebbd8f' }; // m＝口もとの うす茶（ひげの つけね）
// おすわり（正面。なでなで用）：写真をもとに、横向きの 大きい絵と 同じ 大きさに（頭は はば14、体は 下へ ひろがる）。
// 体：正面からは ほとんど 白（わき腹の 柄は 見えない）。向かって左の 腰から 下に 黒（写真 IMG_0745）。体は 肩から 丸く、腰が 下で ふくらんで、足もとで 丸く すぼまる。
// しっぽは 短いので、向かって右の 腰の うしろに ちょびっと（先が 黒）。上げた 前足は 上が 白で、肉球は 手のひらの 下に 逆三角。前足は 2本 そろえて、足先は 1ドット 広い
// 耳は 外がわが まっすぐ 立った 三角（外の ふちが 頭の 横と つながる）
// 顔（写真から）：向かって左は 耳から 目・頬まで 黒、目は 茶、目がしらの上に 茶。向かって右は 耳の外が 茶、目の上（まゆ）は 茶、目のまわりから 耳の つけねは 黒、目は 黄緑、外の頬は 茶。
// 頭のてっぺんは 茶、額の 白い筋は 鼻へ 広がる。鼻は 小さく 2ドット（顔の まん中）、鼻の下の 左右に うす茶（ひげの つけね）、口は 描かない。目は 2×2 で 光は 左上。
const CAT_BIG_FRONT = [
  ".....o............o.....",
  "....obo..........obo....",
  "....obpo........opco....",
  "....obpboooooooobpco....",
  "....obbbbccccccbbbco....",
  "....obbbbccccccbbbbo....",
  "....obbbbbcwwccbbbbo....",
  "....obbWebbwwbbWgbbo....",
  "....obbeebwwwwbggbco....",
  "....obbbbwwppwwbbcco....",
  "....obbwwmmwwmmwwcco....",
  ".....owwwwwwwwwwwco.....",
  "......owwwwwwwwwwo......",
  "......owwwwwwwwwwo......",
  ".....owwwwwwwwwwwwo.....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwo....",
  "...obwwwwwwwwwwwwwwwo...",
  "...obbwowwwwwwwwowwwo...",
  "..obbbwowwwwwwwwowwwwo..",
  "..obbbbowwwwwwwwowwwwo..",
  "..obbbbowwwwwwwwowwwwo..",
  "..obbbbowwwowwwwowwwwo..",
  "..obbbbowwwowwwwowwwwo..",
  "..obbbbowwwowwwwowwwwwo.",
  "..obbbbowwwowwwwowwwwobo",
  "..obbbwowwwowwwwowwwwobo",
  "...obbowwwwowwwwwowwocco",
  "...obbowwwwowwwwwowwocco",
  "....oowwwwwowwwwwwoo.oo.",
  "......oooooooooooo......",
];

// 大きい横向きで 歩く絵（タイトル用）。real の 2こめ（足が そろった こま）は かまって画面の 横向きで 立つ 絵にも 使う。前の 横向きの 絵は 体が長く 足が短いので、別の生き物に見えた。
// そこで 猫の比率（体は短め・足は長め・頭は小さめ、背中と おしりは まるく）で 描き直した 30×24。
// 歩き方は K（ひらく → 交差 → 逆に ひらく → 交差）。足は 2段ごとに 1ドット ひらく。W は 奥の足。首輪は まだ のらない
const CAT_BIG_WALK = {
  // 頭 9×8（はじめの案。顔が大きすぎた）
  9: [
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbo...',
      '...occo............obbbcbbbo..',
      '...occo...........obbbbbbbwbo.',
      '...occo..oooooooooobbbbbbeebo.',
      '...occooocbbccbbcccbbbbbbbbbbo',
      '....occcccbbccbbccbbbbbbbwwwpo',
      '.....occccbbccbbccbbbbbbbwwwo.',
      '.....occccbbccbbccccbbwwwwwo..',
      '.....occccccccccccccccooooo...',
      '.....owwwwwwwwwwwwwwwwo.......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '.....oWowwwo....oWowwwo.......',
      '.....oWowwwo....oWowwwo.......',
      '....oWWWowwwo..oWWWowwwo......',
      '....oWWWowwwo..oWWWowwwo......',
      '...oWWWo.owwwooWWWo.owwwo.....',
      '....ooo...ooo..ooo...ooo......',
      '..............................',
    ],
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbo...',
      '...occo............obbbcbbbo..',
      '...occo...........obbbbbbbwbo.',
      '...occo..oooooooooobbbbbbeebo.',
      '...occooocbbccbbcccbbbbbbbbbbo',
      '....occcccbbccbbccbbbbbbbwwwpo',
      '.....occccbbccbbccbbbbbbbwwwo.',
      '.....occccbbccbbccccbbwwwwwo..',
      '.....occccccccccccccccooooo...',
      '.....owwwwwwwwwwwwwwwwo.......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '.......ooo........ooo.........',
      '..............................',
    ],
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbo...',
      '...occo............obbbcbbbo..',
      '...occo...........obbbbbbbwbo.',
      '...occo..oooooooooobbbbbbeebo.',
      '...occooocbbccbbcccbbbbbbbbbbo',
      '....occcccbbccbbccbbbbbbbwwwpo',
      '.....occccbbccbbccbbbbbbbwwwo.',
      '.....occccbbccbbccccbbwwwwwo..',
      '.....occccccccccccccccooooo...',
      '.....owwwwwwwwwwwwwwwwo.......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '.....owwwoWo....owwwoWo.......',
      '.....owwwoWo....owwwoWo.......',
      '....owwwoWWWo..owwwoWWWo......',
      '....owwwoWWWo..owwwoWWWo......',
      '...owwwo.oWWWoowwwo.oWWWo.....',
      '....ooo...ooo..ooo...ooo......',
      '..............................',
    ],
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbo...',
      '...occo............obbbcbbbo..',
      '...occo...........obbbbbbbwbo.',
      '...occo..oooooooooobbbbbbeebo.',
      '...occooocbbccbbcccbbbbbbbbbbo',
      '....occcccbbccbbccbbbbbbbwwwpo',
      '.....occccbbccbbccbbbbbbbwwwo.',
      '.....occccbbccbbccccbbwwwwwo..',
      '.....occccccccccccccccooooo...',
      '.....owwwwwwwwwwwwwwwwo.......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '.......ooo........ooo.........',
      '..............................',
    ],
  ],
  // 頭 8×7
  8: [
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbbo..',
      '...occo.............obbcbbwbo.',
      '...occo............obbbbbeebo.',
      '...occo..ooooooooooobbbbbbbbpo',
      '...occooocbbccbbccccbbbbbbwwwo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbccbbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '.....oWowwwo....oWowwwo.......',
      '.....oWowwwo....oWowwwo.......',
      '....oWWWowwwo..oWWWowwwo......',
      '....oWWWowwwo..oWWWowwwo......',
      '...oWWWo.owwwooWWWo.owwwo.....',
      '....ooo...ooo..ooo...ooo......',
      '..............................',
    ],
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbbo..',
      '...occo.............obbcbbwbo.',
      '...occo............obbbbbeebo.',
      '...occo..ooooooooooobbbbbbbbpo',
      '...occooocbbccbbccccbbbbbbwwwo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbccbbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '.......ooo........ooo.........',
      '..............................',
    ],
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbbo..',
      '...occo.............obbcbbwbo.',
      '...occo............obbbbbeebo.',
      '...occo..ooooooooooobbbbbbbbpo',
      '...occooocbbccbbccccbbbbbbwwwo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbccbbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '.....owwwoWo....owwwoWo.......',
      '.....owwwoWo....owwwoWo.......',
      '....owwwoWWWo..owwwoWWWo......',
      '....owwwoWWWo..owwwoWWWo......',
      '...owwwo.oWWWoowwwo.oWWWo.....',
      '....ooo...ooo..ooo...ooo......',
      '..............................',
    ],
    [
      '.....................o...o....',
      '......oo............obo.obo...',
      '.....obbo...........obbobpo...',
      '....obco............obbccbbo..',
      '...occo.............obbcbbwbo.',
      '...occo............obbbbbeebo.',
      '...occo..ooooooooooobbbbbbbbpo',
      '...occooocbbccbbccccbbbbbbwwwo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbccbbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '.......ooo........ooo.........',
      '..............................',
    ],
  ],
  // 頭 7×6（耳も小さく）
  7: [
    [
      '..............................',
      '......oo..............o..o....',
      '.....obbo............oboobo...',
      '....obco.............obbbpo...',
      '...occo..............obccbbo..',
      '...occo.............obbbbbwbo.',
      '...occo..oooooooooooobbbbeebo.',
      '...occooocbbccbbccccbbbbbbwwpo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbcccbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '.....oWowwwo....oWowwwo.......',
      '.....oWowwwo....oWowwwo.......',
      '....oWWWowwwo..oWWWowwwo......',
      '....oWWWowwwo..oWWWowwwo......',
      '...oWWWo.owwwooWWWo.owwwo.....',
      '....ooo...ooo..ooo...ooo......',
      '..............................',
    ],
    [
      '..............................',
      '......oo..............o..o....',
      '.....obbo............oboobo...',
      '....obco.............obbbpo...',
      '...occo..............obccbbo..',
      '...occo.............obbbbbwbo.',
      '...occo..oooooooooooobbbbeebo.',
      '...occooocbbccbbccccbbbbbbwwpo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbcccbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '.......ooo........ooo.........',
      '..............................',
    ],
    [
      '..............................',
      '......oo..............o..o....',
      '.....obbo............oboobo...',
      '....obco.............obbbpo...',
      '...occo..............obccbbo..',
      '...occo.............obbbbbwbo.',
      '...occo..oooooooooooobbbbeebo.',
      '...occooocbbccbbccccbbbbbbwwpo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbcccbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '.....owwwoWo....owwwoWo.......',
      '.....owwwoWo....owwwoWo.......',
      '....owwwoWWWo..owwwoWWWo......',
      '....owwwoWWWo..owwwoWWWo......',
      '...owwwo.oWWWoowwwo.oWWWo.....',
      '....ooo...ooo..ooo...ooo......',
      '..............................',
    ],
    [
      '..............................',
      '......oo..............o..o....',
      '.....obbo............oboobo...',
      '....obco.............obbbpo...',
      '...occo..............obccbbo..',
      '...occo.............obbbbbwbo.',
      '...occo..oooooooooooobbbbeebo.',
      '...occooocbbccbbccccbbbbbbwwpo',
      '....occcccbbccbbccbcbbbbbbwwo.',
      '.....occccbbccbbccbcccbwwwwo..',
      '.....occccbbccbbcccccccoooo...',
      '.....occccccccccccccccco......',
      '.....owwwwwwwwwwwwwwwwwo......',
      '.....owwwwwwwwwwwwwwwwo.......',
      '......owwwwwwwwwwwwwwo........',
      '......owwwoooooooowwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '......owwwo......owwwo........',
      '.......ooo........ooo.........',
      '..............................',
    ],
  ],
  // 写真・動画から（32×25）：小顔（頭は体の長さの 4分の1ほど）、体は まるく、足は 白くて 長め。
  // 模様：肩は 茶、背中の まん中に 大きな 黒、おしりは 茶に 黒の しま。目は 黄緑
  photo: [
    [
      '................................',
      '................................',
      '...oo..................o...o....',
      '..obbo................obo.obo...',
      '.obbo.................obbopbo...',
      '.occo.................obccbbo...',
      '.occo................obcbbgbbo..',
      '..occo.............ooobbbbgbbo..',
      '...occo.ooooooooooowwwbbbbbwwpo.',
      '....occowwbbbbbbcccwwwwbwwwwwo..',
      '.....occcbbbbbbbccccccwwwwwwo...',
      '....occbcbbbbbbbbcccccwwoooo....',
      '....occbccbbbbbbbbcccwwo........',
      '....occcbcwbbbbbwwwwwwwo........',
      '....owcccwwwwwwwwwwwwwwo........',
      '.....owwwwwwwwwwwwwwwwo.........',
      '......owwwwwwwwwwwwwwo..........',
      '......owwwoooooooowwwo..........',
      '......owwwo......owwwo..........',
      '.....oWowwwo....oWowwwo.........',
      '.....oWowwwo....oWowwwo.........',
      '....oWWWowwwo..oWWWowwwo........',
      '....oWWWowwwo..oWWWowwwo........',
      '.....ooo.ooo....ooo.ooo.........',
      '................................',
    ],
    [
      '................................',
      '................................',
      '...oo..................o...o....',
      '..obbo................obo.obo...',
      '.obbo.................obbopbo...',
      '.occo.................obccbbo...',
      '.occo................obcbbgbbo..',
      '..occo.............ooobbbbgbbo..',
      '...occo.ooooooooooowwwbbbbbwwpo.',
      '....occowwbbbbbbcccwwwwbwwwwwo..',
      '.....occcbbbbbbbccccccwwwwwwo...',
      '....occbcbbbbbbbbcccccwwoooo....',
      '....occbccbbbbbbbbcccwwo........',
      '....occcbcwbbbbbwwwwwwwo........',
      '....owcccwwwwwwwwwwwwwwo........',
      '.....owwwwwwwwwwwwwwwwo.........',
      '......owwwwwwwwwwwwwwo..........',
      '......owwwoooooooowwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '.......ooo........ooo...........',
      '................................',
    ],
    [
      '................................',
      '................................',
      '...oo..................o...o....',
      '..obbo................obo.obo...',
      '.obbo.................obbopbo...',
      '.occo.................obccbbo...',
      '.occo................obcbbgbbo..',
      '..occo.............ooobbbbgbbo..',
      '...occo.ooooooooooowwwbbbbbwwpo.',
      '....occowwbbbbbbcccwwwwbwwwwwo..',
      '.....occcbbbbbbbccccccwwwwwwo...',
      '....occbcbbbbbbbbcccccwwoooo....',
      '....occbccbbbbbbbbcccwwo........',
      '....occcbcwbbbbbwwwwwwwo........',
      '....owcccwwwwwwwwwwwwwwo........',
      '.....owwwwwwwwwwwwwwwwo.........',
      '......owwwwwwwwwwwwwwo..........',
      '......owwwoooooooowwwo..........',
      '......owwwo......owwwo..........',
      '.....owwwoWo....owwwoWo.........',
      '.....owwwoWo....owwwoWo.........',
      '....owwwoWWWo..owwwoWWWo........',
      '....owwwoWWWo..owwwoWWWo........',
      '.....ooo.ooo....ooo.ooo.........',
      '................................',
    ],
    [
      '................................',
      '................................',
      '...oo..................o...o....',
      '..obbo................obo.obo...',
      '.obbo.................obbopbo...',
      '.occo.................obccbbo...',
      '.occo................obcbbgbbo..',
      '..occo.............ooobbbbgbbo..',
      '...occo.ooooooooooowwwbbbbbwwpo.',
      '....occowwbbbbbbcccwwwwbwwwwwo..',
      '.....occcbbbbbbbccccccwwwwwwo...',
      '....occbcbbbbbbbbcccccwwoooo....',
      '....occbccbbbbbbbbcccwwo........',
      '....occcbcwbbbbbwwwwwwwo........',
      '....owcccwwwwwwwwwwwwwwo........',
      '.....owwwwwwwwwwwwwwwwo.........',
      '......owwwwwwwwwwwwwwo..........',
      '......owwwoooooooowwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '......owwwo......owwwo..........',
      '.......ooo........ooo...........',
      '................................',
    ],
  ],
  // 小さい絵の 比率のまま 2倍の細かさで 描き直し（33×30）。かわいい 小さい絵と 同じ 頭・体・足の くばり。
  // 模様は 写真から（肩は 茶、背中の まん中に 大きな 黒、おしりは 茶に 黒の しま、しっぽは 茶に 黒の しまで 先が 黒）。右半分が 見えるので 目は 茶
  small2x: [
    [
      '.....................o.....o.....',
      '....................obo...obo....',
      '....oo..............obbooobppo...',
      '...obbo.............obbcccbbbbo..',
      '...obbo............obbbbcbbbbbbo.',
      '...occo............obbbbbbbbbbbo.',
      '...occo............obbbbbbewbwwo.',
      '....obbo....ooooooobbbbbbbeebwwwo',
      '....occo..oobbbbbcccbbbbbbbwwwwpo',
      '.....occoocbbbbbbcccbbbbbbbwwwwo.',
      '......occccbbbbbbbccbbbbwwwwwwwo.',
      '......occcccbbbbbbcccbbbwwwwwwo..',
      '.......ocbccbbbbbbbcccbbwwwwwo...',
      '.......occbccbbbbbbwccwwwwwwo....',
      '.......ocbcccbbbbbwwwwwwwwwo.....',
      '.......occccwwbbbwwwwwwwwwwo.....',
      '.......owccwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwo......',
      '........owwwwwwwwwwwwwwwwo.......',
      '.......owwwwoooooooowwwwo........',
      '.......owwwo........owwwo........',
      '......oWowwwo......oWowwwo.......',
      '......oWowwwo......oWowwwo.......',
      '.....oWWWowwwo....oWWWowwwo......',
      '.....oWWWowwwo....oWWWowwwo......',
      '....oWWWo.owwwo..oWWWo.owwwo.....',
      '....oWWWo.owwwo..oWWWo.owwwo.....',
      '.....ooo...ooo....ooo...ooo......',
      '.................................',
    ],
    [
      '.....................o.....o.....',
      '....................obo...obo....',
      '....oo..............obbooobppo...',
      '...obbo.............obbcccbbbbo..',
      '...obbo............obbbbcbbbbbbo.',
      '...occo............obbbbbbbbbbbo.',
      '...occo............obbbbbbewbwwo.',
      '....obbo....ooooooobbbbbbbeebwwwo',
      '....occo..oobbbbbcccbbbbbbbwwwwpo',
      '.....occoocbbbbbbcccbbbbbbbwwwwo.',
      '......occccbbbbbbbccbbbbwwwwwwwo.',
      '......occcccbbbbbbcccbbbwwwwwwo..',
      '.......ocbccbbbbbbbcccbbwwwwwo...',
      '.......occbccbbbbbbwccwwwwwwo....',
      '.......ocbcccbbbbbwwwwwwwwwo.....',
      '.......occccwwbbbwwwwwwwwwwo.....',
      '.......owccwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwo......',
      '........owwwwwwwwwwwwwwwwo.......',
      '.......owwwwoooooooowwwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '........ooo..........ooo.........',
      '.................................',
    ],
    [
      '.....................o.....o.....',
      '....................obo...obo....',
      '....oo..............obbooobppo...',
      '...obbo.............obbcccbbbbo..',
      '...obbo............obbbbcbbbbbbo.',
      '...occo............obbbbbbbbbbbo.',
      '...occo............obbbbbbewbwwo.',
      '....obbo....ooooooobbbbbbbeebwwwo',
      '....occo..oobbbbbcccbbbbbbbwwwwpo',
      '.....occoocbbbbbbcccbbbbbbbwwwwo.',
      '......occccbbbbbbbccbbbbwwwwwwwo.',
      '......occcccbbbbbbcccbbbwwwwwwo..',
      '.......ocbccbbbbbbbcccbbwwwwwo...',
      '.......occbccbbbbbbwccwwwwwwo....',
      '.......ocbcccbbbbbwwwwwwwwwo.....',
      '.......occccwwbbbwwwwwwwwwwo.....',
      '.......owccwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwo......',
      '........owwwwwwwwwwwwwwwwo.......',
      '.......owwwwoooooooowwwwo........',
      '.......owwwo........owwwo........',
      '......owwwoWo......owwwoWo.......',
      '......owwwoWo......owwwoWo.......',
      '.....owwwoWWWo....owwwoWWWo......',
      '.....owwwoWWWo....owwwoWWWo......',
      '....owwwo.oWWWo..owwwo.oWWWo.....',
      '....owwwo.oWWWo..owwwo.oWWWo.....',
      '.....ooo...ooo....ooo...ooo......',
      '.................................',
    ],
    [
      '.....................o.....o.....',
      '....................obo...obo....',
      '....oo..............obbooobppo...',
      '...obbo.............obbcccbbbbo..',
      '...obbo............obbbbcbbbbbbo.',
      '...occo............obbbbbbbbbbbo.',
      '...occo............obbbbbbewbwwo.',
      '....obbo....ooooooobbbbbbbeebwwwo',
      '....occo..oobbbbbcccbbbbbbbwwwwpo',
      '.....occoocbbbbbbcccbbbbbbbwwwwo.',
      '......occccbbbbbbbccbbbbwwwwwwwo.',
      '......occcccbbbbbbcccbbbwwwwwwo..',
      '.......ocbccbbbbbbbcccbbwwwwwo...',
      '.......occbccbbbbbbwccwwwwwwo....',
      '.......ocbcccbbbbbwwwwwwwwwo.....',
      '.......occccwwbbbwwwwwwwwwwo.....',
      '.......owccwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwwo.....',
      '........owwwwwwwwwwwwwwwwwo......',
      '........owwwwwwwwwwwwwwwwo.......',
      '.......owwwwoooooooowwwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '.......owwwo........owwwo........',
      '........ooo..........ooo.........',
      '.................................',
    ],
  ],
  // 写真・動画（右を向いて おもちゃを のぞく すがた）から 細かく 再現（43×33）。頭は 小さく、胸が 前に出る。
  // 頭：てっぺんは 茶、耳から 目のまわり・頬は 黒、口もと・あごは 白、目は 茶。首・胸・前足は 白。
  // 体：肩の上に 大きな 茶、背中の まん中から おなかへ ななめの 黒、おしりは 茶に 黒の しま（ななめ線 2本）、後ろ足と おなかは 白。
  // しっぽは 茶に 黒の しまで 先が 黒、先まで 同じ太さ（3ドット）。足先は 前へ 1ドット 出して 足の形に
  real: [
    [
      '...............................o....o......',
      '..............................obo..obo.....',
      '..............................obboopbo.....',
      '..............................obbbbppbo....',
      '..............................obccccbbo....',
      '...ooo.......................obbccccbbbo...',
      '..obbbo......................obbbccbbbbo...',
      '..obbco....................oobbbbbbewbwwo..',
      '...occco.....oooooooooooooowwwbbbbbeebwwo..',
      '....obbbooooowwbbbbbbcccccccwwbbbbbbbbwwpo.',
      '.....oocccccccbbbbbbcccccccccwbbbbbbwwwwwo.',
      '......occccbccbbbbbbccccccccccwbbwwwwwwwo..',
      '.....occcccbccbbbbbbbcccccccccwwbwwwwwwo...',
      '.....occbcccbccbbbbbbbcccccccwwwwwwwooo....',
      '.....occbcccbccbbbbbbbbcccccwwwwwwwo.......',
      '.....occcbccccccbbbbbbbwcccwwwwwwwwo.......',
      '.....owwcbccccccbbbbbbwwwwwwwwwwwwwo.......',
      '.....owwcccccccwwbbbbbwwwwwwwwwwwwo........',
      '......owwcccccwwwbbbbwwwwwwwwwwwwwo........',
      '.......owwwwwwwwwwbbwwwwwwwwwwwwoo.........',
      '........owwwwwwwwwwwwwwwwwwwwwwo...........',
      '........owwwwwwwwwwwwwwwwwwwwwo............',
      '........owwwwwooooooooooowwwwwo............',
      '........owwwwo...........owwwwo............',
      '.......oWowwwwo.........oWowwwwo...........',
      '.......oWowwwwo.........oWowwwwo...........',
      '......oWWWowwwwo.......oWWWowwwwo..........',
      '......oWWWowwwwo.......oWWWowwwwo..........',
      '.....oWWWWoowwwwo.....oWWWWoowwwwo.........',
      '.....oWWWWoowwwwwo....oWWWWoowwwwwo........',
      '....oWWWWWo.owwwwwo..oWWWWWo.owwwwwo.......',
      '.....ooooo...ooooo....ooooo...ooooo........',
      '...........................................',
    ],
    [
      '...............................o....o......',
      '..............................obo..obo.....',
      '..............................obboopbo.....',
      '..............................obbbbppbo....',
      '..............................obccccbbo....',
      '...ooo.......................obbccccbbbo...',
      '..obbbo......................obbbccbbbbo...',
      '..obbco....................oobbbbbbewbwwo..',
      '...occco.....oooooooooooooowwwbbbbbeebwwo..',
      '....obbbooooowwbbbbbbcccccccwwbbbbbbbbwwpo.',
      '.....oocccccccbbbbbbcccccccccwbbbbbbwwwwwo.',
      '......occccbccbbbbbbccccccccccwbbwwwwwwwo..',
      '.....occcccbccbbbbbbbcccccccccwwbwwwwwwo...',
      '.....occbcccbccbbbbbbbcccccccwwwwwwwooo....',
      '.....occbcccbccbbbbbbbbcccccwwwwwwwo.......',
      '.....occcbccccccbbbbbbbwcccwwwwwwwwo.......',
      '.....owwcbccccccbbbbbbwwwwwwwwwwwwwo.......',
      '.....owwcccccccwwbbbbbwwwwwwwwwwwwo........',
      '......owwcccccwwwbbbbwwwwwwwwwwwwwo........',
      '.......owwwwwwwwwwbbwwwwwwwwwwwwoo.........',
      '........owwwwwwwwwwwwwwwwwwwwwwo...........',
      '........owwwwwwwwwwwwwwwwwwwwwo............',
      '........owwwwwooooooooooowwwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwwo..........owwwwwo...........',
      '.........ooooo............ooooo............',
      '...........................................',
    ],
    [
      '...............................o....o......',
      '..............................obo..obo.....',
      '..............................obboopbo.....',
      '..............................obbbbppbo....',
      '..............................obccccbbo....',
      '...ooo.......................obbccccbbbo...',
      '..obbbo......................obbbccbbbbo...',
      '..obbco....................oobbbbbbewbwwo..',
      '...occco.....oooooooooooooowwwbbbbbeebwwo..',
      '....obbbooooowwbbbbbbcccccccwwbbbbbbbbwwpo.',
      '.....oocccccccbbbbbbcccccccccwbbbbbbwwwwwo.',
      '......occccbccbbbbbbccccccccccwbbwwwwwwwo..',
      '.....occcccbccbbbbbbbcccccccccwwbwwwwwwo...',
      '.....occbcccbccbbbbbbbcccccccwwwwwwwooo....',
      '.....occbcccbccbbbbbbbbcccccwwwwwwwo.......',
      '.....occcbccccccbbbbbbbwcccwwwwwwwwo.......',
      '.....owwcbccccccbbbbbbwwwwwwwwwwwwwo.......',
      '.....owwcccccccwwbbbbbwwwwwwwwwwwwo........',
      '......owwcccccwwwbbbbwwwwwwwwwwwwwo........',
      '.......owwwwwwwwwwbbwwwwwwwwwwwwoo.........',
      '........owwwwwwwwwwwwwwwwwwwwwwo...........',
      '........owwwwwwwwwwwwwwwwwwwwwo............',
      '........owwwwwooooooooooowwwwwo............',
      '........owwwwo...........owwwwo............',
      '.......owwwwoWo.........owwwwoWo...........',
      '.......owwwwoWo.........owwwwoWo...........',
      '......owwwwoWWWo.......owwwwoWWWo..........',
      '......owwwwoWWWo.......owwwwoWWWo..........',
      '.....owwwwooWWWWo.....owwwwooWWWWo.........',
      '.....owwwwooWWWWoo....owwwwooWWWWoo........',
      '....owwwwwo.oWWWWWo..owwwwwo.oWWWWWo.......',
      '.....ooooo...ooooo....ooooo...ooooo........',
      '...........................................',
    ],
    [
      '...............................o....o......',
      '..............................obo..obo.....',
      '..............................obboopbo.....',
      '..............................obbbbppbo....',
      '..............................obccccbbo....',
      '...ooo.......................obbccccbbbo...',
      '..obbbo......................obbbccbbbbo...',
      '..obbco....................oobbbbbbewbwwo..',
      '...occco.....oooooooooooooowwwbbbbbeebwwo..',
      '....obbbooooowwbbbbbbcccccccwwbbbbbbbbwwpo.',
      '.....oocccccccbbbbbbcccccccccwbbbbbbwwwwwo.',
      '......occccbccbbbbbbccccccccccwbbwwwwwwwo..',
      '.....occcccbccbbbbbbbcccccccccwwbwwwwwwo...',
      '.....occbcccbccbbbbbbbcccccccwwwwwwwooo....',
      '.....occbcccbccbbbbbbbbcccccwwwwwwwo.......',
      '.....occcbccccccbbbbbbbwcccwwwwwwwwo.......',
      '.....owwcbccccccbbbbbbwwwwwwwwwwwwwo.......',
      '.....owwcccccccwwbbbbbwwwwwwwwwwwwo........',
      '......owwcccccwwwbbbbwwwwwwwwwwwwwo........',
      '.......owwwwwwwwwwbbwwwwwwwwwwwwoo.........',
      '........owwwwwwwwwwwwwwwwwwwwwwo...........',
      '........owwwwwwwwwwwwwwwwwwwwwo............',
      '........owwwwwooooooooooowwwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwo...........owwwwo............',
      '........owwwwwo..........owwwwwo...........',
      '.........ooooo............ooooo............',
      '...........................................',
    ],
  ],
};

// おすわりで 向かって左の前足を上げる（おもちゃにパンチ）。左に3列ぶん前足の場所をあけてある
const CAT_BIG_PAW = [
  "........o............o.....",
  ".......obo..........obo....",
  ".......obpo........opco....",
  ".......obpboooooooobpco....",
  ".......obbbbccccccbbbco....",
  ".......obbbbccccccbbbbo....",
  ".......obbbbbcwwccbbbbo....",
  ".......obbWebbwwbbWgbbo....",
  ".......obbeebwwwwbggbco....",
  "..ooo..obbbbwwppwwbbcco....",
  ".owwwo.obbwwmmwwmmwwcco....",
  "owwwwwo.owwwwwwwwwwwco.....",
  "owpppwo..owwwwwwwwwwo......",
  ".owpwwwo.owwwwwwwwwwo......",
  "..owwwwwowwwwwwwwwwwwo.....",
  "...owwwwwwwwwwwwwwwwwwo....",
  "....owwwwwwwwwwwwwwwwwo....",
  ".....oowwwwwwwwwwwwwwwo....",
  ".......owwwwwwwwwwwwwwo....",
  ".......owwoowwwwwwwwwwo....",
  ".......owwwowwwwwwwwwwo....",
  ".......owwwwwwwwwwwwwwo....",
  ".......owwwwwwwwwwwwwwo....",
  "......obwwwwwwwwwwwwwwwo...",
  "......obbwwwwwwwwwwowwwo...",
  ".....obbbwwwwwwwwwwowwwwo..",
  ".....obbbbwwwwwwwwwowwwwo..",
  ".....obbbbwwwwwwwwwowwwwo..",
  ".....obbbbwwwwwwwwwowwwwo..",
  ".....obbbbwwwwwwwwwowwwwo..",
  ".....obbbbwwwwwwwwwowwwwwo.",
  ".....obbbbwwwwwwwwwowwwwobo",
  ".....obbbwwwwwwwwwwowwwwobo",
  "......obbowwwwwwwwwwowwocco",
  "......obbowwwwwwwwwwowwocco",
  ".......oowwwwwwwwwwwwoo.oo.",
  ".........oooooooooooo......",
];

// 正面を 向いて 立つ（タイトルで 歩いてきて おすわりする 前の 1こま）。頭と 首は おすわりと 同じ 行（首輪・リボンは bigFront の 位置）。
// 正面からは 後ろ足は 前足の 真うしろに かくれて 見えない（外には 出ない）。向かって左の わき腹の はしに 黒
const CAT_BIG_STAND = [
  ".....o............o.....",
  "....obo..........obo....",
  "....obpo........opco....",
  "....obpboooooooobpco....",
  "....obbbbccccccbbbco....",
  "....obbbbccccccbbbbo....",
  "....obbbbbcwwccbbbbo....",
  "....obbWebbwwbbWgbbo....",
  "....obbeebwwwwbggbco....",
  "....obbbbwwppwwbbcco....",
  "....obbwwmmwwmmwwcco....",
  ".....owwwwwwwwwwwco.....",
  "......owwwwwwwwwwo......",
  "......owwwwwwwwwwo......",
  ".....owwwwwwwwwwwwo.....",
  "....obwwwwwwwwwwwwwo....",
  "....obwwwwwwwwwwwwwo....",
  "....obbwwwwwwwwwwwwo....",
  "....obbwwwwwwwwwwwwo....",
  "....obbwwwwwwwwwwwwo....",
  "....obbwwwwwwwwwwwwo....",
  "....owbwwwwwwwwwwwwo....",
  ".....owwwwwwwwwwwwo.....",
  "......owwwwoowwwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  "......owwwo..owwwo......",
  ".......ooo....ooo.......",
];

// うしろ姿のおすわり（なでなで用。いまは どの画面でも 使っていない）：形は 正面の おすわりと 同じ（頭 はば14・体 少し 丸く）。柄は うしろ姿の 写真（IMG_0749〜0752）から。
// 頭の うしろは 茶、向かって右（ねこの 右）の 耳と 頭の 上は 黒、首の 両わきに 白（首に ふちの 線は 入れない）。背中は 茶で、黒は 肩の まん中から 背骨に そって 右下へ。
// 左に 黒い しま、右下に 黒い ぶち、下の 両わきは 白。しっぽは 短く 床に そって 右へ（2こまで 先を ゆらす。先は 黒）
const CAT_BIG_BACK_A = [
  ".....o............o.......",
  "....obo..........obo......",
  "....obco........obbo......",
  "....occcoooooooobbbo......",
  "....occcccccccbbbbbo......",
  "....occcccccccbbbbbo......",
  "....occccccccccbbbbo......",
  "....occccccccccbbbbo......",
  "....occcccccccccbbbo......",
  "....occcccccccccccco......",
  "....occcccccccccccco......",
  ".....occcccccccccco.......",
  "......owwccccccwwo........",
  "......oowccccccwoo........",
  ".....owwcccbbbccwwo.......",
  "....owwcccbbbbbccwwo......",
  "....owccccbbbbbbccwo......",
  "....occcccbbbbbbbcco......",
  "....occccccbbbbbbcco......",
  "....occccccbbbbbbbco......",
  "....occcccccbbbbbbco......",
  "....ocbcccccbbbbbbco......",
  "....occbccccbbbbbbbo......",
  "...occcccccccbbbbbbco.....",
  "...occcccccccbbbbbbbo.....",
  "..occcccccccccbbbbbbco....",
  "..occbcccccccccbbbbbco....",
  "..occcbcccccccccbbbbbo....",
  "..occccbcccccccccbbbbo....",
  "..occcccccccccccccccwo....",
  "..owwccccccccccbbbcwwo.oo.",
  "..owwcccccccccbbbbbwwoobbo",
  "..owwwcccccccccbbbcwwoccbo",
  "...owwccccccccccccwwoccco.",
  "...owwwccccccccccwwwocco..",
  "....oowwccccccccwwooooo...",
  "......oooooooooooo........",
];
const CAT_BIG_BACK_B = [
  ".....o............o.......",
  "....obo..........obo......",
  "....obco........obbo......",
  "....occcoooooooobbbo......",
  "....occcccccccbbbbbo......",
  "....occcccccccbbbbbo......",
  "....occccccccccbbbbo......",
  "....occccccccccbbbbo......",
  "....occcccccccccbbbo......",
  "....occcccccccccccco......",
  "....occcccccccccccco......",
  ".....occcccccccccco.......",
  "......owwccccccwwo........",
  "......oowccccccwoo........",
  ".....owwcccbbbccwwo.......",
  "....owwcccbbbbbccwwo......",
  "....owccccbbbbbbccwo......",
  "....occcccbbbbbbbcco......",
  "....occccccbbbbbbcco......",
  "....occccccbbbbbbbco......",
  "....occcccccbbbbbbco......",
  "....ocbcccccbbbbbbco......",
  "....occbccccbbbbbbbo......",
  "...occcccccccbbbbbbco.....",
  "...occcccccccbbbbbbbo.....",
  "..occcccccccccbbbbbbco....",
  "..occbcccccccccbbbbbco....",
  "..occcbcccccccccbbbbbo....",
  "..occccbcccccccccbbbbo....",
  "..occcccccccccccccccwo....",
  "..owwccccccccccbbbcwwo....",
  "..owwcccccccccbbbbbwwo....",
  "..owwwcccccccccbbbcwwo.oo.",
  "...owwccccccccccccwwocobbo",
  "...owwwccccccccccwwwocccbo",
  "....oowwccccccccwwooooooo.",
  "......oooooooooooo........",
];

// ---- ハート ----
// 小さい・大きい ハート（ドットの大きさは同じで、形の大きさだけ ちがう）
const HEART_S = ['.o.o.', 'ohoho', 'ohhho', '.oho.', '..o..'];
const HEART_L = ['.ooo.ooo.', 'ohhhohhho', 'ohwhhhhho', 'ohwhhhhho', '.ohhhhho.', '..ohhho..', '...oho...', '....o....'];
const HEART = [
  '.oo.oo.',
  'ohhohho',
  'ohwhhho',
  '.ohhho.',
  '..oho..',
  '...o...',
];

const CLOCK = ['..ooo..', '.owwwo.', 'owwowwo', 'owwoowo', 'owwwwwo', '.owwwo.', '..ooo..'];
const STAR = ['...o...', '..oyo..', 'ooyyyoo', 'oyyyyyo', '.oyyyo.', '.oyoyo.', '.oo.oo.'];
const COIN = ['..ooo..', '.oyyyo.', 'oyywyyo', 'oyyyyyo', 'oyyyyyo', '.oyyyo.', '..ooo..'];

const DROP = ['..o..', '.obo.', '.obo.', 'obbbo', 'obwbo', 'obbbo', '.ooo.'];
const PAW = ['p.p.p', '.....', '.ppp.', 'ppppp', 'ppppp', '.p.p.'];
const BOLT = ['..oo.', '.oyo.', 'oyyo.', 'oyyyo', '.oyyo', '.oyo.', '.oo..'];

// タイトルの おすわり（正面）。頭と胸の1段目（0〜9行目）は 正面の絵（首輪・すず・リボンも のる）、10行目から下が ここ。
// 1つの形に 2こま（しっぽ：ねかせる／上げる）。右の2列は しっぽのぶん
const SIT_STYLES = {
  // ① すらり：胸と前足が縦に長い（写真 IMG_0183 に近い）。おしりは下のほうで 1ドットずつ ふくらむ
  1: [
    [
      '...ocwwwwwwbo.....',
      '...owwwwwwwwo.....',
      '...owwwwwwwwo.....',
      '...owwwwwwwwo.....',
      '...occwwwwbbo.....',
      '..occowwwwobbo....',
      '..occowwwwobbo....',
      '..occowwwwobbo....',
      '..occowwwwobboooo.',
      '..occowwwwobbccbo.',
      '..ooooooooooooooo.',
    ],
    [
      '...ocwwwwwwbo.....',
      '...owwwwwwwwo.....',
      '...owwwwwwwwo.....',
      '...owwwwwwwwo.....',
      '...occwwwwbbo.....',
      '..occowwwwobboo...',
      '..occowwwwobbobo..',
      '..occowwwwobboco..',
      '..occowwwwobboco..',
      '..occowwwwobbcco..',
      '..oooooooooooooo..',
    ],
  ],
  // ② つりがね：首から下へ だんだん広がる（スケッチ IMG_0245 の形）
  2: [
    [
      '...ocwwwwwwbo.....',
      '...ocwwwwwwbo.....',
      '..occwwwwwwbbo....',
      '..occwwwwwwbbo....',
      '..occowwwwobbo....',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occcowwwwobbboooo',
      '.occcowwwwobbbccbo',
      '.ooooooooooooooooo',
    ],
    [
      '...ocwwwwwwbo.....',
      '...ocwwwwwwbo.....',
      '..occwwwwwwbbo....',
      '..occwwwwwwbbo....',
      '..occowwwwobbo....',
      '.occcowwwwobbboo..',
      '.occcowwwwobbbobo.',
      '.occcowwwwobbboco.',
      '.occcowwwwobbboco.',
      '.occcowwwwobbbcco.',
      '.oooooooooooooooo.',
    ],
  ],
  // ③ 前足くっきり：前足は つま先で 2本に わかれる。両わきに 後ろ足の先（白）
  3: [
    [
      '...ocwwwwwwbo.....',
      '...owwwwwwwwo.....',
      '...owwwwwwwwo.....',
      '..ocwwwwwwwwbo....',
      '.occowwwwwwobbo...',
      '.occowwwwwwobbo...',
      '.occowwwwwwobbo...',
      '.occowwwwwwobbo...',
      '.occowwwwwwobboooo',
      '.owwowwoowwowwccbo',
      '.ooooooooooooooooo',
    ],
    [
      '...ocwwwwwwbo.....',
      '...owwwwwwwwo.....',
      '...owwwwwwwwo.....',
      '..ocwwwwwwwwbo....',
      '.occowwwwwwobbo...',
      '.occowwwwwwobboo..',
      '.occowwwwwwobbobo.',
      '.occowwwwwwobboco.',
      '.occowwwwwwobboco.',
      '.owwowwoowwowwcco.',
      '.oooooooooooooooo.',
    ],
  ],
  // ④ しっぽを前に：②の体で、しっぽを 前足の前に くるりと回す。先が はねる
  4: [
    [
      '...ocwwwwwwbo.....',
      '...ocwwwwwwbo.....',
      '..occwwwwwwbbo....',
      '..occwwwwwwbbo....',
      '..occowwwwobbo....',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occoooooooobbo...',
      '.ocobccccccccco...',
      '.oooooooooooooo...',
    ],
    [
      '...ocwwwwwwbo.....',
      '...ocwwwwwwbo.....',
      '..occwwwwwwbbo....',
      '..occwwwwwwbbo....',
      '..occowwwwobbo....',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occcowwwwobbbo...',
      '.occoowwwwobbbo...',
      '.ocobooooooobbo...',
      '.ococccccccccco...',
      '.oooooooooooooo...',
    ],
  ],
  // ⑤ なでなでの絵の模様：体の右がわに茶、左のおしりは黒・右のおしりは白、しっぽは黒（かまって画面の 大きい おすわりに 合わせる）
  5: [
    [
      '...owwwwwwwco.....',
      '...owwwwwwwco.....',
      '...owwwwwwcco.....',
      '...owwwwwwcco.....',
      '...owwwwwwcco.....',
      '..obbowwwwocco....',
      '..obbowwwwocco....',
      '..obbowwwwowwo....',
      '..obbowwwwowwoooo.',
      '..obbowwwwowwbbbo.',
      '..ooooooooooooooo.',
    ],
    [
      '...owwwwwwwco.....',
      '...owwwwwwwco.....',
      '...owwwwwwcco.....',
      '...owwwwwwcco.....',
      '...owwwwwwcco.....',
      '..obbowwwwoccoo...',
      '..obbowwwwoccobo..',
      '..obbowwwwowwobo..',
      '..obbowwwwowwobo..',
      '..obbowwwwowwbbo..',
      '..oooooooooooooo..',
    ],
  ],
};
export const SIT_STYLE_IDS = Object.keys(SIT_STYLES).map(Number);
// タイトルで 3倍に して歩くときの足（4こま：ふみ出す → 足をそろえる → 逆に ふみ出す → そろえる）。
// 足は ななめにするが、段の長さを そろえて 1本の まっすぐな ななめ線に見せる（段が ばらばらだと 変なところに ひざが あるように見える）。
const FAR_LEG = '#d9d0c2'; // 4本足の 奥の足の色（E）
// 猫の歩き方（しらべた こと）：足は 後ろ → 同じ側の前 → 反対の後ろ → 反対の前 の順（右後ろ→右前→左後ろ→左前）。
// 左右の後ろ足どうし・前足どうしは 半周期ずれて 逆に動くので、4本見えるときは 各組が 1本 内・1本 外へ「ハ」の字にひらく。
// 横から見て 左右の足が 交差するときは 2本に 重なる。
const TITLE_WALK_STYLES = {
  // A：1ドット ななめ（2段ごとに 1ドット ずれる、段の長さは そろえる）
  A: [
    ['...owo.....owo..', '...owo.....owo..', '..owo.......owo.', '..owo.......owo.', '..ooo.......ooo.'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owo.....owo..', '...owo.....owo..', '....owo...owo...', '....owo...owo...', '....ooo...ooo...'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
  ],
  // B：2ドット ななめ（つけねの1段のあと 2段ごとに 1ドット）
  B: [
    ['...owo.....owo..', '..owo.......owo.', '..owo.......owo.', '.owo.........owo', '.ooo.........ooo'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owo.....owo..', '....owo...owo...', '....owo...owo...', '.....owo.owo....', '.....ooo.ooo....'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
  ],
  // C：Bに 足を上げるこまを足す（前へ はこぶ足は 1段みじかく、少し前へ）
  C: [
    ['...owo.....owo..', '..owo.......owo.', '..owo.......owo.', '.owo.........owo', '.ooo.........ooo'],
    ['...owo.....owo..', '...owo.....owo..', '....owo....owo..', '....ooo....owo..', '...........ooo..'],
    ['...owo.....owo..', '....owo...owo...', '....owo...owo...', '.....owo.owo....', '.....ooo.ooo....'],
    ['...owo.....owo..', '...owo.....owo..', '...owo......owo.', '...owo......ooo.', '...ooo..........'],
  ],
  // D：4本足（奥の2本も 白。止まると 手前・奥・奥・手前 と ならぶ。ななめに 向かい合う足が いっしょに動く）
  D: [
    ['...owowo.owowo..', '..owo.owowo.owo.', '..owo.owowo.owo.', '.owo...owo...owo', '.ooo...ooo...ooo'],
    ['...owowo.owowo..', '...owowo.owowo..', '...owowo.owowo..', '...owowo.owowo..', '...ooooo.ooooo..'],
    ['...owowo.owowo..', '....owo...owo...', '....owo...owo...', '...owowo.owowo..', '...ooooo.ooooo..'],
    ['...owowo.owowo..', '...owowo.owowo..', '...owowo.owowo..', '...owowo.owowo..', '...ooooo.ooooo..'],
  ],
  // E：Dの 奥の2本を 少し暗い色（W）の ベタ塗りに
  E: [
    ['...owoWo.oWowo..', '..owo.oWoWo.owo.', '..owo.oWoWo.owo.', '.owo...oWo...owo', '.ooo...ooo...ooo'],
    ['...owoWo.oWowo..', '...owoWo.oWowo..', '...owoWo.oWowo..', '...owoWo.oWowo..', '...ooooo.ooooo..'],
    ['...owoWo.oWowo..', '....owo...owo...', '....owo...owo...', '...oWowo.owoWo..', '...ooooo.ooooo..'],
    ['...owoWo.oWowo..', '...owoWo.oWowo..', '...owoWo.oWowo..', '...owoWo.oWowo..', '...ooooo.ooooo..'],
  ],
  // G：2こま（棒立ちで 手前の2本 ／ ひらいて 4本）。奥の足も 白
  G: [
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owowo.owowo..', '..owowo...owowo.', '..owowo...owowo.', '.owowo.....owowo', '.ooooo.....ooooo'],
  ],
  // H：Gの 奥の足を 少し暗い色に
  H: [
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owoWo.oWowo..', '..owoWo...oWowo.', '..owoWo...oWowo.', '.owoWo.....oWowo', '.ooooo.....ooooo'],
  ],
  // I：Hの ひらきを 小さく（1ドット）
  I: [
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owoWo.oWowo..', '...owoWo.oWowo..', '..owoWo...oWowo.', '..owoWo...oWowo.', '..ooooo...ooooo.'],
  ],
  // J：実際の歩き方から（2こま）。交差して2本 ↔ ひらいて4本（後ろ足の組も 前足の組も 1本が内・1本が外へ「ハ」の字。手前の2本が前・奥の2本が後ろ）。奥の足は少し暗い色
  J: [
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owo.....owo..', '..oWowo...oWowo.', '..oWowo...oWowo.', '.oWo.owo.oWo.owo', '.ooo.ooo.ooo.ooo'],
  ],
  // K：Jを 4こまに。ひらく → 交差 → 逆に ひらく（手前の2本が後ろ・奥の2本が前） → 交差
  K: [
    ['...owo.....owo..', '..oWowo...oWowo.', '..oWowo...oWowo.', '.oWo.owo.oWo.owo', '.ooo.ooo.ooo.ooo'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owo.....owo..', '..owoWo...owoWo.', '..owoWo...owoWo.', '.owo.oWo.owo.oWo', '.ooo.ooo.ooo.ooo'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
  ],
  // L：Kの 奥の足も 白（手前と奥の 区別が つかないので、2つの ひらきが 同じ絵に見える）
  L: [
    ['...owo.....owo..', '..owowo...owowo.', '..owowo...owowo.', '.owo.owo.owo.owo', '.ooo.ooo.ooo.ooo'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
    ['...owo.....owo..', '..owowo...owowo.', '..owowo...owowo.', '.owo.owo.owo.owo', '.ooo.ooo.ooo.ooo'],
    ['...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...owo.....owo..', '...ooo.....ooo..'],
  ],
};
// おすわりの絵：形ごとに しっぽ2こま × 目あき／まばたき
function titleCat(front, pal) {
  const head = front.slice(0, 10).map((r) => `${r}..`);
  const make = (body, blink) => makeSprite([...head, ...body].map((r, i) => (blink && i === 5 ? r.replace('e', 'o').replace('g', 'o') : r)), pal);
  return Object.fromEntries(Object.entries(SIT_STYLES).map(([id, frames]) => [id, frames.map((body) => ({ open: make(body, false), blink: make(body, true) }))]));
}

export const SPR = {};

// てらまるの絵を（つけている 首輪・リボンを のせて）作りなおす。ショップで つけかえたときにも呼ぶ
export function dressCat(items = []) {
  const wp = wearPal(items);
  const P = { ...CAT, ...wp };
  const R = { ...RIGHT_PAL, ...wp };
  const L = { ...LEFT_PAL, ...wp };
  const B = { ...BIG_PAL, ...wp };
  const front = dress('front', FRONT_TOP, items);
  const back = dress('back', BACK_TOP, items);
  const side = dress('side', SIDE_TOP, items);
  SPR.cat = {
    down: frames(front, FB_LEGS, P),
    up: frames(back, FB_LEGS, P),
    right: frames(side, SIDE_LEGS, R),
    left: frames(side, SIDE_LEGS, L, true),
  };
  // さくを すり ぬける 細い てらまる（うえの。play の action 'squeeze'）：[コマa, コマb]
  //   頭（顔）は そのまま。体だけ 細く 長く のびる（正面・うしろは 体が はば 4 で たてに 長く、横は 胴が 長く うすく）。a・b で 足を 交互に
  SPR.catThin = {
    down: thinFB(front, P, THIN_HEAD.front),
    up: thinFB(back, P, THIN_HEAD.back),
    right: thinSide(side, R),
    left: thinSide(side, L, true),
  };
  // てらまりんぐ画面の パンチ（前足を 上げて たたく）：4方向
  SPR.catPunch = {
    down: makeSprite(punchFB(front, true), { ...P, n: FAR_LEG }),
    up: makeSprite(punchFB(back, false), { ...P, n: FAR_LEG }),
    right: makeSprite(punchSide(side), { ...R, W: FAR_LEG }),
    left: makeSprite(punchSide(side), { ...L, W: FAR_LEG }, { flip: true }),
  };
  const lying = dress('lying', LYING, items);
  SPR.catLying = makeSprite(lying, P);
  SPR.catLyingIn = makeSprite(lying.map((r) => `.${r.slice(0, 7)}${r.slice(8)}`), P); // 「よこにしてね」の枠の中
  // タイトル画面の てらまる（正面・すわり）：しっぽ2つ × 目あき／まばたき
  SPR.catTitle = titleCat(front, P);
  SPR.catTitleWalk = Object.fromEntries(Object.entries(TITLE_WALK_STYLES).map(([id, fr]) => [id, fr.map((legs) => makeSprite([...side, ...legs], { ...R, W: FAR_LEG }))]));
  // かまって画面の大きい てらまる（等倍で描いた絵）
  SPR.catHD = {
    paw: makeSprite(dress('bigPaw', CAT_BIG_PAW, items), B),
    down: makeSprite(dress('bigFront', CAT_BIG_FRONT, items), B),
    downBlink: makeSprite(bigBlink(dress('bigFront', CAT_BIG_FRONT, items)), B), // まばたき
    stand: makeSprite(dress('bigFront', CAT_BIG_STAND, items), { ...B, n: FAR_LEG }), // 正面を 向いて 立つ
    right: makeSprite(dress('bigSide', CAT_BIG_WALK.real[1], items), { ...B, W: FAR_LEG }), // 横向きで 立つ（歩く絵の 足が そろった こま）
    punch: makeSprite(overlayRows(dress('bigRear', CAT_BIG_REAR, items), CAT_BIG_REAR_ARM), { ...B, W: FAR_LEG }), // おもちゃに パンチ（後ろ足で 立って 前足を 上げる）
    walk: Object.fromEntries(Object.entries(CAT_BIG_WALK).map(([id, fr]) => [id, fr.map((rows) => makeSprite(id === 'real' ? dress('bigSide', rows, items) : rows, { ...B, W: FAR_LEG }))])), // 歩く（real が いまの絵。首輪・リボンも のる）
    back: [makeSprite(dress('bigBack', CAT_BIG_BACK_A, items), B), makeSprite(dress('bigBack', CAT_BIG_BACK_B, items), B)],
  };
}

// 細い てらまる（正面・うしろ）：頭も 体も 細く（はば 8）、たてに 長く のびる。顔は 目の まわりを 白く して、目を 目の 色の 横線に くずす（ぎゅっと つぶる。向かって 左は 茶、右は 黄緑。2026-12-16 ユーザー E）。
//   胴は まん中の 4つだけ 残して 2行 足す。足は 細い 胴の 下に 2本
const THIN_HEAD = {
  front: [
    '.....o....o.....',
    '....obo..obo....',
    '....opcoocbo....',
    '....obcwwcbo....',
    '....obwwwwbo....',
    '....oeewwggo....',
    '....owwppwwo....',
    '....owwwwwwo....',
    '.....owwwwo.....',
  ],
  back: [
    '.....o....o.....',
    '....oco..obo....',
    '....occoobbo....',
    '....occcbbbo....',
    '....occcbbbo....',
    '....occcbbbo....',
    '....occccbbo....',
    '....owccbbwo....',
    '.....occbbo.....',
  ],
};
const THIN_FB_LEGS = {
  a: ['.....owoowo.....', '.....owoowo.....', '.....owoooo.....', '.....ooo........'],
  b: ['.....owoowo.....', '.....owoowo.....', '.....oooowo.....', '........ooo.....'],
};
function thinFB(top, pal, head) {
  const body = top.slice(9).map((r) => `.....o${r[4]}${r[7]}${r[8]}${r[11]}o.....`);
  const rows = [...head, ...body, ...body.slice(-2)];
  return ['a', 'b'].map((k) => makeSprite([...rows, ...THIN_FB_LEGS[k]], pal));
}
// 細い てらまる（横）：高さは ふだんと 同じ（体の 高さは 正面・うしろでも かわらない）。胴の まん中に 4れつ 足して 前後に 長く のびる。目は よこに ほそく（ぎゅっと つぶる）
function thinSide(top, pal, flip = false) {
  const wide = (r) => r.slice(0, 7) + r[7].repeat(4) + r.slice(7);
  const rows = top.map((r) => r.replace('FE', 'EE')).map(wide);
  return ['a', 'b'].map((k) => makeSprite([...rows, ...SIDE_LEGS[k].map(wide)], pal, { flip }));
}

// 大きい 正面の 目を とじる（7行目の 目と 光は 毛の色、8行目は ふちの 色の 線）
// パンチ（おもちゃ）：後ろ足で 立って 体を ななめに し、手前の 前足を 顔の 前へ 上げる（肉球は おもちゃへ）。
// 頭は 横向きの 絵と 同じ（左へ5・下へ3）。奥の 前足（W）は 胸の 前で 少しだけ。上げる 前足は 首輪・すずの あとに 重ねる
const CAT_BIG_REAR = [
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '.......................ooooo......................',
  '.....................oowwwwwoo....................',
  '....................owwwwwwwwwo...ooo.............',
  '...................owwwwwwwwwwwo.oWWWo............',
  '..................ocwwwwwwwwwwwo.oWWWo............',
  '.................occcwwwwwwwwwwwoWWWWo............',
  '................occcccwwwwwwwwwwWWWWo.............',
  '................obcccccwwwwwwwwWWWWo..............',
  '...............obbbcccwwwwwwwWWWWWWo..............',
  '..............obbbbbcwwwwwwWWWWWWoo...............',
  '.............obbbbbbbwwwwwWWWWWWo.................',
  '............occbbbbbcwwwwWWWWwwo..................',
  '.ooo.......occcccbbcwwwwwwWWwwo...................',
  'obbbo.....occccccccwwwwwwwwwwo....................',
  'obbbo....occbcccccwwwwwwwwwwo.....................',
  'obbbcoooocccbccccwwwwwwwwwwo......................',
  '.obbcccccbcccbcccwwwwwwwwwo.......................',
  '.obbcccccccccccccwwwwwwwwo........................',
  '..ooccccccbccccccwwwwwwwo.........................',
  '....ooocccccccwwwwwwwwwo..........................',
  '.......occcccwwwwwwwwwwo..........................',
  '.......occccwwwwwwwwwwo...........................',
  '........occwwwwwwwwWWWWo..........................',
  '........ocwwwwwwwwwWWWWo..........................',
  '.........owwwwwwwwoWWWWo..........................',
  '..........oowwwwwwoWWWWo..........................',
  '............owwwwwoWWWWo..........................',
  '............owwwwwoWWWWo..........................',
  '............owwwwwoWWWWo..........................',
  '............owwwwwoWWWWo..........................',
  '............owwwwwoWWWWo..........................',
  '............owwwwwoWWWWWo.........................',
  '............owwwwwwooooo..........................',
  '.............oooooo...............................',
];
const CAT_BIG_REAR_ARM = [
  '..................................................',
  '..................................................',
  '..................................................',
  '..........................o....o..................',
  '.........................obo..obo.................',
  '.........................obboopbo.................',
  '.........................obbbbppbo....ooo.........',
  '.........................obccccbbo...owwwo........',
  '........................obbccccbbbo.owwwwo........',
  '........................obbbccbbbbo.owwwpo........',
  '.......................obbbbbbewbwwowwwwpo........',
  '........................obbbbbeebwwowwwwo.........',
  '.........................bbbbbbbbwowwwwo..........',
  '.........................bbbbbbwwowwwwo...........',
  '..........................bb..wwowwwwo............',
  '...........................b....wwwww.............',
  '..............................owwwwwo.............',
  '.............................owwwwwo..............',
  '............................wwwwwwo...............',
  '...........................wwwwwoo................',
  '..........................wwwwwo..................',
  '..........................wwwwo...................',
  '..........................wwwo....................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
  '..................................................',
];

// rows の 上に top を 重ねる（top の '.' は すける。はばは 広い方に）
function overlayRows(rows, top) {
  return top.map((t, y) => [...t].map((ch, x) => (ch !== '.' ? ch : (rows[y] ?? '')[x] ?? '.')).join(''));
}

function bigBlink(rows) {
  return rows.map((r, i) => (i === 7 ? r.replace('We', 'bb').replace('Wg', 'bb') : i === 8 ? r.replace('ee', 'oo').replace('gg', 'oo') : r));
}

// ショップで ためしに つけた 大きい正面の てらまる（つける物の組み合わせごとに 作りおき）
const TRY = {};
export function catTryOn(items) {
  const key = items.map((it) => it.id).sort().join(',');
  TRY[key] ??= makeSprite(dress('bigFront', CAT_BIG_FRONT, items), { ...BIG_PAL, ...wearPal(items) });
  return TRY[key];
}

// ショップの たなに出す、品物だけの絵
const ICON = {};
export function itemIcon(item) {
  ICON[item.id] ??= makeSprite(itemRows(item), { ...CAT, ...wearPal([item]) });
  return ICON[item.id];
}

const BIG_SIZE = { oyabun: BIG_PERSON, kurofuku: BIG_KOBUN, kurofukuB: BIG_KOBUN };

export function buildSprites() {
  dressCat([]);
  // ほかの猫（形はてらまると同じで、色ちがい）：黒猫・グレーのしま猫
  const STRAY = {
    black: { ...CAT, c: '#3d3640', b: '#2e2a32', w: '#4f4856', e: '#e8d040', g: '#e8d040', p: '#c87080' },
    tabby: { ...CAT, c: '#9a9aa4', b: '#5e5e68', w: '#e4e4ea', e: '#7ab040', g: '#7ab040' },
  };
  SPR.strays = {};
  for (const [k, pal] of Object.entries(STRAY)) {
    const side = { ...pal, H: pal.c, F: pal.c, E: pal.e };
    SPR.strays[k] = {
      down: frames(FRONT_TOP, FB_LEGS, pal),
      up: frames(BACK_TOP, FB_LEGS, pal),
      right: frames(SIDE_TOP, SIDE_LEGS, side),
      left: frames(SIDE_TOP, SIDE_LEGS, side, true),
    };
  }
  SPR.boss = bossSprites(makeSprite); // ボスねこ（大きなハチワレ。art/bosscat.js）
  // おしりを前へ寄せたコマ：後ろ足の先より右の1列を抜いて、左を1つ空ける（ドットはくずさない）
  SPR.heart = makeSprite(HEART, { o: '#8a2040', h: '#f06080', w: '#ffd0dc' });
  SPR.hearts = [HEART_S, HEART, HEART_L].map((r) => makeSprite(r, { o: '#8a2040', h: '#f06080', w: '#ffd0dc' })); // 小・中・大
  SPR.drop = makeSprite(DROP, { o: '#1f4f9a', b: '#4aa0e0', w: '#ffffff' });
  SPR.dropEmpty = makeSprite(DROP, { o: '#8a8a90', b: '#d8d4cc', w: '#eeeae2' });
  SPR.paw = makeSprite(PAW, { p: '#d06070' });
  SPR.bolt = makeSprite(BOLT, { o: '#8a5a10', y: '#f8d838' });
  SPR.clock = makeSprite(CLOCK, { o: '#3a2a20', w: '#fbf8f0' });
  SPR.star = makeSprite(STAR, { o: '#8a5a10', y: '#f8c838' });
  SPR.coin = makeSprite(COIN, { o: '#8a5a10', y: '#f0b828', w: '#fff0b0' });
  SPR.heartEmpty = makeSprite(HEART, { o: '#8a2040', h: '#e8d8c8', w: '#f4ece0' });
  SPR.food = {};
  for (const [k, f] of Object.entries(FOOD_ROWS)) SPR.food[k] = makeSprite(f.rows, f.pal);
  SPR.foodIcon = makeSprite(FOOD_ICON.rows, FOOD_ICON.pal);
  // すなはまの 生きもの（うみべ）：[歩き1, 歩き2, かくれる]。右向き、足もとは 下の まん中
  const pad = (rows) => { const w = rows[0].length + 2; return ['.'.repeat(w), ...rows.map((r) => `.${r}.`), '.'.repeat(w)]; };
  const ring = (rows) => rows.map((r, y) => [...r].map((ch, x) => (ch === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => 'CrRsSbw'.includes(rows[y + dy]?.[x + dx] ?? '.')) ? 'o' : ch)).join(''));
  const crit = (rows, pal) => makeSprite(ring(pad(rows)), { o: '#2a2a30', w: '#ffffff', ...pal });
  // カニ：ハサミを 上げて ひらく。目は 白（まわりは ふち）。足は こい 赤の 線
  const KANI = { C: '#e85a40', r: '#d84030', R: '#a83024', l: '#a83024' };
  const kaniTop = ['C.C.......C.C', 'CCC.w...w.CCC', '.C..r...r..C.', '.CrrrrrrrrrC.', '..rrrrrrrrr..', '...rRrrrRr...'];
  const kani1 = crit([...kaniTop, '..l.l...l.l..', '.l..l...l..l.'], KANI);
  const kani2 = crit([...kaniTop, '...l.l.l.l...', '..l..l.l..l..'], KANI);
  // ヤドカリ：貝は 3しゅるい（A 白と 茶の まき貝／B ピンクの まき貝／C 青むらさきの まるい 貝）
  const YADO = { r: '#e07040', C: '#c85030', l: '#b84a2a', b: '#4a3426' };
  const cone = ['...s......', '..sSs.....', '.sssss.w..', '.SSSSS.r..', 'sssssssrr.', 'SSSSSSSrrC', '.sssss.rrC'];
  const coneHide = ['...s......', '..sSs.....', '.sssss....', '.SSSSS....', 'sssssssb..', 'SSSSSSSb..', '.sssss....', '..........'];
  const round = ['..sss.....', '.sSSss..w.', 'sSssSs..r.', 'sSsSssrrrC', '.sSSssrrrC'];
  const roundHide = ['..sss.....', '.sSSss....', 'sSssSs....', 'sSsSssb...', '.sSSss....', '..........'];
  const yado = (top, legs, hide, pal) => [crit([...top, legs[0]], pal), crit([...top, legs[1]], pal), crit(hide, pal)];
  SPR.critter = {
    kani: [kani1, kani2, kani1],
    yadokari: yado(cone, ['....l.l.l.', '...l.l.l..'], coneHide, { ...YADO, s: '#f4ecdc', S: '#a8704a' }),
    yadokariB: yado(cone, ['....l.l.l.', '...l.l.l..'], coneHide, { ...YADO, s: '#f6c0cc', S: '#c0607a' }),
    yadokariC: yado(round, ['..ss..l.l.', '..ss.l.l..'], roundHide, { ...YADO, s: '#a8a8d8', S: '#5a5a98' }),
  };
  SPR.capsules = ['#f080a8', '#f0c040', '#7ac8f0', '#8ad070'].map((c) => capsuleSprite(c)); // ガチャガチャの カプセル（上が 色・下が とうめい。6×6）
  SPR.finds = {};
  for (const [k, f] of Object.entries(FIND_ROWS)) SPR.finds[k] = makeSprite(f.rows, f.pal); // おとしもの
  SPR.tenbo = tenbo; // スカイツリーの てんぼうだいの ながめ（scenes/tenbo.js。art/skytree.js）
  SPR.sakurabito = makeSakurabito(); // 桜の 人型（サクヤヒメ戦。art/fuji.js）
  SPR.people = {};
  for (const [id, t] of Object.entries(TARGETS)) {
    // 街の絵：[立ち, あるき, しゃがんで なでる（腕を のばす）, ただ しゃがむ（両手 ひざ）]
    if (t.kind === 'human') SPR.people[id] = [makePerson(t.look), makePerson(t.look, true), makeCrouch(t.look, undefined, 'pet'), makeCrouch(t.look, undefined, 'knee')];
    if (t.look?.shafu) { const w = makePerson(t.look, false, 'wipe'); SPR.people[id] = [makeShafuRun(t.look, false), makeShafuRun(t.look, true), w, w]; } // あさくさの 車夫さん：横むきで 人力車を ひいて 走る。休む ときは 前を 向いて あせを ふく
    if (t.look?.photoPose) SPR.people[id][2] = makePerson(t.look, false, 'photo'); // あさくさの 観光客：カメラを かまえる
    if (t.look?.careCrouch) SPR.people[id][2] = makeCrouch(t.look, 'together', 'care'); // あんないの おねえさん：たおれた てらまるを 看病（手を そろえ、ひざの 前に 救急箱）
    if (t.look?.cupCrouch) SPR.people[id][2] = makeCrouch(t.look, 'together', 'cup'); // 水うり：足を そろえて しゃがみ、右手で 紙コップを 床に おく（左へは 絵ごと はんてん）
    if (t.look?.lounger) { const s = makeSunbather(t.look); SPR.people[id] = [s, s, s, s]; } // ビーチチェアに ねころぶ 人（うごかない）
    // 大きい人（ドットの 大きさは 同じ。体と 足が 大きい）：おやおやおやぶん と こぶこぶこぶん
    const big = BIG_SIZE[id];
    if (big) SPR.people[id] = [makeBigPerson(t.look, false, big), makeBigPerson(t.look, true, big), makeBigCrouch(t.look, big), makeBigCrouch(t.look, big)];
    if (t.look?.garment === 'sumo') { const s = makeSumo(t.look, false, SUMO_BIG); SPR.people[id] = [s, makeSumo(t.look, true, SUMO_BIG), s, s]; } // おすもうさん（どすこい よこづな）
    // かまって画面の大きい絵（細かいドット）：[立ち, しゃがみ]
    if (t.kind === 'human') SPR.peopleHD = { ...SPR.peopleHD, [id]: [makePortrait(t.look, 'stand'), makePortrait(t.look, t.look.cane ? 'backStand' : 'backSit', { petArm: true })] }; // なでなでは うしろ姿。杖の人は腰が悪いので立ったまま
    // 人のなでなで（アップ）の大きいうしろ姿（肩・背中・腕だけ写る。頭と胸から下は画面の外）
    if (t.kind === 'human') SPR.peopleBig = { ...SPR.peopleBig, [id]: makeBigBack(t.look, 'stand', 2.2, { petArm: true }) };
    if (t.look?.deity) {
      // かみなりもんの 風神・雷神の 像（art/asakusa.js）：うごかない。街の 絵も 大きい 絵も 1まいだけ
      const d = makeDeity(t.look.deity), big = makeDeityBig(t.look.deity);
      SPR.people[id] = [d, d, d, d];
      SPR.peopleHD = { ...SPR.peopleHD, [id]: [big, big] };
      SPR.peopleBig = { ...SPR.peopleBig, [id]: big };
    }
    else if (ZOO[t.look?.type]) {
      // うえのの 動物園の 動物（art/zoo.js）：街は [ふだん, 歩く]、かまっては [ふだん, なでなで]
      SPR.people[id] = makeZooAnimal(t.look.type);
      SPR.animalsHD = { ...SPR.animalsHD, [id]: makeZooAnimalHD(t.look.type) };
    }
    else if (t.look?.type === 'robo') {
      // あきはばらの 店番の ロボット（art/akiba.js）：街は [立ち, 足ぶみ]、かまっては [ふだん, なでなで]
      SPR.people[id] = makeRobo();
      SPR.animalsHD = { ...SPR.animalsHD, [id]: makeRoboHD() };
    }
    else if (id === 'bench' && MACHI.on) { const b = benchNew('paw').img; SPR.people[id] = [b, b]; } // 公園の にくきゅう ベンチ（art/yugu.js）
    else if (ANIMAL_ROWS[id]) SPR.people[id] = ANIMAL_ROWS[id].frames.map((rows) => makeSprite(rows, ANIMAL_ROWS[id].pal));
    // かまって画面の 大きい絵（細かいドット。そのまま 1倍で 出す）
    if (ANIMAL_HD_ROWS[id]) SPR.animalsHD = { ...SPR.animalsHD, [id]: ANIMAL_HD_ROWS[id].frames.map((rows) => Object.assign(makeSprite(rows, ANIMAL_HD_ROWS[id].pal), { hd: true })) };
    if (t.owner) SPR.owners = { ...SPR.owners, [id]: [makePerson(t.owner), makePerson(t.owner, true)] };
    if (t.kid) SPR.kids = { ...SPR.kids, [id]: [makePerson(t.kid), makePerson(t.kid, true), makeCrouch(t.kid, undefined, 'pet'), makeCrouch(t.kid, undefined, 'knee')] };
    if (t.kid) SPR.kidsHD = { ...SPR.kidsHD, [id]: [makePortrait(t.kid, 'stand'), makePortrait(t.kid, 'backSit', { petArm: true })] };
    if (t.kid) SPR.kidsBig = { ...SPR.kidsBig, [id]: makeBigBack(t.kid, 'stand', 2.2, { petArm: true }) };
  }
}
