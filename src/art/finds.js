// おとしものの絵（等倍のドット。ふちは こい茶）。名前・出る場所は src/data/finds.js
const INK = '#2a1d17';

export const FIND_ROWS = {
  // ネジ（頭と、みぞの ある 軸）
  neji: {
    rows: [
      '.oooooo.',
      'oggggggo',
      '.oooooo.',
      '..ogdo..',
      '..odgo..',
      '..ogdo..',
      '..odgo..',
      '...oo...',
    ],
    pal: { o: INK, g: '#b8bcc4', d: '#7a7e88' },
  },
  // ボタン（あなが 2つ）
  button: {
    rows: [
      '..ooooo..',
      '.orrrrro.',
      'orrrrrrro',
      'orrororro',
      'orrrrrrro',
      '.orrrrro.',
      '..ooooo..',
    ],
    pal: { o: INK, r: '#e06070' },
  },
  // ビーだま（中に うずまき）
  biidama: {
    rows: [
      '..oooo..',
      '.obbbbo.',
      'obbccbbo',
      'obcbbcbo',
      'obbccbbo',
      '.obbbbo.',
      '..oooo..',
    ],
    pal: { o: INK, b: '#a8dcf0', c: '#3aa0d0' },
  },
  // カギ
  kagi: {
    rows: [
      '.ooo......',
      'oYYYoooooo',
      'oYoYYYYYYo',
      'oYYYooYoYo',
      '.ooo..o.o.',
    ],
    pal: { o: INK, Y: '#e8c040' },
  },
  // どんぐり（ぼうしつき）
  donguri: {
    rows: [
      '...o...',
      '.ooooo.',
      'ocdcdco',
      'ooooooo',
      'obbbbbo',
      'obbbbbo',
      '.obbbo.',
      '..ooo..',
    ],
    pal: { o: INK, c: '#8a5a30', d: '#6a4020', b: '#c88a48' },
  },
  // はとの はね（ななめ）
  hane: {
    rows: [
      '......ooo',
      '.....owwo',
      '....owgwo',
      '...owgwo.',
      '..owgwo..',
      '.owgwo...',
      '.ogoo....',
      'oo.......',
    ],
    pal: { o: INK, w: '#d8dce8', g: '#8890a8' },
  },
  // ヘアピン（花の かざりつき）
  pin: {
    rows: [
      '.oo.oo.......',
      'oPPoPPo......',
      'oPPyPPooooooo',
      '.oyyyokkkkkko',
      'oPPyPPooooooo',
      'oPPoPPo......',
      '.oo.oo.......',
    ],
    pal: { o: '#2a1d17', P: '#f878b0', y: '#f8d030', k: '#b8bcc4' },
  },
  // おまもり（赤い ふくろに 金の もよう、上に ひも）
  omamori: {
    rows: [
      '..o..o..',
      '...oo...',
      '.oooooo.',
      'orrrrrro',
      'orryyrro',
      'oryyyyro',
      'orryyrro',
      'orrrrrro',
      'orrrrrro',
      '.oooooo.',
    ],
    pal: { o: INK, r: '#d84040', y: '#f0c040' },
  },
  // きっぷ（うすい だいだい色に 字の線と、はさみの あと）
  kippu: {
    rows: [
      'oooooooooo',
      'ollllllllo',
      'olddddlllo',
      'ollllllll.',
      'oldddlllo.',
      'ollllllllo',
      'oooooooooo',
    ],
    pal: { o: INK, l: '#f4d8a8', d: '#8a6a4a' },
  },
  // ねこの ぬいぐるみ（あきはばらの クレーンゲームの 景品。顔だけの まるい クッション。てらまるに にせた 柄：顔は 左が 黒・右が 茶、まん中に 白い すじ、目は 茶と 黄緑）
  nuigurumi: {
    rows: [
      '.o........o.',
      'obo......oco',
      'obbo....occo',
      'obbbooooccco',
      'obbbbwwcccco',
      'obebbwwccgco',
      'obbbwwwwccco',
      'owbwwppwwcwo',
      'owwwwwwwwwwo',
      '.oowwwwwwoo.',
      '...oooooo...',
    ],
    pal: { o: INK, w: '#f6f2ea', c: '#d9893c', b: '#3d3430', p: '#ec9ca0', e: '#8a5a2a', g: '#b5cf3a' },
  },
  // ミニスカイツリー（スカイツリーの おみやげの ガチャ。カプセルに 入る 約8cm）：上に アンテナ、2つの てんぼうだい（450m の 細い わと 350m の 大きな わ。青い ガラス）、
  // 下へ ひろがる 白い 鉄骨（すじの もよう）、いちばん 下に 台
  minitree: {
    rows: [
      '...o...',
      '...o...',
      '..owo..',
      '..obo..',
      '..owo..',
      '..owo..',
      '.obbbo.',
      '..owo..',
      '..owo..',
      '.owdwo.',
      '.odwdo.',
      'owdwdwo',
      'odwdwdo',
      'ooooooo',
    ],
    pal: { o: INK, w: '#eef4f8', d: '#a8c0d8', b: '#5a7aa8' },
  },
};
