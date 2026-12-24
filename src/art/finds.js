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
  // さくらの かんざし（サクヤヒメに かつと もらえる。約 15cm・1ドット 約 1cm）：金の ぼうの 先に さくらの 花（5まい）と さがり（2本）
  kanzashi: {
    rows: [
      '...ooo...',
      '.oopppoo.',
      'oppwpwppo',
      'opwwywwpo',
      'oppwpwppo',
      '.oopppoo.',
      '...oyo...',
      '..oyoyo..',
      '..oyopo..',
      '..opoyo..',
      '..o.oyo..',
      '....oyo..',
      '....oyo..',
      '....oyo..',
      '....oyo..',
      '.....o...',
    ],
    pal: { o: INK, p: '#f4a8c0', w: '#fff0f4', y: '#e8c048' },
  },
  // ミニスカイツリー（スカイツリーの おみやげの ガチャ。約9cm・1ドット 約0.57cm〈きっぷと 同じ〉）：634m の 比に あわせて、
  // 細い アンテナ・天望回廊（450m）・すこし あいて 天望デッキ（350m。ふたの 線と ガラス）・白い 胴は 下で ひろがる・紺の 台。2026-12-24 ユーザー 案C
  minitree: {
    rows: [
      '....o....',
      '....o....',
      '...owo...',
      '...owo...',
      '..obbbo..',
      '...owo...',
      '.ooooooo.',
      '.obbbbbo.',
      '..owwwo..',
      '..owwwo..',
      '..owwwo..',
      '..owwwo..',
      '..owwwo..',
      '.owwwwwo.',
      '.owwwwwo.',
      'opppppppo',
      'ooooooooo',
    ],
    pal: { o: INK, w: '#dfe8f0', b: '#5a8ac8', p: '#4a5a78' },
  },
};
