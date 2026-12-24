// ボスねこ（大きなハチワレ）と、メロメロの山に積む「よこになった人」の絵
//
// ボスねこは てらまる（16×18）より ひとまわり大きい（正面・うしろ 22×26、横 28×26）。大きく見せたいので、この大きさで1ドットずつ描く。
// 頭のてっぺん・背中・耳は黒、ひたいから「八」の字に白がわれて、口のまわり・胸・足は白。
// 目は半分とじた金色（えらそう）。

import { makeCanvas } from '../core/renderer.js';

const PAL = {
  o: '#2a1d17', // ふち
  k: '#3e3c46', // 黒い毛
  w: '#f6f2ea', // 白い毛
  e: '#e8c030', // 目（金）
  p: '#ec9ca0', // 鼻
};

// 正面・うしろ・横（右向き）の [立ち, 歩き1, 歩き2]。てらまるの 形を ひとまわり 大きく した 形で、高さは どれも 26。
// 正面（22×26、左右 対称）：大きな 頭に 白い ほっぺが はり出す。ひたいから 鼻・むねへ ハチワレの 白。目は 金の 半目（たて 2ドット）、鼻は ピンク。足は はば 3
const FRONT = [
  [
    '...o..............o...',
    '..oko............oko..',
    '..okkooooooooooookko..',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkwwkkkkkkkko.',
    'okkkkoookwwwwkoookkkko',
    'okkkkeoekwwwwkeoekkkko',
    'okkkkeoewwwwwweoekkkko',
    'okkkwwwwwwppwwwwwwkkko',
    'okwwwwwwwwwwwwwwwwwwko',
    '.owwwwwwwwwwwwwwwwwwo.',
    '..owwwwwwwwwwwwwwwwo..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..owwwwwwwwwwwwwwwwo..',
    '..owwwwwwwwwwwwwwwwo..',
    '..owwwoooooooooowwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..ooooo........ooooo..',
  ],
  [
    '...o..............o...',
    '..oko............oko..',
    '..okkooooooooooookko..',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkwwkkkkkkkko.',
    'okkkkoookwwwwkoookkkko',
    'okkkkeoekwwwwkeoekkkko',
    'okkkkeoewwwwwweoekkkko',
    'okkkwwwwwwppwwwwwwkkko',
    'okwwwwwwwwwwwwwwwwwwko',
    '.owwwwwwwwwwwwwwwwwwo.',
    '..owwwwwwwwwwwwwwwwo..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..owwwwwwwwwwwwwwwwo..',
    '..owwwwwwwwwwwwwwwwo..',
    '..owwwoooooooooowwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..ooooo........owwwo..',
    '...............owwwo..',
    '...............ooooo..',
  ],
  [
    '...o..............o...',
    '..oko............oko..',
    '..okkooooooooooookko..',
    '.okkkkkkkkkkkkkkkkkko.',
    '.okkkkkkkkwwkkkkkkkko.',
    'okkkkoookwwwwkoookkkko',
    'okkkkeoekwwwwkeoekkkko',
    'okkkkeoewwwwwweoekkkko',
    'okkkwwwwwwppwwwwwwkkko',
    'okwwwwwwwwwwwwwwwwwwko',
    '.owwwwwwwwwwwwwwwwwwo.',
    '..owwwwwwwwwwwwwwwwo..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkwwwwwwwwwwkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..okkkkwwwwwwwwkkkko..',
    '..owwwwwwwwwwwwwwwwo..',
    '..owwwwwwwwwwwwwwwwo..',
    '..owwwoooooooooowwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........ooooo..',
    '..owwwo...............',
    '..ooooo...............',
  ],
];

// うしろ（22×26）：頭も せなかも 黒、うしろ足は 白。長い しっぽが まん中に 立つ（ぐるっと ふちで かこむ）
const BACK = [
  [
    '...o..............o...',
    '..oko............oko..',
    '..okkooooooooooookko..',
    '.okkkkkkkkookkkkkkkko.',
    '.okkkkkkkokkokkkkkkko.',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    '.okkkkkkkokkokkkkkkko.',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkkookkkkkkko..',
    '..owwwkkkkkkkkkkwwwo..',
    '..owwwkkkkkkkkkkwwwo..',
    '..owwwoooooooooowwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..ooooo........ooooo..',
  ],
  [
    '...o..............o...',
    '..oko............oko..',
    '..okkooooooooooookko..',
    '.okkkkkkkkookkkkkkkko.',
    '.okkkkkkkokkokkkkkkko.',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    '.okkkkkkkokkokkkkkkko.',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkkookkkkkkko..',
    '..owwwkkkkkkkkkkwwwo..',
    '..owwwkkkkkkkkkkwwwo..',
    '..owwwoooooooooowwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..ooooo........owwwo..',
    '...............owwwo..',
    '...............ooooo..',
  ],
  [
    '...o..............o...',
    '..oko............oko..',
    '..okkooooooooooookko..',
    '.okkkkkkkkookkkkkkkko.',
    '.okkkkkkkokkokkkkkkko.',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    'okkkkkkkkokkokkkkkkkko',
    '.okkkkkkkokkokkkkkkko.',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkokkokkkkkko..',
    '..okkkkkkkookkkkkkko..',
    '..owwwkkkkkkkkkkwwwo..',
    '..owwwkkkkkkkkkkwwwo..',
    '..owwwoooooooooowwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........owwwo..',
    '..owwwo........ooooo..',
    '..owwwo...............',
    '..ooooo...............',
  ],
];

// 横（右向き。28×26）：せなかは まっすぐ、むねは あごの 下で 1だん 入る。頭は 大きく ほっぺが はり出す。
// 目は 鼻の がわ（白に くっつける）の 半目で たて 2ドット。しっぽは 長く 立てて、つけねは お尻と 同じ 色で つながる（線を ひかない）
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
    '..okkkkkkkkkkkkkkkkkkwwwwwwo',
    '..okkkkkkkkkkkkkkkkkkwwwwwo.',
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
    '..okkkkkkkkkkkkkkkkkkwwwwwwo',
    '..okkkkkkkkkkkkkkkkkkwwwwwo.',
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
    '..okkkkkkkkkkkkkkkkkkwwwwwwo',
    '..okkkkkkkkkkkkkkkkkkwwwwwo.',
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
