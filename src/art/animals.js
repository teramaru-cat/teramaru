// 動物とランドマーク（ステージ2〜）のドット絵
// - 街の姿：文字で描いた絵（sprites.js で画像にする）
// - てらまりんぐ画面：足（drawAnimalLeg）と体（drawAnimalBody）を2倍の大きさで描く

import { box, E } from './people.js'; // 関数は描くときに使う（読み込みが循環しても大丈夫）
import { shade } from '../core/renderer.js';
import { isZooType, drawZooLeg, drawZooBody } from './zoo.js'; // うえのの 動物園の 動物
import { drawRoboLeg, drawRoboBody } from './akiba.js'; // あきはばらの 店番の ロボット
import { MACHI } from './machi.js';
import { drawBenchLeg, drawBenchBody } from './yugu.js'; // ベンチ（新しい 絵）

const INK = '#2a1d17';

// ---- 街の姿 ----

const DOG_PAL = { o: INK, f: '#c8904a', l: '#f4e2c4', e: INK, n: INK, c: '#d04040', d: '#96643a' };
const DOG_TOP = [
  '.............oo.....',
  '............odo.....',
  '............oddooo..',
  '...........offffffo.',
  '...........offeffffo',
  '.o.........offffflnn',
  'odo........occfflllo',
  '.odoooooooocccfooo..',
  '..offffffffffffo....',
  '..offffffffffffo....',
  '..ollllllllllllo....',
];
const DOG_LEGS = [
  // 足は胴の下におさめる（前足が胸より前に出ないように）
  ['..ofoofo..ofoofo....', '..oloolo..oloolo....', '..oooooo..oooooo....'],
  ['..ofo.ofoofo.ofo....', '..olo.oloolo.olo....', '..ooo.oooooo.ooo....'],
];

const PIGEON_PAL = { o: INK, g: '#969cab', h: '#7a7e8e', r: '#5a968c', n: '#e6aa6e', p: '#e6828c', w: '#cdd2dc' };
const PIGEON = ['.ooo.....', 'ohhho....', 'nhoho....', 'ohrrooooo', '.orrggwwo', '.oggwwwgo', '..oggggo.', '...p.p...'];
const PIGEON_PECK = ['.........', '.ooo.....', 'ohhho....', 'nhohooooo', 'ohrrggwwo', '.oggwwwgo', '..oggggo.', '...p.p...'];

// 3羽をならべた絵（frames：それぞれの鳩の絵）
function pigeonGroup(frames) {
  const W = 27;
  const H = 11;
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  [[0, 3], [9, 0], [18, 3]].forEach(([ox, oy], i) => {
    frames[i].forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && oy + y < H) g[oy + y][ox + x] = ch; }));
  });
  return g.map((r) => r.join(''));
}

const BENCH_PAL = { o: INK, w: '#b07a48', d: '#8a5a32', m: '#4a4a4a' };
const BENCH = [
  'oooooooooooooooooooo',
  'owwwwwwwwwwwwwwwwwwo',
  'oddddddddddddddddddo',
  'oooooooooooooooooooo',
  'owwwwwwwwwwwwwwwwwwo',
  'oddddddddddddddddddo',
  'oooooooooooooooooooo',
  '.om..............mo.',
  '.om..............mo.',
  '.oo..............oo.',
];

// id → [ふだん, 歩く・つつくコマ] の文字の絵と色
export const ANIMAL_ROWS = {
  dog: { frames: [[...DOG_TOP, ...DOG_LEGS[0]], [...DOG_TOP, ...DOG_LEGS[1]]], pal: DOG_PAL },
  pigeons: { frames: [pigeonGroup([PIGEON, PIGEON, PIGEON]), pigeonGroup([PIGEON_PECK, PIGEON, PIGEON_PECK])], pal: PIGEON_PAL },
  bench: { frames: [BENCH, BENCH], pal: BENCH_PAL },
};

// ---- かまって画面（遊ぶ・なでなで）の 大きい絵：細かいドット（てらまるの 大きい絵と 同じ ドットの大きさ） ----

