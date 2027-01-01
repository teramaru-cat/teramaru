// エリアとステージ（連絡.txt の構成）
//
// ステージの並び・出てくる人・使えるしくみ・開く条件は、ここを書きかえるだけで変えられる。
// 1つのエリアに「ステージ3つ＋ボス」を並べる（チュートリアルだけはステージ1つ）。
//
// ステージの書き方：
//   id      … 半角の名前（保存データのベストスコアなどに使う。あとから変えない）
//   名前    … src/i18n/<言語>.js の stage.<id>（エリアは area.<id>）
//   map     … 街の地図（src/data/maps/）。まだ作っていないステージは null（「じゅんびちゅう」になる）
//   boss    … ボス戦なら true（ボスねこ）か 'oyabun'（おやおやおやぶん）か 'yokozuna'（どすこい よこづな）
//   tutorial… チュートリアルなら true（時間なし。流れは src/game/tutorial.js。おわったら結果発表なしでステージ選択へ）
//   targets … 出てくるターゲットと人数 { id: 人数 }（id は src/data/targets.js）
//   rules   … 使えるしくみ（下の RULES を土台に、ちがうところだけ書く）
//   unlock  … 開く条件 { after: 前のステージの id, score: その点数以上 }。なければ最初から開いている。
//             win: true なら、前のステージ（ボス戦）に かったら 開く
//             前のステージがまだ「じゅんびちゅう」なら、その条件は飛ばして開いている扱いにする

import { SHOTENGAI } from './maps/shotengai.js';
import { PARK } from './maps/park.js';
import { HOME } from './maps/home.js';
import { JUTAKU } from './maps/jutaku.js';
import { AKICHI } from './maps/akichi.js';
import { EKIMAE } from './maps/ekimae.js';
import { OTERA } from './maps/otera.js';
import { UENO } from './maps/ueno.js';
import { AKIHABARA } from './maps/akihabara.js';
import { DEPATO } from './maps/depato.js';
import { HANKAGAI } from './maps/hankagai.js';
import { HIROBA } from './maps/hiroba.js';
import { YUKIGUNI } from './maps/yukiguni.js';
import { KUIDAORE } from './maps/kuidaore.js';
import { UMIBE } from './maps/umibe.js';
import { DOHYO } from './maps/dohyo.js';
import { SKYTREE } from './maps/skytree.js';
import { GOGOME } from './maps/gogome.js';
import { OKUMIYA } from './maps/okumiya.js';
import { SAKURAKAI } from './maps/sakurakai.js';
import { tr } from '../i18n/index.js';

// しくみ（ステージごとに、オン・オフや数を変える）
export const RULES = {
  water: true, // お水：のどが渇く・水飲み・倒れて病院
  food: true, // ご飯・おなか・猫砂でトイレ（ターゲットがご飯を落とす）
  fever: true, // トイレのあとのトイレフィーバー（ボス猫戦で覚える）
  scratch: true, // 爪とぎで TP 2倍
  onedari: true, // おねだり（構ってもらう）
  strays: 0, // ほかの猫の数（ニガテゾーン）
  catlover: 0, // ねこずきの人の 数（まちなか〜。game/catlover.js）
  owners: 0, // ライトで さがしている かいぬしさんの 数（よるの はんかがい〜。みつかったら おしまい。game/owners.js）
  kuro: false, // くろい スーツの 人が ときどき よこぎる（おやおやおやぶんの 前ぶれ。game/kuro.js）
  critters: 0, // すなはまの カニ・ヤドカリの 数（半分ずつ。みなみの うみべ〜。ぶつかると 少し はじかれる。game/critters.js）
  obachan: 0, // あめちゃんの おばちゃんの 数（くいだおれ どおり〜。近づくと あめちゃんを くれるが、おしゃべりで 少し 動けない。game/obachan.js）
  voice: false, // てらまるボイス（まわりの 人を よびよせる。おやおやおやぶん戦で おぼえる。保存データの learned.voice）
  goronyan: true, // ゴロニャン（まわりの 人を いっせいに メロメロ。サクヤヒメ戦で おぼえる。保存データの learned.goronyan。おぼえたら どこでも）
  punch: true, // てらまるパンチ（てらまりんぐ中に 足を れんだ。どすこい よこづな戦で おぼえる。保存データの learned.punch。おぼえたら どこでも 使える。2026-12-14 ユーザー）
  timer: true, // 制限時間（90秒）。false なら時間なし・スコアなし（チュートリアル）
};

