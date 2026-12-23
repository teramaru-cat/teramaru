// うえの（3-2）の 動物園の 動物：ゾウ・キリン・カバ・ハシビロコウ・ゴリラ・トラ・シロクマ
// 大きさは 人（160cm が 29ドット → 1ドット 約5.5cm）に あわせる。
// 形は ほんものの 横すがたを なめらかな 線（点を つないだ 曲線）で なぞって 決める。
// 同じ 線を、街の 絵（S=1）と かまっての 大きい 絵（こまかく S 倍）の 両方に 使う（どの 大きさも 同じ デザイン）。
// みんな 右向き（faces: 'right'）。

import { makeCanvas } from '../core/renderer.js';

const INK = '#2a1d17';

// まわりに 1ドットの ふち（体と 外の さかいだけ）
export function outline(c) {
  const x = c.getContext('2d');
  const { width: W, height: H } = c;
  const d = x.getImageData(0, 0, W, H).data;
  const A = (i, j) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 0;
  x.fillStyle = INK;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!A(i, j) && (A(i - 1, j) || A(i + 1, j) || A(i, j - 1) || A(i, j + 1))) x.fillRect(i, j, 1, 1);
  }
  return c;
}

const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));

// 描く 道具（座標は 街の ドット。S 倍して 1ピクセルずつ ぬる。ふちの 1ドットぶん ずらす）
export function pen(ctx, S) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const [tc, tx] = makeCanvas(W, H);
  const r = (v) => Math.round(v * S);
  const R = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(r(x) + 1, r(y) + 1, Math.max(1, r(x + w) - r(x)), Math.max(1, r(y + h) - r(y))); };
  // 点を なめらかに つないだ 形（とじた 曲線）を ぬる。半分 以上 かかる ピクセルだけ（ぼかさない）
  // straight：曲線に しないで 点を まっすぐ つなぐ（足。曲線だと 角が ふくらんで 足先が 絵の 下に はみ出す）
  const F = (pts, col, straight = false) => {
    tx.clearRect(0, 0, W, H);
    tx.setTransform(S, 0, 0, S, 1, 1);
    tx.beginPath();
    const n = pts.length;
    const Q = (i) => pts[(i + n) % n];
    tx.moveTo(Q(0)[0], Q(0)[1]);
    for (let i = 0; i < n; i++) {
      const [p0, p1, p2, p3] = [Q(i - 1), Q(i), Q(i + 1), Q(i + 2)];
      if (straight) tx.lineTo(p2[0], p2[1]);
      else tx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    tx.closePath();
    tx.fillStyle = '#000';
    tx.fill();
    tx.setTransform(1, 0, 0, 1, 0, 0);
    const m = tx.getImageData(0, 0, W, H).data;
    const img = ctx.getImageData(0, 0, W, H);
    const c = rgb(col);
    for (let k = 0; k < m.length; k += 4) {
      if (m[k + 3] < 128) continue;
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };
  // もよう：base の 色の ところで f(x,y) が true の ピクセルを pat に
  const P = (base, pat, f) => {
    const img = ctx.getImageData(0, 0, W, H);
    const b = rgb(base), p = rgb(pat);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = (j * W + i) * 4;
      if (img.data[k + 3] === 0 || img.data[k] !== b[0] || img.data[k + 1] !== b[1] || img.data[k + 2] !== b[2]) continue;
      if (!f((i - 1 + 0.5) / S, (j - 1 + 0.5) / S)) continue;
      img.data[k] = p[0]; img.data[k + 1] = p[1]; img.data[k + 2] = p[2];
    }
    ctx.putImageData(img, 0, 0);
  };
  return { R, F, P };
}

// 足（形は 動物ごとの LEGS。x：足の まん中、gy：地面、L：長さ、o.front：前足、o.far：奥の 足、o.dx：歩く ときの 足先の ずれ）
// 街の 絵と てらまりんぐ画面で 同じ 形を 使う（どの 大きさも 同じ デザイン）
let PEN = null; // render の あいだの 道具
function legDraw(type, x, gy, L, o = {}) {
  const d = LEGS[type];
  const dx = o.dx ?? 0;
  const X = (u, h) => x + u + dx * (1 - Math.min(1, h / L));
  PEN.F(d.pts(!!o.front, L).map(([u, h]) => [X(u, h), gy - h]), d.col[o.far ? 1 : 0], true);
  d.more?.((u, h, w, hh, col) => PEN.R(X(u, h), gy - h - hh, w, hh, col), o);
}

