// おとしもの：街に 落ちている 食べられない物（ネジなど）。ひろうと アーカイブの「おとしもの」に のる。
// 1回あそぶと、そのステージの 落とし物から 2こ（まだ ひろっていない物が 出やすい）が 街の どこかに落ちている。
// 時間は 止まらない。ひろった数は 保存データの archive.items に。
// 絵は src/art/finds.js、名前は i18n の find.<id>
//   stages … 落ちている ステージ
//   get    … 街に 落ちていない 物の 手に入れかた（stage：その ステージ、how：i18n の archive.how.<how>）。アーカイブで まだ ない 物の ありかに 出す

export const FINDS = [
  { id: 'neji', stages: ['jutaku', 'shotengai', 'bossneko', 'ekimae', 'hankagai', 'akihabara'] },
  { id: 'button', stages: ['jutaku', 'park', 'shotengai', 'ekimae', 'otera', 'yukiguni'] },
  { id: 'biidama', stages: ['jutaku', 'park'] },
  { id: 'kagi', stages: ['jutaku', 'bossneko', 'ekimae', 'hankagai', 'yukiguni'] },
  { id: 'donguri', stages: ['park'] },
  { id: 'hane', stages: ['park', 'bossneko', 'otera'] },
  { id: 'pin', stages: ['shotengai', 'jutaku', 'ekimae', 'otera', 'hankagai', 'yukiguni', 'akihabara'] },
  { id: 'kippu', stages: ['ekimae'] }, // きっぷ（えきまえ だけ）
  { id: 'omamori', stages: ['otera'] }, // おまもり（あさくさ だけ）
  { id: 'nuigurumi', stages: [], get: { stage: 'akihabara', how: 'crane' } }, // ねこの ぬいぐるみ（街には 落ちていない。あきはばらの クレーンゲームで とれる：scenes/crane.js）
  { id: 'kanzashi', stages: [], get: { stage: 'fujisan', how: 'sakuya' } }, // さくらの かんざし（街には 落ちていない。サクヤヒメに かつと もらえる：game/sakuya.js）
  { id: 'minitree', stages: [], get: { stage: 'yokozuna', how: 'gacha' } }, // ミニスカイツリー（街には 落ちていない。スカイツリーの おみやげの ガチャで 出る：play.checkGacha）
];

export const FINDS_PER_PLAY = 2;