// ステージごとの「最初に流すしくみ」は少しずつ増やす：公園でお水、商店街でご飯・トイレ、ボス猫戦でフィーバー
const BASIC = { water: false, food: false, fever: false };

export const AREAS = [
  {
    id: 'tutorial',
    stages: [
      {
        id: 'home',
        // てらまるの1フロアの家。飼い主2人をメロメロ → ウィルニャが使命を伝える（猫は家で飼おうね）→ 予防接種 → 街へ
        // 流れは src/game/tutorial.js
        tutorial: true,
        map: HOME,
        targets: {}, // 飼い主2人は地図の fixedTargets
        rules: { ...BASIC, scratch: false, onedari: false, timer: false },
      },
    ],
  },
  {
    id: 'kinjo',
    stages: [
      {
        id: 'jutaku',
        // 一軒家とアパートの住宅地。会社員・杖のおばあちゃん・子ども。しくみは爪とぎとおねだりだけ
        map: JUTAKU,
        targets: { salaryman: 4, grandma: 3, grandpa: 3, family: 4 },
        rules: { ...BASIC },
        unlock: { after: 'home' },
      },
      {
        id: 'park',
        // ここで初めてお水。ブランコ・すべり台はこれから
        map: PARK,
        targets: { pigeons: 3, dog: 3, salaryman: 3, grandma: 3, child: 3 },
        rules: { ...BASIC, water: true, strays: 3 },
        intro: ['water', 'strays'], // はじめて遊ぶときの あそびかた（i18n の intro.*）
        unlock: { after: 'jutaku', score: 1500 },
      },
      {
        id: 'shotengai',
        // ここで初めてご飯・おなか・トイレ
        map: SHOTENGAI,
        targets: { greengrocer: 3, fishmonger: 3, butcher: 3, baker: 3, grandma: 3, child: 3, salaryman: 3 },
        rules: { ...BASIC, water: true, food: true },
        intro: ['food', 'toilet'],
        unlock: { after: 'park', score: 1500 },
      },
      {
        id: 'bossneko',
        boss: true,
        // うらの あきち で、大きなハチワレの ボスねこと、メロメロにした人の山の高さで しょうぶ（game/boss.js）
        // 戦いの途中でトイレフィーバーを覚える
        map: AKICHI,
        targets: { salaryman: 3, grandma: 2, grandpa: 2, child: 2, family: 2, fishmonger: 2, baker: 2 },
        rules: { water: true, food: true, fever: true },
        intro: ['boss'],
        unlock: { after: 'shotengai', score: 2000 },
      },
    ],
  },
  {
    // まちなか：きんじょより 人も 猫も 多くて はやい。さいごの ボスは こわもての「おやおやおやぶん」（口ぐせは「おやおや」）（ゆるふわ だけど 不穏）
    id: 'machinaka',
    stages: [
      {
        id: 'ekimae',
        // 駅前の ロータリー。人が 多い。学生（学ラン：セーラー服 ＝ 1：1）・りょこうの人（スーツケース）・会社員と OL（はたらく 大人が いちばん 多い）。
        // ここで初めて ねこずきの人（追いかけてきて なでられる）
        map: EKIMAE,
        targets: { salaryman: 6, ol: 3, olB: 3, student: 4, studentB: 2, studentC: 2, traveler: 2, travelerC: 2, grandma: 2 },
        rules: { water: true, food: true, fever: true, strays: 3, catlover: 2 },
        intro: ['machi', 'catlover'],
        unlock: { after: 'bossneko', win: true },
      },
      {
        id: 'depato',
        // デパート（高級）：ブランドの お店・エスカレーター・あんない カウンター。マダム・しんし・店員さん・あんないの おねえさん。
        // ここで初めて マネキン（人 そっくりだけど てらまりんぐ しても メロメロに ならない。1しゅうで ばれて 時間が むだに なる。2026-12-16 ユーザー）
        // まえの 2-2 おてらどおりは とうきょうの あさくさへ うつした。くろい スーツの こぶこぶこぶんの うわさも ここ
        map: DEPATO,
        targets: { madam: 3, madamB: 3, shinshi: 3, tenin: 2, teninB: 1, family: 2, olB: 2, grandma: 2 }, // マネキン・水うり・あんないの おねえさんは 地図の fixedTargets
        rules: { water: true, food: true, fever: true, strays: 2, catlover: 3 },
        intro: ['depato', 'kobunUwasa'],
        unlock: { after: 'ekimae', score: 2500 },
      },
      {
        id: 'hankagai',
        // よるの はんかがい（夜）：ちょうちん・屋台・ネオン。ふらふら歩く よっぱらい・やきとり屋さん。
        // ここで初めて かいぬしさん（ライトで さがしている。てらされたら つれて かえられて おしまい）。
        // くろい スーツの 2人組が ときどき よこぎる（おやおやおやぶんの 前ぶれ）
        map: HANKAGAI,
        targets: { salaryman: 5, ol: 3, olB: 3, yopparai: 4, yopparaiB: 4, yakitoriya: 2, yobikomi: 3, mama: 2, traveler: 1, travelerC: 1 }, // 夜の 繁華街は 人が 多い。お店の 前で 声を かける いざかやの よびこみ・スナックの ママも（19 → 28人。2026-12-14 ユーザー）
        rules: { water: true, food: true, fever: true, strays: 3, catlover: 2, owners: 2, kuro: true },
        intro: ['yoru', 'owner'],
        unlock: { after: 'depato', score: 2500 },
      },
      {
        id: 'oyabun',
        boss: 'oyabun',
        // まちなかの ボス（game/oyabun.js）：まよなかの ひろばで、白いスーツに サングラスの 大きな「おやおやおやぶん」と。
        // まず おやぶんの まわりから にげる こぶこぶこぶん 4人を メロメロに → おやぶんが あいてに なる → おやぶんを メロメロに したら 勝ち。
        // おやぶんの 足ぶみ（「おやおや！」の あと）に「ふまれそう！」2かいで まけ。時間切れも まけ。ほかの猫・ねこずきの人は 出ない
        map: HIROBA,
        // ふつうの 人は ひろばの 外がわを 歩く（地図の crowdOut）。お店の 人は ラーメン屋・おでんの 屋台・いざかや・スナックの 前
        targets: { salaryman: 3, ol: 2, olB: 2, yopparai: 2, yopparaiB: 2, ramenya: 2, odenya: 1, yobikomi: 2, mama: 2 },
        rules: { water: true, food: true, fever: true, voice: true },
        intro: ['oyabun'],
        unlock: { after: 'hankagai', score: 3000 },
      },
    ],
  },
  {
    // とうきょう：おやおやおやぶんに 勝ったあと、ウィルニャが「ファクタ」に 気づいて はじめての ワープで 来る（まちなかは 歩いて 行ける 町のまま）。
    // あさくさ（まちなかから うつした おてらどおり）・うえの・あきはばら。ワープで 来るので 順番に 意味は ない。さいごの ボスは 国技館の「どすこい よこづな」（勝つと てらまるパンチを おぼえる）
    id: 'tokyo',
    stages: [
      {
        id: 'otera',
        // あさくさ（id は まえの おてらどおりの まま。保存データの ため）：お寺の けいだいと、参道の なかみせ（おみやげ屋さん）。
        // まちなかの 2-2 から うつした（2026-12-16 ユーザー）。かみなりもん・人力車（game/asakusa.js）・五重塔・常香炉
        // きものの 観光客（立っているだけ）・お坊さん・だんご屋さん・おみやげ屋さん・人形焼き屋さん・メロンパン屋さん・外国からの 観光客（写真を とる）・鳩。ねこずきの人は 3人
        map: OTERA,
        targets: { kimono: 3, kimonoB: 3, monk: 2, dangoya: 2, omiyageya: 2, ningyoyakiya: 1, melonpanya: 1, kankokyaku: 2, kankokyakuB: 1, pigeons: 3, traveler: 1, grandma: 2, grandpa: 2 },
        rules: { water: true, food: true, fever: true, voice: true, strays: 2, catlover: 3 },
        intro: ['otera'],
        unlock: { after: 'oyabun', win: true },
      },
      {
        id: 'ueno',
        // うえの：上野動物園が メイン（パンダは もう いない。2026-12-16 ユーザー）。てらまるは さくの すき間から 中に 入って 動物に てらまりんぐ（1回ずつ）。
        // 動物（ゾウ・キリン・カバ・ハシビロコウ・ゴリラ・トラ・ホッキョクグマ）・飼育員さん・絵を かく 人は 地図の fixedTargets。
        // 動物園に 来た 家族・子ども・遠足の 学生・おでかけの 人・観光客・鳩。不忍池の スワンボート（game/ueno.js）
        map: UENO,
        targets: { family: 3, child: 2, student: 2, studentB: 1, shinshi: 1, madam: 1, grandma: 1, grandpa: 1, kankokyaku: 1, baitenya: 1, pigeons: 3 },
        // 動物園らしい たべもの（2026-12-16 ユーザー）：パンダまんと ソフトクリーム。西園の ばいてんの 人は 両方を まぜて くれる
        drops: { family: { item: 'softcream', count: 3 }, child: { item: 'softcream', count: 2 }, studentB: { item: 'pandaman', count: 2 }, kankokyaku: { item: 'pandaman', count: 2 }, madam: { item: 'pandaman', count: 3 } },
        rules: { water: true, food: true, fever: true, voice: true, strays: 2, catlover: 2 },
        intro: ['ueno'],
        unlock: { after: 'otera', score: 3000 },
      },
      {
        id: 'akihabara',
        // あきはばら：電気街の 看板の ビル・ゲームセンター・ロボットの 店・メイドカフェ（2026-12-20 ユーザー）。
        // ゲームセンターの 前の クレーンゲームに ふれると あそべる（1だい 1回。game/akiba.js・scenes/crane.js）。とれると ぬいぐるみ（おとしもの）か おかし。
        // 店番の ロボット・メイドさんは 地図の fixedTargets。コスプレの 人・カメラの 人・買いものの 人が 歩く
        map: AKIHABARA,
        targets: { salaryman: 2, student: 3, studentB: 2, studentC: 1, traveler: 1, travelerC: 1, kankokyaku: 1, kankokyakuB: 1, cosplayer: 2, cosplayerB: 1, cameraman: 1, cameramanB: 1, pigeons: 2 },
        rules: { water: true, food: true, fever: true, voice: true, strays: 2, catlover: 2 },
        intro: ['akihabara'],
        unlock: { after: 'ueno', score: 3000 },
      },
      {
        id: 'yokozuna',
        boss: 'yokozuna',
        // どすこい よこづな（game/yokozuna.js）：ステージ選択から 入ると、まず スカイツリーの ふもと（prelude：かくしステージ skytree）で 少し あそんで
        // 入口から「のぼろう」→ てんぼうだいから 国技館が 見えて「ファクタの けはい」→ ワープ（scenes/tenbo.js）→ ここ。
        // やりなおし（けっか・ポーズの もういちど）は 土俵から
        //：すもうの かいじょうで 大きな おすもうさんと。はじめの セリフの あと すぐ てらまりんぐ画面（土俵）。
        // 土俵から 出たら「おしだし」で まけ（1回で。2026-12-14 ユーザー）。しこで すべる。ハートが 半分で ほんき（つっぱり）。
        // はじめての つっぱりを 見たあと てらまるパンチを おぼえる。お水・ご飯・ほかの猫は なし（ずっと 土俵の 上）
        prelude: 'skytree',
        map: DOHYO,
        targets: {},
        rules: { water: false, food: false, fever: false, scratch: false, onedari: false, voice: false },
        intro: ['yokozuna'],
        unlock: { after: 'akihabara', score: 3000 },
      },
    ],
  },
  {
    // にっぽん たび：ワープで 日本の いろいろな 土地へ（沖縄・大阪・北海道・京都）。旅らしい 明るい ふんいき。
    // さいごの ボスは 富士山の コノハナノサクヤヒメ（これから。ゴロニャンを おぼえる）
    id: 'nippon',
    stages: [
      {
        id: 'yukiguni',
        // ゆきの きたぐに：一面の 雪の 町。スキーの人（ストックも 柱）・ゆきかきの おじさん・ふゆの りょこうの人。
        // ここで初めて こおり（上を 歩くと つるつる すべる）
        map: YUKIGUNI,
        targets: { skier: 2, skierB: 2, yukikaki: 3, tabibito: 2, grandma: 1, yukiko: 2, yukikoB: 2, onsenkyaku: 2, onsenkyakuB: 2, amazakeya: 1, odenya: 1 }, // スキーの人は 8 → 4（2026-12-13 ユーザー：多すぎ）。雪の 町は 人が すくなめ（23 → 20人。2026-12-14）
        rules: { water: true, food: true, fever: true, voice: true, strays: 2, catlover: 2 },
        intro: ['yuki'],
        unlock: { after: 'yokozuna', win: true },
      },
      {
        id: 'kuidaore',
        // くいだおれ どおり：食べものやさんが ならぶ 大どおりと 川。たこやき屋さん・お好み焼き屋さん・芸人さん。人が とても 多い。
        // ここで初めて あめちゃんの おばちゃん（近づくと あめちゃんを くれるが、おしゃべりで 少し 動けない。game/obachan.js）
        map: KUIDAORE,
        targets: { salaryman: 4, ol: 2, olB: 2, kankou: 2, kankouB: 2, student: 2, studentB: 2, studentC: 2, family: 2, grandma: 2, takoyakiya: 2, okonomiyakiya: 2, geinin: 2, geininB: 2 }, // 大阪は いちばん 人が 多い（27 → 30人。2026-12-14）
        rules: { water: true, food: true, fever: true, voice: true, strays: 2, catlover: 2, obachan: 3 },
        intro: ['kuidaore'],
        unlock: { after: 'yukiguni', score: 2500 }, // 雪国は 人が すくなめ なので 2,500点（2026-12-14 ユーザー）
      },
      {
        id: 'umibe',
        // みなみの うみべ：上に 道路と お店、その下は ひろい すなはま、いちばん 下が 海。
        // 海水浴の人・三線を ひく人・かき氷屋さん。ここで初めて なみうちぎわ（波が 満ちたり 引いたり。水の ところは おそくなる。game/wave.js）
        map: UMIBE,
        targets: { kaisuiyoku: 2, kaisuiyokuB: 2, kaisuiyokuC: 2, kaisuiyokuD: 2, sanshin: 2, kakigoriya: 2, yakisobaya: 1, karaageya: 1, nomimonoya: 1, sandalya: 1, ramenya: 1, kaisenya: 1, child: 2, family: 2, grandma: 2 }, // 海は にぎやかだけど 多すぎない（31 → 24人。りょこうの人・おじいちゃんは なし。2026-12-14）
        rules: { water: true, food: true, fever: true, voice: true, strays: 2, catlover: 2, critters: 10 },
        intro: ['umibe'],
        unlock: { after: 'kuidaore', score: 3000 },
      },
      {
        id: 'fujisan',
        boss: 'sakuya',
        // コノハナノサクヤヒメ（game/sakuya.js。2026-12-25 ユーザー：連絡.txt の とおりに 作りなおし）：ステージ選択から 入ると、まず 富士宮口 五合目（prelude：かくしステージ gogome）。
        // 登山者を メロメロに すると リュックに 入れて もらえて のぼる（scenes/climb.js）→ 山頂（かくしステージ sancho）→ 奥宮に 入ると ここ（奥宮の 奥の 桜の せかい）。
        // 参道を すすんで いちばん 奥の サクヤヒメに たどりつけば 勝ち。桜の 人型（さくらびと）が じゃまを して、画面は 桜で だんだん 見えなく なる。
        // ほとんど 見えなく なると ウィルニャが ゴロニャンを おしえる → ゴロニャンで さくらびとを こわし、花びらを ふきとばす。
        // お水・ご飯・ほかの猫は なし
        prelude: 'gogome',
        map: SAKURAKAI,
        targets: {},
        rules: { water: false, food: false, fever: false, scratch: false, onedari: false, voice: false, strays: 0, catlover: 0, critters: 0 },
        intro: ['sakuya'],
        unlock: { after: 'umibe', score: 3000 },
      },
    ],
  },
];

