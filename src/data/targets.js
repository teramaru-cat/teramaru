import { tr, has } from '../i18n/index.js';

// ターゲットの定義（仕様書 §5.4・§6.2）。数値の調整はここで。
// どのステージに何人出るかは areas.js の targets で決める。
//
// 1人分の書き方：
//   （名前・winText・kamatteTitle・words の言葉は src/i18n/<言語>.js の target.<id> と kind.<kind> に書く）
//   kind        … human（人）| animal（動物）| landmark（ベンチなど）。下の KINDS のふつうの値が入る
//   durability  … メロメロに必要な周回（ハートの数）
//   tp          … メロメロにしたときにもらえる TP
//   drops       … 落とすご飯 { item: ITEMS の id, count: 個数 }。なければ null。item を ならびに すると じゅんばんに まぜて 落とす（かき氷の 3しゅ）
//   motion      … still（棒立ち）| stomp（足踏み、period 秒ごとに左右交互）| lively（よく動く。sway で揺れの大きさと速さ）
//   legs        … てらまりんぐ画面での足の位置（足元の地面の真ん中からのずれ、画面ドット）と太さ r。cane: true は杖。
//                 pair: [左, 右] なら、そこに足を2本描いて、まとめて1本として回る（せまくて間を通れない2本）
//   look        … 見た目。人は服などの色（glasses: メガネのふちの色、longHair: 長い髪、ponytail: ポニーテール、bun: おだんご）、動物・ベンチは type（dog | pigeons | bench、絵は art/animals.js）
//   wander      … 街でうろうろする速さ（ドット/秒）。なければ立ち止まったまま
//   fixed       … true なら地図の決まった場所にずっといる（地図の fixedTargets に置く）
//   shop        … お店の人：この看板（地図の buildings の sign）の お店の 前に 出る。なければ 街の どこか
//   owner       … 一緒に歩く飼い主の見た目（犬）
//   lapsPerLeg  … これがあると、足（柱）1本ごとに、この周回数までしか数えない（家族：1人2つずつ）
//   kid         … 手をつないで歩く子どもの見た目（家族）。legs に kid: true の足が子の足。bodyX・kidX は親と子の体のまん中
//   onedari     … おねだりの成功確率 { base: 基本, perTp: TP 1 あたりの上がり幅 }
//   ふつうの値を変えたいときだけ書くもの（KINDS を上書き）：
//   canOnedari  … おねだりできるか
//   scratchBonus… 爪とぎの TP 2倍が効くか
//   leaves      … メロメロにしたら去るか（false ならその場で休む）
//   winText     … メロメロにしたときの言葉
//   kamatteTitle… 構ってもらう（なでなで）のときの題（なければ「なでなで」）
//   words       … 構ってもらっているときに出る言葉（2つ）
//   faces       … 街の絵の向き（right なら、構ってもらう画面で左＝てらまるの方へ向け直す）

// 種類ごとのふつうの値
export const KINDS = {
  human: { canOnedari: true, scratchBonus: true, leaves: true },
  animal: { canOnedari: true, scratchBonus: false, leaves: true },
  landmark: { canOnedari: false, scratchBonus: false, leaves: false },
};

