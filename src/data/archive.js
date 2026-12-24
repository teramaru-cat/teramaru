// アーカイブ・ショップに並べるもの
// ずかん：メロメロにしたことのある相手がのる（保存データの archive.met に回数）。ならび順はここで決める。
// おとしものの ならびは src/data/finds.js の じゅん。ショップの品物は src/data/wear.js

export const ZUKAN = [
  'ownerA', 'ownerB', // てらまるのいえ
  'salaryman', 'grandma', 'grandpa', 'family', 'child', // じゅうたくち・こうえん
  'pigeons', 'dog',
  'greengrocer', 'fishmonger', 'butcher', 'baker', // しょうてんがい
  'ol', 'olB', 'student', 'studentB', 'studentC', 'traveler', 'travelerC', // えきまえ
  'madam', 'madamB', 'shinshi', 'tenin', 'teninB', 'uketsuke', 'mizuuri', 'mizuuriB', // デパート（マネキンは のせない）
  'monk', 'kimono', 'kimonoB', 'dangoya', 'omiyageya', 'ningyoyakiya', 'melonpanya', 'kankokyaku', 'kankokyakuB', 'shafu', 'raijin', 'fujin', // あさくさ（まえの おてらどおり）
  'zou', 'kirin', 'kaba', 'hashibirokou', 'gorilla', 'tora', 'shirokuma', 'shiikuin', 'baitenya', 'gaka', // うえの（動物は 絵が できたら 出る）
  'maid', 'maidB', 'cosplayer', 'cosplayerB', 'cameraman', 'cameramanB', 'robo', // あきはばら
  'taiyakiya', 'softcreamya', 'hashicamera', // スカイツリー
  'yopparai', 'yopparaiB', 'yakitoriya', // よるの はんかがい
  'ramenya', 'odenya', 'yobikomi', 'mama', 'kurofuku', 'kurofukuB', 'oyabun', // おやおやおやぶん（まよなかの ひろば）
  'yokozuna', // どすこい よこづな（すもうの かいじょう）
  'skier', 'skierB', 'yukikaki', 'tabibito', 'yukiko', 'yukikoB', 'onsenkyaku', 'onsenkyakuB', 'amazakeya', // ゆきの きたぐに
  'takoyakiya', 'okonomiyakiya', 'geinin', 'geininB', 'kankou', 'kankouB', // くいだおれ どおり
  'tozansha', 'tozanshaB', 'tozanshaC', 'tozanshaD', 'sakuya', // 富士山（五合目・山頂）
  'kaisuiyoku', 'kaisuiyokuB', 'kaisuiyokuC', 'kaisuiyokuD', 'sanshin', 'sunbather', 'sunbatherB', 'kakigoriya', 'yakisobaya', 'karaageya', 'nomimonoya', 'kaisenya', 'sandalya', // みなみの うみべ
];

// アーカイブのタブ。ready でないものは「じゅんびちゅう」
export const ARCHIVE_TABS = [
  { id: 'zukan', ready: true },
  { id: 'items', ready: true }, // おとしもの（ネジなど 食べられない落とし物。src/data/finds.js）
  { id: 'diary', ready: true }, // てらまるの かんさつにっき（ウィルニャが書く。src/data/diary.js）
];