// ---- ここから下は、上の表を使いやすくするための道具 ----

export const STAGES = {};
AREAS.forEach((area, ai) => {
  Object.defineProperty(area, 'name', { get: () => tr(`area.${area.id}`) }); // 名前は i18n
  area.stages.forEach((st, si) => {
    Object.defineProperty(st, 'name', { get: () => tr(`stage.${st.id}`) });
    // ステージ選択・「ひらいた！」などに 出す 名前と 絵：ボスの ステージは だれが 出るか わからない ように、場所の 名前と さいしょに 着く 街（2027-01-01 ユーザー：ネタバレを ひかえる）
    Object.defineProperty(st, 'title', { get: () => (st.boss ? tr(`place.${st.id}`) : st.name) });
    st.cardTown = st.prelude ?? st.id;
    st.area = area;
    st.areaNo = ai; // チュートリアルがエリア0（てらまるのいえ＝0-1）、きんじょがエリア1（じゅうたくち＝1-1）
    st.no = si + 1;
    Object.defineProperty(st, 'label', { get: () => (st.boss ? `${ai}-${tr('common.boss')}` : `${ai}-${si + 1}`) });
    st.rules = { ...RULES, ...st.rules };
    STAGES[st.id] = st;
  });
});

// パンチの れんしゅう（?try=punch。ステージ選択には 出ない。game/renshu.js）
STAGES.renshu = {
  id: 'renshu',
  boss: 'renshu',
  practice: true,
  map: DOHYO,
  targets: {},
  rules: { ...RULES, water: false, food: false, fever: false, scratch: false, onedari: false, timer: false },
  area: AREAS[AREAS.length - 1],
  areaNo: AREAS.length - 1,
  get name() { return tr('stage.renshu'); },
};

