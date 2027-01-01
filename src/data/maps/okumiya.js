// 街の地図：富士山の 山頂（4-ボス コノハナノサクヤヒメ）。2026-12-25 ユーザー：じっさいの 頂上に 似せる
//
// 位置は OpenStreetMap の 座標から 計算（火口の まわりの 峰の まん中を 地図の (20, 25) に、1マス 約 20m。上が 北）。
//   剣ヶ峰 3776m (3.4, 35.3)・旧測候所 (3.2, 36.3)・三島岳 (16.5, 42.1)・駒ヶ岳 (22, 42.1)・浅間岳 (22.6, 38.8)・朝日岳 (29.4, 35.3)・伊豆岳 (30.2, 23.9)・
//   成就岳 (31.4, 15.4)・久須志岳 (25.8, 7.1)・久須志神社 (28.5, 7.7)・東京屋 (29.1, 9.7)・白山岳 (13.4, 2.7)・雷岩 (5.1, 7.5)・
//   奥宮 (21, 41)・頂上富士館 (20.3, 41.5)・郵便局 (20.6, 40.9)。富士宮ルートは 南から（九合五勺 胸突山荘は まっすぐ 南）。
// まん中は お鉢（火口 大内院。入れない）。ふちに そって お鉢めぐりの 道（N）。
// 富士宮口 頂上：奥宮と 頂上富士館は 向かいあい、奥宮の となりに 郵便局。たてものは 実物より 大きいので、ならびと 向きを たもって 少し ひろげて おく。
// 剣ヶ峰へは 西へ「馬の背」（すべる 砂れきの 急な のぼり）。剣ヶ峰には 旧測候所と「日本最高峰」の 石碑。
// 北東の 吉田口・須走口 頂上に 久須志神社と 山小屋、鳥居。
// 着いたら 山頂を 歩きまわれる（かくしステージ sancho。時間は 止まっている）。けはい（glimpses）を 2回 見たあと 奥宮の 入口に キラキラ →
// くんくん →「入っちゃ ダメ」→ 入ると 桜の せかい（maps/sakurakai.js。game/sakuya.js の SakuyaSummit）
// 地面：V=火山の 砂れき O=火口（入れない） N=石の 道・お鉢めぐりの 道

const T = 16;
const at = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
const foot = (c, r) => ({ x: c * T + 8, y: r * T + 14 }); // たてもの（下の はし）
const COLS = 37;
const ROWS = 50;
const MID = [20, 25]; // 火口の まわりの 峰の まん中
// 火口の ふちの 峰（ひとまわり。西の 剣ヶ峰から 時計まわり ではなく、南から 西→北→東）
const RIM = [[3.4, 35.3], [16.5, 42.1], [22, 42.1], [22.6, 38.8], [29.4, 35.3], [30.2, 23.9], [31.4, 15.4], [25.8, 7.1], [13.4, 2.7], [5.1, 7.5]];
const DOOR = { x: 21 * T + 8, y: 41 * T + 20 }; // 奥宮の 入口の まえ（てらまるの 足もと）

// RIM を MID へ k ばいに ちぢめた 形の 中か
function inside(x, y, k) {
  const pts = RIM.map(([px, py]) => [MID[0] + (px - MID[0]) * k, MID[1] + (py - MID[1]) * k]);
  let o = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) o = !o;
  }
  return o;
}