// ---- 1つずつの 形。{ w, h, draw(p, o) }。o.walk：歩く コマ、o.happy：目を 細める（なでなで） ----

// ゾウ（アジアゾウ。肩の 高さ 2.5m → 46ドット）。せなかが 丸く 高い・おでこに 2つの こぶ・小さめの 耳・長い 鼻
const ZOU = { G: '#a0a0aa', D: '#84848e', N: '#ece6d6', P: '#e0a8aa' };
const zou = {
  w: 66, h: 47,
  draw({ R, F }, o) {
    const s = o.walk ? 1.5 : 0;
    // 奥の 足
    if (!o.noLegs) { legDraw('zou', 21, 47, 19, { far: true, dx: s }); legDraw('zou', 44, 47, 19, { far: true, front: true, dx: -s }); }
    // しっぽ
    R(5, 17, 1, 13, ZOU.D); R(4, 29, 3, 3, ZOU.D);
    // 体と 頭と 鼻（1本の 線）
    F([[6, 22], [8, 12], [17, 6], [29, 4], [40, 6], [46, 7], [50, 3], [55, 2], [59, 5], [61, 11], [62, 18], [62, 26], [62, 34], [63, 40], [65, 43], [63, 45], [60, 43], [59, 36], [58, 28], [56.5, 26], [55, 29], [54, 34], [50, 36], [30, 37], [15, 35], [8, 31]], ZOU.G);
    // 耳
    F([[46, 9], [51, 9], [53, 15], [52, 23], [48, 26], [45, 21]], ZOU.D);
    // 鼻の しわ
    for (const y of [29, 33, 37]) R(59, y, 2, 1, ZOU.D);
    R(55, 25, 2, 1, ZOU.P); // 口
    if (o.happy) R(55, 11, 3, 1, INK); else R(56, 9.5, 1.5, 2, INK); // 目
    // 手前の 足（つめは 白）
    if (!o.noLegs) { legDraw('zou', 13, 47, 19, { dx: -s }); legDraw('zou', 48, 47, 19, { front: true, dx: s }); }
  },
};

// キリン（高さ 4.5m → 80ドット）。あみ目の もよう・2本の つの・たてがみ・ほそい 足
const KIRIN = { Y: '#f0cc78', B: '#b8702e', L: '#f6ead0', D: '#e0d0b0', H: '#4a3424' };
const kirin = {
  w: 44, h: 82,
  draw({ R, F, P }, o) {
    const s = o.walk ? 1.5 : 0;
    // 奥の 足
    if (!o.noLegs) { legDraw('kirin', 13, 82, 37, { far: true, dx: s }); legDraw('kirin', 29, 82, 37, { far: true, front: true, dx: -s }); }
    // しっぽ
    R(5, 38, 1, 14, KIRIN.B); R(4, 51, 3, 4, KIRIN.H);
    // 体と 首（1本の 線）
    F([[5, 41], [8, 37], [18, 36], [27, 33], [29, 25], [31, 15], [33, 8], [37, 9], [37, 18], [37, 28], [38, 36], [37, 43], [33, 48], [20, 48], [9, 47], [6, 45]], KIRIN.Y);
    // もよう（あみ目）
    P(KIRIN.Y, KIRIN.B, (x, y) => y > 10 && ((x + (Math.floor(y / 5) % 2) * 2.2) % 4.4) > 1.2 && (y % 5) > 1.2);
    // たてがみ
    for (let y = 10; y < 33; y++) R(33 - (y - 8) * 0.17 - 1, y, 1, 1, KIRIN.B);
    // 頭
    F([[31, 6], [33, 2.5], [37, 2], [41, 3.5], [43, 5.5], [42, 7.5], [38, 8.5], [33, 9]], KIRIN.Y);
    R(41, 5, 2, 2, KIRIN.L); // 口先
    R(33, 0, 1, 3, KIRIN.H); R(36, 0, 1, 3, KIRIN.H); // つの
    R(29, 4, 3, 1.5, KIRIN.Y); // 耳
    if (o.happy) R(37, 4.5, 2, 1, INK); else R(37.5, 3.5, 1, 2, INK);
    // 手前の 足
    if (!o.noLegs) { legDraw('kirin', 8, 82, 37, { dx: -s }); legDraw('kirin', 34, 82, 37, { front: true, dx: s }); }
  },
};