// スカイツリーの ふもと（どすこい よこづなの まえ。ステージ選択には 出ない。時間なし・点なし。
// 入口（地図の gate）に ふれると てんぼうだいへ のぼって、そのまま よこづなへ ワープ。2026-12-23 ユーザー）
STAGES.skytree = {
  id: 'skytree',
  next: 'yokozuna',
  map: SKYTREE,
  targets: { kankokyaku: 2, kankokyakuB: 1, cameraman: 1, cameramanB: 1, traveler: 1, family: 2, child: 2, salaryman: 2, student: 2, studentB: 1, taiyakiya: 1, softcreamya: 1 }, // キッチンカーの 人（2026-12-24）。橋の カメラの 人は 地図の fixedTargets
  // ソラマチの 食べあるき（2026-12-24 ユーザー）：たいやき・ソフトクリーム・メロンパン
  drops: { family: { item: 'softcream', count: 3 }, child: { item: 'softcream', count: 2 }, kankokyaku: { item: 'melonpan', count: 2 }, kankokyakuB: { item: 'taiyaki', count: 2 }, traveler: { item: 'taiyaki', count: 2 }, student: { item: 'taiyaki', count: 2 }, studentB: { item: 'melonpan', count: 2 } },
  rules: { ...RULES, fever: true, voice: true, timer: false },
  intro: ['skytree'],
  area: STAGES.yokozuna.area,
  areaNo: STAGES.yokozuna.areaNo,
  get name() { return tr('stage.skytree'); },
  get label() { return STAGES.yokozuna.label; },
};