const DOG_HD_PAL = { ...DOG_PAL, d: '#96643a', n: '#b07a42', k: '#d04040', p: '#ec8c96', W: '#ffffff' };
// 右向き。しっぽは おしりの うしろの 下の方から 立てて、ブンブン ふる（0：うしろ 1：前）。ベロを 出す こまも 同じ 2つ
const DOG_HD_A0 = [
  '.........oo......................odo.....odo..........',
  '........oddo.....................oddo...oddo..........',
  '.......odddo....................oddddo.oddddo.........',
  '.......odddo....................odddddodddddo.........',
  '......oddddo....................odddddffffddo.........',
  '......oddddo.....................offfffffffffo........',
  '.......odddo.....................offffffffffffo.......',
  '.......odddo.....................offfffffffeWfo.......',
  '.......odddo....................offffffffffeeffoo.....',
  '.......oddddo...................offfffffffffffffoo....',
  '........odddo...................offfffffffffffffooo...',
  '........odddo......oooooooo.....offffffffffffffffoo...',
  '........oddddo.ooooffffffffoooo.offfffffffflllllolo...',
  '.........oddddoffffffffffffffffokkfffffflllloooollo...',
  '.........odddoffffffffffffffffffkkkffffflllllllllo....',
  '..........odddfffffffffffffffffffkkkllllllllllllo.....',
  '.........ofdddffffffffffffffffffffkkkllllllloooo......',
  '.........offdffffffffffffffffffffllkkklllllo..........',
  '........offfffffffffffffffffffffflllkkklllo...........',
  '........offffffffffffffffffffffffllllkkklo............',
  '.........offffffffffffffffffffffflllllkko.............',
  '.........offfffffffffffffffffffffllllllo..............',
  '.........offfffffffffffffffffffffllfllo...............',
  '.........offfllllllllllllllllllllffffo................',
  '.........offfffollllllllllllllofffffo.................',
  '.........offfffonnnllllllllnnnofffffo.................',
  '.........offfffonnnnnoooonnnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........olllllonnnno....onnnnolllllo.................',
  '.........olllllonnnnno...onnnnolllllo.................',
  '.........ollllllooooo.....ooooollllllo................',
  '..........oooooo...............oooooo.................',
];
const DOG_HD_A1 = [
  '.................................odo.....odo..........',
  '.................ooo.............oddo...oddo..........',
  '................odddo...........oddddo.oddddo.........',
  '...............oddddo...........odddddodddddo.........',
  '..............odddddo...........odddddffffddo.........',
  '.............oddddoo.............offfffffffffo........',
  '.............odddo...............offffffffffffo.......',
  '............oddddo...............offfffffffeWfo.......',
  '............odddo...............offffffffffeeffoo.....',
  '...........oddddo...............offfffffffffffffoo....',
  '...........odddo................offfffffffffffffooo...',
  '...........odddo...oooooooo.....offffffffffffffffoo...',
  '...........oddddoooffffffffoooo.offfffffffflllllolo...',
  '..........oddddffffffffffffffffokkfffffflllloooollo...',
  '..........oddoofffffffffffffffffkkkffffflllllllllo....',
  '..........odddfffffffffffffffffffkkkllllllllllllo.....',
  '.........ofdddffffffffffffffffffffkkkllllllloooo......',
  '.........offdffffffffffffffffffffllkkklllllo..........',
  '........offfffffffffffffffffffffflllkkklllo...........',
  '........offffffffffffffffffffffffllllkkklo............',
  '.........offffffffffffffffffffffflllllkko.............',
  '.........offfffffffffffffffffffffllllllo..............',
  '.........offfffffffffffffffffffffllfllo...............',
  '.........offfllllllllllllllllllllffffo................',
  '.........offfffollllllllllllllofffffo.................',
  '.........offfffonnnllllllllnnnofffffo.................',
  '.........offfffonnnnnoooonnnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........olllllonnnno....onnnnolllllo.................',
  '.........olllllonnnnno...onnnnolllllo.................',
  '.........ollllllooooo.....ooooollllllo................',
  '..........oooooo...............oooooo.................',
];
const DOG_HD_B0 = [
  '.........oo......................odo.....odo..........',
  '........oddo.....................oddo...oddo..........',
  '.......odddo....................oddddo.oddddo.........',
  '.......odddo....................odddddodddddo.........',
  '......oddddo....................odddddffffddo.........',
  '......oddddo.....................offfffffffffo........',
  '.......odddo.....................offffffffffffo.......',
  '.......odddo.....................offfffffffeWfo.......',
  '.......odddo....................offffffffffeeffoo.....',
  '.......oddddo...................offfffffffffffffoo....',
  '........odddo...................offfffffffffffffooo...',
  '........odddo......oooooooo.....offffffffffffffffoo...',
  '........oddddo.ooooffffffffoooo.offfffffffflllllolo...',
  '.........oddddoffffffffffffffffokkffffffllllllllolo...',
  '.........odddoffffffffffffffffffkkkffffflllolllolo....',
  '..........odddfffffffffffffffffffkkkllllllllppplo.....',
  '.........ofdddffffffffffffffffffffkkklllllllpppo......',
  '.........offdffffffffffffffffffffllkkklllllooppo......',
  '........offfffffffffffffffffffffflllkkklllo..oo.......',
  '........offffffffffffffffffffffffllllkkklo............',
  '.........offffffffffffffffffffffflllllkko.............',
  '.........offfffffffffffffffffffffllllllo..............',
  '.........offfffffffffffffffffffffllfllo...............',
  '.........offfllllllllllllllllllllffffo................',
  '.........offfffollllllllllllllofffffo.................',
  '.........offfffonnnllllllllnnnofffffo.................',
  '.........offfffonnnnnoooonnnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........olllllonnnno....onnnnolllllo.................',
  '.........olllllonnnnno...onnnnolllllo.................',
  '.........ollllllooooo.....ooooollllllo................',
  '..........oooooo...............oooooo.................',
];
const DOG_HD_B1 = [
  '.................................odo.....odo..........',
  '.................ooo.............oddo...oddo..........',
  '................odddo...........oddddo.oddddo.........',
  '...............oddddo...........odddddodddddo.........',
  '..............odddddo...........odddddffffddo.........',
  '.............oddddoo.............offfffffffffo........',
  '.............odddo...............offffffffffffo.......',
  '............oddddo...............offfffffffeWfo.......',
  '............odddo...............offffffffffeeffoo.....',
  '...........oddddo...............offfffffffffffffoo....',
  '...........odddo................offfffffffffffffooo...',
  '...........odddo...oooooooo.....offffffffffffffffoo...',
  '...........oddddoooffffffffoooo.offfffffffflllllolo...',
  '..........oddddffffffffffffffffokkffffffllllllllolo...',
  '..........oddoofffffffffffffffffkkkffffflllolllolo....',
  '..........odddfffffffffffffffffffkkkllllllllppplo.....',
  '.........ofdddffffffffffffffffffffkkklllllllpppo......',
  '.........offdffffffffffffffffffffllkkklllllooppo......',
  '........offfffffffffffffffffffffflllkkklllo..oo.......',
  '........offffffffffffffffffffffffllllkkklo............',
  '.........offffffffffffffffffffffflllllkko.............',
  '.........offfffffffffffffffffffffllllllo..............',
  '.........offfffffffffffffffffffffllfllo...............',
  '.........offfllllllllllllllllllllffffo................',
  '.........offfffollllllllllllllofffffo.................',
  '.........offfffonnnllllllllnnnofffffo.................',
  '.........offfffonnnnnoooonnnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........offfffonnnno....onnnnofffffo.................',
  '.........olllllonnnno....onnnnolllllo.................',
  '.........olllllonnnnno...onnnnolllllo.................',
  '.........ollllllooooo.....ooooollllllo................',
  '..........oooooo...............oooooo.................',
];
const PIGEON_HD_PAL = { o: INK, g: '#969cab', w: '#cdd2dc', h: '#7a7e8e', r: '#5a968c', b: '#e6aa6e', L: '#e6828c', E: '#e65a28', s: '#5e6270', x: '#3d4048' };
// 3羽（左向き）。ふだんと、両はしが 地面を つつく
const PIGEONS_HD_A = [
  '...................................ooo................................................',
  '..................................ohhho...............................................',
  '.................................ohhhhho..............................................',
  '...............................oohhEhhhho.............................................',
  '..............................obbhhhhhhho.............................................',
  '.............................obbbhhhhhhho.............................................',
  '..............................ooohhhhhho..............................................',
  '......ooo........................orhhhro........................ooo...................',
  '.....ohhho.......................orrrrrrooooooo................ohhho..................',
  '....ohhhhho......................orrrrrrrggggggooo............ohhhhho.................',
  '..oohhEhhhho.....................orrrrrrrgwwwwwwwgoooooo....oohhEhhhho................',
  '.obbhhhhhhho......................orrrrrwwwwwswwswhhhhxxo..obbhhhhhhho................',
  'obbbhhhhhhho......................ogggggwwwwwswwswhhhhxxo.obbbhhhhhhho................',
  '.ooohhhhhho.......................ogggggwwwwwswwswhhhhxo...ooohhhhhho.................',
  '....orhhhro.......................ogggggggwwwwwwwghhhxo.......orhhhro.................',
  '....orrrrrrooooooo................oggggggggggggggogggo........orrrrrrooooooo..........',
  '....orrrrrrrggggggooo..............oggggggggggggggggo.........orrrrrrrggggggooo.......',
  '....orrrrrrrgwwwwwwwgoooooo.........ooogggggggggggoo..........orrrrrrrgwwwwwwwgoooooo.',
  '.....orrrrrwwwwwswwswhhhhxxo...........oLLgggLgooo.............orrrrrwwwwwswwswhhhhxxo',
  '.....ogggggwwwwwswwswhhhhxxo............oLggLLo................ogggggwwwwwswwswhhhhxxo',
  '.....ogggggwwwwwswwswhhhhxo............oLLLoLLLo...............ogggggwwwwwswwswhhhhxo.',
  '.....ogggggggwwwwwwwghhhxo..............ooo.ooo................ogggggggwwwwwwwghhhxo..',
  '.....oggggggggggggggogggo......................................oggggggggggggggogggo...',
  '......oggggggggggggggggo........................................oggggggggggggggggo....',
  '.......ooogggggggggggoo..........................................ooogggggggggggoo.....',
  '..........oLLgggLgooo...............................................oLLgggLgooo.......',
  '...........oLggLLo...................................................oLggLLo..........',
  '..........oLLLoLLLo.................................................oLLLoLLLo.........',
  '...........ooo.ooo...................................................ooo.ooo..........',
];
const PIGEONS_HD_B = [
  '...................................ooo................................................',
  '..................................ohhho...............................................',
  '.................................ohhhhho..............................................',
  '...............................oohhEhhhho.............................................',
  '..............................obbhhhhhhho.............................................',
  '.............................obbbhhhhhhho.............................................',
  '..............................ooohhhhhho..............................................',
  '.................................orhhhro..............................................',
  '.................................orrrrrrooooooo.......................................',
  '.................................orrrrrrrggggggooo....................................',
  '.................................orrrrrrrgwwwwwwwgoooooo..............................',
  '..................................orrrrrwwwwwswwswhhhhxxo.............................',
  '..................................ogggggwwwwwswwswhhhhxxo.............................',
  '..................................ogggggwwwwwswwswhhhhxo..............................',
  '..................................ogggggggwwwwwwwghhhxo...............................',
  '.......ooooooooooo................oggggggggggggggogggo...........ooooooooooo..........',
  '......ogggrrrgggggooo..............oggggggggggggggggo...........ogggrrrgggggooo.......',
  '.....ogggrrrrwwwwwwwgoooooo.........ooogggggggggggoo...........ogggrrrrwwwwwwwgoooooo.',
  '.....oggrrrwwwwwswwswhhhhxxo...........oLLgggLgooo.............oggrrrwwwwwswwswhhhhxxo',
  '...oohoorrrwwwwwswwswhhhhxxo............oLggLLo..............oohoorrrwwwwwswwswhhhhxxo',
  '..ohhhhhorrwwwwwswwswhhhhxo............oLLLoLLLo............ohhhhhorrwwwwwswwswhhhhxo.',
  '.ohhEhhhhogggwwwwwwwghhhxo..............ooo.ooo............ohhEhhhhogggwwwwwwwghhhxo..',
  '.ohhhhhhhoggggggggggogggo..................................ohhhhhhhoggggggggggogggo...',
  '.ohhhhhhhogggggggggggggo...................................ohhhhhhhogggggggggggggo....',
  'obhhhhhhoogggggggggggoo...................................obhhhhhhoogggggggggggoo.....',
  'obboohoo..oLLgggLgooo.....................................obboohoo..oLLgggLgooo.......',
  '.oo..o.....oLggLLo.........................................oo..o.....oLggLLo..........',
  '..........oLLLoLLLo.................................................oLLLoLLLo.........',
  '...........ooo.ooo...................................................ooo.ooo..........',
];

