// ボスねこ（大きなハチワレ）と、メロメロの山に積む「よこになった人」の絵
//
// ボスねこは てらまる（16×18）より ひとまわり大きい 22×24（横むきは 28×26）。大きく見せたいので、この大きさで1ドットずつ描く。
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

// 横（右向き）：てらまるの 横むきの 形を ひとまわり 大きく（28×26。正面より 大きい）。せなかは まっすぐ、むねは あごの 下で 1だん 入る。
// 頭は 大きく ほっぺが はり出す。目は 鼻の がわ（白に くっつける）の 半目で たて 2ドット。しっぽは 長く 立てる。[立ち, 歩き1, 歩き2]
const SIDE = [
  [
    '.................o......o...',
    '................oko....oko..',
    '...............okkkooookkko.',
    '...oo..........okkkkkkkkkko.',
    '..okko........okkkkkkkkkkkko',
    '..okko........okkkkkkkkookko',
    '..okko........okkkkkkkkeowwo',
    '..okko........okkkkkkkkeowwo',
    '..okko........okkkkkkkwwwwpo',
    '..okko........okkkkkkkwwwwwo',
    '..okko..oooooookkkkkkkwwwwwo',
    '..okkookkkkkkkkkkkkkkwwwwwwo',
    '..okkokkkkkkkkkkkkkkkwwwwwo.',
    '...oookkkkkkkkkkkkkkkwwwwo..',
    '.....okkkkkkkkkkkkkkkwwwwo..',
    '.....okkkkkkkkkkkkkkkwwwwo..',
    '.....owwwwkkkkkkkkkwwwwwwo..',
    '.....owwwwwwwwwwwwwwwwwwwo..',
    '.....owwwwwwwwwwwwwwwwwwwo..',
    '.....owwwoooooooooowwwooo...',
    '.....owwwo........owwwo.....',
    '.....owwwo........owwwo.....',
    '.....owwwo........owwwo.....',
    '.....owwwo........owwwo.....',
    '.....owwwo........owwwo.....',
    '.....ooooo........ooooo.....',
  ],
  [
    '.................o......o...',
    '................oko....oko..',
    '...............okkkooookkko.',
    '...oo..........okkkkkkkkkko.',
    '..okko........okkkkkkkkkkkko',
    '..okko........okkkkkkkkookko',
    '..okko........okkkkkkkkeowwo',
    '..okko........okkkkkkkkeowwo',
    '..okko........okkkkkkkwwwwpo',
    '..okko........okkkkkkkwwwwwo',
    '..okko..oooooookkkkkkkwwwwwo',
    '..okkookkkkkkkkkkkkkkwwwwwwo',
    '..okkokkkkkkkkkkkkkkkwwwwwo.',
    '...oookkkkkkkkkkkkkkkwwwwo..',
    '.....okkkkkkkkkkkkkkkwwwwo..',
    '.....okkkkkkkkkkkkkkkwwwwo..',
    '.....owwwwkkkkkkkkkwwwwwwo..',
    '.....owwwwwwwwwwwwwwwwwwwo..',
    '.....owwwwwwwwwwwwwwwwwwwo..',
    '.....owwwoooooooooowwwooo...',
    '.....owwwo........owwwo.....',
    '....owwwo..........owwwo....',
    '....owwwo..........owwwo....',
    '...owwwo............owwwo...',
    '...owwwo............owwwo...',
    '...ooooo............ooooo...',
  ],
  [
    '.................o......o...',
    '................oko....oko..',
    '...............okkkooookkko.',
    '...oo..........okkkkkkkkkko.',
    '..okko........okkkkkkkkkkkko',
    '..okko........okkkkkkkkookko',
    '..okko........okkkkkkkkeowwo',
    '..okko........okkkkkkkkeowwo',
    '..okko........okkkkkkkwwwwpo',
    '..okko........okkkkkkkwwwwwo',
    '..okko..oooooookkkkkkkwwwwwo',
    '..okkookkkkkkkkkkkkkkwwwwwwo',
    '..okkokkkkkkkkkkkkkkkwwwwwo.',
    '...oookkkkkkkkkkkkkkkwwwwo..',
    '.....okkkkkkkkkkkkkkkwwwwo..',
    '.....okkkkkkkkkkkkkkkwwwwo..',
    '.....owwwwkkkkkkkkkwwwwwwo..',
    '.....owwwwwwwwwwwwwwwwwwwo..',
    '.....owwwwwwwwwwwwwwwwwwwo..',
    '.....owwwoooooooooowwwooo...',
    '......owwwo......owwwo......',
    '......owwwo......owwwo......',
    '......owwwo......owwwo......',
    '......owwwo......owwwo......',
    '......owwwo......owwwo......',
    '......ooooo......ooooo......',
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
