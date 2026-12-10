// ボスねこ（大きなハチワレ）と、メロメロの山に積む「よこになった人」の絵
//
// ボスねこは てらまる（16×18）より ひとまわり大きい 22×24。大きく見せたいので、この大きさで1ドットずつ描く。
// 頭のてっぺん・背中・耳は黒、ひたいから「八」の字に白がわれて、口のまわり・胸・足は白。
// 目は半分とじた金色（えらそう）、向かって右の目の上に きず。

import { makeCanvas } from '../core/renderer.js';

const PAL = {
  o: '#2a1d17', // ふち
  k: '#3e3c46', // 黒い毛
  w: '#f6f2ea', // 白い毛
  e: '#e8c030', // 目（金）
  p: '#ec9ca0', // 鼻
  s: '#c86068', // きず
};

// 正面・うしろ・横（右向き）の [立ち, 歩き1, 歩き2]。形（だ円・四角）から作った表を、1ドットずつ手でなおしたもの。
// 正面：ほっぺの広い丸い顔、ひたいから八の字に白、目は半分とじた金色、向かって右の目の上に きず
const FRONT = [
  [
    '..o................o..',
    '.oko...oooooooo...oko.',
    '.okkoookkkkkkkkoookko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkwwkkkkkskko.',
    '.okkkkkkkwwwwkkkskkko.',
    '.okkkkkkwwwwwwkskkkko.',
    'okkkkeoewwwwwweoekkkko',
    '.okkkkwwwwwwwwwwkkkko.',
    '.okkkkwwwwppwwwwkkkko.',
    '.owwwwwwwwoowwwwwwwwo.',
    '..owwwwwwowwowwwwwwo..',
    '...owwwwwwwwwwwwwwo...',
    '..owwwwwwwwwwwwwwwwo..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '...owwwwwwwwwwwwwwo...',
    '...owwwwwwwwwwwwwwo...',
    '...owwwoooooooowwwo...',
    '...owwwo......owwwo...',
    '...owwwo......owwwo...',
    '....ooo........ooo....',
  ],
  [
    '..o................o..',
    '.oko...oooooooo...oko.',
    '.okkoookkkkkkkkoookko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkwwkkkkkskko.',
    '.okkkkkkkwwwwkkkskkko.',
    '.okkkkkkwwwwwwkskkkko.',
    'okkkkeoewwwwwweoekkkko',
    '.okkkkwwwwwwwwwwkkkko.',
    '.okkkkwwwwppwwwwkkkko.',
    '.owwwwwwwwoowwwwwwwwo.',
    '..owwwwwwowwowwwwwwo..',
    '...owwwwwwwwwwwwwwo...',
    '..owwwwwwwwwwwwwwwwo..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '...owwwwwwwwwwwwwwo...',
    '...owwwwwwwwwwwwwwo...',
    '...owwwoooooooowwwo...',
    '...owwwo......owwwo...',
    '....ooo.......owwwo...',
    '...............ooo....',
  ],
  [
    '..o................o..',
    '.oko...oooooooo...oko.',
    '.okkoookkkkkkkkoookko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkwwkkkkkskko.',
    '.okkkkkkkwwwwkkkskkko.',
    '.okkkkkkwwwwwwkskkkko.',
    'okkkkeoewwwwwweoekkkko',
    '.okkkkwwwwwwwwwwkkkko.',
    '.okkkkwwwwppwwwwkkkko.',
    '.owwwwwwwwoowwwwwwwwo.',
    '..owwwwwwowwowwwwwwo..',
    '...owwwwwwwwwwwwwwo...',
    '..owwwwwwwwwwwwwwwwo..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '...owwwwwwwwwwwwwwo...',
    '...owwwwwwwwwwwwwwo...',
    '...owwwoooooooowwwo...',
    '...owwwo......owwwo...',
    '...owwwo.......ooo....',
    '....ooo...............',
  ],
];

// うしろ：頭も背中も黒、足は白
const BACK = [
  [
    '..o................o..',
    '.oko...oooooooo...oko.',
    '.okkoookkkkkkkkoookko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    'okkkkkkkkkkkkkkkkkkkko',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '..okkkkkkkkkkkkkkkko..',
    '...okkkkkkkkkkkkkko...',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '...owwwkkkkkkkkwwwo...',
    '...owwwkkkkkkkkwwwo...',
    '...owwwoooooooowwwo...',
    '...owwwo......owwwo...',
    '...owwwo......owwwo...',
    '....ooo........ooo....',
  ],
  [
    '..o................o..',
    '.oko...oooooooo...oko.',
    '.okkoookkkkkkkkoookko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    'okkkkkkkkkkkkkkkkkkkko',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '..okkkkkkkkkkkkkkkko..',
    '...okkkkkkkkkkkkkko...',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '...owwwkkkkkkkkwwwo...',
    '...owwwkkkkkkkkwwwo...',
    '...owwwoooooooowwwo...',
    '...owwwo......owwwo...',
    '....ooo.......owwwo...',
    '...............ooo....',
  ],
  [
    '..o................o..',
    '.oko...oooooooo...oko.',
    '.okkoookkkkkkkkoookko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    'okkkkkkkkkkkkkkkkkkkko',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkkkkkkkkkkko.',
    '..okkkkkkkkkkkkkkkko..',
    '...okkkkkkkkkkkkkko...',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '..okkkkkkkkkkkkkkkko..',
    '...owwwkkkkkkkkwwwo...',
    '...owwwkkkkkkkkwwwo...',
    '...owwwoooooooowwwo...',
    '...owwwo......owwwo...',
    '...owwwo.......ooo....',
    '....ooo...............',
  ],
];

