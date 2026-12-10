// おとしもの：街に 落ちている 食べられない物（ネジなど）。ひろうと アーカイブの「おとしもの」に のる。
// 1回あそぶと、そのステージの 落とし物から 2こ（まだ ひろっていない物が 出やすい）が 街の どこかに落ちている。
// 時間は 止まらない。ひろった数は 保存データの archive.items に。
// 絵は src/art/finds.js、名前は i18n の find.<id>
//   stages … 落ちている ステージ

export const FINDS = [
  { id: 'neji', stages: ['jutaku', 'shotengai', 'bossneko'] },
  { id: 'button', stages: ['jutaku', 'park', 'shotengai'] },
  { id: 'biidama', stages: ['jutaku', 'park'] },
  { id: 'kagi', stages: ['jutaku', 'bossneko'] },
  { id: 'donguri', stages: ['park'] },
  { id: 'hane', stages: ['park', 'bossneko'] },
  { id: 'oukan', stages: ['shotengai', 'bossneko'] },
];

export const FINDS_PER_PLAY = 2;