// カバ（高さ 1.5m → 27ドット、長さ 3.5m）。どっしりした 体・大きな 四角い 口・上に ちょこんと 目と 耳と はな
const KABA = { G: '#9c8c98', D: '#807080', P: '#eaa8aa' };
const kaba = {
  w: 62, h: 28,
  draw({ R, F }, o) {
    const s = o.walk ? 1.5 : 0;
    if (!o.noLegs) { legDraw('kaba', 18, 28, 11, { far: true, dx: s }); legDraw('kaba', 38, 28, 11, { far: true, front: true, dx: -s }); } // 奥の 足
    R(3, 11, 2, 5, KABA.D); // しっぽ
    // 体と 頭（1本の 線）
    F([[3, 14], [6, 6], [15, 2], [29, 1], [39, 3], [44, 5], [52, 6], [58, 8], [61, 12], [61, 19], [58, 23], [50, 24], [45, 22], [40, 22], [34, 24], [14, 24], [6, 21]], KABA.G);
    F([[45, 6], [46, 2.5], [49.5, 2.5], [50.5, 6]], KABA.G); // 目の もりあがり
    F([[42, 4], [42.5, 1.5], [44, 1.5], [44.5, 4]], KABA.D); // 耳
    F([[55, 8], [56.5, 5.5], [59, 6], [60, 9]], KABA.G); // はなの もりあがり
    R(57.5, 6.5, 1, 1, INK);
    R(48, 19, 12, 1.5, KABA.P); R(46, 20, 2, 1, KABA.D); // 口
    if (o.happy) R(47, 4.5, 2.5, 1, INK); else R(48, 3.5, 1.5, 2, INK);
    if (!o.noLegs) { legDraw('kaba', 11, 28, 11, { dx: -s }); legDraw('kaba', 43, 28, 11, { front: true, dx: s }); } // 手前の 足
  },
};

// ハシビロコウ（高さ 1.2m → 22ドット）。くつの ような 太い くちばし・うすい 色の 目で じっと 見る
const HASHI = { G: '#8e9cac', D: '#6e7c8e', K: '#dccc94', S: '#b8a670', E: '#f4f2dc', L: '#3a3a44' };
const hashibirokou = {
  w: 22, h: 24,
  draw({ R, F }, o) {
    const n = o.walk ? 1 : 0; // うなずく
    if (!o.noLegs) { legDraw('hashibirokou', 7, 24, 6, { far: true }); legDraw('hashibirokou', 9.5, 24, 6, { front: true }); } // 足
    F([[2, 19], [3, 13], [5, 9], [8, 7], [11, 9], [12, 13], [11, 17], [8, 19.5], [4, 20.5]], HASHI.G); // 体
    F([[1, 20], [2, 14], [5, 10], [8, 12], [7, 17], [4, 20]], HASHI.D); // つばさ
    F([[7, 9], [8, 4 + n], [11, 4 + n], [11.5, 9]], HASHI.G); // 首
    F([[6, 4 + n], [7, 0.5 + n], [11, 0 + n], [13.5, 2 + n], [13.5, 6 + n], [10, 7.5 + n], [7, 7 + n]], HASHI.G); // 頭
    R(6, 0.5 + n, 1.5, 1, HASHI.D); // うしろの 毛
    // くちばし（太く 上が まるく、先が かぎの ように 下へ）
    F([[12.5, 1.5 + n], [17, 1.5 + n], [20, 3 + n], [21, 6 + n], [20, 8.5 + n], [18, 7.5 + n], [13, 7.5 + n], [12, 5 + n]], HASHI.K);
    R(13, 5 + n, 7, 0.8, HASHI.S); // 口の 線
    R(15, 3 + n, 1, 1, HASHI.S);
    if (o.happy) R(9.5, 3 + n, 2, 1, INK);
    else { R(9.5, 2 + n, 2, 2, HASHI.E); R(10.5, 2.5 + n, 1, 1, INK); }
  },
};