// id → 文字の絵と色。ハトは [ふだん, つつく]、犬は 4こま
export const ANIMAL_HD_ROWS = {
  dog: { frames: [DOG_HD_A0, DOG_HD_A1, DOG_HD_B0, DOG_HD_B1], pal: DOG_HD_PAL }, // [しっぽ うしろ, 前, ベロ＋うしろ, ベロ＋前]
  pigeons: { frames: [PIGEONS_HD_A, PIGEONS_HD_B], pal: PIGEON_HD_PAL },
};

// ---- てらまりんぐ画面（2倍） ----

// 1本の足。y は地面に着いている点、lift は持ち上がっている高さ、gy は体の地面（ゆれ込み）
export function drawAnimalLeg(ctx, look, leg, x, y, lift) {
  if (isZooType(look.type)) { drawZooLeg(ctx, box, look.type, leg, x, y, lift); return; }
  if (look.type === 'robo') { drawRoboLeg(ctx, leg, x, y, lift); return; }
  const fy = y - lift;
  const gy = y - (leg.y ?? 0); // 体の基準の地面
  if (lift > 0.5) {
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(E(x) - 6, E(y) - 2, 12, 4);
  }
  const far = (leg.y ?? 0) < 0; // 奥の足は少し暗く
  if (look.type === 'dog') {
    const top = gy - 22;
    box(ctx, x - 3, top, 6, fy - top - 4, far ? shade(look.fur, -0.2) : look.fur);
    box(ctx, x - 4, fy - 4, 8, 4, look.light);
  } else if (look.type === 'pigeons') {
    ctx.fillStyle = shade(look.leg, far ? -0.15 : 0);
    ctx.fillRect(E(x) - 1, E(fy - 12), 2, 12);
    ctx.fillRect(E(x) - 4, E(fy) - 2, 8, 2);
  } else if (look.type === 'bench') {
    const top = gy - 50;
    if (MACHI.on) { drawBenchLeg(ctx, x, fy, top, far); return; }
    box(ctx, x - 3, top, 6, fy - top, far ? '#3a3a3a' : '#4a4a4a');
  }
}