export const TARGETS = {
  salaryman: {
    kind: 'human',
    durability: 2,
    tp: 4,
    drops: null,
    motion: 'still',
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#2a2a30', top: '#3c4a6a', bottom: '#34405e', shoes: '#2a1d17', tie: '#c84040', garment: 'coat' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // OL（会社員の 女の人）：スカートの スーツ。早足で 歩く。会社員と 同じく ご飯は 持っていないが、おかしを 少し
  ol: {
    kind: 'human',
    durability: 2,
    tp: 5,
    drops: { item: 'candy', count: 2 },
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    // こんの スーツ・長い髪
    look: { skin: '#f6d0b0', hair: '#3a2a24', longHair: true, top: '#34405e', skirt: '#34405e', legs: '#f0cfae', shoes: '#2a1d17', garment: 'skirt', blouse: '#f6f2ea', tightSkirt: true, pumps: true },
    wander: 14,
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // OL（グレーの スーツ・おだんご髪）
  olB: {
    kind: 'human',
    durability: 2,
    tp: 5,
    drops: { item: 'candy', count: 2 },
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f2c9a0', hair: '#5a3a28', bun: true, top: '#6a6a72', skirt: '#6a6a72', legs: '#f0cfae', shoes: '#2a1d17', garment: 'skirt', blouse: '#f6f2ea', tightSkirt: true, pumps: true },
    wander: 14,
    onedari: { base: 0.35, perTp: 0.010 },
  },
  baker: {
    kind: 'human',
    durability: 3,
    tp: 8,
    drops: { item: 'bread', count: 4 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#6a4a30', hat: 'chef', top: '#f6f2ea', apron: '#e8cf9a', bottom: '#6b5040', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.30, perTp: 0.009 },
  },
  grandma: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'onigiri', count: 3 },
    motion: 'still',
    legs: [{ x: -13, y: 0, r: 6 }, { x: 13, y: 0, r: 6 }, { x: 36, y: 8, r: 3, cane: true }],
    look: { skin: '#f0cfae', hair: '#c8c8d0', bun: true, glasses: '#c8a040', top: '#8a6aa0', skirt: '#5a4a70', legs: '#c8b098', shoes: '#4a3a30', cane: '#7a5030', garment: 'skirt' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  child: {
    kind: 'human',
    durability: 2,
    tp: 12,
    drops: { item: 'candy', count: 3 },
    motion: 'lively',
    legs: [{ x: -13, y: 0, r: 6 }, { x: 13, y: 0, r: 6 }],
    sway: { x: 17, y: 7, speed: 0.95 }, // 体ごと動く大きさと速さ（lively 用）
    look: { skin: '#f6d0a8', hair: '#3a2a20', hat: 'cap', capColor: '#f0c030', top: '#e05050', bottom: '#3a6ab0', legs: '#f6d0a8', socks: '#f6f2ea', shoes: '#40a0e0', garment: 'shorts', child: true },
    wander: 10, // 街でもうろうろする（ドット/秒）
    onedari: { base: 0.20, perTp: 0.008 },
  },
  fishmonger: {
    kind: 'human',
    durability: 4,
    tp: 12,
    drops: { item: 'fish', count: 5 },
    motion: 'stomp',
    period: 1.1,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', hat: 'band', top: '#f6f2ea', apron: '#2a4a7a', bottom: '#5a5a62', shoes: '#22262c', boots: true, garment: 'longApron', apronLen: 'shin' },
    onedari: { base: 0.30, perTp: 0.009 },
  },
  butcher: {
    kind: 'human',
    durability: 4,
    tp: 10,
    drops: { item: 'meat', count: 4 },
    motion: 'stomp',
    period: 1.4,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#f0c098', hair: '#3a2a20', hat: 'cap', capColor: '#f6f2ea', top: '#c84040', apron: '#f6f2ea', bottom: '#4a4a52', shoes: '#22262c', boots: true, garment: 'longApron', apronLen: 'knee' },
    onedari: { base: 0.30, perTp: 0.009 },
  },
  greengrocer: {
    kind: 'human',
    durability: 3,
    tp: 8,
    drops: { item: 'tomato', count: 4 },
    motion: 'stomp',
    period: 2.2,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', hat: 'band', bandColor: '#3a6ab0', top: '#f0e0b0', apron: '#3a8a4a', bottom: '#6b5a40', shoes: '#3a2a20', garment: 'apron', apronLen: 'knee' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // おじいちゃん（鳥打帽・白い口ひげ）。ゆっくり歩く
  grandpa: {
    kind: 'human',
    durability: 3,
    tp: 9,
    drops: { item: 'onigiri', count: 3 },
    motion: 'stomp', // ゆっくり足ぶみ
    period: 2.6,
    legs: [{ x: -16, y: 0, r: 6 }, { x: 16, y: 0, r: 6 }],
    look: { skin: '#eccaa8', hair: '#d8d8dc', hat: 'cap', capColor: '#8a6a4a', mustache: '#f0f0f0', top: '#7a8a5a', bottom: '#6a5a48', shoes: '#3a2a20', garment: 'coat' },
    wander: 9, // ゆっくり歩く
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // 子ども連れの家族（親と子が手をつないで歩く）。てらまりんぐでは親の足2本と、子の短い足2本
  family: {
    kind: 'human',
    // ハートは合計4つで、親2つ・子2つ（それぞれ2周まで数える）。
    // 2人分なので TP は多め。そのかわり柱が太くて大回り・回る数も多い・子どもの足ぶみに踏まれる
    durability: 4,
    lapsPerLeg: 2,
    tp: 20,
    drops: { item: 'candy', count: 4 },
    motion: 'still', // 親は立ったまま
    // 1人の足2本の間はせまくて通れないので、1人＝1本の柱として回る（pair：そのまん中からの左右の足の位置）。
    // くぐるのは親と子の間だけ。子は step（その場で足ぶみ。下ろした足のそばにいると踏まれる）
    legs: [{ x: -21, y: 0, r: 17, pair: [-11, 11] }, { x: 30, y: 4, r: 12, kid: true, pair: [-8, 8], step: 0.7 }],
    bodyX: -21, // 親の体のまん中
    kidX: 30, // 子の体のまん中
    look: { skin: '#f2c9a0', hair: '#4a3020', ponytail: true, top: '#e8a040', bottom: '#4a5a7a', shoes: '#3a2a20', garment: 'coat' },
    kid: { skin: '#f6d0a8', hair: '#3a2a20', top: '#60a0e0', bottom: '#e05050', legs: '#f6d0a8', socks: '#f6f2ea', shoes: '#f080a0', garment: 'shorts', child: true },
    wander: 8,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // ---- まちなか（エリア2）----
  // がくせい：学ラン（A）とセーラー服（B 二つ結び・C ポニーテール）。A の数 ＝ B と C を あわせた数（areas.js）
  student: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'onigiri', count: 3 }, // コンビニの おにぎり
    motion: 'stomp',
    period: 1.3,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#1e1e24', top: '#262a3a', bottom: '#262a3a', shoes: '#2a1d17', buttons: '#e8c040', garment: 'coat' },
    wander: 16, // 早足
    onedari: { base: 0.30, perTp: 0.009 },
  },
  studentB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'candy', count: 3 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -16, y: 0, r: 6 }, { x: 16, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#3a2a24', twinTails: true, top: '#f6f2ea', sailor: '#2a3a6a', sailorTie: 'scarf', scarf: '#d84040', skirt: '#2a3a6a', legs: '#f6d0b0', socks: '#f6f2ea', shoes: '#3a2a20', garment: 'skirt' },
    wander: 14,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  studentC: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'candy', count: 3 },
    motion: 'stomp',
    period: 1.5,
    legs: [{ x: -16, y: 0, r: 6 }, { x: 16, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#5a3a28', ponytail: true, top: '#f6f2ea', sailor: '#2a3a6a', sailorTie: 'scarf', scarf: '#d84040', skirt: '#2a3a6a', legs: '#f6d0b0', socks: '#f6f2ea', shoes: '#3a2a20', garment: 'skirt' },
    wander: 14,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // りょこうの人：スーツケースを 引いて 歩く。てらまりんぐでは スーツケースも 柱になる（3本）
  traveler: {
    kind: 'human',
    durability: 4,
    tp: 14,
    drops: { item: 'ekiben', count: 4 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }, { x: 58, y: 6, r: 22, suitcase: true }],
    look: { skin: '#e8b890', hair: '#2a2a30', top: '#d84040', aloha: { flower: '#f8e070', leaf: '#2a7a4a' }, bottom: '#e8dcc0', shoes: '#3a2a20', suitcase: '#3a8ad0', garment: 'coat' }, // 赤に 黄色い花
    wander: 10,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // りょこうの人（むぎわら帽子＋青アロハ）。中身は traveler と同じ
  travelerC: {
    kind: 'human',
    durability: 4,
    tp: 14,
    drops: { item: 'ekiben', count: 4 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }, { x: 58, y: 6, r: 22, suitcase: true }],
    look: { skin: '#f2c9a0', hair: '#6a4a30', hat: 'straw', capColor: '#e8c878', ribbonColor: '#d84040', top: '#3a7ac8', aloha: { flower: '#f6f2ea', leaf: '#3a9a5a' }, bottom: '#5a6a8a', shoes: '#3a2a20', suitcase: '#f07890', garment: 'coat' },
    wander: 10,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // ねこずきの人：てらまりんぐの 相手ではない。はじめから 街に いて、画面に うつると 追いかけてくる。つかまると なでられる（game/catlover.js）
  catlover: {
    kind: 'human',
    durability: 1,
    tp: 8, // トイレフィーバー中に さわって メロメロに したとき
    drops: null,
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 6 }, { x: 16, y: 0, r: 6 }],
    // B：白シャツに 茶色の ねこ＋おもちゃ（はねの たば）
    look: { skin: '#f6d0b0', hair: '#5a3a28', ponytail: true, catEars: '#f6f2ea', top: '#f6f2ea', catShirt: '#c8823a', bottom: '#5a5a6a', shoes: '#3a2a20', teaserStyle: 'feather', teaser: '#f07890', garment: 'coat' },
    fixed: true, // 街に ふつうには 出さない
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // C：ピンクの シャツに 白い ねこ＋草の ねこじゃらし
  catloverC: {
    kind: 'human',
    durability: 1,
    tp: 8, // トイレフィーバー中に さわって メロメロに したとき
    drops: null,
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 6 }, { x: 16, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#5a3a28', ponytail: true, catEars: '#f6f2ea', top: '#f0b0c8', catShirt: '#f6f2ea', bottom: '#5a5a6a', shoes: '#3a2a20', teaser: '#c8dc78', garment: 'coat' },
    fixed: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // お坊さん（おてらどおり）：黒い ころもに 金色の けさ。ゆっくり 歩いて、どっしり。ご飯は 持っていない
  //   （bald：まるい 頭。kesa：けさの 色。絵は ヴィジュアル班）
  monk: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: null,
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 8 }, { x: 16, y: 0, r: 8 }],
    look: { skin: '#eccaa8', hair: '#d8b490', bald: true, top: '#2e2e36', kesa: '#c89a3a', bottom: '#2e2e36', shoes: '#f6f2ea', garment: 'coat' },
    wander: 6,
    onedari: { base: 0.45, perTp: 0.010 },
  },
  // きものの 観光客（レンタルの きもの。おだんごの 髪に かんざし）。足を そろえて 立っているだけ（歩かない・足ぶみしない）
  //   （kimono：きものの がらの 色。obi：おびの 色。絵は ヴィジュアル班）
  kimono: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'dango', count: 3 },
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 13, pair: [-7, 7] }], // きものは すそが せまくて 足の間を 通れない → 2本まとめて 1本の 柱
    look: { skin: '#f6d0b0', hair: '#3a2a24', bun: true, top: '#e87a9a', kimono: '#f6f2ea', obi: '#f0c040', legs: '#f6f2ea', shoes: '#c8402a', garment: 'kimono' },
    onedari: { base: 0.30, perTp: 0.009 },
  },
  kimonoB: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'dango', count: 3 },
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 13, pair: [-7, 7] }],
    look: { skin: '#f2c9a0', hair: '#5a3a28', bun: true, top: '#4a7ac8', kimono: '#f6f2ea', obi: '#d84040', legs: '#f6f2ea', shoes: '#3a2a20', garment: 'kimono' },
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // よっぱらい（よるの はんかがい）：ネクタイを 頭に まいた 会社員。顔が 赤くて ふらふら ゆれる（つかみどころが ない）
  yopparai: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'yakitori', count: 2 }, // おみやげの やきとり
    motion: 'lively',
    sway: { x: 14, y: 3, speed: 0.7 },
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f4b49a', hair: '#2a2a30', hat: 'band', bandColor: '#c84040', headTie: true, eyes: 'ito', top: '#4a4e5e', bottom: '#4a4e5e', shoes: '#2a1d17', garment: 'coat' },
    wander: 6,
    onedari: { base: 0.45, perTp: 0.010 },
  },
  // よっぱらい（メガネ・ネクタイを ゆるめた 白シャツ）
  yopparaiB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'yakitori', count: 2 },
    motion: 'lively',
    sway: { x: 12, y: 3, speed: 0.8 },
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f4b49a', hair: '#4a3a30', glasses: '#3a3a40', eyes: 'ito', top: '#f6f2ea', tie: '#3a6ab0', bottom: '#5a5a6a', shoes: '#2a1d17', garment: 'coat' },
    wander: 6,
    onedari: { base: 0.45, perTp: 0.010 },
  },
  // やきとり屋さん：白い はちまきと 黒い 前かけ。やきとり屋の 前に 立つ
  yakitoriya: {
    kind: 'human',
    durability: 3,
    tp: 9,
    drops: { item: 'yakitori', count: 4 },
    shop: 'yakitori',
    motion: 'stomp',
    period: 2.0,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#f6f2ea', apron: '#2a2a30', bottom: '#3a3a42', shoes: '#3a2a20', garment: 'apron', apronLen: 'thigh' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // ---- まよなかの ひろば（2-ボス）の お店の 人（見た目は ヴィジュアル班。前かけは やきとり屋と 同じ ももまで）----
  // ラーメン屋の おじさん：ラーメン屋・ラーメンの 屋台の 前。湯切りで 足ぶみ。ラーメンを 落とす
  ramenya: {
    kind: 'human',
    durability: 4,
    tp: 12,
    drops: { item: 'ramen', count: 2 },
    shop: 'ramen',
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#2a2a30', apron: '#8a2a24', bottom: '#3a3a42', shoes: '#3a2a20', garment: 'apron', apronLen: 'thigh' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // おでん屋台の おやじ：おでんの 屋台の 前に 立っている。おでんを 落とす
  odenya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'oden', count: 3 },
    shop: 'oden',
    motion: 'still',
    legs: [{ x: -15, y: 0, r: 6 }, { x: 15, y: 0, r: 6 }],
    look: { skin: '#e8b890', hair: '#6a6a6a', hat: 'band', bandColor: '#f6f2ea', mustache: '#5a5a5a', top: '#2e3a5a', hanten: '#a8b8d0', happi: '#1e2438', inner: '#f6f2ea', apron: '#2a2a30', apronLen: 'thigh', bottom: '#4a4a52', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // いざかやの よびこみ：はっぴ。いざかやの 前で「いらっしゃい！」と 元気に 足ぶみ。やきとりを 落とす
  yobikomi: {
    kind: 'human',
    durability: 3,
    tp: 9,
    drops: { item: 'yakitori', count: 3 },
    shop: 'izakaya',
    motion: 'stomp',
    period: 1.1,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#eccaa8', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#2a3a6a', happi: '#f6f2ea', bottom: '#2a2a30', shoes: '#3a2a20', garment: 'happi' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // スナックの ママ：きもの（すそが せまくて 足2本で 柱1本）。スナックの 前に 立っている。おかし（スナック）を 落とす
  mama: {
    kind: 'human',
    durability: 4,
    tp: 14,
    drops: { item: 'candy', count: 3 },
    shop: 'snack',
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 13, pair: [-7, 7] }],
    look: { skin: '#f6d0b0', hair: '#2a2024', bun: true, top: '#6a3a8a', kimono: '#f0c8e0', obi: '#e0b040', legs: '#f6f2ea', shoes: '#2a1d17', garment: 'kimono' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // くろい スーツの 人（おやおやおやぶんの こぶこぶこぶん）。はんかがいでは 2人で よこぎる だけ（game/kuro.js）。
  // おやぶん戦では おやぶんの まわりを 等間隔で 見まわっていて、てらまりんぐ できる（メロメロに なると「こぶ〜ん…」と すわりこむ。game/oyabun.js）
  //   （sunglasses：黒い めがね。絵は ヴィジュアル班）
  kurofuku: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: null,
    motion: 'still',
    legs: [{ x: -18, y: 0, r: 8 }, { x: 18, y: 0, r: 8 }],
    look: { skin: '#e8c0a0', hair: '#1a1a20', sunglasses: true, glasses: '#101014', top: '#1e1e26', tie: '#1e1e26', bottom: '#1e1e26', shoes: '#101014', garment: 'coat' },
    fixed: true,
    canOnedari: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  kurofukuB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: null,
    motion: 'still',
    legs: [{ x: -18, y: 0, r: 8 }, { x: 18, y: 0, r: 8 }],
    look: { skin: '#dcb490', hair: '#d8b490', bald: true, sunglasses: true, glasses: '#101014', top: '#1e1e26', tie: '#a02a2a', bottom: '#1e1e26', shoes: '#101014', garment: 'coat' },
    fixed: true,
    canOnedari: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  // おやおやおやぶん（まちなかの ボス。game/oyabun.js）：白い スーツに サングラスの 大きな 人。ステッキを つく。
  // こぶこぶこぶんを みんな メロメロに すると あいてに なる。太い 足 2本と ステッキで 柱が 3本、ハートは 8つ。
  // てらまりんぐ中に ときどき「おやおや！」と 足ぶみ（bigStomp。あたったら 一発で まけ）。トイレフィーバーは きかない（noFever）
  //   （絵は ヴィジュアル班。いまは ふつうの 大きさの 人の 絵）
  oyabun: {
    kind: 'human',
    durability: 8,
    tp: 60,
    drops: null,
    motion: 'still',
    legs: [{ x: -24, y: 0, r: 11 }, { x: 24, y: 0, r: 11 }, { x: 60, y: 8, r: 4, cane: true }],
    look: { skin: '#e8c0a0', hair: '#1a1a20', sunglasses: true, glasses: '#101014', top: '#f2eee4', tie: '#c83a3a', bottom: '#f2eee4', shoes: '#f2eee4', cane: '#2a1d17', garment: 'coat' },
    fixed: true,
    bigStomp: true,
    noFever: true,
    canOnedari: false,
    scratchBonus: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  // どすこい よこづな（3-ボス。game/yokozuna.js）：土俵の 上の 大きな おすもうさん。太い 足 2本、ハート 10こ。
  // dohyo：てらまりんぐ画面が 土俵に なる（出たら まけ）。しこ・つっぱりは scenes/ringing.js。見た目は かり（ヴィジュアル班）
  yokozuna: {
    kind: 'human',
    durability: 10,
    tp: 80,
    drops: null,
    motion: 'still',
    legs: [{ x: -30, y: 0, r: 13 }, { x: 30, y: 0, r: 13 }],
    look: { skin: '#f0c8a8', hair: '#1a1a20', male: true, mage: true, top: '#f0c8a8', bottom: '#2a2a3a', legs: '#f0c8a8', shoes: '#f0c8a8', garment: 'sumo', mawashi: '#2a2a3a', tsuna: '#f6f2ea' },
    fixed: true,
    dohyo: true,
    noFever: true,
    canOnedari: false,
    scratchBonus: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  // ---- まちなか：デパート（2-2。高級デパート。見た目は ヴィジュアル班。いまは かり）----
  // マダム：ふわっとした 髪に パール、つばの 広い 帽子。小さい 犬を だっこ。ゆっくり 歩く。おかしの はこを 落とす
  madam: {
    kind: 'human',
    durability: 3,
    tp: 14,
    drops: { item: 'okashi', count: 3 },
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f6d6bc', hair: '#5a3a30', bun: true, hat: 'straw', capColor: '#f6f2ea', ribbonColor: '#b85a7a', top: '#b85a7a', skirt: '#b85a7a', legs: '#f0cfae', shoes: '#f6f2ea', garment: 'skirt', tightSkirt: true, pumps: true, pearl: '#fbf8f0', dog: '#f6f2ea', dogEar: '#e0cfb4' },
    wander: 8,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  madamB: {
    kind: 'human',
    durability: 3,
    tp: 14,
    drops: { item: 'okashi', count: 3 },
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f2c9a0', hair: '#c8c0c8', bun: true, hat: 'straw', capColor: '#2a2a3a', ribbonColor: '#f6f2ea', top: '#5a6aa0', skirt: '#5a6aa0', legs: '#f0cfae', shoes: '#2a1d17', garment: 'skirt', tightSkirt: true, pumps: true, pearl: '#fbf8f0', dog: '#c89060', dogEar: '#8a5a3a' },
    wander: 8,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // しんし：三つぞろいの スーツに ぼうし・ステッキは なし。ゆったり 歩く
  shinshi: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'okashi', count: 2 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f0c8a8', hair: '#8a8a90', male: true, mustache: '#8a8a90', top: '#4a3a34', vest: '#8a7458', tie: '#8a2a3a', bottom: '#4a3a34', shoes: '#2a1d17', garment: 'coat' },
    wander: 9,
    onedari: { base: 0.35, perTp: 0.009 },
  },
  // 店員さん：くろい スーツに 白い 手ぶくろ。服・バッグ・くつの お店の 前に 立って おじぎ（歩かない）
  tenin: {
    kind: 'human',
    durability: 2,
    tp: 8,
    drops: { item: 'candy', count: 2 },
    shop: 'fuku',
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#2a2024', bun: true, top: '#24242c', skirt: '#24242c', legs: '#f0cfae', shoes: '#101014', garment: 'skirt', blouse: '#f6f2ea', tightSkirt: true, pumps: true, gloves: '#fbf8f0' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  teninB: {
    kind: 'human',
    durability: 2,
    tp: 8,
    drops: { item: 'candy', count: 2 },
    shop: 'kutsu',
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f0c8a8', hair: '#1a1a20', male: true, top: '#24242c', tie: '#24242c', bottom: '#24242c', shoes: '#101014', garment: 'coat', gloves: '#fbf8f0' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // あんないの おねえさん：入り口の あんない カウンターの 前。ぼうしと スカーフの せいふく（歩かない）
  uketsuke: {
    kind: 'human',
    durability: 2,
    tp: 9,
    drops: { item: 'candy', count: 2 },
    shop: 'annai',
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#3a2a24', bun: true, hat: 'pillbox', capColor: '#3a5a8a', top: '#3a5a8a', skirt: '#3a5a8a', legs: '#f0cfae', shoes: '#101014', garment: 'skirt', blouse: '#f6f2ea', tightSkirt: true, pumps: true, neckScarf: true, scarf: '#e8b040', careCrouch: true },
    fixed: true, // 地図の fixedTargets（あんない カウンターの 前に いつも いる。たおれた てらまるを たすけて くれる）
    leaves: false,
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // 水うり：ウォーターサーバーの 横に 立つ（地図の fixedTargets）。てらまるが 近づくと 紙コップに 水を くんで、しゃがんで 床に おいて くれる（game/mizuuri.js）。
  // てらまりんぐ できる（メロメロに すると 去って、10秒 あとに また 立つ。game/mizuuri.js）。見た目（サーバーの 色の ポロシャツ・サンバイザー）は ヴィジュアル班。いまは かり（2026-12-16 ユーザー）
  mizuuri: {
    kind: 'human',
    durability: 2,
    tp: 8,
    drops: null,
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#3a2a24', ponytail: true, hat: 'cap', capColor: '#3a8ad0', top: '#f6f2ea', garment: 'apron', apron: '#3a8ad0', bottom: '#2a3a5a', shoes: '#f6f2ea', cupCrouch: true },
    mizuuri: true,
    fixed: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  mizuuriB: {
    kind: 'human',
    durability: 2,
    tp: 8,
    drops: null,
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f0c8a8', hair: '#1a1a20', male: true, hat: 'cap', capColor: '#3a8ad0', top: '#f6f2ea', garment: 'apron', apron: '#3a8ad0', bottom: '#2a3a5a', shoes: '#2a1d17', cupCrouch: true },
    mizuuri: true,
    fixed: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // マネキン：お店の 前や 通路に 立っている。人 そっくりだけど てらまりんぐ しても ハートが たまらない。
  // 1しゅう まわると「マネキンだったにゃ…」で おしまい（そのぶん 時間が むだに なる）。一度 ばれたら もう てらまりんぐ しない。
  // 地図の fixedTargets で おく（ずっと 同じ ところ）。ずかんには のこさない（2026-12-16 ユーザー）
  mannequin: {
    kind: 'human',
    durability: 2,
    tp: 0,
    drops: null,
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { doll: true, skin: '#f2dcc8', hair: '#4a3a30', longHair: true, top: '#d86a7a', skirt: '#d86a7a', legs: '#f2dcc8', shoes: '#f6f2ea', garment: 'skirt', blouse: '#f6f2ea', pumps: true },
    mannequin: true,
    fixed: true,
    noFever: true,
    canOnedari: false,
    scratchBonus: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  mannequinB: {
    kind: 'human',
    durability: 2,
    tp: 0,
    drops: null,
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { doll: true, skin: '#f2dcc8', hair: '#3a3a40', male: true, top: '#3a4a6a', tie: '#c8a040', bottom: '#3a4a6a', shoes: '#2a1d17', garment: 'coat' },
    mannequin: true,
    fixed: true,
    noFever: true,
    canOnedari: false,
    scratchBonus: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  // ---- にっぽん たび：ゆきの きたぐに ----
  // スキーの人：ニット帽と ゴーグル、ストック 2本（てらまりんぐでは ストックも 柱。左右に 1本ずつ）。足ぶみ しながら うろうろ
  skier: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'candy', count: 3 },
    motion: 'stomp',
    period: 1.5,
    legs: [{ x: -14, y: 0, r: 7 }, { x: 14, y: 0, r: 7 }, { x: -40, y: 8, r: 3, cane: true }, { x: 40, y: 8, r: 3, cane: true }],
    look: { skin: '#f2c9a0', hair: '#3a2a20', hat: 'knit', capColor: '#e04848', goggles: '#f0a030', top: '#e04848', bottom: '#2a3a6a', shoes: '#2a2a30', boots: true, poles: '#c8c8d0', garment: 'coat' },
    wander: 12,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // スキーの人（青と 黄色）。中身は skier と 同じ
  skierB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'candy', count: 3 },
    motion: 'stomp',
    period: 1.5,
    legs: [{ x: -14, y: 0, r: 7 }, { x: 14, y: 0, r: 7 }, { x: -40, y: 8, r: 3, cane: true }, { x: 40, y: 8, r: 3, cane: true }],
    look: { skin: '#f6d0b0', hair: '#5a3a28', longHair: true, hat: 'knit', capColor: '#f0c030', goggles: '#40c0e0', top: '#3a7ad0', bottom: '#f0c030', shoes: '#2a2a30', boots: true, poles: '#c8c8d0', garment: 'coat' },
    wander: 12,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // ゆきかきの おじさん：耳あての ついた 帽子と 長ぐつ、スコップ。その場で ゆきを かいている（足ぶみ）。焼きいもを 落とす
  yukikaki: {
    kind: 'human',
    durability: 4,
    tp: 12,
    drops: { item: 'yakiimo', count: 4 },
    motion: 'stomp',
    period: 1.7,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#4a4a50', hat: 'earflap', capColor: '#3a4a6a', top: '#3a6a4a', bottom: '#4a4a52', shoes: '#22262c', boots: true, shovel: '#d84a3a', garment: 'coat' },
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // ふゆの りょこうの人：あつい コートと スーツケース（てらまりんぐでは スーツケースも 柱）
  tabibito: {
    kind: 'human',
    durability: 4,
    tp: 14,
    drops: { item: 'yakiimo', count: 3 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }, { x: 58, y: 6, r: 22, suitcase: true }],
    look: { skin: '#f2c9a0', hair: '#2a2a30', hat: 'knit', capColor: '#8a5a3a', top: '#c8b08a', bottom: '#4a4a52', shoes: '#3a2a20', boots: true, suitcase: '#c84a4a', longCoat: true, muffler: '#c84040', garment: 'coat' },
    wander: 10,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // 雪あそびの 子ども：もこもこの スキーウェア・手ぶくろ・ニット帽で あたたかそう（子どもの 半そでの かわり。雪国だけ）。
  //   ちょこちょこ うろうろ。おかしを 落とす（見た目は ヴィジュアル班。B は 青い ウェア）
  yukiko: {
    kind: 'human',
    durability: 2,
    tp: 12,
    drops: { item: 'candy', count: 3 },
    motion: 'lively',
    legs: [{ x: -13, y: 0, r: 6 }, { x: 13, y: 0, r: 6 }],
    sway: { x: 17, y: 7, speed: 0.95 },
    look: { skin: '#f6d0a8', hair: '#3a2a20', hat: 'knit', capColor: '#f6f2ea', pompom: '#f070a0', top: '#f08ab0', bottom: '#2e3a5a', legs: '#2e3a5a', gloves: '#f6f2ea', quilt: true, muffler: '#f6f2ea', shoes: '#3a2a20', boots: true, garment: 'pants', child: true },
    wander: 10,
    onedari: { base: 0.20, perTp: 0.008 },
  },  yukikoB: {
    kind: 'human',
    durability: 2,
    tp: 12,
    drops: { item: 'candy', count: 3 },
    motion: 'lively',
    legs: [{ x: -13, y: 0, r: 6 }, { x: 13, y: 0, r: 6 }],
    sway: { x: 17, y: 7, speed: 0.95 },
    look: { skin: '#f6d0a8', hair: '#3a2a20', hat: 'knit', capColor: '#d84040', pompom: '#f6f2ea', top: '#3a8ad0', bottom: '#f0f0f6', legs: '#f0f0f6', gloves: '#d84040', quilt: true, shoes: '#3a2a20', boots: true, garment: 'pants', child: true },
    wander: 10,
    onedari: { base: 0.20, perTp: 0.008 },
  },
  // おんせん帰りの人：ゆかたの 上に たんぜん（わた入れ）。手に タオル。ゆっくり 歩く（すそが せまくて 足2本で 柱1本）。
  //   おんせんたまごを 落とす（見た目は ヴィジュアル班。男の人。B は 女の人）
  onsenkyaku: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'onsentamago', count: 2 },
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 13, pair: [-7, 7] }],
    look: { skin: '#f2c9a0', male: true, hair: '#2a2a30', top: '#eef0f6', kimono: '#3a4a7a', obi: '#3a4a7a', tanzen: '#2e3a5a', towel: '#f6f2ea', legs: '#f2c9a0', shoes: '#c8a070', garment: 'kimono' },
    wander: 7,
    onedari: { base: 0.35, perTp: 0.010 },
  },  onsenkyakuB: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'onsentamago', count: 2 },
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 13, pair: [-7, 7] }],
    look: { skin: '#f2c9a0', hair: '#3a2a24', bun: true, top: '#2e3a5a', kimono: '#f6f2ea', obi: '#d86070', tanzen: '#7a2a34', towel: '#f6f2ea', legs: '#f2c9a0', shoes: '#c8a070', garment: 'kimono' },
    wander: 7,
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // ---- くいだおれ どおり（3-2）。見た目は ヴィジュアル班----
  // たこやき屋さん：たこやき屋の 前。はちまきに はっぴ。たこやきを くるっと かえす 足ぶみ。たこやきを 落とす
  takoyakiya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'takoyaki', count: 3 },
    shop: 'takoyaki',
    motion: 'stomp',
    period: 1.2,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#d84030', happi: '#f6f2ea', bottom: '#2a2a30', shoes: '#3a2a20', garment: 'happi' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // お好み焼き屋さん：お好み焼き屋の 前。三角きんに 前かけ。お好み焼きを 落とす
  okonomiyakiya: {
    kind: 'human',
    durability: 4,
    tp: 12,
    drops: { item: 'okonomiyaki', count: 2 },
    shop: 'okonomiyaki',
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#eccaa8', hair: '#5a3a2a', ponytail: true, hat: 'kerchief', capColor: '#c84040', top: '#f6f2ea', apron: '#c84040', apronLen: 'thigh', bottom: '#3a3a42', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // 芸人さん：はでな スーツ。とおりで ネタを 見せていて よく 動く（ぴょんぴょん）。メロメロに すると TP が 多い。落とすものは なし
  geinin: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: null,
    motion: 'lively',
    sway: { x: 16, y: 5, speed: 1.1 },
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f4c8a0', hair: '#2a2a30', top: '#f0c020', tie: '#d84030', bottom: '#f0c020', shoes: '#2a1d17', garment: 'coat' },
    wander: 10,
    onedari: { base: 0.50, perTp: 0.010 },
  },  // 芸人さん（水色の 上下に ピンクの ネクタイ・まるメガネ。look は ヴィジュアル班）
  geininB: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: null,
    motion: 'lively',
    sway: { x: 16, y: 5, speed: 1.1 },
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f4c8a0', hair: '#2a2a30', top: '#40b0e0', bottom: '#40b0e0', tie: '#f070a0', glasses: '#2a2a30', shoes: '#2a1d17', garment: 'coat' },
    wander: 10,
    onedari: { base: 0.50, perTp: 0.010 },
  },
  // ---- みなみの うみべ（3-3）。見た目は ヴィジュアル班 ----
  // 海水浴の人：うきわを もって すなはまを 歩く。おにぎりを 落とす
  kaisuiyoku: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'onigiri', count: 2 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#2a2a30', top: '#f6f2ea', shortSleeve: true, bottom: '#3a7ac8', shorts: true, ukiwa: '#e04040', shoes: '#f0c030', garment: 'coat' },
    wander: 8,
    onedari: { base: 0.45, perTp: 0.010 },
  },
  // 海水浴の人（女の人。むぎわら帽子）
  kaisuiyokuB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'onigiri', count: 2 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f0c8a0', hair: '#5a3a2a', longHair: true, hat: 'straw', capColor: '#e8c878', ribbonColor: '#d84040', top: '#f6f2ea', shortSleeve: true, skirt: '#f6f2ea', legs: '#f0c8a0', shoes: '#f0c030', garment: 'skirt' },
    wander: 8,
    onedari: { base: 0.45, perTp: 0.010 },
  },  // 海水浴の人（男。アロハで うきわ なし。look は ヴィジュアル班）
  kaisuiyokuC: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'onigiri', count: 2 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#2a2a30', top: '#f08030', aloha: { flower: '#f8e070', leaf: '#2a7a4a' }, bottom: '#2a3a5a', shorts: true, shoes: '#f0c030', garment: 'coat' },
    wander: 8,
    onedari: { base: 0.45, perTp: 0.010 },
  },  // 海水浴の 女の人（水色の Tシャツ・白い 半ズボン・ピンクの うきわ・むぎわら帽子。look は ヴィジュアル班）
  kaisuiyokuD: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'onigiri', count: 2 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f0c8a0', hair: '#5a3a2a', longHair: true, hat: 'straw', capColor: '#e8c878', ribbonColor: '#f070a0', top: '#8ad0f0', shortSleeve: true, bottom: '#f6f2ea', shorts: true, ukiwa: '#f070a0', legs: '#f0c8a0', shoes: '#f0c030', garment: 'coat' },
    wander: 8,
    onedari: { base: 0.45, perTp: 0.010 },
  },
  // 三線を ひく人：すなはまで 三線を ひいている（立ったまま ゆらゆら）。落とすものは なし
  sanshin: {
    kind: 'human',
    durability: 4,
    tp: 14,
    drops: null, // サーターアンダギーは なし（2026-12-14 ユーザー）
    motion: 'lively',
    sway: { x: 6, y: 2, speed: 0.5 },
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#e8e8e8', top: '#3a6ab0', aloha: { flower: '#f6f2ea', leaf: '#2a4a8a' }, sanshin: '#f0ece0', bottom: '#e8dcc0', shoes: '#3a2a20', garment: 'coat' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // かき氷屋さん：かき氷屋の 前。かき氷を 落とす
  kakigoriya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: ['kakigori', 'kakigoriB', 'kakigoriC'], count: 3 }, // いちご・メロン・ブルーハワイ 1こずつ
    shop: 'kakigori',
    motion: 'stomp',
    period: 1.4,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#2a2a30', hat: 'band', bandColor: '#3a8ad0', top: '#f6f2ea', shortSleeve: true, apron: '#3a8ad0', apronLen: 'thigh', bottom: '#e8dcc0', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // ---- 海の家の お店の 人（みなみの うみべ。見た目は かり）----
  // やきそば屋さん：海の家（やきそば）の 前。ねじりはちまき。やきそばを 落とす
  yakisobaya: {
    kind: 'human',
    durability: 4,
    tp: 12,
    drops: { item: 'yakisoba', count: 2 },
    shop: 'yakisoba',
    motion: 'stomp',
    period: 1.3,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#f6f2ea', shortSleeve: true, apron: '#2a2a30', apronLen: 'thigh', bottom: '#3a3a42', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // からあげ屋さん：海の家の からあげ・フランクフルトの 売り場の 前。からあげ 2こ・フランクフルト 1こを 落とす
  karaageya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: ['karaage', 'frank'], count: 3 },
    shop: 'karaage',
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#2a2a30', shoes: '#3a2a20', shortSleeve: true, hat: 'cap', capColor: '#f08030', top: '#f6f2ea', apron: '#e0a020', apronLen: 'thigh', bottom: '#3a3a42', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // のみもの屋さん：海の家の ラムネ・ビールの 売り場の 前。ラムネを 落とす（ビールは 大人の のみもの。ねこには あげない）
  nomimonoya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'ramune', count: 2 },
    shop: 'nomimono',
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#d8a070', hair: '#2a2a30', top: '#8ad0f0', aloha: { flower: '#f6f2ea', leaf: '#2a6ab0' }, apron: '#f6f2ea', apronLen: 'thigh', bottom: '#e8dcc0', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // 魚市場の おじさん（id は kaisenya のまま）：上の 魚市場（うおいちば。中で かいせんどんも 食べられる）の 前。かいせんどんと おさかなを 落とす（見た目は かり）
  kaisenya: {
    kind: 'human',
    durability: 4,
    tp: 12,
    drops: { item: ['kaisendon', 'fish'], count: 2 },
    shop: 'kaisen',
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', male: true, hat: 'cap', capColor: '#2a3a6a', top: '#2a3a6a', shortSleeve: true, apron: '#3a6a4a', apronLen: 'shin', bottom: '#3a3a42', shoes: '#2a2a30', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // 海の家の お姉さん（id は sandalya のまま）：海の家（shop: 'sandal'。うきわ・ビーサン・ぼうし・すなあそびの どうぐなどを 売る）の 前。食べものは 売っていないので 落とすものは なし（そのぶん TP が 多い）
  sandalya: {
    kind: 'human',
    durability: 3,
    tp: 14,
    drops: null,
    shop: 'sandal',
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f0c8a0', hair: '#5a3a2a', longHair: true, hat: 'cap', capColor: '#3a8ad0', top: '#f08030', aloha: { flower: '#f8e070', leaf: '#2a7a4a' }, bottom: '#3a7ac8', shorts: true, legs: '#f0c8a0', shoes: '#f070a0', garment: 'coat' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // 観光客（くいだおれ どおり）：スーツケースは もたず、カメラを さげて 食べあるきを たのしんでいる。たこやきを 落とす（look は ヴィジュアル班。camera が カメラの 色）
  kankou: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'takoyaki', count: 2 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', male: true, hat: 'cap', capColor: '#3a8ad0', top: '#f6f2ea', shortSleeve: true, bottom: '#3a5a8a', shoes: '#f6f2ea', garment: 'coat', camera: '#3a3a42' },
    wander: 10,
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // 観光客（女の人）
  kankouB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'takoyaki', count: 2 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f0c8a8', hair: '#5a3a2a', longHair: true, hat: 'straw', capColor: '#e8c878', ribbonColor: '#d84040', top: '#f0d040', shortSleeve: true, skirt: '#f0d040', garment: 'skirt', legs: '#f0c8a8', shoes: '#f6f2ea', camera: '#3a3a42' },
    wander: 10,
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // ねころぶ 海水浴の人（みなみの うみべ）：ビーチチェアに ねころんで いる（地図の fixedTargets。ずっと 同じ 場所）。
  // てらまりんぐ できる。チェアの 足 4本が 柱。メロメロに しても そのまま ねころんでいる（leaves: false）。おねだりは なし
  // 見た目は ヴィジュアル班（look.lounger・loungerStripe・loungerFrame で チェアの 絵に なる）
  sunbather: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: null,
    fixed: true,
    leaves: false,
    canOnedari: false,
    motion: 'still',
    legs: [{ x: -29, y: -5, r: 9, posts: [[-3, 5], [3, -5]] }, { x: 29, y: -5, r: 9, posts: [[3, 5], [-3, -5]] }], // チェアの 足は 左右 2本ずつ。手前と 奥の 足の あいだは ねこが 通れないので、2本を 1つの 輪に まとめる
    look: { skin: '#d8a070', hair: '#2a2a30', male: true, top: '#d8a070', bottom: '#e04040', shorts: true, legs: '#d8a070', shoes: '#f0c030', garment: 'coat', lounger: '#f6f2ea', loungerStripe: '#3a8ad0', loungerFrame: '#b07a48', sunglasses: true, glasses: '#101014' },
  },  // ねころぶ 海水浴の人（白い わく・赤と 白の しまの チェア・青い 半ズボン。look は ヴィジュアル班）
  sunbatherB: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: null,
    fixed: true,
    leaves: false,
    canOnedari: false,
    motion: 'still',
    legs: [{ x: -29, y: -5, r: 9, posts: [[-3, 5], [3, -5]] }, { x: 29, y: -5, r: 9, posts: [[3, 5], [-3, -5]] }],
    look: { skin: '#d8a070', hair: '#2a2a30', male: true, top: '#d8a070', bottom: '#3a7ac8', shorts: true, legs: '#d8a070', shoes: '#f0c030', garment: 'coat', lounger: '#f6f2ea', loungerStripe: '#e04848', loungerFrame: '#f6f2ea', sunglasses: true, glasses: '#101014' },
  },
  // あめちゃんの おばちゃん：てらまりんぐの 相手では ない（game/obachan.js。街を うろうろして、近づくと あめちゃんを くれる）。ここは 見た目だけ
  obachan: {
    kind: 'human',
    durability: 3,
    tp: 0,
    drops: null,
    motion: 'still',
    legs: [{ x: -15, y: 0, r: 6 }, { x: 15, y: 0, r: 6 }],
    look: { skin: '#f0c8a8', hair: '#8a4a9a', perm: true, top: '#e0a040', leopard: '#5a3a20', bottom: '#2a2a30', shoes: '#3a2a20', garment: 'coat' },
  },
  // あまざけ屋さん：あまざけの 屋台（yataiAmazake）の 前に 立っている おばあちゃん。はんてん。あまざけを 落とす（見た目は ヴィジュアル班）
  amazakeya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'amazake', count: 2 },
    shop: 'amazake',
    motion: 'still',
    legs: [{ x: -15, y: 0, r: 6 }, { x: 15, y: 0, r: 6 }],
    look: { skin: '#eccaa8', hair: '#c8c8d0', bun: true, top: '#c8962a', hanten: '#f0d890', happi: '#2a2a30', inner: '#f6f2ea', apron: '#f6f2ea', apronLen: 'thigh', bottom: '#5a4a4a', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // おみやげ屋さん：はっぴ（えんじ色に 白い えり。だんご屋さんの こんと 見分ける）と はちまき。店の 前に 立って うごかない。おまんじゅうを 落とす
  //   （happi：はっぴの えりの 色。絵は ヴィジュアル班）
  omiyageya: {
    kind: 'human',
    durability: 3,
    tp: 9,
    drops: { item: 'manju', count: 4 },
    shop: 'omiyage', // おみやげ屋さんの 前に 立つ
    motion: 'stomp',
    period: 2.4,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#eccaa8', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#a83a3a', happi: '#f6f2ea', bottom: '#3a3a42', shoes: '#3a2a20', garment: 'happi' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // だんご屋さん：店の 前に 立って うごかない。だんごを たくさん 落とす
  dangoya: {
    kind: 'human',
    durability: 3,
    tp: 9,
    drops: { item: 'dango', count: 4 },
    shop: 'dango', // だんご屋さんの 前に 立つ
    motion: 'stomp',
    period: 2.2,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#3a4a6a', apron: '#d86a8a', bottom: '#3a4a6a', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // 人形焼き屋さん（あさくさ）：なかみせの 人形焼きの お店の 前に 立つ。人形焼きを 落とす（look は かり。ヴィジュアル班）
  ningyoyakiya: {
    kind: 'human',
    durability: 3,
    tp: 9,
    drops: { item: 'ningyoyaki', count: 4 },
    shop: 'ningyoyaki',
    motion: 'stomp',
    period: 2.0,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#f0c8a0', hair: '#3a2a24', hat: 'band', bandColor: '#f6f2ea', top: '#6a3a2a', apron: '#c8402a', bottom: '#3a2a24', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // メロンパン屋さん（あさくさ）：なかみせの メロンパンの お店の 前に 立つ。メロンパンを 落とす（look は かり）
  melonpanya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'melonpan', count: 3 },
    shop: 'melonpan',
    motion: 'stomp',
    period: 2.4,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f6d0b0', hair: '#5a3a28', ponytail: true, hat: 'kerchief', capColor: '#a8c858', top: '#f6f2ea', apron: '#e8a040', bottom: '#5a4a3a', shoes: '#3a2a20', garment: 'apron' },
    onedari: { base: 0.35, perTp: 0.010 },
  },
  // 外国からの 観光客（あさくさ）：キャップと リュック、首から カメラ。てらまるを 見つけると カメラを かまえて「パシャ！」（game/asakusa.js。フラッシュは なし）。
  //   photo：写真を とる 人（SPR.people[id][2] が カメラを かまえる コマ）。人形焼きを 落とす。look は かり（ヴィジュアル班）
  kankokyaku: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'ningyoyaki', count: 2 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2d2b8', hair: '#c89a50', male: true, hat: 'cap', capColor: '#d84040', top: '#3a9a6a', shortSleeve: true, bottom: '#c8b48a', shorts: true, legs: '#f2d2b8', shoes: '#f6f2ea', garment: 'coat', camera: '#3a3a42', backpack: '#e87a3a', photoPose: true },
    photo: true,
    wander: 10,
    onedari: { base: 0.40, perTp: 0.010 },
  },
  kankokyakuB: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'melonpan', count: 2 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#8a5a3a', hair: '#2a2a30', longHair: true, hat: 'cap', capColor: '#3a6ac8', top: '#f0d040', shortSleeve: true, bottom: '#3a5a8a', legs: '#8a5a3a', shoes: '#f6f2ea', garment: 'coat', camera: '#3a3a42', backpack: '#3a7a9a', photoPose: true },
    photo: true,
    wander: 10,
    onedari: { base: 0.40, perTp: 0.010 },
  },
  // 風神・雷神（あさくさ）：かみなりもんの 左右の 部屋の 像（地図の fixedTargets）。うごかない。てらまりんぐ できる（ハート 5つ）。
  //   1回 メロメロに すると おわり（once：その場に のこって もう てらまりんぐ しない）。ご飯は 持っていない、おねだりも なし。
  //   門の 絵より 手前に 描く（sortAfter）。絵は ヴィジュアル班（SPR.people.fujin・raijin と かまっての 大きい 絵）。look は かり
  raijin: {
    kind: 'human',
    durability: 5,
    tp: 24,
    drops: null,
    motion: 'still',
    legs: [{ x: -24, y: 0, r: 7 }, { x: 24, y: 0, r: 7 }],
    look: { deity: 'raijin', skin: '#d8503a', hair: '#2a2a30', top: '#e8b030', bottom: '#e8b030', shorts: true, legs: '#d8503a', shoes: '#b83a2a', garment: 'coat' },
    fixed: true,
    once: true,
    sortAfter: 8,
    leaves: false,
    canOnedari: false,
    scratchBonus: false,
    onedari: { base: 0, perTp: 0 },
  },
  fujin: {
    kind: 'human',
    durability: 5,
    tp: 24,
    drops: null,
    motion: 'still',
    legs: [{ x: -24, y: 0, r: 7 }, { x: 24, y: 0, r: 7 }],
    look: { deity: 'fujin', skin: '#4a9a6a', hair: '#2a2a30', top: '#e8b030', bottom: '#e8b030', shorts: true, legs: '#4a9a6a', shoes: '#3a7a52', garment: 'coat' },
    fixed: true,
    once: true,
    sortAfter: 8,
    leaves: false,
    canOnedari: false,
    scratchBonus: false,
    onedari: { base: 0, perTp: 0 },
  },
  // 車夫さん（あさくさ）：人力車を ひいて 道路を 行ったり 来たり（game/asakusa.js。地図の fixedTargets と rickshaw）。
  //   走っている あいだは てらまりんぐ できず、ぶつかると はじかれる。かみなりもんの 前で 止まって いる ときだけ てらまりんぐ できる。
  //   メロメロに すると 人力車を おろして しばらく 休む（その場で。SPR.people.shafu[2]）→ また 走りだす。look は かり
  shafu: {
    kind: 'human',
    durability: 3,
    tp: 14,
    drops: null,
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { shafu: true, skin: '#d8a070', hair: '#2a2a30', hat: 'band', bandColor: '#f6f2ea', top: '#2a2a36', shortSleeve: true, bottom: '#1e1e24', shoes: '#1e1e24', garment: 'coat' },
    fixed: true,
    rickshaw: true,
    leaves: false,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // ---- うえのの 動物園（2026-12-16 ユーザー：パンダは もう いない。てらまるは さくの すき間から 中に 入る）----
  // 動物は 地図の fixedTargets（pen：その さくの 中だけを うろうろ。target.js の canStand）。1回 メロメロに したら おわり（once。その場に のこる）。
  // おねだりは なし（動物園の 動物は ご飯を くれない）。絵は ヴィジュアル班（ANIMAL_ROWS・ANIMAL_HD_ROWS、てらまりんぐ画面の look.type）。
  // 絵が できるまでは 出ない（Spawner が SPR.people の ない 相手を とばす）。legs は かり
  zou: {
    kind: 'animal',
    durability: 6,
    tp: 30,
    drops: null,
    motion: 'stomp',
    period: 2.4,
    legs: [{ x: -29, y: -4, r: 14, posts: [[-6, 4], [6, -4]] }, { x: 29, y: -4, r: 14, posts: [[6, 4], [-6, -4]] }, { x: 65, y: -4, r: 6, trunk: true }], // 後ろ足（左）と 前足（右）を 1つずつの 輪に（手前と 奥の 2本。絵の 足の 位置：art/zoo.js の RING）。3つ目は 鼻（trunk。鼻先は 街の x=63 → (63-30.5)×2。足ぶみ しない。2026-12-20 ユーザー）
    look: { type: 'zou' },
    faces: 'right',
    wander: 5,
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  kirin: {
    kind: 'animal',
    durability: 5,
    tp: 26,
    drops: null,
    motion: 'still',
    legs: [{ x: -13, y: -3, r: 8, posts: [[-3, 3], [3, -3]] }, { x: 13, y: -3, r: 8, posts: [[3, 3], [-3, -3]] }],
    look: { type: 'kirin' },
    faces: 'right',
    wander: 7,
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  kaba: {
    kind: 'animal',
    durability: 5,
    tp: 24,
    drops: null,
    motion: 'still',
    legs: [{ x: -32, y: -3, r: 12, posts: [[-8, 3], [8, -3]] }, { x: 32, y: -3, r: 12, posts: [[8, 3], [-8, -3]] }],
    look: { type: 'kaba' },
    faces: 'right',
    wander: 4,
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // ハシビロコウ：うごかない 鳥（じっと こっちを 見る）。足は ほそくて 近いので 2本で 1つの 輪
  hashibirokou: {
    kind: 'animal',
    durability: 4,
    tp: 22,
    drops: null,
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 11, posts: [[-7, 0], [7, 0]] }], // 2本の 足は 近くて あいだを 通れないので 1つの 輪（2026-12-16 ユーザー）
    look: { type: 'hashibirokou' },
    faces: 'right',
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  gorilla: {
    kind: 'animal',
    durability: 5,
    tp: 26,
    drops: null,
    motion: 'stomp',
    period: 2.0,
    legs: [{ x: -27, y: -3, r: 10, posts: [[-7, 3], [7, -3]] }, { x: 27, y: -3, r: 10, posts: [[7, 3], [-7, -3]] }],
    look: { type: 'gorilla' },
    faces: 'right',
    wander: 6,
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // トラ：大きい ねこ。うろうろ 歩きまわる
  tora: {
    kind: 'animal',
    durability: 5,
    tp: 28,
    drops: null,
    motion: 'lively',
    sway: { x: 10, y: 3, speed: 0.5 },
    legs: [{ x: -33, y: -3, r: 10, posts: [[-6, 3], [6, -3]] }, { x: 33, y: -3, r: 10, posts: [[6, 3], [-6, -3]] }],
    look: { type: 'tora' },
    faces: 'right',
    wander: 14,
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  shirokuma: {
    kind: 'animal',
    durability: 5,
    tp: 28,
    drops: null,
    motion: 'stomp',
    period: 2.2,
    legs: [{ x: -32, y: -3, r: 12, posts: [[-7, 3], [7, -3]] }, { x: 32, y: -3, r: 12, posts: [[7, 3], [-7, -3]] }],
    look: { type: 'shirokuma' },
    faces: 'right',
    wander: 9,
    fixed: true,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // 飼育員さん：動物園の 中の 道を ゆっくり 歩く（fixed。去らずに 休む）。動物の ご飯の お肉を くれる（2026-12-16 ユーザー）。look は かり
  shiikuin: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'meat', count: 3 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#3a2a24', hat: 'cap', capColor: '#3a7a4a', top: '#4a8a5a', bottom: '#3a6a48', shoes: '#2a2a2a', garment: 'coat', boots: true, gloves: '#f0e8d8' },
    fixed: true,
    wander: 8,
    leaves: false,
    onedari: { base: 0.45, perTp: 0.01 },
  },
  // うえのの 西園の ばいてんの 人：お店（sign kiosk）の 前に 立つ。パンダまんと ソフトクリームを まぜて くれる
  baitenya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: ['pandaman', 'softcream'], count: 4 },
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#4a3020', ponytail: true, hat: 'cap', capColor: '#e8a040', top: '#f6f2ea', apron: '#e8a040', apronLen: 'thigh', bottom: '#3a3a4a', shoes: '#f6f2ea', garment: 'apron' }, // お店の ひさしと 同じ オレンジの ぼうしと エプロン（ヴィジュアル班）
    shop: 'kiosk',
    onedari: { base: 0.5, perTp: 0.01 },
  },
  // 不忍池の 絵を かく 人：広場で イーゼルの 前に すわった まま（fixed）。おべんとうの おにぎり。look は かり
  gaka: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'onigiri', count: 2 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#8a8a8a', hat: 'knit', capColor: '#a83a3a', top: '#6a5a8a', bottom: '#4a4a5a', shoes: '#5a3a2a', garment: 'coat', apron: '#d8c8a8' },
    fixed: true,
    leaves: false,
    onedari: { base: 0.4, perTp: 0.01 },
  },
  // ---- あきはばら（3-3。2026-12-20 ユーザー：メイドさん・コスプレの 人・ロボットの 店）。look は かり（ヴィジュアル班） ----
  // メイドさん：メイドカフェの 前・中央通りで ビラを くばる（fixed。その場で 足ぶみ）。オムライスを くれる
  maid: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'omurice', count: 3 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -13, y: 0, r: 6 }, { x: 13, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#6a4a30', ponytail: true, hat: 'headdress', top: '#2a3050', skirt: '#2a3050', flare: '#f6f2ea', puff: '#f6f2ea', maidApron: '#f6f2ea', ribbon: '#2a2228', legs: '#f6f2ea', shoes: '#2a1d17', garment: 'skirt' }, // こんの ワンピース・白い フリルの エプロンと カチューシャ・茶色の ポニーテール
    fixed: true,
    wander: 4,
    leaves: false,
    onedari: { base: 0.45, perTp: 0.01 },
  },
  // メイドさん（ピンクの 服・ツインテール）
  maidB: {
    kind: 'human',
    durability: 3,
    tp: 12,
    drops: { item: 'omurice', count: 3 },
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -13, y: 0, r: 6 }, { x: 13, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#e8c060', twinTails: true, hairTie: '#f080a8', hat: 'headdress', top: '#f6b0c8', skirt: '#f6b0c8', flare: '#f6f2ea', puff: '#f6f2ea', maidApron: '#f6f2ea', ribbon: '#e05080', legs: '#f6f2ea', shoes: '#f6f2ea', garment: 'skirt' }, // うすい ピンク・金の ツインテール
    fixed: true,
    wander: 4,
    leaves: false,
    onedari: { base: 0.45, perTp: 0.01 },
  },
  // コスプレの 人（まほう少女：ピンクの フリルの 服・頭に 大きな リボン・星の ステッキ）。元気に 動く。あめを くれる
  cosplayer: {
    kind: 'human',
    durability: 3,
    tp: 13,
    drops: { item: 'candy', count: 3 },
    motion: 'lively',
    sway: { x: 14, y: 6, speed: 0.9 },
    legs: [{ x: -14, y: 0, r: 6 }, { x: 14, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#7ac8f0', twinTails: true, hairTie: '#e04070', bow: '#e04070', top: '#f8a0c0', skirt: '#f8a0c0', flare: '#f6f2ea', puff: '#f6f2ea', neckScarf: true, scarf: '#e04070', wand: '#f0d040', legs: '#f6f2ea', shoes: '#e04070', garment: 'skirt' },
    wander: 9,
    onedari: { base: 0.4, perTp: 0.01 },
  },
  // コスプレの 人（きし：銀の よろいと 赤い マント）
  cosplayerB: {
    kind: 'human',
    durability: 4,
    tp: 14,
    drops: { item: 'candy', count: 3 },
    motion: 'stomp',
    period: 2.0,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#d8b048', male: true, armor: '#6a4a30', top: '#b8c0c8', bottom: '#98a0a8', shoes: '#6a7078', boots: true, garment: 'coat', cape: '#c83a3a', capeIn: '#8a2a2a' },
    wander: 8,
    onedari: { base: 0.4, perTp: 0.01 },
  },
  // カメラの 人：コスプレの 人や てらまるを とる（photo：近くに 来ると カメラを かまえる。SPR.people[id][2]）。おかしを くれる
  cameraman: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'okashi', count: 2 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#2a2a30', male: true, glasses: '#3a3a42', top: '#4a5a4a', bottom: '#4a4a5a', shoes: '#3a3a3a', garment: 'coat', camera: '#3a3a42', backpack: '#3a3a4a', photoPose: true },
    photo: true,
    wander: 10,
    onedari: { base: 0.4, perTp: 0.01 },
  },
  // カメラの 人（2人目）：ぼうしと カメラマンの ベスト。中身は cameraman と 同じ
  cameramanB: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'okashi', count: 2 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#2a2a30', male: true, glasses: '#3a3a42', hat: 'cap', capColor: '#3a3a42', top: '#d8d0b8', vest: '#8a8060', bottom: '#4a4a5a', shoes: '#3a3a3a', garment: 'coat', camera: '#2a2a30', backpack: '#3a3a4a', photoPose: true },
    photo: true,
    wander: 10,
    onedari: { base: 0.4, perTp: 0.01 },
  },
  // ---- 富士山 富士宮口 五合目（かくしステージ gogome）----
  // 登山者：ぼうし・ウインドブレーカー・大きな リュック・登山ぐつ。メロメロに すると リュックに 入れて もらえて 山頂へ（climber。scenes/climb.js）
  tozansha: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: { item: 'onigiri', count: 3 },
    motion: 'still',
    legs: [{ x: -15, y: 0, r: 7 }, { x: 15, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', male: true, hat: 'cap', capColor: '#3a5a3a', top: '#d84a2a', bottom: '#4a4a5a', legs: '#4a4a5a', shoes: '#6a4a30', garment: 'coat', backpack: '#3a6ac8' },
    wander: 8,
    climber: true,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  tozanshaB: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: { item: 'onigiri', count: 3 },
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 7 }, { x: 14, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#5a3a28', longHair: true, hat: 'knit', capColor: '#e8c040', top: '#3a9ac8', bottom: '#3a3a48', legs: '#3a3a48', shoes: '#8a4a3a', garment: 'coat', backpack: '#e85a7a' },
    wander: 8,
    climber: true,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // 登山者（色ちがい）：ニットぼうの おじさん・ハットの おばさん
  tozanshaC: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: { item: 'onigiri', count: 3 },
    motion: 'still',
    legs: [{ x: -15, y: 0, r: 7 }, { x: 15, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#8a8a90', male: true, hat: 'knit', capColor: '#d84a4a', top: '#e8c040', bottom: '#3a3a48', legs: '#3a3a48', shoes: '#6a4a30', garment: 'coat', backpack: '#4a7a4a' },
    wander: 8,
    climber: true,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  tozanshaD: {
    kind: 'human',
    durability: 4,
    tp: 16,
    drops: { item: 'onigiri', count: 3 },
    motion: 'still',
    legs: [{ x: -14, y: 0, r: 7 }, { x: 14, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#3a2a24', hat: 'straw', capColor: '#e8dcc0', ribbonColor: '#3a8a6a', top: '#8a5ac8', bottom: '#4a4a5a', legs: '#4a4a5a', shoes: '#8a4a3a', garment: 'coat', backpack: '#e88a3a' },
    wander: 8,
    climber: true,
    onedari: { base: 0.30, perTp: 0.009 },
  },
  // ---- 富士山の 山頂 奥宮（4-ボス）----
  // コノハナノサクヤヒメ：富士山の かみさま（浅間大神）。
  // てらまりんぐ画面に 桜が つもって だんだん 見えなくなる（sakura。scenes/ringing.js・game/sakuya.js）
  sakuya: {
    kind: 'human',
    durability: 10,
    tp: 100,
    drops: null,
    motion: 'still',
    legs: [{ x: 0, y: 0, r: 13, pair: [-7, 7] }],
    // 見た目は いちばん 有名な 絵（安田靫彦 1953年）の 服に 近い 古い 時代の すがた（見くらべで 案D 2026-12-25）。街の 絵は art/fuji.js の makeSakuya
    look: { sprite: 'sakuya', skin: '#f8dcc4', hair: '#1a1a24', longHair: true, top: '#f2e4a8', kimono: '#f2e4a8', obi: '#d84040', legs: '#f2e4a8', shoes: '#2a1d17', garment: 'kimono',
      kodai: { over: '#fbf8ee', sash: '#d84040', stripes: ['#9a7ac8', '#d84a5a', '#f6f2ea', '#5a8ac8'] } },
    fixed: true,
    sakura: true,
    noFever: true,
    canOnedari: false,
    scratchBonus: false,
    leaves: false,
    onedari: { base: 0, perTp: 0 },
  },
  // スカイツリーの ふもと：おしなり橋の 上から タワーを とる カメラの 人（地図の fixedTargets。ずっと 橋の 上。2026-12-24 ユーザー）。
  // 本物も 北十間川の 橋は タワーを とる 人が 多い。中身は cameraman と 同じ（てらまるが 近くに 来ると パシャ）
  hashicamera: {
    kind: 'human',
    durability: 3,
    tp: 11,
    drops: { item: 'taiyaki', count: 2 },
    motion: 'still',
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#5a4a40', male: true, hat: 'cap', capColor: '#4a6a9a', top: '#7a8a9a', bottom: '#3a3a4a', shoes: '#3a3a3a', garment: 'coat', camera: '#2a2a30', backpack: '#6a5a4a', photoPose: true },
    photo: true,
    fixed: true,
    wander: 0,
    leaves: false,
    onedari: { base: 0.4, perTp: 0.01 },
  },
  // スカイツリーの ふもとの キッチンカーの 人（地図の 小物 yataiTaiyaki・yataiSoftcream の 前に 立つ）。たいやき・ソフトクリームを くれる
  taiyakiya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'taiyaki', count: 3 },
    shop: 'taiyaki',
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#e8b890', hair: '#2a2a30', male: true, hat: 'band', bandColor: '#f6f2ea', top: '#f6f2ea', apron: '#f0a040', apronLen: 'thigh', bottom: '#3a3a4a', shoes: '#3a2a20', garment: 'apron' }, // キッチンカーと 同じ オレンジの エプロン
    onedari: { base: 0.5, perTp: 0.01 },
  },
  softcreamya: {
    kind: 'human',
    durability: 3,
    tp: 10,
    drops: { item: 'softcream', count: 3 },
    shop: 'softcream',
    motion: 'stomp',
    period: 1.8,
    legs: [{ x: -16, y: 0, r: 7 }, { x: 16, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#6a4a30', ponytail: true, hat: 'cap', capColor: '#e890b0', top: '#f6f2ea', apron: '#e890b0', apronLen: 'thigh', bottom: '#3a3a4a', shoes: '#f6f2ea', garment: 'apron' }, // キッチンカーと 同じ ピンクの ぼうしと エプロン
    onedari: { base: 0.5, perTp: 0.01 },
  },
  // 店番の ロボット：ロボットの 店の 前に 立つ（fixed）。カシャン カシャンと 足ぶみ。おねだりは できない・1回 メロメロに したら おわり
  robo: {
    kind: 'animal',
    durability: 5,
    tp: 24,
    drops: null,
    motion: 'stomp',
    period: 1.2,
    legs: [{ x: -12, y: 0, r: 6 }, { x: 12, y: 0, r: 6 }], // 街の 足の まん中（x=4・10、まん中 7 から ±3）× てらまりんぐの 4ピクセル
    ringDrop: 20, // てらまりんぐの 地面を 下げる（背が 高いので 頭が 時計の わくに かからないように）
    look: { type: 'robo' }, // 絵は art/akiba.js（drawRobo）
    fixed: true,
    leaves: false,
    once: true,
    canOnedari: false,
    onedari: { base: 0, perTp: 0 },
  },
  // てらまるの飼い主（チュートリアルの家だけ）。家の中をゆっくり歩く。メロメロにしても去らない
  ownerA: {
    kind: 'human',
    durability: 2,
    tp: 5,
    drops: null,
    motion: 'stomp',
    period: 2.0,
    legs: [{ x: -18, y: 0, r: 7 }, { x: 18, y: 0, r: 7 }],
    look: { skin: '#f2c9a0', hair: '#3a2a24', glasses: '#9a6a48', top: '#6a9ac8', bottom: '#3a4a6a', shoes: '#f6f2ea', garment: 'coat' }, // 青い服にメガネ
    fixed: true,
    wander: 6,
    leaves: false,
    canOnedari: false,
    onedari: { base: 0.5, perTp: 0.01 },
  },
  ownerB: {
    kind: 'human',
    durability: 2,
    tp: 5,
    drops: null,
    motion: 'stomp',
    period: 1.6,
    legs: [{ x: -16, y: 0, r: 6 }, { x: 16, y: 0, r: 6 }],
    look: { skin: '#f6d0b0', hair: '#5a3a28', longHair: true, top: '#f0a8a0', skirt: '#8a7a5a', legs: '#f6d0b0', shoes: '#f6f2ea', garment: 'skirt', shortTop: true },
    fixed: true,
    wander: 6,
    leaves: false,
    canOnedari: false,
    onedari: { base: 0.5, perTp: 0.01 },
  },
  dog: {
    kind: 'animal',
    durability: 4,
    tp: 10,
    drops: { item: 'jerky', count: 3 },
    motion: 'lively',
    sway: { x: 12, y: 3, speed: 0.6 },
    legs: [{ x: -20, y: -3, r: 11, posts: [[-6, 3], [6, -3]] }, { x: 20, y: -3, r: 11, posts: [[6, 3], [-6, -3]] }], // 前足と 後ろ足の あいだは 通れないので、左右 2本ずつを 1つの 輪に
    look: { type: 'dog', fur: '#c8904a', light: '#f4e2c4', dark: '#96643a', collar: '#d04040' },
    faces: 'right',
    // 飼い主（街ではリードでつないで一緒に歩く。てらまりんぐの相手にはならない）
    owner: { skin: '#f2c9a0', hair: '#5a3a2a', top: '#7aa8c8', bottom: '#5a5a6a', shoes: '#3a2a20', garment: 'coat' },
    wander: 12,
    onedari: { base: 0.15, perTp: 0.007 },
  },
  pigeons: {
    kind: 'animal',
    durability: 3,
    tp: 12,
    drops: { item: 'crumbs', count: 3 }, // 食べ残しのパンくず
    motion: 'lively',
    sway: { x: 20, y: 4, speed: 1.6 },
    legs: [{ x: -44, y: 0, r: 6, posts: [[-4, 0], [4, 0]] }, { x: 0, y: -6, r: 6, posts: [[-4, 0], [4, 0]] }, { x: 44, y: 0, r: 6, posts: [[-4, 0], [4, 0]] }], // 1わの 2本の 足は 1つの 輪
    look: { type: 'pigeons', body: '#969cab', wing: '#cdd2dc', head: '#7a7e8e', neck: '#5a968c', beak: '#e6aa6e', leg: '#e6828c' },
    wander: 6,
    onedari: { base: 0.05, perTp: 0.006 },
  },
  // ランドマーク：決まった場所にずっとある（去らない。メロメロにしたあとはしばらく休み）
  bench: {
    kind: 'landmark',
    durability: 5,
    tp: 8,
    drops: null,
    fixed: true,
    motion: 'still',
    legs: [{ x: -40, y: -6, r: 11, posts: [[-4, 6], [4, -6]] }, { x: 40, y: -6, r: 11, posts: [[4, 6], [-4, -6]] }], // 手前と 奥の 足の あいだは 通れないので、左右 2本ずつを 1つの 輪に
    look: { type: 'bench', wood: '#b07a48' },
  },
};

// 種類のふつうの値を入れる（それぞれに書いたものが優先）
for (const [id, d] of Object.entries(TARGETS)) {
  TARGETS[id] = { ...KINDS[d.kind], ...d };
  // 言葉（名前・メロメロの言葉・構ってもらう題・言葉）は i18n：target.<id>.<field>、なければ kind.<kind>.<field>
  for (const f of ['name', 'winText', 'kamatteTitle', 'words']) {
    Object.defineProperty(TARGETS[id], f, {
      get: () => (has(`target.${id}.${f}`) ? tr(`target.${id}.${f}`) : has(`kind.${d.kind}.${f}`) ? tr(`kind.${d.kind}.${f}`) : f === 'words' ? [] : null),
      enumerable: true,
    });
  }
}

// 落とし物（ご飯）。1個 = ご飯ポイント fp
export const ITEMS = {
  bread: { fp: 2 },
  onigiri: { fp: 2 },
  candy: { fp: 2 },
  fish: { fp: 2 },
  meat: { fp: 2 },
  tomato: { fp: 2 },
  jerky: { fp: 2 },
  crumbs: { fp: 2 },
  ekiben: { fp: 3 }, // えきべん（りょこうの人）
  dango: { fp: 2 }, // おだんご（きもの・だんご屋さん）
  manju: { fp: 2 }, // おまんじゅう（おみやげ屋さん）
  yakitori: { fp: 2 }, // やきとり（やきとり屋さん・よっぱらい）
  yakiimo: { fp: 3 }, // 焼きいも（ゆきかきの おじさん・ふゆの りょこうの人）
  amazake: { fp: 2 }, // あまざけ（あまざけ屋さん）
  onsentamago: { fp: 3 }, // おんせんたまご（おんせん帰りの人）
  ramen: { fp: 4 }, // ラーメン（ラーメン屋の おじさん）
  oden: { fp: 2 }, // おでん（おでん屋台の おやじ）
  takoyaki: { fp: 3 }, // たこやき（たこやき屋さん）
  okonomiyaki: { fp: 4 }, // お好み焼き（お好み焼き屋さん）
  ame: { fp: 2 }, // あめちゃん（あめちゃんの おばちゃん）
  kakigori: { fp: 2 }, // かき氷 いちご（かき氷屋さん）
  kakigoriB: { fp: 2 }, // かき氷 メロン
  kakigoriC: { fp: 2 }, // かき氷 ブルーハワイ
  yakisoba: { fp: 4 }, // やきそば（海の家）
  karaage: { fp: 3 }, // からあげ（海の家）
  frank: { fp: 3 }, // フランクフルト（海の家）
  ramune: { fp: 2 }, // ラムネ（海の家）
  kaisendon: { fp: 6 }, // かいせんどん（魚市場の おじさん。1こで おなか たっぷり）
  okashi: { fp: 3 }, // おかしの はこ（デパートの マダム・しんし）
  ningyoyaki: { fp: 2 }, // 人形焼き（あさくさの 人形焼き屋さん・観光客）
  melonpan: { fp: 3 }, // メロンパン（あさくさの メロンパン屋さん・観光客）
  pandaman: { fp: 3 }, // うえの：パンダの かおの 中華まん（2026-12-16 ユーザー）
  softcream: { fp: 2 }, // うえの：動物園の 売店の ソフトクリーム
  taiyaki: { fp: 3 }, // スカイツリー：ソラマチの 食べあるきの たいやき
  omurice: { fp: 4 }, // あきはばら：メイドカフェの オムライス（ケチャップで ハート）
};

// 落とす 食べものの id（drops.item が ならびなら i ばんめを じゅんばんに）
export const dropItem = (drop, i) => (Array.isArray(drop.item) ? drop.item[i % drop.item.length] : drop.item);

// 食べものの名前は i18n の item.<id>
for (const id of Object.keys(ITEMS)) Object.defineProperty(ITEMS[id], 'name', { get: () => tr(`item.${id}`), enumerable: true });