// 富士宮口 五合目（サクヤヒメの まえ。ステージ選択には 出ない。時間なし・点なし。
// 登山者（climber）を メロメロに すると リュックに 入れて もらえて、山頂（stage.next）へ。2026-12-24 ユーザー）
STAGES.gogome = {
  id: 'gogome',
  next: 'sancho',
  map: GOGOME,
  targets: { tozansha: 3, tozanshaB: 3, tozanshaC: 2, tozanshaD: 2, traveler: 1, travelerC: 1, family: 1, child: 1, grandpa: 1 },
  rules: { ...RULES, fever: true, voice: true, timer: false },
  intro: ['gogome'],
  area: STAGES.fujisan.area,
  areaNo: STAGES.fujisan.areaNo,
  get name() { return tr('stage.gogome'); },
  get label() { return STAGES.fujisan.label; },
};

// 富士山の 山頂（サクヤヒメの まえ。ステージ選択には 出ない。時間なし・点なし。2026-12-25 ユーザー）
// のせて くれた 人に お礼 → 歩くと 姫の けはい → 奥宮の 入口で くんくん →「入っちゃ ダメ」→ 入ると 桜の せかい（stage.next）。game/sakuya.js の SakuyaSummit
STAGES.sancho = {
  id: 'sancho',
  boss: 'sakuyaSummit',
  next: 'fujisan',
  map: OKUMIYA,
  targets: { tozansha: 3, tozanshaB: 3, tozanshaC: 3, tozanshaD: 3 }, // 山頂にも 登山者が いっぱい（2026-12-25 ユーザー）
  rules: { ...RULES, water: false, food: false, fever: false, scratch: false, onedari: false, voice: false, timer: false },
  intro: ['sancho'],
  area: STAGES.fujisan.area,
  areaNo: STAGES.fujisan.areaNo,
  get name() { return tr('stage.sancho'); },
  get label() { return STAGES.fujisan.label; },
};

export const FIRST_STAGE = 'home'; // 最初のステージ（チュートリアル）

// 遊べるか（地図ができているか）
export function isReady(id) { return !!STAGES[id]?.map; }

// 開いているか：地図ができていて、（保存データで開いている／開く条件がない／前のステージがまだできていない）
export function isOpen(id, save) {
  const st = STAGES[id];
  if (!st || !isReady(id)) return false;
  const u = st.unlock;
  // 一度遊んだステージも開いたまま（あとから前にステージが増えても、閉じないように）
  if (save.unlocked.includes(id) || save.bestScore[id] != null || !u || !isReady(u.after)) return true;
  // ボス戦に かったら 開く：前に かったことが にっきに のこっていれば 開いている（この しくみより 前の 保存データ）
  return !!u.win && (save.archive?.diary ?? []).some((p) => p.stage === u.after && p.boss === 'win');
}

// この点数で新しく開くステージ（won：ボス戦に かったか）
export function newlyOpened(id, score, save, won = false) {
  return Object.values(STAGES).filter((st) => st.unlock?.after === id && score >= (st.unlock.score ?? 0)
    && (!st.unlock.win || won) && isReady(st.id) && !save.unlocked.includes(st.id));
}
