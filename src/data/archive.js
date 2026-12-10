// アーカイブ・ショップに並べるもの
// ずかん：メロメロにしたことのある相手がのる（保存データの archive.met に回数）。ならび順はここで決める。
// ショップ：コインで買えるもの。いまは まだ無い（枠だけ）。足すときは { id, price } をここに。

export const ZUKAN = [
  'ownerA', 'ownerB', // てらまるのいえ
  'salaryman', 'grandma', 'grandpa', 'family', 'child', // じゅうたくち・こうえん
  'pigeons', 'dog',
  'greengrocer', 'fishmonger', 'butcher', 'baker', // しょうてんがい
];

export const SHOP_ITEMS = [];

// アーカイブのタブ。ready でないものは「じゅんびちゅう」
export const ARCHIVE_TABS = [
  { id: 'zukan', ready: true },
  { id: 'items', ready: false }, // おとしもの（ネジなど 食べられない落とし物）
  { id: 'diary', ready: false }, // てらまるの にっき
];