export const OKUMIYA = {
  cols: COLS,
  rows: ROWS,
  seed: 88,
  paint(g) {
    g.fill(0, 0, COLS - 1, ROWS - 1, 'V');
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c + 0.5, y = r + 0.5;
        if (inside(x, y, 0.78)) g.fill(c, r, c, r, 'O'); // お鉢（火口）
        else if (inside(x, y, 1.02) && !inside(x, y, 0.9)) g.fill(c, r, c, r, 'N'); // お鉢めぐりの 道（峰の 上を とおる）
      }
    }
    g.fill(9, 42, 31, 44, 'N'); // 富士宮口 頂上の 広場
    g.fill(21, 45, 23, ROWS - 1, 'N'); // 富士宮ルート（南から）
    // 馬の背：広場の 西から 剣ヶ峰へ
    g.fill(5, 41, 9, 42, 'N');
    g.fill(4, 39, 6, 41, 'N');
    g.fill(25, 10, 28, 13, 'N'); // 吉田口・須走口 頂上の まえ
    g.fill(22, 8, 23, 9, 'N'); // お鉢めぐりの 道は 久須志神社の 左から まえへ（かどが せまくて 通れなかった。2027-01-01 ユーザー）
    g.fill(22, 10, 24, 11, 'N');
  },
  crosswalks: [],
  centerLines: [],
  buildings: [],
  props: [
    // 富士宮口 頂上：奥宮（北がわ）と 向かいの 頂上富士館・銀明館（南がわ）、奥宮の となりに 郵便局。鳥居は 登山道を あがった ところ
    { type: 'okumiya', ...foot(21, 41) },
    { type: 'yubinkyoku', ...foot(12, 41) },
    { type: 'fujikan', ...foot(17, 47) },
    { type: 'ginmeikan', ...foot(28, 47) },
    { type: 'torii', art: 'toriiShiraki', ...at(22, 45) },
    // 剣ヶ峰：旧測候所と 日本最高峰の 石碑
    { type: 'sokkojo', ...foot(4, 36) },
    { type: 'kengamine', ...foot(4, 39) },
    // 吉田口・須走口 頂上：久須志神社・東京屋・鳥居
    { type: 'kusushi', ...foot(28, 9) },
    { type: 'tokyoya', ...foot(32, 13) },
    { type: 'torii', art: 'toriiShiraki', ...at(26, 13) },
    // 火口の ふちの 峰（ならびは じっさいの とおり。たてものに かさならない よう 少し ずらす）
    { type: 'dakeS', art: 'dakeMishima', ...foot(8, 44) }, // 三島岳（広場の 西）
    { type: 'dakeS', art: 'dakeKoma', ...foot(33, 43) }, // 駒ヶ岳（広場の 東）
    { type: 'dakeS', art: 'dakeSengen', ...foot(28, 38) }, // 浅間岳
    { type: 'dake', art: 'dakeAsahi', ...foot(30, 35) }, // 朝日岳
    { type: 'dake', art: 'dakeIzu', ...foot(32, 24) }, // 伊豆岳
    { type: 'dake', art: 'dakeJoju', ...foot(33, 16) }, // 成就岳
    { type: 'dakeS', art: 'dakeKusushi', ...foot(20, 7) }, // 久須志岳
    { type: 'dake', art: 'dakeHakusan', ...foot(13, 3) }, // 白山岳
    { type: 'lavaRock', ...at(5, 8) }, // 雷岩
    ...[[2, 46], [10, 48], [33, 48], [1, 28], [35, 30], [2, 15], [34, 6], [18, 1], [8, 30]].map(([c, r], i) => ({ type: i % 2 ? 'lavaRockS' : 'lavaRock', ...at(c, r) })),
  ],
  door: DOOR,
  // けはい（game/sakuya.js）：てらまるが x, y の r 以内に 来ると、sx, sy に サクヤヒメが うっすら 見えて dx の 向きへ スッと きえる。じゅんばんに 1回ずつ
  //   after：まえの けはいの あと この 秒数は 出ない。len・peak：見えて いる 秒数・いちばん こい ところ
  glimpses: [
    { ...at(22, 46), r: 22, sx: 16 * T + 8, sy: 43 * T + 8, dx: 1, line: 'sakuya.glimpse1' }, // 鳥居を くぐると 広場の 西に。奥宮の ほうへ スッと
    { ...at(20, 43), r: 72, after: 1.5, sx: DOOR.x, sy: DOOR.y - 4, dx: 0, len: 2.6, peak: 0.7, line: 'sakuya.glimpse2' }, // 2回めは 奥宮の 入口で ながく こく 見えて、こっちを 見つめて 中へ きえる
  ],
  start: at(22, 48),
  hospital: at(22, 49),
};