// 横（右向き）：大きな丸い頭、ずんぐりした体、短い足、しっぽは立てて左へ
const SIDE = [
  [
    '............o.....o...',
    '...........oko...oko..',
    '...........okko.okko..',
    '...o......okkkkokkkko.',
    '..oko......okkkkkkko..',
    '.okko.....okkkkkkkkko.',
    '.oko......okkkkkkkkko.',
    'okko.....okkkkkkkkeoko',
    'okko.oooookkkkkkkkkkko',
    'okkookkkkkkkkkkkkwwwpo',
    '.okkkkkkkkkkkkkkkwwwo.',
    '.okkkkkkkkkkkkkkkwwwo.',
    '.okkkkkkkkkkkwwwwwwo..',
    '.okkkkkkkkkkkwwwwoo...',
    '.okkkkkkkkkkkwwwwo....',
    '..okkkkkkkkkkwwwo.....',
    '...owwwwwwwwwwwo......',
    '...owwwwwwwwwwwo......',
    '...owwwooooowwwo......',
    '...owwwo...owwwo......',
    '...owwwo...owwwo......',
    '....ooo.....ooo.......',
  ],
  [
    '............o.....o...',
    '...........oko...oko..',
    '...........okko.okko..',
    '...o......okkkkokkkko.',
    '..oko......okkkkkkko..',
    '.okko.....okkkkkkkkko.',
    '.oko......okkkkkkkkko.',
    'okko.....okkkkkkkkeoko',
    'okko.oooookkkkkkkkkkko',
    'okkookkkkkkkkkkkkwwwpo',
    '.okkkkkkkkkkkkkkkwwwo.',
    '.okkkkkkkkkkkkkkkwwwo.',
    '.okkkkkkkkkkkwwwwwwo..',
    '.okkkkkkkkkkkwwwwoo...',
    '.okkkkkkkkkkkwwwwo....',
    '..okkkkkkkkkkwwwo.....',
    '..owwwwwwwwwwwwwo.....',
    '..owwwowwwwwowwwo.....',
    '.owwwo.ooooo.owwwo....',
    '.owwwo.......owwwo....',
    '.owwwo.......owwwo....',
    '..ooo.........ooo.....',
  ],
  [
    '............o.....o...',
    '...........oko...oko..',
    '...........okko.okko..',
    '...o......okkkkokkkko.',
    '..oko......okkkkkkko..',
    '.okko.....okkkkkkkkko.',
    '.oko......okkkkkkkkko.',
    'okko.....okkkkkkkkeoko',
    'okko.oooookkkkkkkkkkko',
    'okkookkkkkkkkkkkkwwwpo',
    '.okkkkkkkkkkkkkkkwwwo.',
    '.okkkkkkkkkkkkkkkwwwo.',
    '.okkkkkkkkkkkwwwwwwo..',
    '.okkkkkkkkkkkwwwwoo...',
    '.okkkkkkkkkkkwwwwo....',
    '..okkkkkkkkkkwwwo.....',
    '...okwwwwwwwwwwo......',
    '....owwwwwwwwwo.......',
    '.....owwwowwwo........',
    '.....owwwowwwo........',
    '.....owwwowwwo........',
    '......ooo.ooo.........',
  ],
];

// sprites.js から呼ぶ（makeSprite をもらう）
export function bossSprites(makeSprite) {
  return {
    down: FRONT.map((rows) => makeSprite(rows, PAL)),
    up: BACK.map((rows) => makeSprite(rows, PAL)),
    right: SIDE.map((rows) => makeSprite(rows, PAL)),
    left: SIDE.map((rows) => makeSprite(rows, PAL, { flip: true })),
  };
}

// 立っている人の絵を90度まわして「よこになった人」にする（ドットはくずれない）
// head：'left' なら頭が左、'right' なら頭が右
const lyingCache = new Map();
export function makeLying(img, head = 'left') {
  const key = img;
  if (!lyingCache.has(key)) lyingCache.set(key, {});
  const c = lyingCache.get(key);
  if (!c[head]) {
    const [cv, ctx] = makeCanvas(img.height, img.width);
    ctx.translate(head === 'left' ? 0 : img.height, head === 'left' ? img.width : 0);
    ctx.rotate(head === 'left' ? -Math.PI / 2 : Math.PI / 2);
    ctx.drawImage(img, 0, 0);
    c[head] = cv;
  }
  return c[head];
}