// ゴリラ（シルバーバック。こぶしを ついて 歩く。かたの 高さ 1.2m → 22ドット）。かたが 高く おしりが ひくい・せなかが 銀色
const GORI = { F: '#3e3c46', D: '#2e2c36', S: '#9a9aa6', K: '#5e5660' };
const gorilla = {
  w: 34, h: 25,
  draw({ R, F }, o) {
    const s = o.walk ? 1.5 : 0;
    if (!o.noLegs) { legDraw('gorilla', 11, 25, 12, { far: true, dx: s }); } // 奥の 後ろ足
    if (!o.noLegs) { legDraw('gorilla', 21.5, 25, 19, { far: true, front: true, dx: -s }); } // 奥の うで
    // 体
    F([[3, 15], [5, 9], [12, 7], [20, 3.5], [25, 2.5], [28, 5], [28, 11], [24, 15], [13, 16], [6, 17]], GORI.F);
    F([[6, 10], [12, 7.5], [20, 4.5], [22, 7], [14, 10], [7, 12]], GORI.S); // 銀色の せなか
    // 頭（上が とがる）
    F([[25, 4], [26, 0.5], [29, 0], [31.5, 2.5], [33, 6], [32, 9.5], [28.5, 10], [26, 8]], GORI.F);
    F([[28.5, 3.5], [32, 3.5], [33, 6], [32, 9.5], [29, 9.5], [28, 6.5]], GORI.K); // 顔
    R(28.5, 3.5, 4.5, 1, GORI.D); // まゆの でっぱり
    if (o.happy) R(30, 5, 2, 1, INK); else R(30.5, 4.5, 1, 1.5, INK);
    R(32.5, 7, 1, 1, GORI.D); // はな
    if (!o.noLegs) { legDraw('gorilla', 6, 25, 12, { dx: -s }); } // 手前の 後ろ足
    if (!o.noLegs) { legDraw('gorilla', 24, 25, 19, { front: true, dx: s }); } // 手前の うで（こぶしを つく）
  },
};

// トラ（スマトラトラ。肩の 高さ 0.75m → 14ドット、体 2.2m）。しまもよう・白い ほおと おなか
const TORA = { O: '#ec8c34', D: '#cc7028', W: '#f8f0e0', S: '#2e2420', P: '#e8909a' };
const tora = {
  w: 58, h: 17,
  draw({ R, F, P }, o) {
    const s = o.walk ? 1.5 : 0;
    if (!o.noLegs) { legDraw('tora', 19, 17, 7, { far: true, dx: s }); legDraw('tora', 37, 17, 7, { far: true, front: true, dx: -s }); } // 奥の 足
    // しっぽ（下に たれて 先が すこし 上がる）
    F([[12, 5], [9, 7], [6, 11], [5, 15], [6.5, 15], [8, 11], [11, 8], [13, 7.5]], TORA.O);
    // 体
    F([[11, 7], [14, 4], [24, 3.5], [35, 3], [41, 4], [43, 8], [41, 12], [32, 12.5], [20, 12.5], [13, 11]], TORA.O);
    // 頭
    F([[40, 4], [43, 1.5], [48, 1], [52, 2.5], [55, 5], [56, 7.5], [54, 10], [48, 11], [43, 10], [40, 8]], TORA.O);
    F([[43, 2], [43.5, 0], [45.5, 0.5], [45.5, 2]], TORA.O); F([[48.5, 1.5], [49, 0], [51, 0.5], [51, 2.5]], TORA.O); // 耳
    F([[49, 7], [52.5, 5.5], [56, 7], [55, 10], [50, 10.5]], TORA.W); // 口もと
    F([[42, 7.5], [46, 8], [46, 11], [43, 10.5]], TORA.W); // ほお
    R(55, 6, 1.5, 1, TORA.P); // はな
    R(17, 11.5, 22, 1, TORA.W); // おなか
    // しま（体：上から 下へ のびる ほそい 線。頭：おでこ。しっぽ：わ）
    P(TORA.O, TORA.S, (x, y) => (x > 13 && x < 41 && ((x + Math.sin(y * 0.9) * 0.6) % 4) < 0.9 && y < 10 - (Math.floor(x / 4) % 2) * 2)
      || (x > 45 && x < 51 && y < 4 && Math.floor(x) % 2 === 0)
      || (x < 12 && y > 6 && Math.floor(y) % 3 === 0)
      || (x > 41 && x < 44 && y > 5 && y < 7.5));
    R(5, 14, 1.5, 1.5, TORA.S); // しっぽの 先
    if (o.happy) R(50, 4, 2, 1, INK); else R(50.5, 3.5, 1, 1.5, INK);
    if (!o.noLegs) { legDraw('tora', 15, 17, 7, { dx: -s }); legDraw('tora', 41, 17, 7, { front: true, dx: s }); } // 手前の 足
  },
};