// 足の上にかぶさる体（cx：画面の真ん中、bx/by：体ごとのゆれ、GROUND：地面の高さ）
export function drawAnimalBody(ctx, look, cx, bx, by, GROUND) {
  const x = cx + bx;
  const gy = GROUND + by;
  if (isZooType(look.type)) { drawZooBody(ctx, look.type, x, gy); return; }
  if (look.type === 'robo') { drawRoboBody(ctx, x, gy); return; }
  const t = performance.now() / 1000;
  if (look.type === 'dog') {
    // 小型の犬（てらまるより少し大きいくらい）
    const wag = Math.round(Math.sin(t * 14) * 2);
    box(ctx, x - 42 + wag, gy - 54, 6, 18, look.dark); // しっぽ
    box(ctx, x - 34, gy - 40, 64, 20, look.fur); // 胴
    ctx.fillStyle = look.light;
    ctx.fillRect(E(x - 28), E(gy - 24), 52, 4);
    box(ctx, x + 22, gy - 42, 8, 18, look.collar); // 首輪
    box(ctx, x + 26, gy - 58, 22, 22, look.fur); // 頭
    box(ctx, x + 28, gy - 66, 8, 10, look.dark); // 耳
    box(ctx, x + 42, gy - 46, 10, 8, look.light); // 口まわり
    ctx.fillStyle = INK;
    ctx.fillRect(E(x + 50), E(gy - 46), 2, 2); // 鼻
    ctx.fillRect(E(x + 36), E(gy - 52), 2, 2); // 目
    ctx.fillStyle = '#ec8c96';
    if (Math.floor(t * 3) % 2) ctx.fillRect(E(x + 44), E(gy - 38), 2, 4); // ベロ
    // リード：首輪から、画面の外（左上）にいる飼い主の手へ。少したるませる
    const lx0 = x + 26;
    const ly0 = gy - 34;
    const lx1 = cx - 110;
    const ly1 = -8;
    const n = Math.ceil(Math.hypot(lx1 - lx0, ly1 - ly0)); // すき間ができないよう1ドットずつ
    ctx.fillStyle = '#c03030';
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const sag = Math.sin(k * Math.PI) * 14;
      // ここだけ1ドット単位で描いて、ななめの線のギザギザを細かくする（太さは縦に2ドット）
      ctx.fillRect(Math.round(lx0 + (lx1 - lx0) * k), Math.round(ly0 + (ly1 - ly0) * k + sag), 1, 2);
    }
  } else if (look.type === 'pigeons') {
    [-44, 0, 44].forEach((off, i) => {
      const k = i === 1 ? -6 : 0; // 真ん中は少し奥
      const bxk = x + off;
      const g = gy + k;
      const peck = Math.floor(t * 3 + i * 0.7) % 3 === 0 ? 6 : 0; // ときどき地面をつつく
      box(ctx, bxk - 12, g - 30, 26, 18, look.body);
      box(ctx, bxk - 2, g - 26, 14, 10, look.wing);
      box(ctx, bxk + 12, g - 26, 10, 6, look.head); // しっぽ
      box(ctx, bxk - 16, g - 38 + peck, 8, 12, look.neck);
      box(ctx, bxk - 22, g - 46 + peck, 12, 10, look.head);
      box(ctx, bxk - 28, g - 42 + peck, 6, 4, look.beak);
      ctx.fillStyle = '#e65a28';
      ctx.fillRect(E(bxk - 18), E(g - 44 + peck), 2, 2); // 目
    });
  } else if (look.type === 'bench') {
    if (MACHI.on) { drawBenchBody(ctx, x, gy); return; }
    // 背もたれと座面（てらまるは座面の下をくぐれる）
    box(ctx, x - 44, gy - 92, 6, 42, '#3a3a3a');
    box(ctx, x + 38, gy - 92, 6, 42, '#3a3a3a');
    box(ctx, x - 64, gy - 94, 128, 10, look.wood);
    box(ctx, x - 64, gy - 78, 128, 10, look.wood);
    box(ctx, x - 66, gy - 58, 132, 10, look.wood);
    // 板の すき間は こい 木で うめる（街の ベンチと 同じ。地面が すけない）
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(E(x - 62), E(gy - 84), 124, 6);
    ctx.fillRect(E(x - 62), E(gy - 68), 124, 10);
    ctx.fillStyle = shade(look.wood, 0.25);
    ctx.fillRect(E(x - 64), E(gy - 94), 128, 2);
    ctx.fillRect(E(x - 64), E(gy - 78), 128, 2);
    ctx.fillRect(E(x - 66), E(gy - 58), 132, 2);
  }
}