// シロクマ（肩の 高さ 1.3m → 24ドット、体 2.2m）。おしりが 高く 首が 長い・小さい 頭と 黒い はな
const KUMA = { W: '#f4eee0', D: '#dcd4c0' };
const shirokuma = {
  w: 46, h: 25,
  draw({ R, F }, o) {
    const s = o.walk ? 1.5 : 0;
    if (!o.noLegs) { legDraw('shirokuma', 13, 25, 11, { far: true, dx: s }); legDraw('shirokuma', 30, 25, 11, { far: true, front: true, dx: -s }); } // 奥の 足
    // 体と 首と 頭（1本の 線）
    F([[2, 12], [4, 5], [12, 2], [22, 2.5], [29, 4], [34, 6.5], [38, 7], [42, 8.5], [45, 10], [45, 12], [41, 13], [36, 14], [32, 15], [28, 18], [18, 19], [8, 18.5], [3, 16]], KUMA.W);
    F([[34.5, 7], [35, 4.5], [37, 4.5], [37.5, 7]], KUMA.W); // 耳
    R(44, 9.5, 1.5, 1.5, INK); // はな
    R(41, 12, 3, 0.8, KUMA.D); // 口
    if (o.happy) R(38.5, 8.5, 2, 1, INK); else R(39, 8, 1, 1.5, INK);
    if (!o.noLegs) { legDraw('shirokuma', 8, 25, 11, { dx: -s }); legDraw('shirokuma', 34, 25, 11, { front: true, dx: s }); } // 手前の 足
  },
};


// ---- 足の 形（u：足の まん中から 前（右）へ、h：地面から 上へ。L：足の 長さ。街の ドット）----
// ほんものの 横から 見た 足：ひざ・足首の くびれ、足先の ひろがり、つめ・ひづめ・指
const LEGS = {
  // ゾウ：太い 柱。足首で すこし くびれて、丸い 足の うら。前に 白い つめ 3つ・ひざに しわ
  zou: {
    col: [ZOU.G, ZOU.D],
    pts: (front, L) => front
      ? [[-4.5, L], [4.5, L], [4.5, 11], [4, 5], [4.5, 2.5], [5.5, 1], [5, 0], [-5, 0], [-5.5, 1], [-4.5, 2.5], [-4, 5], [-4.5, 11]]
      : [[-4.5, L], [4.5, L], [4.5, 12], [4, 9], [4, 5], [5, 2], [5.5, 0.8], [5, 0], [-5, 0], [-5.5, 1], [-4.5, 2.5], [-4, 5], [-4.5, 10], [-5, 14]],
    more: (r, o) => {
      if (o.far) return;
      r(-2, 10, 4, 1, ZOU.D); r(-1.5, 8, 3, 1, ZOU.D); // しわ
      for (const k of [-0.5, 1.8, 4]) r(k - 0.5, 0, 1.5, 1, ZOU.N); // つめ（前の ほう）
    },
  },
  // キリン：上が 太く、ひざの こぶ（前足）・かかとの でっぱり（後ろ足）から 下は ほそい。黒い ひづめ
  kirin: {
    col: [KIRIN.L, KIRIN.D],
    pts: (front, L) => front
      ? [[-1.6, L], [1.6, L], [1.4, 24], [1, 20], [1.4, 18], [0.8, 15], [0.8, 4], [1.2, 2], [-1.2, 2], [-0.8, 4], [-0.8, 15], [-1.3, 18], [-1, 20], [-1.5, 24]]
      : [[-2, L], [1.6, L], [1.2, 24], [0.9, 18], [0.8, 4], [1.2, 2], [-1.2, 2], [-0.8, 4], [-0.8, 15], [-1.6, 18], [-1.8, 20], [-2.2, 25]],
    more: (r) => r(-1.3, 0, 2.8, 2, KIRIN.H), // ひづめ
  },
  // カバ：みじかく 太い。足先が ひろがって 4本の 指（すき間の 線）
  kaba: {
    col: [KABA.G, KABA.D],
    pts: (front, L) => front
      ? [[-3.5, L], [3.5, L], [3.2, 5], [3.6, 2.5], [4.3, 0.8], [4, 0], [-4, 0], [-4.2, 1], [-3.6, 3], [-3.3, 6]]
      : [[-3.5, L], [3.5, L], [3.2, 6], [3.6, 2.5], [4.3, 0.8], [4, 0], [-4, 0], [-4.2, 1], [-3.6, 3], [-3.2, 6], [-3.8, 9]],
    more: (r, o) => { if (!o.far) for (const k of [-2, 0, 2]) r(k, 0, 0.6, 1.5, KABA.D); },
  },
  // ハシビロコウ：ほそい 足に 足首の ふし。前に 長い 指、うしろに 1本
  hashibirokou: {
    col: [HASHI.L, HASHI.L],
    pts: (front, L) => [[-0.5, L], [0.5, L], [0.5, 3.6], [0.8, 3], [0.5, 2.4], [0.5, 1], [3.6, 0.8], [4, 0], [-2, 0], [-2, 0.7], [-0.5, 1], [-0.5, 2.4], [-0.8, 3], [-0.5, 3.6]],
  },
  // ゴリラ：後ろ足は 太い ももと 平たい 足（かかとが うしろ、指が 前）。うで（前）は 長く 太く、こぶしを ついて 歩く（指の 背が 前）
  gorilla: {
    col: [GORI.F, GORI.D],
    pts: (front, L) => front
      ? [[-3, L], [3, L], [3.2, 11], [3.6, 6.5], [3, 4], [4.2, 3.2], [4.6, 1.5], [4, 0], [-2.5, 0], [-3, 1.2], [-2.6, 4], [-3.4, 7], [-3.2, 11]]
      : [[-2.8, L], [3, L], [3, 7], [2.2, 3], [2.4, 1.5], [4, 1], [4.2, 0], [-3, 0], [-3.2, 1.2], [-2.4, 3], [-2.8, 8]],
    more: (r, o) => { if (o.front && !o.far) { r(2.6, 0.4, 1.4, 0.8, GORI.K); r(2.8, 1.7, 1.4, 0.8, GORI.K); } }, // 指の 背
  },
  // トラ：前足は まっすぐで 前へ 丸い 手、後ろ足は かかとが うしろへ。足にも しま・白い 足先
  tora: {
    col: [TORA.O, TORA.D],
    pts: (front, L) => front
      ? [[-2, L], [2, L], [1.6, 3], [1.8, 1.5], [2.8, 1], [3, 0], [-1.8, 0], [-1.8, 1.2], [-1.5, 3]]
      : [[-2.6, L], [2, L], [1.4, 4], [1.6, 1.5], [2.6, 1], [2.8, 0], [-1.6, 0], [-1.6, 2.5], [-2.3, 4.5], [-2.4, 6]],
    more: (r, o) => {
      r(-2, 4.5, 1.5, 0.6, TORA.S); r(1, 3.5, 1, 0.6, TORA.S); // しま
      if (!o.far) r(-1.4, 0, 4, 1, TORA.W); // 白い 足先
    },
  },
  // シロクマ：太い 足に 大きな 手（前へ はり出す）。黒い つめ
  shirokuma: {
    col: [KUMA.W, KUMA.D],
    pts: (front, L) => front
      ? [[-3, L], [3.5, L], [3, 4], [3.4, 1.8], [4.6, 1], [4.6, 0], [-3.5, 0], [-3.6, 1.5], [-3, 4]]
      : [[-3.5, L], [3, L], [2.8, 5], [3.2, 1.8], [4.4, 1], [4.4, 0], [-3.6, 0], [-3.8, 2], [-3.2, 5.5], [-3.8, 8.5]],
    more: (r, o) => { if (!o.far) for (const k of [2.6, 3.8]) r(k, 0, 0.8, 0.6, '#3a3a40'); },
  },
};

export const ZOO = { zou, kirin, kaba, hashibirokou, gorilla, tora, shirokuma };
// かまっての 大きい 絵の 倍率（わくに おさまる 大きさ）
const HD_S = { zou: 1.4, kirin: 1.25, kaba: 1.5, hashibirokou: 4, gorilla: 2.8, tora: 1.6, shirokuma: 2 }; // はばは 100 まで

function render(type, S, o) {
  const a = ZOO[type];
  const [c, x] = makeCanvas(Math.round(a.w * S) + 2, Math.round(a.h * S) + 2);
  PEN = pen(x, S);
  a.draw(PEN, o);
  PEN = null;
  return outline(c);
}

// 街の 絵：[ふだん, 歩く]
export function makeZooAnimal(type) { return [render(type, 1, {}), render(type, 1, { walk: true })]; }
// かまっての 大きい 絵：[ふだん, なでなで（目を 細める）]
export function makeZooAnimalHD(type) {
  return [render(type, HD_S[type], {}), render(type, HD_S[type], { happy: true })].map((c) => Object.assign(c, { hd: true }));
}

// ---- てらまりんぐ画面（2ドット単位）：足の ない 体の 絵を 2倍で 出し、足は 柱で 描く ----
// u：街の 1ドットが 画面で 何ピクセルか。ax：画面の まん中に くる 街の x（手前の 足の まん中）。
// top：足の 長さ（地面から 街の ドット。体の 中まで とどく：体の 下の はしで 足が きれて 見えない ように）。足の 形は LEGS（街と 同じ）
const RING = {
  zou: { u: 2, ax: 30.5, top: 19 },
  kirin: { u: 1.2, ax: 21, top: 40 },
  kaba: { u: 2.5, ax: 27, top: 13 },
  hashibirokou: { u: 4, ax: 8.25, top: 8 },
  gorilla: { u: 3.5, ax: 15.75, top: 15 },
  tora: { u: 3, ax: 28, top: 9 },
  shirokuma: { u: 3, ax: 21, top: 14 },
};
const ringLeg = {};
// 1本の 足の 絵（半分の こまかさ。2倍で 出す）。まん中は 街の x=12
function ringLegImg(type, front, far) {
  const g = RING[type];
  const S = g.u / 2;
  const [c, x] = makeCanvas(Math.round(24 * S) + 2, Math.round(g.top * S) + 2);
  PEN = pen(x, S);
  legDraw(type, 12, g.top, g.top, { front, far });
  PEN = null;
  return outline(c);
}
const ringBody = {};

export const isZooType = (type) => !!RING[type];

// 1本の 足（x：画面の 足の まん中、y：地面に ついている 点、lift：上げた 高さ）。box は 使わない（ほかの 動物と 同じ よびかた）
export function drawZooLeg(ctx, box, type, leg, x, y, lift) {
  const g = RING[type];
  const far = (leg.y ?? 0) < 0;
  const fy = y - lift;
  if (lift > 0.5) { ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.fillRect(Math.round(x / 2) * 2 - 8, Math.round(y / 2) * 2 - 2, 16, 4); }
  const front = (leg.x ?? 0) > 0; // 右向き：右が 前足
  const img = ringLeg[`${type}${front}${far}`] ??= ringLegImg(type, front, far);
  const S = g.u / 2;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(x / 2) * 2 - Math.round(12 * S + 1) * 2, Math.round(fy / 2) * 2 - Math.round(g.top * S + 1) * 2, img.width * 2, img.height * 2);
  ctx.restore();
}

// 体（cx：画面の まん中、gy：体の 地面）。足の ない 絵を 半分の こまかさで 作って 2倍に（2ドット単位に そろう）
export function drawZooBody(ctx, type, cx, gy) {
  const g = RING[type];
  const S = g.u / 2;
  const img = ringBody[type] ??= render(type, S, { noLegs: true });
  const left = Math.round(cx / 2) * 2 - Math.round(g.ax * S + 1) * 2;
  const top = Math.round(gy / 2) * 2 - Math.round(ZOO[type].h * S + 1) * 2;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, left, top, img.width * 2, img.height * 2);
  ctx.restore();
}
