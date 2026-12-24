// 人のドット絵
// - 街で見る小さい姿（makePerson）：look から機械的に描いて、まわりに縁取りを付ける
// - てらまりんぐ画面の足元（drawLegs / drawGarment）：2倍の大きさで、足・靴・杖・すそを描く

import { makeCanvas, shade } from '../core/renderer.js';
import { UI } from './palette.js';
import { drawAnimalLeg, drawAnimalBody } from './animals.js';
import { SHAFT } from './asakusa.js';
import { makeSakuya } from './fuji.js';

export const INK = '#2a1d17';
// エプロンの 長さ（look.apronLen）：hip＝こしまで | thigh＝ももの まん中 | knee＝ひざの 少し 下 | shin＝長ぐつの 上まで | feet＝足もとまで。
// なければ apron は hip、longApron は feet。town は 街の 絵の すその 行（この 行の 前まで）、ring は てらまりんぐの すその y
export const APRON_LEN = { hip: { town: null, ring: 30 }, thigh: { town: 19, ring: 46 }, knee: { town: 20, ring: 60 }, shin: { town: 21, ring: 74 }, feet: { town: 23, ring: 46 } };
// セーラー服：上の 服を 短く（腰で おわる）、スカートを 長く（ひざの 下まで）。long が false なら 前の 形（2026-12-13 long に きまり）
export const SAILOR = { long: true };
// shortTop：セーラー服と 同じく 上の 服を 腰までに して スカートを 長く 見せる（かいぬしさん B など）
export const shortTop = (look) => (!!look.sailor || !!look.shortTop) && !look.child && look.garment === 'skirt' && SAILOR.long;
const sailorLong = (look) => (!!look.sailor || !!look.shortTop) && !look.child && look.garment === 'skirt' && SAILOR.long;
export const apronLen = (look) => look.apronLen ?? (look.garment === 'longApron' ? 'feet' : 'hip');
// きものの 上前の はし（褄）の 線：おびの 下の 体の 横の 近くを まっすぐ（まん中では ない）。
// shade は きものの 色から どれだけ こく するか（目立たせない）。collar 'v'：白い 半えりの 外に きものの えりの 2重の V。open は 首もとの あき（半はば）
export const KIMONO_SEAM = { shade: -0.06, collar: 'v', open: 3 };
// おび：at・rows は なでなで（前・うしろ）の まん中の 高さ（手の 行までの 割合）と 太さ。bigMid・bigRows は アップ（肩から 何 R）。
// town・townTop は 街の 絵の 段数と 体の 上から 何段目か。cord：おびじめ（おびの まん中を 通る ひも。色は look.obijime か きものの 色）
export const KIMONO_OBI = { at: 0.8, rows: 10, bigMid: 20, bigRows: 10, town: 3, townTop: 4, cord: true };
const WHITE = '#f6f2ea';
// 半そで（アロハ など）：ひじから先は 肌
export const shortSleeve = (look) => !!look.aloha || !!look.shortSleeve || look.garment === 'happi'; // はっぴの そでは ひじの 少し 下まで

function outline(c, ctx) {
  const w = c.width;
  const h = c.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const add = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) add.push([x, y]);
    }
  }
  ctx.fillStyle = INK;
  for (const [x, y] of add) ctx.fillRect(x, y, 1, 1);
}

// ---- 頭（顔がわかる大きさ：はば10・高さ10。目は2×2で光が入る、口・ほっぺ） ----
// y0 は髪のいちばん上。mood：'smile'（ふつう、にこっ）| 'happy'（口をあけて笑う。なでなで）
// メガネ：街の 絵は ふちを 黒く、レンズを 白い ガラスに する（eye：'none' 目は 描かない〈きまり〉| 'dot' 1ドット | 'tall' たて 2ドット）。
//   sunglasses の 人は 黒い 目（光 1つ）を ふちで かこむ（なでなでの 大きい 絵は レンズを 黒く ぬる）。
//   headTie：はちまきの かわりに ネクタイを 頭に まく（よこで むすんで、ネクタイの 形の はしを たらす）
export const GLASSES = { lens: '#eef4f6', eye: 'none' };
// look のオプション：glasses（メガネのふちの色。目のまわりに丸いふち）・longHair（肩までの髪）・
//   ponytail（ポニーテール）・bun（おだんご）・male（着物でも 男の人。まつげ なし）・mustache（口ひげの色）・hat（chef | cap | band | kerchief 三角きん〈capColor〉）
//   perm（パーマ。街の 絵だけ）・leopard（ひょうがらの 点の 色。街の 絵だけ）
//   shorts（大人の 半ズボン）・ukiwa（こしの うきわの 色）・sanshin（三線の 胴の 皮の 色）
// 目の 形（look.eyes。街の 絵：2×2 の 中・なでなで：2×3 の 中。どちらも 向かって 左の 目。[dx, dy]）。hi：左上に 光
//   dot：ふつう（黒目に 光）| ito：糸目（よっぱらい）
export const EYE_SHAPES = {
  dot: { hi: true, town: [[0, 0], [1, 0], [0, 1], [1, 1]], big: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]] },
  ito: { hi: false, town: [[0, 1], [1, 1]], big: [[-1, 1], [0, 1], [1, 1]] },
};
// なでなでの 顔（アップ）だけ：女の人は 目の 上に まぶたの 線と 目じりに 1つ（はねると つり目に 見える）（向かって 左の 目。街の 絵には 描かない）
export const LASH = [[0, -1], [1, -1], [-1, 0]];
const CHEEK = '#f4a8a0';
const MOUTH = '#a05a4a'; // 口（赤すぎると血に見えるので、茶色がかった色）
function drawHead(R, look, y0, mood = 'smile') {
  const H = look.hair;
  // うしろ髪（顔より先に描く）
  if (look.longHair) {
    // 下ろした 髪（大きい絵と 同じ 形。look.hairShape、ふつうは smooth）
    //   smooth：なめらかに 少しずつ 広がる／round：頭の 上から ふくらむ／straight：耳の はばで まっすぐ
    const shape = look.hairShape ?? 'smooth';
    if (shape === 'round') { R(0, y0 + 3, 1, 8, H); R(11, y0 + 3, 1, 8, H); }
    if (shape === 'ear') { R(0, y0 + 5, 1, 6, H); R(11, y0 + 5, 1, 6, H); }
    if (shape === 'smooth') { R(0, y0 + 6, 1, 5, H); R(11, y0 + 6, 1, 5, H); } // 頬の 下から 少し 広がる
    R(1, y0 + 2, 1, 10, H);
    R(10, y0 + 2, 1, 10, H);
  }
  if (look.ponytail) {
    R(10, y0 + 1, 2, 3, H);
    R(11, y0 + 4, 1, 5, H);
  }
  if (look.perm) {
    // パーマ（あめちゃんの おばちゃん）：髪を ひとまわり 大きい なめらかな まるに（上に 2ドット、横は 耳の 下まで）
    R(3, y0 - 2, 6, 1, H); R(2, y0 - 1, 8, 1, H); R(1, y0, 10, 1, H); R(0, y0 + 1, 12, 1, H);
    R(0, y0 + 2, 1, 5, H); R(11, y0 + 2, 1, 5, H);
  }
  // 髪
  R(3, y0, 6, 1, H);
  R(2, y0 + 1, 8, 1, H);
  R(1, y0 + 2, 10, 1, H);
  R(1, y0 + 3, 3, 1, H); // 前髪（まん中で分ける）
  R(8, y0 + 3, 3, 1, H);
  R(1, y0 + 4, 1, 2, H);
  R(10, y0 + 4, 1, 2, H);
  // 顔
  R(4, y0 + 3, 4, 1, look.skin);
  R(2, y0 + 4, 8, 4, look.skin);
  R(1, y0 + 6, 1, 1, look.skin); // 耳
  R(10, y0 + 6, 1, 1, look.skin);
  R(3, y0 + 8, 6, 1, look.skin); // あご
  R(5, y0 + 9, 2, 1, look.skin); // 首
  if (look.longHair) { R(1, y0 + 6, 1, 1, H); R(10, y0 + 6, 1, 1, H); }
  if (look.twinTails) {
    // 二つ結び：耳の うしろで 結んで、肩へ たれる
    const tie = look.hairTie ?? '#e07a8a';
    R(0, y0 + 5, 1, 1, tie); R(11, y0 + 5, 1, 1, tie);
    R(0, y0 + 6, 1, 5, H); R(11, y0 + 6, 1, 5, H);
  }
  drawFace(R, look, y0, mood);
  if (look.bun) R(5, y0 - 2, 2, 2, H);
  if (look.mage) { R(4, y0 - 2, 4, 1, H); R(5, y0 - 1, 2, 1, H); } // おすもうさんの まげ（大いちょう：頭の 上に よこ長に のる）
  if (look.bun && look.garment === 'kimono') R(7, y0 - 2, 1, 1, look.kanzashi ?? look.obi); // かんざし（おだんごの 横に 花）
  if (look.hat === 'chef') {
    R(2, y0 - 2, 8, 2, WHITE);
    R(3, y0, 6, 2, WHITE);
  }
  if (look.hat === 'cap') {
    R(2, y0, 8, 2, look.capColor);
    R(1, y0 + 2, 10, 1, look.capColor);
  }
  if (look.hat === 'band') R(1, y0 + 2, 10, 1, look.bandColor ?? WHITE);
  if (look.hat === 'pillbox') { R(4, y0 - 2, 4, 1, look.capColor); R(3, y0 - 1, 6, 1, look.capColor); } // あんないの おねえさんの 小さい まるい ぼうし（頭の 上に のせる）
  if (look.hat === 'kerchief') {
    // 三角きん：髪の 上を ぴったり おおい、おでこの 上で おわる（前髪は 見えない）
    const C = look.capColor;
    R(3, y0 - 1, 6, 1, C);
    R(2, y0, 8, 1, C);
    R(1, y0 + 1, 10, 2, C);
  }
  if (look.hat === 'knit' || look.hat === 'earflap') {
    // ニット帽（まるい 頭に かぶる。下の ふちは 折りかえし）。knit は てっぺんに ぼんぼん、earflap は 耳あてが 下に たれる
    const C = look.capColor, C2 = shade(C, -0.2);
    R(2, y0 - 1, 8, 1, C);
    R(1, y0, 10, 2, C);
    R(1, y0 + 2, 10, 1, C2);
    if (look.hat === 'knit') R(5, y0 - 2, 2, 1, look.pompom ?? WHITE);
    if (look.hat === 'earflap') {
      // 耳あて（内がわは あたたかい ボア。lining の 色）
      const F = look.lining ?? '#e8dcc8';
      R(1, y0 + 2, 10, 1, F);
      R(0, y0 + 2, 2, 4, C); R(10, y0 + 2, 2, 4, C); R(1, y0 + 3, 1, 3, F); R(10, y0 + 3, 1, 3, F);
    }
  }
  if (look.goggles) {
    // スキーの ゴーグル：帽子の ふちの 上に かける。レンズは 1まいで つながる（光る 点・はなの くぼみ・よこの ベルト）
    R(2, y0 + 1, 8, 2, look.goggles);
    R(3, y0 + 1, 1, 1, '#ffffff');
    R(5, y0 + 2, 2, 1, INK);
    R(1, y0 + 1, 1, 2, INK); R(10, y0 + 1, 1, 2, INK);
  }
  if (look.headTie) {
    // ネクタイの はちまき：むすび目は 頭の よこ（向かって 右）、太い はしを たらす（しまの 線で ネクタイと わかる）
    const T = look.bandColor, T2 = shade(T, -0.3);
    R(1, y0 + 2, 10, 1, T);
    for (const x of [2, 5, 8]) R(x, y0 + 2, 1, 1, T2);
    R(10, y0 + 1, 2, 2, T); // むすび目
    R(11, y0 + 3, 1, 2, T); // ねもとは 細く
    R(11, y0 + 5, 2, 3, T); R(12, y0 + 5, 1, 1, T2); R(11, y0 + 7, 1, 1, T2); // 下へ 広がる（ななめの しま）
    R(11, y0 + 8, 1, 1, T); // 先は とがる
  }
  if (look.hat === 'headdress') {
    // メイドの カチューシャ：頭の 上に 白い フリル（3つの 山）
    const F = look.capColor ?? WHITE;
    R(2, y0, 8, 1, F);
    R(2, y0 - 1, 2, 1, F); R(5, y0 - 1, 2, 1, F); R(8, y0 - 1, 2, 1, F);
  }
  if (look.bow) { R(2, y0 - 1, 3, 2, look.bow); R(7, y0 - 1, 3, 2, look.bow); R(5, y0, 2, 1, look.bow); } // 頭の 上の 大きな リボン
  if (look.hat === 'straw') {
    // むぎわら帽子：つばが広い
    R(2, y0 - 2, 8, 3, look.capColor);
    R(0, y0 + 1, 12, 1, look.capColor);
    R(2, y0, 8, 1, look.ribbonColor ?? '#d84040');
  }
  if (look.catEars) {
    // ねこみみのカチューシャ：ねもとの広い 三角、内がわは ピンク
    const P = '#f0a0b0';
    R(3, y0 - 2, 1, 1, look.catEars);
    R(2, y0 - 1, 3, 1, look.catEars);
    R(3, y0 - 1, 1, 1, P);
    R(8, y0 - 2, 1, 1, look.catEars);
    R(7, y0 - 1, 3, 1, look.catEars);
    R(8, y0 - 1, 1, 1, P);
  }
}

const HARAGAKE = '#2a2a30'; // はっぴの 下の はらがけ（こい あい色）
// 体の上の かざり（学ランのボタン・セーラーのえり・ねこの顔のシャツ・ねこじゃらし）。top〜bot は体の行
function drawDeco(R, look, top, bot) {
  if (look.obi) {
    // きもの：白い えりの V（首もとは 肌）・がら（花）・おび
    if (KIMONO_SEAM.collar === 'v') {
      // きものの えり（なでなでの 絵を 小さく）：白い 半えりの V、その 外に きものの えり
      const O = shade(look.top, KIMONO_SEAM.collarShade ?? -0.18);
      R(3, top, 1, 1, O); R(8, top, 1, 1, O);
      R(4, top, 1, 1, WHITE); R(7, top, 1, 1, WHITE);
      R(5, top, 2, 1, look.skin);
      R(4, top + 1, 1, 1, O); R(7, top + 1, 1, 1, O);
      R(5, top + 1, 2, 1, WHITE);
      R(5, top + 2, 2, 1, O);
    } else {
      R(4, top, 1, 1, WHITE); R(7, top, 1, 1, WHITE);
      R(5, top, 2, 1, look.skin);
      R(5, top + 1, 2, 1, WHITE);
    }
    R(8, top + 2, 1, 1, look.kimono); R(3, top + 2, 1, 1, look.kimono);
    const ot = top + (KIMONO_OBI.townTop ?? (KIMONO_OBI.town >= 3 ? 3 : 4));
    R(2, ot, 8, KIMONO_OBI.town, look.obi);
    if (KIMONO_OBI.cord) R(2, ot + Math.floor(KIMONO_OBI.town / 2), 8, 1, look.obijime ?? look.top);
    if (bot - top > 6) R(7, top + 7, 1, 1, look.kimono);
  }
  if (look.garment === 'happi') {
    // はっぴ：前を あけて、白い えりが 首から すそまで 2本。あいだに こい 色の はらがけ。首もとは 肌
    R(4, top, 1, bot - top, look.happi);
    R(7, top, 1, bot - top, look.happi);
    R(5, top, 2, 1, look.skin);
    R(5, top + 1, 2, bot - top - 1, look.inner ?? HARAGAKE);
  }
  if (look.hanten && look.garment === 'apron') {
    // はんてんを 前かけの 上に はおる：前を あけて えり（happi の 色）2本、あいだに 前かけ（胸は inner）。がらを 散らす
    R(2, top, 3, bot - top, look.top); R(7, top, 3, bot - top, look.top);
    R(4, top, 1, bot - top, look.happi); R(7, top, 1, bot - top, look.happi);
    R(5, top, 2, 1, look.skin);
    R(5, top + 1, 2, 1, look.inner ?? HARAGAKE);
    for (const [x, dy] of [[3, 2], [8, 2], [2, 5], [9, 5], [1, 3], [10, 3]]) R(x, top + dy, 1, 1, look.hanten);
  }
  if (look.buttons) for (const y of [top + 1, top + 4]) R(5, y, 2, 1, look.buttons);
  if (look.blouse) {
    // ジャケットの 胸元に ブラウス（V字に のぞく。えりの 先は 外へ）
    R(4, top, 4, 1, look.blouse);
    R(5, top + 1, 2, 2, look.blouse);
    R(2, bot - 1, 8, 1, shade(look.top, -0.3)); // ジャケットの すそ（スカートとの さかい）
  }
  if (look.sailor) {
    R(2, top, 3, 2, look.sailor);
    R(7, top, 3, 2, look.sailor);
    // sailorTie：'scarf'（赤い スカーフ：むすび目から 長く たれる）| 'ribbon'（リボン：よこに ひろがる ちょうむすび）
    const row = (x, y, w) => { if (y < bot) R(x, y, w, 1, look.scarf); };
    if (look.sailorTie === 'ribbon') {
      row(3, top + 2, 6);
      row(3, top + 3, 1); row(5, top + 3, 2); row(8, top + 3, 1);
    } else {
      row(4, top + 2, 4);
      for (let y = top + 3; y < top + 6; y++) row(5, y, 2);
    }
  }
  if (look.catShirt) {
    // ねこの シャツ：むねの まん中に ねこの顔 1匹（耳 2つ・顔・目は 黒）
    const C = look.catShirt;
    R(3, top + 1, 1, 1, C);
    R(8, top + 1, 1, 1, C);
    R(3, top + 2, 6, Math.min(3, bot - top - 2), C);
    if (bot - top > 5) R(4, top + 5, 4, 1, C);
    R(4, top + 3, 1, 1, INK);
    R(7, top + 3, 1, 1, INK);
  }
  if (look.backpack && !look.back) {
    // リュック（前から 見た ところ）：かたの ベルトは 首の よこから むねを まっすぐ 下り、
    //   あばらの 下で 細い ひもに なって わきの 下へ（リュックの 下の かどに つながる）
    R(3, top, 1, 5, look.backpack); R(8, top, 1, 5, look.backpack);
    R(2, top + 5, 1, 1, look.backpack); R(9, top + 5, 1, 1, look.backpack); // 下の ひも（わきの 下へ）
  }
  if (look.camera && !look.back && !look.photo) {
    // 首から さげた カメラ：ひもは かたから むねへ、カメラは 4×3（まん中に レンズ）
    R(3, top, 1, 1, CAM_STRAP); R(8, top, 1, 1, CAM_STRAP);
    R(4, top + 1, 1, 1, CAM_STRAP); R(7, top + 1, 1, 1, CAM_STRAP);
    if (bot - top >= 5) { R(4, top + 2, 4, 3, look.camera); R(5, top + 3, 2, 1, CAM_LENS); }
  }
  if (look.aloha) {
    // アロハ：ひらいた えり と、花・葉っぱの がら
    const A = look.aloha;
    R(5, top, 2, 2, look.skin);
    R(4, top, 1, 1, A.collar ?? WHITE);
    R(7, top, 1, 1, A.collar ?? WHITE);
    for (const [x, y] of [[2, 2], [8, 1], [5, 4], [3, 6], [9, 5], [7, 7]]) if (top + y < bot) R(x, top + y, 1, 1, A.flower);
    for (const [x, y] of [[3, 2], [8, 2], [6, 4], [2, 6], [9, 4], [8, 7]]) if (top + y < bot) R(x, top + y, 1, 1, A.leaf);
  }
  if (look.vest) {
    // 三つぞろい：上着の 前の あきから ベストが のぞく（まん中は シャツと ネクタイ）
    R(3, top, 1, 4, look.vest); R(8, top, 1, 4, look.vest);
    R(4, top + 1, 1, 3, look.vest); R(7, top + 1, 1, 3, look.vest);
  }
  if (look.neckScarf) {
    // せいふくの スカーフ：首に まいて、前で むすぶ（はしが 2本 たれる）
    R(4, top, 4, 1, look.scarf); R(5, top + 1, 2, 1, look.scarf);
    R(4, top + 2, 1, 1, look.scarf); R(7, top + 2, 1, 1, look.scarf);
  }
  if (look.pearl) {
    // パールの ネックレス：首もとに U の 形に 白い 玉
    for (const [x, y] of [[3, 0], [4, 1], [5, 2], [6, 2], [7, 1], [8, 0]]) R(x, top + y, 1, 1, look.pearl);
  }
  if (look.dog) {
    // 小さい 犬を だっこ：むねの 前に 犬の 顔（たれ耳・目・はな）、その 下で 両手が ささえる
    const D = look.dog, Ear = look.dogEar ?? D;
    R(4, top + 1, 4, 1, D); // まるい 頭
    R(3, top + 2, 6, 3, D);
    R(3, top + 2, 1, 2, Ear); R(8, top + 2, 1, 2, Ear); // たれ耳（ねこと ちがって 下へ たれる）
    R(4, top + 3, 1, 1, INK); R(7, top + 3, 1, 1, INK);
    R(5, top + 4, 2, 1, INK);
    R(1, top + 5, 2, 1, look.top); R(9, top + 5, 2, 1, look.top); // ひじから 先を 内がわへ
    R(3, top + 5, 1, 1, look.skin); R(8, top + 5, 1, 1, look.skin); // 手
    R(4, top + 5, 4, 1, D);
  }
}

// ねこじゃらし（ふちを付けたあとに描く）。x0 は絵の左の すき間（PAD）。手は 向かって右（x=10、行は bot-1）
// 大きさは 現実に あわせる（人 160cm が 約29ドット → 1ドット 約5.5cm）：くき 約40cm（7ドット）、穂 約6cm
// teaserStyle：'grass'（草の ねこじゃらし：穂が 先で 少し かたむく）| 'feather'（おもちゃ：棒の先に はね）
// 小さいので ふちは つけない
const TEASER = {
  // y：穂  g：くき（下の はしが 手の 上）
  grass: ['.y', 'yy', 'g.', 'g.', 'g.', 'g.', 'g.'],
  // a・b：はね（2色）  g：棒
  feather: ['ab', 'a.', 'g.', 'g.', 'g.', 'g.', 'g.'],
};
function drawTeaser(ctx, look, top, bot, x0) {
  const style = look.teaserStyle === 'feather' || look.teaserStyle === 'toy' ? 'feather' : 'grass';
  const rows = TEASER[style];
  // teaser は 色（文字）か true（既定の色）
  const tc = typeof look.teaser === 'string' ? look.teaser : null;
  const col = style === 'grass' ? { y: tc ?? '#a8c060', g: '#5a8a3a' } : { a: tc ?? '#f07890', b: look.teaser2 ?? '#f6f2ea', g: '#b07a48' };
  const ox = x0 + 1 + 11;
  const oy = (bot - 1) + DY + 1 - rows.length; // いちばん下の 行が 手の すぐ上
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { ctx.fillStyle = col[ch]; ctx.fillRect(ox + x, oy + y, 1, 1); } }));
}

// 小さい姿の顔（目・ほっぺ・口・口ひげ・メガネ）
function drawFace(R, look, y0, mood) {
  if (mood === 'happy') {
    // にっこり目（^ ^）
    for (const ex of [2, 7]) {
      R(ex, y0 + 6, 1, 1, INK);
      R(ex + 1, y0 + 5, 1, 1, INK);
      R(ex + 2, y0 + 6, 1, 1, INK);
    }
  } else {
    for (const ex of [3, 7]) {
      if (look.glasses && !look.sunglasses && GLASSES.lens) {
        // メガネ：白い ガラスの 中に 目
        R(ex, y0 + 5, 2, 2, GLASSES.lens);
        if (GLASSES.eye !== 'none') R(ex + (ex === 3 ? 1 : 0), GLASSES.eye === 'tall' ? y0 + 5 : y0 + 6, 1, GLASSES.eye === 'tall' ? 2 : 1, INK);
      } else {
        // 目の 形（look.eyes。EYE_SHAPES）：向かって 左の 目で 書いて、右の 目は 左右 はんてん
        const sh = EYE_SHAPES[look.eyes ?? 'dot'];
        const right = ex === 7;
        for (const [dx, dy] of sh.town) R(ex + (right ? 1 - dx : dx), y0 + 5 + dy, 1, 1, INK);
        if (sh.hi) R(ex, y0 + 5, 1, 1, '#ffffff');
      }
    }
  }
  if (!look.doll) { R(2, y0 + 7, 1, 1, CHEEK); R(9, y0 + 7, 1, 1, CHEEK); } // マネキンは ほっぺも ない
  R(5, y0 + 8, 2, 1, MOUTH); // 口（笑顔は目であらわす）
  if (look.mustache) R(4, y0 + 7, 4, 1, look.mustache); // 口ひげ
  // メガネ：目のまわりに丸いふち（左右の四角の角を落とす）
  if (look.glasses) {
    const G = INK; // 街の 絵の メガネの ふちは 黒（白い ガラスが うく）
    for (const gx of [2, 6]) {
      R(gx + 1, y0 + 4, 2, 1, G);
      R(gx + 1, y0 + 7, 2, 1, G);
      R(gx, y0 + 5, 1, 2, G);
      R(gx + 3, y0 + 5, 1, 2, G);
    }
    R(1, y0 + 5, 1, 1, G); // つる
    R(10, y0 + 5, 1, 1, G);
  }
}

const CAM_STRAP = '#2a2a30';
const CAM_LENS = '#2a2a30';
export const PERSON_W = 14;
export const PERSON_H = 29;
const DY = 3; // 頭を大きくした分、体と足を下げる

// 街の姿（14×29、足元が下の真ん中）。step=true で片足を上げたコマ
// ねこじゃらしを持つ人は、絵のはばを 左右に 2ドットずつ ひろげる（まん中は かわらない）
const PAD = (look) => (look.teaser || look.sanshin ? 2 : 0); // 三線の さおも 体の 外へ 出る

// あさくさの 車夫さん：横から 見た 右むき（人力車と 同じ 向き）。両手を 前に 出して かじ棒の 横木を にぎる
// 絵の はば 20（足もとは まん中 x=10）。手は 足もとの 8ドット 前・地面から 9ドット（人力車の 横木の 高さ）
// stride：false＝足を そろえて 立つ（止まって いる とき）・true＝大きく ふみ出す。走る ときは 2つを かわりばんこ
export function makeShafuRun(look, stride) {
  const [c, ctx] = makeCanvas(20, PERSON_H);
  const R = (x0, x1, y, col) => { ctx.fillStyle = col; ctx.fillRect(x0, y, x1 - x0 + 1, 1); };
  const H = look.hair, S = look.skin, T = look.top, B = look.bottom, F = look.shoes, band = look.bandColor ?? WHITE;
  // 頭（まえの 絵と 同じ 高さ・同じ 大きさ。顔は 右、うしろ頭は 髪）
  R(8, 12, 3, H);
  R(7, 14, 4, H);
  R(6, 14, 5, band); R(4, 5, 5, band); R(4, 4, 6, band); // はちまき（うしろで むすんで はしが たれる）
  R(6, 10, 6, H); R(11, 14, 6, S);
  R(6, 9, 7, H); R(10, 15, 7, S);
  R(6, 8, 8, H); R(9, 15, 8, S);
  R(6, 7, 9, H); R(8, 16, 9, S); // はな
  R(7, 7, 10, H); R(8, 15, 10, S);
  R(9, 15, 11, S);
  R(10, 13, 12, S); // あご・首
  R(13, 13, 8, INK); R(13, 13, 9, INK); // 目（横顔は 1つ）
  R(12, 12, 10, CHEEK);
  R(14, 15, 11, MOUTH);
  // 体（はっぴ）
  for (let y = 13; y <= 20; y++) R(8, 12, y, T);
  // うで：そでから 前へ ななめに 下がり、手は 横木の 高さ
  R(10, 12, 14, T); R(10, 12, 15, T);
  R(12, 14, 16, S); R(14, 15, 17, S); R(15, 16, 18, S);
  // 足（黒い ももひき）と 足袋
  if (!stride) {
    for (let y = 21; y <= 26; y++) R(8, 11, y, B);
    R(8, 13, 27, F);
  } else {
    R(8, 12, 21, B);
    R(7, 9, 22, B); R(11, 13, 22, B);
    R(6, 8, 23, B); R(12, 14, 23, B);
    R(5, 7, 24, B); R(13, 14, 24, B);
    R(4, 6, 25, B); R(13, 15, 25, B);
    R(2, 5, 26, F); R(14, 15, 26, B);
    R(14, 17, 27, F);
    // 走る ときは 前へ かたむく（頭を 2ドット・むねを 1ドット 前へ）
    for (const [y0, y1, dx] of [[3, 12, 2], [13, 16, 1]]) {
      const im = ctx.getImageData(0, y0, 20 - dx, y1 - y0 + 1);
      ctx.clearRect(0, y0, 20, y1 - y0 + 1);
      ctx.putImageData(im, dx, y0);
    }
  }
  outline(c, ctx);
  // 手前の かじ棒（体の 前を 通る。人力車の 絵の かじ棒と 同じ 高さで つながる）と 横木。手は その 上から にぎる
  ctx.fillStyle = SHAFT;
  for (let x = 0; x <= 15; x++) ctx.fillRect(x, 10 + Math.floor((x + 7) / 3), 1, 2);
  ctx.fillRect(16, 16, 2, 4);
  ctx.fillStyle = S;
  ctx.fillRect(16, 17, 2, 2);
  return c;
}

// pose：'wipe'（向かって 右の 手を 上げて、白い タオルで おでこの あせを ふく。あさくさの 車夫さんが 休む コマ）
//       'photo'（両手で カメラを 顔の 前に かまえる。あさくさの 観光客）
// メイド服の 街の 絵（体の 行 top から。12列）
const MAID_TOWN = {
  bib: [
    '..DWWRRWWD..',
    '..WDDRRDDW..',
    '..DDWWWWDD..',
    '..DDWWWWDD..',
    '..DDDWWDDD..',
    '..DDDDDDDD..',
    '..DDWWWWDD..',
    '..DWWWWWWD..',
    '.DDWWWWWWDD.',
    'DDDWDWWDWDDD',
    '.PPPPPPPPPP.',
  ],
};

// コスプレ・メイドの 服（街の 立ち姿と しゃがむ 絵で 同じ）。top〜bot は 体の 行
function drawCostume(R, look, top, bot) {
  if (look.maidApron) {
    // メイド服（2026-12-22 つくりなおし）：白い 丸えりと むなもとの リボン・エプロンの かたひもは かたに フリルの 羽・
    // まるい むねあて（えりの すぐ 下）・こしから まえかけ（すそは まるく）。服の 色が まわりに ちゃんと 見える。
    // D 服  W エプロン・えり  R リボン  S 肌  P ペチコートの レース
    const G = MAID_TOWN.bib;
    const pal = { D: look.top, W: look.maidApron, R: look.ribbon ?? look.top, S: look.skin, P: look.flare ?? look.maidApron };
    G.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && (top + j < bot + 3)) R(i, top + j, 1, 1, pal[ch]); }));
  }
  if (look.armor) {
    // 銀の よろい：かたあて（あかるい 銀）・むねの 板の さかい・こしの ベルト・ひざあて
    const L = shade(look.top, 0.25), D = shade(look.top, -0.25);
    R(1, top, 3, 2, L); R(8, top, 3, 2, L);
    R(5, top + 2, 2, 3, L); // むねの もりあがり
    R(2, top + 5, 8, 1, D);
    R(2, bot - 1, 8, 1, look.armor); // ベルト
    R(5, bot - 1, 2, 1, '#e8c040');
  }
}

export function makePerson(look, step = false, pose = null) {
  if (look.sprite === 'sakuya') return makeSakuya(step); // コノハナノサクヤヒメ：ドット絵を 1まいずつ（art/fuji.js。2コマめは まばたき）
  const [c, ctx] = makeCanvas(PERSON_W + PAD(look) * 2, PERSON_H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1 + PAD(look), y + 1, w, h); };
  const R = (x, y, w, h, col) => R0(x, y + DY, w, h, col); // 体と足
  const lift = step ? 1 : 0;

  // 足
  if (look.child) {
    R(3, 19, 6, 2, look.bottom); // 半ズボン
    R(3, 21, 2, 1 - lift, look.legs);
    R(7, 21, 2, 1, look.legs);
    R(3, 22 - lift, 2, 1, look.socks);
    R(7, 22, 2, 1, look.socks);
    R(2, 23 - lift, 4, 1, look.shoes);
    R(6, 23, 4, 1, look.shoes);
  } else if (look.garment === 'kimono') {
    // きもの：足首までの まっすぐな すそ（すぼまる）。前の 合わせの 線は 向かって左に。下は 白い たびと ぞうり
    R(3, 17, 6, 5, look.top);
    R(4, 17, 1, 5, shade(look.top, KIMONO_SEAM.shade));
    R(7, 18, 1, 1, look.kimono); R(4, 20, 1, 1, look.kimono); // がら（花）
    R(4, 22 - lift, 2, 1, look.legs);
    R(6, 22, 2, 1, look.legs);
    R(3, 23 - lift, 3, 1, look.shoes);
    R(6, 23, 3, 1, look.shoes);
  } else if (look.garment === 'skirt') {
    if (look.tightSkirt) R(3, 15, 6, 5, look.skirt); // タイトスカート（すそが ひろがらない）
    else if (look.flare) { R(2, 15, 8, 1, look.skirt); R(1, 16, 10, 2, look.skirt); R(0, 18, 12, 1, look.skirt); R(1, 19, 10, 1, look.flare); } // パニエで 大きく ひろがる 短い スカート（すそは かたより 広い）。すそに ペチコートの レース（メイド・まほう少女）
    else R(2, 15, 8, 5, look.skirt);
    const ly = sailorLong(look) ? 21 : 20; // セーラー服は スカートが 長い ぶん 足が 短く 見える
    R(3, ly, 2, 23 - ly - lift, look.legs);
    R(7, ly, 2, 23 - ly, look.legs);
    if (look.socks) { R(3, 22 - lift, 2, 1, look.socks); R(7, 22, 2, 1, look.socks); }
    if (look.flare) { R(3, ly, 2, 1, look.skin); R(7, ly, 2, 1, look.skin); } // ニーハイの 上に 肌が 少し 見える
    // パンプス（つま先の 細い くつ）は 3ドット
    if (look.doll && look.pumps) {
      // マネキン：つま先を 外へ 1ドット ずらして、左右の くつの あいだに 支えの 棒を 通す
      R(2, 23, 3, 1, look.shoes);
      R(7, 23, 3, 1, look.shoes);
    } else {
      R(look.pumps ? 3 : 2, 23 - lift, look.pumps ? 3 : 4, 1, look.shoes);
      R(6, 23, look.pumps ? 3 : 4, 1, look.shoes);
    }
  } else if (look.shorts) {
    // 半ズボン（大人）：ひざの 上まで。下は 肌の 足（2本に わける）と サンダル
    R(3, 17, 3, 2, look.bottom);
    R(6, 17, 3, 2, shade(look.bottom, -0.15));
    R(3, 19, 2, 4 - lift, look.skin);
    R(7, 19, 2, 4, look.skin);
    R(2, 23 - lift, 4, 1, look.shoes);
    R(6, 23, 4, 1, look.shoes);
  } else {
    R(3, 17, 3, 6 - lift, look.bottom);
    R(6, 17, 3, 6, shade(look.bottom, -0.15));
    if (look.boots) {
      R(3, 19, 3, 4 - lift, look.shoes);
      R(6, 19, 3, 4, look.shoes);
    }
    R(2, 23 - lift, 4, 1, look.shoes);
    R(6, 23, 4, 1, look.shoes);
  }

  // マネキンの 台座：足の 下に まるい 台と 支えの 棒
  if (look.doll) {
    R(1, 24, 10, 1, MANNEQUIN_STAND);
    // 支えの 棒：スカートの 人は 足の あいだに 見える（ズボンの 人は 足の うしろで 見えない）
    if (look.garment === 'skirt') R(5, 20, 2, 4, MANNEQUIN_STAND);
  }

  // 体
  const top = look.child ? 15 : 9; // 子どもは体が短くて、背が低い
  const bot = look.child ? 19 : 17;
  if (look.cape) {
    // マント：かたから せなかに たれて、うでの 外がわに ひざの 下まで 見える（うらは capeIn）
    R(0, top + 1, 1, 22 - top - 1, look.cape); R(11, top + 1, 1, 22 - top - 1, look.cape);
    if (look.capeIn) { R(0, top + 3, 1, 22 - top - 3, look.capeIn); R(11, top + 3, 1, 22 - top - 3, look.capeIn); }
  }
  R(2, top, 8, bot - top, look.top);
  if (look.maidApron && !look.child) { ctx.clearRect(2 + 1 + PAD(look), top + 4 + DY + 1, 1, 2); ctx.clearRect(9 + 1 + PAD(look), top + 4 + DY + 1, 1, 2); } // メイド服：こしを 細く
  const armEnd = look.dog ? top + 6 : bot - 1; // 犬を だっこ：腕は ひじで 内がわへ まがる（手は 下に たれない）
  R(1, top + 1, 1, armEnd - top - 1, look.top);
  const up = pose === 'wipe' || pose === 'photo'; // 向かって 右の うでを 上げる
  const upL = pose === 'photo'; // 左の うでも 上げる
  if (upL) look = { ...look, photo: true };
  if (!up) R(10, top + 1, 1, armEnd - top - 1, look.top);
  if (!look.dog) { if (!upL) R(1, bot - 1, 1, 1, look.skin); if (!up) R(10, bot - 1, 1, 1, look.skin); }
  if (look.puff) {
    // パフスリーブ：かたの そでが ふくらんで 外へ。その 下に そで口（puff の 色）と 肌の うで
    R(0, top + 1, 1, 2, look.top); R(11, top + 1, 1, 2, look.top);
    R(1, top + 3, 1, 1, look.puff); R(10, top + 3, 1, 1, look.puff);
    R(1, top + 4, 1, bot - top - 4, look.skin); R(10, top + 4, 1, bot - top - 4, look.skin);
  }
  if (sailorLong(look)) R(2, 16, 8, 5, look.skirt); // セーラー服：上の 服は 腰まで、スカートは ひざの 下まで
  if (shortSleeve(look)) { if (!upL) R(1, top + 3, 1, bot - top - 4, look.skin); if (!up) R(10, top + 3, 1, bot - top - 4, look.skin); } // 半そで
  if (look.garment === 'kimono') { R(0, top + 3, 1, 4, look.top); R(11, top + 3, 1, 4, look.top); } // たもと（そでが 下に たれる）
  if (look.tie) {
    R(4, top, 1, 1, WHITE);
    R(7, top, 1, 1, WHITE);
    R(5, top, 2, 5, look.tie);
  }
  if (look.garment === 'apron' || look.garment === 'longApron') {
    const end = APRON_LEN[apronLen(look)].town ?? bot + 1;
    R(3, top + 2, 6, end - top - 2, look.apron);
  }
  drawCostume(R, look, top, bot);
  if (look.armor) { const L = shade(look.top, 0.25); R(3, 19, 3, 1, L); R(6, 19, 3, 1, L); } // よろいの ひざあて
  if (look.wand) {
    // まほうの ステッキ：向かって 右の 手で 持つ。先に 星
    R(11, 8, 1, 9, look.wandStick ?? '#f6f2ea');
    R(10, 6, 3, 1, look.wand); R(11, 5, 1, 3, look.wand);
  }
  if (look.cane) R(11, 15, 1, 9, look.cane);
  if (look.poles) { R(11, 13, 1, 11, look.poles); R(0, 13, 1, 11, look.poles); } // スキーの ストック（両手に 1本ずつ）
  if (look.shovel) {
    // ゆきかきの スコップ：向かって 右の 手で 持って、先は 足もとの 雪に
    R(11, 12, 1, 9, look.shovelHandle ?? '#8a5a32');
    R(10, 12, 3, 1, look.shovelHandle ?? '#8a5a32');
    R(11, 21, 2, 3, look.shovel);
  }
  if (look.longCoat) R(2, bot, 8, 3, look.top); // 冬の 長い コート（ひざの 上まで）
  if (look.muffler) { R(2, top, 8, 1, look.muffler); R(7, top + 1, 2, 4, look.muffler); } // マフラー（首に まいて、片方の はしを 1本 前に たらす）
  drawDeco(R, look, top, bot);
  drawWinter(R, look, top, bot);

  // 頭（首が体のいちばん上に付く）
  drawHead(R0, look, top + DY - 10);
  if (pose === 'wipe') {
    // 右の うでを 上げる：かたから 外へ 出て、ひじから 先が 頭の 横を 上へ。手の 白い タオルが おでこに
    R(10, top, 2, 2, look.top);
    R(11, top - 5, 1, 5, look.skin);
    R(8, top - 7, 4, 2, WHITE);
  }
  if (pose === 'photo') {
    // 両うでを 上げて、顔の 前で カメラを かまえる（カメラが 目を かくす。レンズは まん中）
    R(1, top, 1, 2, look.top); R(10, top, 1, 2, look.top);
    R(1, top - 4, 1, 4, look.skin); R(10, top - 4, 1, 4, look.skin);
    R(2, top - 5, 8, 3, look.camera);
    R(5, top - 5, 2, 2, '#6a7a9a'); // レンズ
    R(2, top - 5, 1, 2, look.skin); R(9, top - 5, 1, 2, look.skin); // 手
  }
  if (look.sanshin) {
    // 三線（さんしん）：胴（へびの 皮の 白）を 向かって 左の こしに、さおは 右上へ ななめに 長く（かたの 上まで）
    const D = '#2a1d17';
    R(0, bot - 4, 4, 4, D); R(1, bot - 3, 2, 2, look.sanshin);
    for (let i = 0; i < 5; i++) R(4 + 2 * i, bot - 4 - i, 2, 1, D); // さおは ゆるい ななめ（体の 外まで 出る）
    R(13, bot - 10, 1, 2, D); // 先の まがった ところ
  }

  outline(c, ctx);
  if (look.teaser) drawTeaser(ctx, look, top, bot, PAD(look));
  return c;
}

// 冬の したく（街の 立ち姿）
//   quilt：もこもこの スキーウェア（よこに ぬい目の 線）  gloves：手ぶくろの 色
//   tanzen：ゆかたの 上に はおる たんぜん（わた入れ）の 色。tanzenCollar：その えり  towel：向かって 右の 手に さげる タオルの 色
export const TANZEN_COLLAR = '#2a2a30';
function drawWinter(R, look, top, bot) {
  if (look.quilt) for (let y = top + 2; y < bot - 1; y += 3) { const Q = shade(look.top, -0.12); R(2, y, 8, 1, Q); R(1, y, 1, 1, Q); R(10, y, 1, 1, Q); }
  if (look.tanzen) {
    const T = look.tanzen, C = look.tanzenCollar ?? TANZEN_COLLAR;
    R(1, top + 1, 1, bot - top - 2, T); R(10, top + 1, 1, bot - top - 2, T); // そで
    R(0, top + 3, 1, 4, T); R(11, top + 3, 1, 4, T); // たもと
    R(2, top, 2, bot - top + 2, T); R(8, top, 2, bot - top + 2, T);
    R(4, top, 1, bot - top + 2, C); R(7, top, 1, bot - top + 2, C); // 前を あけて えり 2本（あいだに ゆかたと おび）
  }
  if (look.gloves) { R(1, bot - 1, 1, 1, look.gloves); R(10, bot - 1, 1, 1, look.gloves); }
  if (look.towel) R(10, bot, 1, 3, look.towel);
  if (look.ukiwa) {
    // うきわ（こしに はめる）：体より 左右に 1ドット 大きい 輪。白い しま
    const U = look.ukiwa;
    R(0, bot - 2, 12, 2, U);
    for (const x of [2, 6, 10]) R(x, bot - 2, 1, 2, WHITE);
  }
  if (look.leopard) {
    // ひょうがら（あめちゃんの おばちゃん）：上の 服に こい 色の 点を ちらす
    for (const [x, dy] of [[3, 1], [7, 1], [2, 3], [5, 3], [9, 3], [4, 5], [8, 5], [1, 5], [10, 2], [6, 7], [2, 7], [9, 7]]) if (top + dy < bot) R(x, top + dy, 1, 1, look.leopard);
  }
}

// 大きい人（おやおやおやぶん）：ドットの 大きさは ほかの 人と 同じ。頭は 同じ 形で、体（はば・高さ）と 足を 大きく。
// bodyW・bodyH は 上着の はばと 高さ、legH は 足の 長さ（ふつうの 人は 8・8・6）。hat：'fedora'（白い 中おれ帽）
// はばより 背を 大きく（はばを ひろげると ただ 太って 見える）。bodyW は 左右 そろえるので 偶数
export const BIG_PERSON = { bodyW: 14, bodyH: 15, legH: 12, hat: null, buttons: false }; // おやぶん（背 38ドット・ふつうの 1.5倍）
export const BIG_KOBUN = { bodyW: 10, bodyH: 12, legH: 10, hat: null, buttons: false }; // こぶこぶこぶん（背 33ドット・1.3倍）
export function makeBigPerson(look, step = false, size = BIG_PERSON) {
  const { bodyW, bodyH, legH } = size;
  const W = bodyW + 6; // 両うで 1ずつ ＋ ステッキの ぶん
  const H = 12 + bodyH + legH + 1 + 2;
  const [c, ctx] = makeCanvas(W, H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w, h); };
  const cx = Math.floor((W - 2) / 2); // まん中（R0 の x）
  const bx = cx - bodyW / 2; // 上着の 左はし
  const top = 12, bot = top + bodyH;
  const lift = step ? 1 : 0;
  // 足（太い ズボン。右は 少し こく）と くつ
  const lw = Math.floor(bodyW / 2) - 1;
  R0(cx - lw, bot, lw, legH - lift, look.bottom);
  R0(cx, bot, lw, legH, shade(look.bottom, -0.12));
  R0(cx - lw - 1, bot + legH - lift, lw + 1, 1, look.shoes);
  R0(cx, bot + legH, lw + 1, 1, look.shoes);
  // 上着（肩は 1ドット まるく、おなかは 前に 出る）
  R0(bx + 1, top, bodyW - 2, 1, look.top);
  R0(bx, top + 1, bodyW, bodyH - 1, look.top);
  R0(bx, bot - 1, bodyW, 1, shade(look.top, -0.12)); // 上着の すそ
  // うで（体の 横に たらす）と 手
  R0(bx - 1, top + 1, 1, bodyH - 2, look.top);
  R0(bx + bodyW, top + 1, 1, bodyH - 2, look.top);
  R0(bx - 1, bot - 1, 1, 2, look.skin);
  R0(bx + bodyW, bot - 1, 1, 2, look.skin);
  // えり（白い シャツの V と、上着の えりの 線）・ネクタイ
  const L = shade(look.top, -0.18);
  R0(cx - 2, top, 4, 1, WHITE); R0(cx - 1, top + 1, 2, 2, WHITE);
  for (let i = 0; i < 4; i++) { R0(cx - 3 + (i >> 1), top + i, 1, 1, L); R0(cx + 2 - (i >> 1), top + i, 1, 1, L); }
  if (look.tie) { R0(cx - 1, top, 2, 1, look.tie); R0(cx - 1, top + 1, 2, Math.min(7, bodyH - 3), look.tie); R0(cx - 1, top + 1, 1, 1, shade(look.tie, -0.25)); }
  if (size.buttons) { R0(cx + 2, top + 6, 1, 1, L); R0(cx + 2, top + 8, 1, 1, L); } // ボタン
  // ステッキ（向かって 右の 手から 地面まで）
  if (look.cane) { R0(bx + bodyW + 1, bot - 1, 1, legH + 2, look.cane); R0(bx + bodyW, bot - 2, 2, 1, look.cane); }
  // 頭（ふつうの 人と 同じ 形。はば 12）
  drawHead((x, y, w, h, col) => R0(x + cx - 6, y, w, h, col), look, 2);
  if (size.hat === 'fedora') {
    const hc = shade(look.top, 0.02), band = look.tie ?? INK;
    R0(cx - 4, 0, 8, 3, hc); R0(cx - 4, 2, 8, 1, band); R0(cx - 7, 3, 14, 1, hc);
  }
  outline(c, ctx);
  return c;
}

// 大きい人の しゃがみ（こぶこぶこぶんが メロメロで すわりこむ）：胴は 立ち姿と 同じ 長さ。ひざを 左右に ひらいて、両手は ひざの 上
export function makeBigCrouch(look, size = BIG_PERSON) {
  const { bodyW, bodyH, legH } = size;
  const W = bodyW + 8; // ひらいた ひざと くつの ぶん ひろく
  const fh = Math.ceil(legH / 2) + 1; // たたんだ 足の 高さ（くつを のぞく）
  const H = 12 + bodyH + fh + 1 + 2;
  const [c, ctx] = makeCanvas(W, H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w, h); };
  const cx = Math.floor((W - 2) / 2);
  const bx = cx - bodyW / 2;
  const top = 12, bot = top + bodyH;
  const lw = Math.floor(bodyW / 2) - 1;
  const dark = shade(look.bottom, -0.12);
  // もも（よこへ ひらく）・すね（外がわで たて）・くつ
  R0(bx - 1, bot, lw + 1, 2, look.bottom);
  R0(bx + bodyW - lw, bot, lw + 1, 2, dark);
  R0(bx - 1, bot + 2, 4, fh - 2, look.bottom);
  R0(bx + bodyW - 3, bot + 2, 4, fh - 2, dark);
  R0(bx - 2, bot + fh, 5, 1, look.shoes);
  R0(bx + bodyW - 3, bot + fh, 5, 1, look.shoes);
  // 上着
  R0(bx + 1, top, bodyW - 2, 1, look.top);
  R0(bx, top + 1, bodyW, bodyH - 1, look.top);
  R0(bx, bot - 1, bodyW, 1, shade(look.top, -0.12));
  // うでは ひざの 上へ（手は ひざ）
  R0(bx - 1, top + 1, 1, bodyH - 1, look.top);
  R0(bx + bodyW, top + 1, 1, bodyH - 1, look.top);
  R0(bx - 1, bot, 1, 1, look.skin);
  R0(bx + bodyW, bot, 1, 1, look.skin);
  // えり・ネクタイ（立ち姿と 同じ）
  const L = shade(look.top, -0.18);
  R0(cx - 2, top, 4, 1, WHITE); R0(cx - 1, top + 1, 2, 2, WHITE);
  for (let i = 0; i < 4; i++) { R0(cx - 3 + (i >> 1), top + i, 1, 1, L); R0(cx + 2 - (i >> 1), top + i, 1, 1, L); }
  if (look.tie) { R0(cx - 1, top, 2, 1, look.tie); R0(cx - 1, top + 1, 2, Math.min(7, bodyH - 3), look.tie); R0(cx - 1, top + 1, 1, 1, shade(look.tie, -0.25)); }
  drawHead((x, y, w, h, col) => R0(x + cx - 6, y, w, h, col), look, 2);
  outline(c, ctx);
  return c;
}

// しゃがんだ姿（なでなで用。14×29、足元が下の真ん中）。向かって左の腕は、のばした腕を別に描くので無し。
// 返す canvas の shoulderY に、肩の高さ（ドット）を入れておく
export const isFemale = (look) => !look.child && !look.male && (look.garment === 'skirt' || look.garment === 'kimono' || !!look.longHair || !!look.ponytail || !!look.bun || !!look.twinTails);

// style：'wide'（ひざを左右にひらく。男の人・子ども）| 'together'（ひざをそろえて まっすぐ）| 'side'（ひざをそろえて 横へ流す）
//        なければ 女の人は together、ほかは wide
// arms：'knee'（両手を ひざの 上）| 'pet'（向かって右の 腕を のばして となりの てらまるの 頭を なでる。絵の はばを 左右 2ドット ひろげる）| なし（前の 形）
const CUP_WATER = '#8cc8ec';
export const MANNEQUIN_STAND = '#8e8e98'; // マネキンの 台座
const CARE_KIT = '#fbf8f0'; // 看病の 救急箱
// arms：'pet'（右手を のばして なでる）| 'knee'（両手 ひざ）| 'cup'（右手で 紙コップを 床に おく）| 'care'（看病：手を そろえ、ひざの 前に 救急箱）
export function makeCrouch(look, style, arms) {
  const pad = Math.max(PAD(look), arms === 'pet' ? 2 : arms === 'cup' ? 3 : 0);
  const [c, ctx] = makeCanvas(PERSON_W + pad * 2, PERSON_H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1 + pad, y + 1, w, h); };
  const R = (x, y, w, h, col) => R0(x, y + DY, w, h, col);
  const child = !!look.child;
  // 立ち姿と 同じ 比（2026-12-13）：胴は 立ち姿と 同じ 長さ（大人 8段）。足は たたんで 足もとまで 4段（くつ 1段を ふくむ）
  const top = child ? 15 : 11;
  const bot = child ? 19 : 19;
  if (look.garment === 'kimono') look = { ...look, garment: 'skirt', skirt: look.top, legs: look.top, socks: look.legs }; // きもの：すそが 足首まで おおう（すねも きもの）。足首は たび
  style = style ?? (isFemale(look) ? 'together' : 'wide');
  const skirt = look.garment === 'skirt';
  const legCol = skirt ? look.legs : look.bottom;
  const legDark = skirt ? look.legs : shade(look.bottom, -0.15);

  if (style === 'together') {
    // ひざをそろえて まっすぐ しゃがむ（ひざ・すねが まん中で くっつく）
    // 肌の足は 1ドット あけて、ふちの線で 2本に 見せる（くっつけると 1本に 見える）
    const gap = skirt ? 1 : 0;
    if (skirt) {
      R(2, bot - 1, 8, 3, look.skirt);
    } else {
      R(3, bot, 3, 2, legCol);
      R(6, bot, 3, 2, legDark);
    }
    R(4 - gap, bot + 2, 2, 2, legCol);
    R(6 + gap, bot + 2, 2, 2, legDark);
    if (look.socks) { R(4 - gap, 22, 2, 1, look.socks); R(6 + gap, 22, 2, 1, look.socks); }
    R(3 - gap, 23, 3, 1, look.shoes);
    R(6 + gap, 23, 3, 1, look.shoes);
  } else if (style === 'side') {
    // ひざをそろえて 横（向かって右）へ流す。足先は 左にそろえる
    if (skirt) {
      R(2, bot - 1, 8, 2, look.skirt);
      R(5, bot + 1, 6, 1, look.skirt);
      R(6, bot + 2, 4, 1, legCol);
      R(4, bot + 3, 4, 1, legCol);
    } else {
      R(3, bot, 7, 2, legCol);
      R(5, bot + 2, 5, 1, legDark);
      R(4, bot + 3, 4, 1, legCol);
    }
    if (look.socks) R(4, 22, 4, 1, look.socks);
    R(2, 23, 7, 1, look.shoes);
  } else {
    // 足：ひざを左右に開いてしゃがむ
    if (skirt) {
      R(1, bot - 1, 10, 3, look.skirt);
      R(2, bot + 2, 2, 2, look.legs);
      R(8, bot + 2, 2, 2, look.legs);
    } else {
      const thigh = child ? look.legs : look.bottom;
      if (child) {
        R(2, bot - 1, 8, 2, look.bottom); // 半ズボン
      }
      R(1, bot, 4, 1, child ? look.bottom : thigh);
      R(7, bot, 4, 1, child ? look.bottom : shade(thigh, -0.15));
      R(1, bot + 1, 3, 3, thigh);
      R(8, bot + 1, 3, 3, child ? thigh : shade(thigh, -0.15));
      if (look.socks) { R(1, 22, 3, 1, look.socks); R(8, 22, 3, 1, look.socks); }
      if (look.boots) { R(1, 20, 3, 3, look.shoes); R(8, 20, 3, 3, look.shoes); }
    }
    R(0, 23, 4, 1, look.shoes);
    R(8, 23, 4, 1, look.shoes);
  }

  // 体（立ち姿と 同じ 長さ）
  if (look.cape) {
    // マント：せなかから うでの 外がわに たれて、床まで（うら地）
    R(0, top + 1, 1, 23 - top - 1, look.cape); R(11, top + 1, 1, 23 - top - 1, look.cape);
    if (look.capeIn) { R(0, top + 3, 1, 23 - top - 3, look.capeIn); R(11, top + 3, 1, 23 - top - 3, look.capeIn); }
  }
  R(2, top, 8, bot - top, look.top);
  const sleeve = (x, y0, y1) => { R(x, y0, 1, y1 - y0, look.top); if (shortSleeve(look)) R(x, y0 + 2, 1, Math.max(0, y1 - y0 - 2), look.skin); };
  if (arms === 'pet') {
    // 向かって右の 腕：肩から のばして、となりの てらまるの 頭に 手を のせる
    // （街の てらまるは 頭が 人の 顔の 高さに ある。腕は 肩から 少し 上へ のばす）
    R(10, top + 1, 1, 2, look.top);
    R(11, top, 1, 2, shortSleeve(look) ? look.skin : look.top);
    R(12, top - 2, 2, 2, look.skin); // 手（てらまるの 頭の 上）
  } else if (arms === 'cup') {
    // 向かって右の 腕を 下へ のばして、水の 入った 紙コップを 足もとの 床に おく（ウォーターサーバーを 売る 人）
    R(10, top + 1, 1, 3, look.top);
    R(11, top + 3, 1, 4, shortSleeve(look) ? look.skin : look.top);
    R(11, top + 7, 2, 2, look.skin); // 手
    R(12, bot + 1, 3, 1, CUP_WATER); // 紙コップ（上から 水が 見える）
    R(12, bot + 2, 3, 2, WHITE);
  } else if (arms === 'care') {
    // 看病（あんないの おねえさん）：両うでを ひじで 内がわへ まげて、手を ひざの 前に。足もとに 救急箱
    R(10, top + 1, 1, 5, look.top); R(1, top + 1, 1, 5, look.top);
    R(2, top + 5, 1, 2, look.top); R(9, top + 5, 1, 2, look.top);
  } else {
    sleeve(10, top + 1, bot); // 右腕は ひざの 上
    R(10, bot, 1, 1, look.skin);
  }
  if (arms === 'pet' || arms === 'knee' || arms === 'cup') {
    sleeve(1, top + 1, bot); // 左腕も ひざの 上
    R(1, bot, 1, 1, look.skin);
  }
  if (look.tie) {
    R(4, top, 1, 1, WHITE);
    R(7, top, 1, 1, WHITE);
    R(5, top, 2, Math.min(5, bot - top), look.tie);
  }
  if (look.garment === 'apron' || look.garment === 'longApron') R(3, top + 2, 6, bot - top, look.apron);
  if (look.puff) { R(0, top + 1, 1, 2, look.top); if (arms !== 'pet') R(11, top + 1, 1, 2, look.top); } // パフスリーブ
  drawCostume(R, look, top, bot);
  if (look.cane) R(12, 14, 1, 10, look.cane);
  drawDeco(R, look, top, bot);
  if (arms === 'care') {
    // 看病の 手と もちもの（服の かざりより 上に）
    R(2, bot, 8, 5, CARE_KIT); // ひざの 前に 救急箱（白に 赤い 十字）
    R(5, bot + 1, 2, 3, '#d84848'); R(4, bot + 2, 4, 1, '#d84848');
    R(3, bot - 1, 2, 1, look.skin); R(7, bot - 1, 2, 1, look.skin); // 手は ひざの 前で そろえて 見まもる
  }

  // 頭（にっこり口をあけて笑う）
  drawHead(R0, look, top + DY - 10, 'happy');

  outline(c, ctx);
  if (look.teaser) drawTeaser(ctx, look, top, bot, pad);
  c.shoulderY = top + DY + 2;
  return c;
}

// ---- てらまりんぐ画面（2倍） ----

export const E = (v) => Math.round(v / 2) * 2; // 2ドット単位にそろえる

export function box(ctx, x, y, w, h, col) {
  ctx.fillStyle = INK;
  ctx.fillRect(E(x) - 2, E(y) - 2, E(w) + 4, E(h) + 4);
  ctx.fillStyle = col;
  ctx.fillRect(E(x), E(y), E(w), E(h));
}

// 足の太さ（2ドット単位）。skin：肌・タイツの足（スカート・子ども）  pants：ズボン。くつは 16
// 前は skin 8・pants 12 で、細すぎた。12・14 の 案より もっと 太い 14・16 に
export const LEG_W = { skin: 14, pants: 16 };

// 1本の足（x, y は地面に着いている点。lift は持ち上がっている高さ）
export function drawLeg(ctx, look, leg, x, y, lift, topY) {
  // posts：ねこが あいだを 通れない 足を 1つの 輪に まとめたもの（[dx, dy]）。奥から 1本ずつ かく
  if (leg.posts) {
    // lift が 配列なら 1本ずつ（posts と 同じ じゅん）
    leg.posts.map((p, k) => [p, k]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[dx, dy], k]) => drawLeg(ctx, look, { ...leg, posts: null, x: (leg.x ?? 0) + dx, y: (leg.y ?? 0) + dy }, x + dx, y + dy, Array.isArray(lift) ? lift[k] : lift, topY));
    return;
  }
  if (look.lounger) { loungerLeg(ctx, look, leg, x, y); return; }
  if (leg.pair) {
    // 2本でひとまとまり（家族の1人の足）
    // lift が [左, 右] なら、1本ずつ上げる（子どもの足ぶみ）
    leg.pair.forEach((dx, i) => drawLeg(ctx, look, { ...leg, pair: null }, x + dx, y, Array.isArray(lift) ? lift[i] : lift, topY));
    return;
  }
  if (look.type) { drawAnimalLeg(ctx, look, leg, x, y, lift); return; }
  if (look.garment === 'sumo') { sumoLeg(ctx, look, x, y - lift, lift, Math.sign(leg.x ?? 0) || 1); return; }
  const fy = y - lift;
  if (lift > 0.5) {
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(E(x) - 8, E(y) - 2, 16, 4);
  }
  if (leg.suitcase) {
    // スーツケース（立てて置く）：上に のばした取っ手、下に車輪
    // 大きさは 現実に あわせる（足の 長さで はかる：地面から 服の すそ（約80cm）まで 約86 → 1cm 約1.1）：
    // 高さ 65cm・はば 40cm → 70×44。取っ手は 上へ のばして 手まで
    const sc = look.suitcase;
    const top = fy - 74;
    box(ctx, x - 10, topY, 2, top - topY, '#8a8a92');
    box(ctx, x + 8, topY, 2, top - topY, '#8a8a92');
    box(ctx, x - 22, top, 44, 70, sc);
    ctx.fillStyle = shade(sc, -0.22);
    for (const lx of [-10, 8]) ctx.fillRect(E(x + lx), E(top) + 6, 2, 58);
    box(ctx, x - 18, fy - 4, 6, 4, INK);
    box(ctx, x + 12, fy - 4, 6, 4, INK);
    return;
  }
  if (leg.cane) {
    box(ctx, x - 2, topY, 4, fy - topY - 4, look.cane ?? look.poles); // つえ（スキーの 人は ストック）
    box(ctx, x - 2, fy - 4, 4, 4, INK);
    return;
  }
  if (look.garment === 'kimono') {
    // きもの：白い たびと ぞうり（平らな 底＋はなお）。足首から 上は きものの すそに かくれる
    box(ctx, x - 6, topY, 12, fy - topY - 4, look.legs);
    box(ctx, x - 8, fy - 4, 16, 4, look.shoes);
    ctx.fillStyle = look.shoes;
    ctx.fillRect(E(x) - 2, E(fy) - 10, 2, 6); // はなお
    return;
  }
  const bare = look.garment === 'skirt' || look.child || look.shorts; // 半ズボンの 大人も すその 下は 肌の 足
  const legCol = look.shorts ? look.skin : bare ? look.legs : look.bottom;
  const legW = bare ? LEG_W.skin : LEG_W.pants;
  box(ctx, x - legW / 2, topY, legW, fy - topY - 6, legCol);
  ctx.fillStyle = shade(legCol, -0.18);
  ctx.fillRect(E(x - legW / 2) + legW - 2, E(topY), 2, E(fy - topY - 6));
  if (look.socks) {
    ctx.fillStyle = look.socks;
    ctx.fillRect(E(x - legW / 2), E(fy) - 12, legW, 6);
  }
  if (look.flare && bare && !look.child) {
    // 短い スカート：ニーハイの 上に 肌が 少し 見えて、くつ下の 口に リボンの 色（街の 絵と 同じ）
    ctx.fillStyle = look.skin;
    ctx.fillRect(E(x - legW / 2), E(topY), legW, 52);
    ctx.fillStyle = look.ribbon ?? look.top;
    ctx.fillRect(E(x - legW / 2), E(topY) + 52, legW, 4);
  }
  if (look.armor) {
    // よろいの ひざあて（街の 絵と 同じ 高さ：足の 上から 3分の1）
    const ky = topY + Math.round((fy - topY) / 3 / 2) * 2;
    box(ctx, x - legW / 2, ky, legW, 8, shade(look.top, 0.25));
  }
  if (look.boots) {
    box(ctx, x - 7, fy - 30, 14, 24, look.shoes);
    ctx.fillStyle = shade(look.shoes, 0.25);
    ctx.fillRect(E(x - 7) + 2, E(fy - 30) + 2, 2, 20);
  }
  if (look.pumps) {
    // パンプス：足の 甲が 見える 浅い くつ（はばも 細い）
    box(ctx, x - 6, fy - 6, 12, 6, look.shoes);
    ctx.fillStyle = shade(look.shoes, 0.3);
    ctx.fillRect(E(x - 6) + 2, E(fy - 6), 4, 2);
    return;
  }
  // 靴（つま先が手前）
  box(ctx, x - 8, fy - 8, 16, 8, look.shoes);
  ctx.fillStyle = shade(look.shoes, 0.3);
  ctx.fillRect(E(x - 8) + 2, E(fy - 8), 6, 2);
}

// 足の上にかぶさる服のすそ（体ごと動くので bx でずらす）
export function drawGarment(ctx, look, cx, bx, by = 0, ground = 112) {
  if (look.type) { drawAnimalBody(ctx, look, cx, bx, by, ground); return; }
  if (look.lounger) { loungerBody(ctx, look, cx + bx, ground + by); return; }
  if (look.garment === 'sumo') { sumoBody(ctx, look, cx + bx); return; }
  const x = cx + bx;
  if (look.cape) {
    // マント：せなかから うでの 外がわに たれて、ひざの 下まで（街の 絵と 同じ。見えるのは うら地）
    for (const sx of [-44, 34]) {
      box(ctx, x + sx, -4, 10, ground - 34, look.capeIn ?? look.cape);
      ctx.fillStyle = look.cape;
      ctx.fillRect(E(x + sx) + (sx < 0 ? 0 : 8), 0, 2, ground - 38);
    }
  }
  switch (look.garment) {
    case 'coat':
      box(ctx, x - 34, -4, 68, look.longCoat ? 58 : 30, look.top); // 冬の 長い コートは ひざの 上まで
      if (look.armor) {
        // 銀の よろい：こしの ベルト（金の バックル）。下の 板の さかい
        box(ctx, x - 34, 14, 68, 8, look.armor);
        ctx.fillStyle = '#e8c040';
        ctx.fillRect(E(x) - 6, 16, 12, 4);
        ctx.fillStyle = shade(look.top, -0.25);
        ctx.fillRect(E(x - 34), 4, 68, 2);
        break;
      }
      if (look.deity) for (const sx of [-28, -12, 4, 20]) box(ctx, x + sx, -4, 4, 20, '#3a2a24'); // 風神・雷神の 虎の 毛皮の こしまき（しま）
      if (look.aloha) {
        // アロハの がら（2ドットで 花と葉っぱ）
        const fl = (fx, fy) => {
          const X = E(x + fx);
          ctx.fillStyle = look.aloha.flower;
          for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillRect(X + dx, fy + dy, 2, 2);
          ctx.fillStyle = '#f0d040';
          ctx.fillRect(X, fy, 2, 2);
          ctx.fillStyle = look.aloha.leaf;
          ctx.fillRect(X + 4, fy + 2, 4, 2);
          ctx.fillRect(X + 4, fy + 4, 2, 2);
        };
        for (const [fx, fy] of [[-26, 2], [-8, 14], [10, 2], [24, 16], [-30, 18]]) fl(fx, fy);
        break;
      }
      if (look.catShirt) {
        // ねこの シャツ：まん中に ねこの顔 1匹（耳・顔・目と 鼻は 黒）
        const X = E(x) - 14;
        ctx.fillStyle = look.catShirt;
        ctx.fillRect(X, 0, 4, 4);
        ctx.fillRect(X + 24, 0, 4, 4);
        ctx.fillRect(X, 4, 28, 14);
        ctx.fillRect(X + 4, 18, 20, 4);
        // 目は 街の 小さい 絵と 同じ 黒い 点、鼻は ピンク
        ctx.fillStyle = INK;
        for (const ex of [X + 4, X + 20]) ctx.fillRect(ex, 8, 4, 4);
        ctx.fillStyle = '#f0a0b0';
        ctx.fillRect(X + 12, 14, 4, 2);
        break;
      }
      ctx.fillStyle = shade(look.top, -0.25);
      ctx.fillRect(E(x) - 2, 0, 2, 24);
      break;
    case 'kimono': {
      // きもの：足首までの まっすぐな すそ。前の 合わせの 線（向かって左）と 花の がら（街の 絵を 細かく したもの）
      const hem = ground - 18;
      box(ctx, x - 24, -4, 48, hem + 4, look.top);
      ctx.fillStyle = shade(look.top, KIMONO_SEAM.shade);
      if (!look.kodai) ctx.fillRect(E(x) - 18, 0, 2, hem - 2); // 前の 合わせ（古い 時代の 衣には ない）
      const fl = (fx, fy) => {
        const X = E(x + fx);
        ctx.fillStyle = look.kimono;
        for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillRect(X + dx, fy + dy, 2, 2);
        ctx.fillStyle = look.obi;
        ctx.fillRect(X, fy, 2, 2);
      };
      if (look.kodai) {
        // 古い 時代の 衣と 裳（サクヤヒメ）：白い 上着の すそ（左右）、まん中に 赤い ひもの はし 2本、すそに 色とりどりの たての しま
        const K = look.kodai;
        box(ctx, x - 24, -4, 12, 46, K.over); // 上の 時計に かくれない よう ひざの 上まで
        box(ctx, x + 12, -4, 12, 46, K.over);
        ctx.fillStyle = K.sash;
        ctx.fillRect(E(x) - 6, 0, 4, 54); ctx.fillRect(E(x) + 2, 0, 4, 48);
        const sw = 6;
        const order = [...K.stripes, ...[...K.stripes].reverse()]; // 左右 対称
        order.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(E(x) - 24 + i * sw, hem - 12, sw, 12); });
        break;
      }
      for (const [fx, fy] of [[-16, 8], [12, 22], [-12, 44], [14, 62], [-16, 78]]) if (fy < hem - 6) fl(fx, fy);
      if (look.tanzen) {
        // たんぜん（こしの 下まで）。前の あわせに えり
        box(ctx, x - 28, -4, 56, 34, look.tanzen);
        ctx.fillStyle = look.tanzenCollar ?? TANZEN_COLLAR;
        ctx.fillRect(E(x) - 4, 0, 2, 30); ctx.fillRect(E(x) + 2, 0, 2, 30);
      }
      break;
    }
    case 'happi': {
      // はっぴ：まっすぐな すそ。前は あいて 白い えり 2本、あいだに はらがけ（街の 絵を 細かくしただけ）
      box(ctx, x - 34, -4, 68, 30, look.top);
      ctx.fillStyle = look.happi;
      ctx.fillRect(E(x) - 12, 0, 4, 26);
      ctx.fillRect(E(x) + 8, 0, 4, 26);
      ctx.fillStyle = look.inner ?? HARAGAKE;
      ctx.fillRect(E(x) - 8, 0, 16, 26);
      break;
    }
    case 'apron':
      box(ctx, x - 32, -4, 64, 22, look.top);
      box(ctx, x - 26, -4, 52, APRON_LEN[apronLen(look)].ring + 4, look.apron);
      if (look.hanten) {
        ctx.fillStyle = look.hanten;
        for (const [fx, fy] of [[-28, 4], [24, 4], [-30, 14], [26, 14]]) ctx.fillRect(E(x) + fx, fy, 2, 2);
      }
      break;
    case 'longApron':
      box(ctx, x - 30, -4, 60, 18, look.top);
      box(ctx, x - 28, -4, 56, APRON_LEN[apronLen(look)].ring + 4, look.apron);
      ctx.fillStyle = shade(look.apron, 0.2);
      ctx.fillRect(E(x - 28) + 4, 0, 2, APRON_LEN[apronLen(look)].ring - 6);
      break;
    case 'skirt':
      if (look.tightSkirt) {
        // タイトスカート：はばは 腰と 同じで、ひだは ない。うしろに 切れこみ（スリット）
        box(ctx, x - 26, -4, 52, 42, look.skirt);
        ctx.fillStyle = shade(look.skirt, -0.2);
        ctx.fillRect(E(x) - 1, 26, 2, 12);
        break;
      }
      if (look.flare) {
        // ふわっと ひろがる 短い スカート（メイド・まほう少女）：すそから ペチコートの フリル
        box(ctx, x - 42, -4, 84, 40, look.skirt);
        ctx.fillStyle = look.flare;
        ctx.fillRect(E(x - 42), 28, 84, 6);
        for (let i = 0; i < 7; i++) ctx.fillRect(E(x - 42) + i * 12, 34, 8, 4);
        if (look.maidApron) {
          // メイドの エプロンの まえかけ（すそは フリルの でこぼこ）
          for (const fx of [-16, -4, 8]) box(ctx, x + fx, 18, 8, 10, look.maidApron);
          box(ctx, x - 16, -4, 32, 24, look.maidApron);
          ctx.fillStyle = look.maidApron;
          ctx.fillRect(E(x - 16), 18, 32, 4);
        }
        break;
      }
      {
        const h = sailorLong(look) ? 64 : 42; // セーラー服は ひざの 下まで
        box(ctx, x - 34, -4, 68, h, look.skirt); // まん中（x）に そろえる
        ctx.fillStyle = shade(look.skirt, -0.2);
        for (let i = -2; i <= 2; i++) ctx.fillRect(E(x + i * 12) - 1, 6, 2, h - 12);
      }
      break;
    case 'shorts':
      box(ctx, x - 22, -4, 44, 26, look.bottom);
      ctx.fillStyle = shade(look.bottom, -0.25);
      ctx.fillRect(E(x) - 2, 8, 2, 14);
      break;
    default:
      break;
  }
}

// 街で 人が引いている スーツケース。てらまりんぐ（近く）と 同じ 縮尺：服の すそ（約80cm）を ものさしに する。
// 街の 人は すそが 地面から 約7ドット → 本体 高さ 65cm・はば 40cm は 6×5ドット。
// 持ち手（灰色）は 本体の 上に 2ドット のばして、手（足元から 8ドット上）が 持ち手の 棒に とどく。下の真ん中が 足元。canvas.grip に 持ち手の 左右の 列
export function makeSuitcase(col) {
  const [c, ctx] = makeCanvas(7, 12);
  const R = (x, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + 1, y + 1, w, h); };
  R(1, 0, 3, 1, '#8a8a92'); // 持ち手（2ドット のばす）
  R(1, 1, 1, 2, '#8a8a92');
  R(3, 1, 1, 2, '#8a8a92');
  R(0, 3, 5, 6, col);
  R(2, 4, 1, 4, shade(col, -0.22));
  outline(c, ctx);
  ctx.fillStyle = INK;
  ctx.fillRect(1, 11, 1, 1); // 車輪
  ctx.fillRect(5, 11, 1, 1);
  c.grip = { left: 2, right: 4 };
  return c;
}

// 落とし物（ご飯）の小さい絵
// てらまりんぐ画面では2倍で描く
export const FOOD_ROWS = {
  // パン屋さん：食パン（1枚）
  bread: {
    rows: [
      '.oooooooo.',
      'occcccccco',
      'ocwwwwwwco',
      'ocwlwwwwco',
      '.ocwwwwco.',
      '.ocwwwwco.',
      '.ocwwwwco.',
      '.occcccco.',
      '.oooooooo.',
    ],
    pal: { o: INK, c: '#c8823a', w: '#fbecc8', l: '#fff8e8' },
  },
  // おばあちゃん：おにぎり
  onigiri: {
    rows: [
      '....oo....',
      '...owwo...',
      '..owwwwo..',
      '.owlwwwwo.',
      '.owwwwwwo.',
      'owwbbbbwwo',
      'owbbbbbbwo',
      'owbbbbbbwo',
      '.oooooooo.',
    ],
    pal: { o: INK, w: '#fbf8f0', l: '#ffffff', b: '#2f3a30' },
  },
  // 子ども：包み紙のあめ
  candy: {
    rows: [
      'oo..ooo..oo',
      'oyoorrrooyo',
      'oyyrwrrryyo',
      'oyoorrrooyo',
      'oo..ooo..oo',
    ],
    pal: { o: INK, r: '#f07890', w: UI.white, y: '#f0d040' },
  },
  // 魚屋さん：おさかな
  fish: {
    rows: [
      '....oooo....',
      '..oobbbboo.o',
      '.oebbbbbbobo',
      'obbbbbbbbbto',
      '.ollllllloto',
      '..oolllloo.o',
      '....oooo....',
    ],
    pal: { o: INK, b: '#5a88b8', l: '#d8e4ee', e: '#fbf8f0', t: '#7aa0c8' },
  },
};

// お肉屋さん：ほねつき肉
FOOD_ROWS.meat = {
  rows: [
    '..oooooo.....',
    '.ommmlmmo....',
    'ommmmmmmmo.oo',
    'ommmmmmmmwwwo',
    'ommmmmmmmo.oo',
    '.ommmmmmo....',
    '..oooooo.....',
  ],
  pal: { o: INK, m: '#c0503a', l: '#e88a6a', w: '#f4ead8' },
};

// 八百屋さん：トマト
FOOD_ROWS.tomato = {
  rows: [
    '...o.o...',
    '..ogggo..',
    '.oorgroo.',
    'orrrrrrro',
    'orwrrrrro',
    'orrrrrrro',
    'orrrrrrro',
    '.orrrrro.',
    '..ooooo..',
  ],
  pal: { o: INK, r: '#e04030', g: '#3a9a3a', w: '#ff9a8a' },
};

// 犬：ジャーキー
FOOD_ROWS.jerky = {
  rows: [
    '.ooooooo...',
    'ojjjjjjjoo.',
    'ojljjjjjjjo',
    '.ojjjjjjjjo',
    '..oojjjjjjo',
    '....ooooo..',
  ],
  pal: { o: INK, j: '#a0522d', l: '#c87850' },
};

// 鳩：パンくず（小さなかけらが3つ）
FOOD_ROWS.crumbs = {
  rows: [
    '.oo......',
    'occo..oo.',
    'olco.occo',
    '.oo..oclo',
    '..oo..oo.',
    '.occo....',
    '.oooo....',
  ],
  pal: { o: INK, c: '#d8a868', l: '#f4dca8' },
};

// りょこうの人：えきべん（ふたに ひもを かけた 四角い おべんとう）
FOOD_ROWS.ekiben = {
  rows: [
    '.oooooooooo.',
    'ollllrlllllo',
    'ollllrlllllo',
    'orrrrrrrrrro',
    'ollllrlllllo',
    'oddddrdddddo',
    '.oooooooooo.',
  ],
  pal: { o: INK, l: '#e8d4a8', r: '#d84040', d: '#8a5a3a' },
};

// きもの・だんご屋さん：三色だんご（ピンク・白・みどりを くしに さす）
FOOD_ROWS.dango = {
  rows: [
    '..oo.oo.oo..',
    '.oppowwoggo.',
    'okpppwwwgggo',
    '.oppowwoggo.',
    '..oo.oo.oo..',
  ],
  pal: { o: INK, p: '#f4a0b8', w: '#fbf8f0', g: '#9ac870', k: '#c8a060' },
};

// おみやげ屋さん：おまんじゅう（茶色の まるい おまんじゅうに やきいん）
FOOD_ROWS.manju = {
  rows: [
    '...oooo...',
    '.oolllloo.',
    'olllllllbo',
    'olbllbbbbo',
    'obbbbbbbbo',
    '.oooooooo.',
  ],
  pal: { o: INK, l: '#e0a868', b: '#c8864a' },
};

// デパートの マダム・しんし：おかしの はこ（こい ピンクの つつみ紙に 明るい 金の リボン）
FOOD_ROWS.okashi = {
  rows: [
    '...oo..oo...',
    '..oyyooyyo..',
    '.ooooyyoooo.',
    'oppppyyppppo',
    'oyyyyyyyyyyo',
    'oppppyyppppo',
    'oppppyyppppo',
    '.oooooooooo.',
  ],
  pal: { o: INK, p: '#e0708e', y: '#f6d860' },
};

// メイドカフェ：オムライス（白い お皿に 黄色い たまご、ケチャップで ハート）
FOOD_ROWS.omurice = {
  rows: [
    '....ooooo....',
    '..ooyyyyyoo..',
    '.oyyrryrryyo.',
    '.oyyrrrrryyo.',
    'ooyyyrrryyyoo',
    'owoyyyryyyowo',
    'owwooooooowwo',
    '.owwwwwwwwwo.',
    '..ooooooooo..',
  ],
  pal: { o: INK, y: '#f6d050', r: '#e04040', w: '#f6f2ea' },
};

// 人形焼き屋さん：人形焼き（あさくさの ちょうちんの 形。こがね色に やけた カステラ、上下は こげ色、ちょうちんの ほね）
FOOD_ROWS.ningyoyaki = {
  rows: [
    '...ooooo...',
    '..obbbbbo..',
    '.olllllllo.',
    'olkkkkkkklo',
    'olllllllllo',
    'olkkkkkkklo',
    '.olllllllo.',
    '..obbbbbo..',
    '...ooooo...',
  ],
  pal: { o: INK, l: '#e8b060', k: '#c88040', b: '#a8683a' },
};

// メロンパン屋さん：メロンパン（まるい ドーム。上は あみ目の クッキー生地、下は こんがり）
FOOD_ROWS.melonpan = {
  rows: [
    '....oooo....',
    '..ooyxxyoo..',
    '.oyxyyyyxyo.',
    'oxyyxyyxyyxo',
    'oyyxyyyyxyyo',
    'oyxyyxxyyxyo',
    'obbbbbbbbbbo',
    '.oooooooooo.',
  ],
  pal: { o: INK, y: '#f0dc80', x: '#d0b050', b: '#d89848' },
};

// やきとり屋さん：やきとり（くしに 3つ）
FOOD_ROWS.yakitori = {
  rows: [
    '.oo.oo.oo...',
    'obbobbobbo..',
    'obboddobbokk',
    'obbobbobbo..',
    '.oo.oo.oo...',
  ],
  pal: { o: INK, b: '#b8703a', d: '#8a4a2a', k: '#d8b880' },
};

// あまざけの ゆげ：雪の 白に とけないよう、うすい 青ねずみ色
export const STEAM = '#b8c4d4';

// 焼きいも（ゆきの きたぐに。ゆきかきの おじさんが 落とす）：紫の 皮だけ（中の 黄色は 見せない）。こい 紫の すじ
FOOD_ROWS.yakiimo = {
  rows: [
    '...oooooo...',
    '.oorrrrrroo.',
    'orrRrrrrrRro',
    'orrrrrRrrrro',
    '.oorRrrrroo.',
    '...oooooo...',
  ],
  pal: { o: INK, r: '#9a3a6a', R: '#6e2450' },
};

// ラーメン屋さん：ラーメン（赤い どんぶりに めん・なると・チャーシュー・ねぎ）
FOOD_ROWS.ramen = {
  rows: [
    '.oooooooooo.',
    'oyywnwyyccyo',
    'oyynwnyyccgo',
    'oooooooooooo',
    'orrwrrrrwrro',
    '.orrrrrrrro.',
    '..oooooooo..',
  ],
  pal: { o: INK, y: '#f0d070', w: '#fbf8f0', n: '#f08aa8', c: '#b8703a', g: '#70b040', r: '#d84040' },
};

// おでん屋台の おやじ：おでん（まるい だいこんと 三角の こんにゃく。くしには ささない）
FOOD_ROWS.oden = {
  rows: [
    '..ooo..........',
    '.odddo.....o...',
    'odddddo...oco..',
    'odddddo..occco.',
    'odddddo..oCcco.',
    '.odddo..occcCco',
    '..ooo...ooooooo',
  ],
  pal: { o: INK, d: '#e0b878', c: '#9a9aa2', C: '#4a4a52' },
};

// あまざけ屋さん：あまざけ（湯のみに 白い あまざけ。ゆげ）
FOOD_ROWS.amazake = {
  rows: [
    '....v..v..',
    '...v..v...',
    '....v..v..',
    '.oooooooo.',
    'owwwwwwwwo',
    'orrrrrrrro',
    'orrRrrRrro',
    '.orrrrrro.',
    '..oooooo..',
  ],
  pal: { o: INK, v: STEAM, w: '#fbf8f0', r: '#b8583a', R: '#e0a080' },
};

// おんせん帰りの人：おんせんたまご（からを むいて 小さい うつわに。白みは とろり、黄みが すける）
FOOD_ROWS.onsentamago = {
  rows: [
    '...oooo...',
    '..owwwwo..',
    '.owwyywwo.',
    'oowyyyywoo',
    'obbbbbbbbo',
    '.obbbbbbo.',
    '..oooooo..',
  ],
  pal: { o: INK, w: '#f4f0e4', y: '#f0b030', b: '#3a5a8a' },
};

// たこやき屋さん：たこやき（木の 舟に 3こ。1こずつ 黒で かこむ〈となりとの さかいは 1ドット〉。ソース・マヨネーズ・青のり。つまようじ）
FOOD_ROWS.takoyaki = {
  rows: [
    '......t......',
    '.ooo.oto.ooo.',
    'osmsosmsosmso',
    'obgbobbbobgbo',
    'obbbobbbobbbo',
    'ooookoookoooo',
    'okkkkkkkkkkko',
    '.okkkkkkkkko.',
    '..ooooooooo..',
  ],
  pal: { o: INK, t: '#e8d8a8', s: '#6a3a20', m: '#fbf8f0', g: '#5a9a3a', b: '#d8a050', k: '#c8a070' },
};

// お好み焼き屋さん：お好み焼き（上から 見た まるい 形。ふちは 生地、ソースに マヨネーズの ななめの 線と 青のり）
FOOD_ROWS.okonomiyaki = {
  rows: [
    '...ooooo...',
    '..obbbbbo..',
    '.obssmssbo.',
    'obssgssmsbo',
    'obsmsgmssbo',
    'obmssmsgmbo',
    'obsgmssmsbo',
    'obsmssgssbo',
    '.obssmssbo.',
    '..obbbbbo..',
    '...ooooo...',
  ],
  pal: { o: INK, s: '#6a3a20', m: '#fbf8f0', g: '#5a9a3a', b: '#d8a050' },
};

// あめちゃんの おばちゃん：あめちゃん（すきとおった つつみ紙に 赤と 白の うずまきの あめ）
FOOD_ROWS.ame = {
  rows: [
    'oo..ooo..oo',
    'owoorrwoowo',
    'owwrrwrrwwo',
    'owoowrroowo',
    'oo..ooo..oo',
  ],
  pal: { o: INK, w: '#dce8f0', r: '#e04040' },
};

// かき氷屋さん：かき氷（ガラスの うつわに 山もりの 氷と シロップ。kakigori いちご・B メロン・C ブルーハワイ）
const kakigori = (syrup) => ({
  rows: [
    '....ooo....',
    '..oowrroo..',
    '.owwrrrrro.',
    'orrrrrrrrro',
    'ooooooooooo',
    '.ocgggggco.',
    '..ocgggco..',
    '...ooooo...',
    '..ogggggo..',
    '..ooooooo..',
  ],
  pal: { o: INK, w: '#fbfdff', r: syrup, g: '#a8d8f0', c: '#e0f4fc' },
});
FOOD_ROWS.kakigori = kakigori('#e83a4a');
FOOD_ROWS.kakigoriB = kakigori('#5ac040');
FOOD_ROWS.kakigoriC = kakigori('#3a9ae8');

// やきそば屋さん：やきそば（とうめいの パックに 山もり。青のりと 紅しょうが）
FOOD_ROWS.yakisoba = {
  rows: [
    '...oooooo...',
    '.oonbnbrnoo.',
    'onbnbnnbgnbo',
    'obnnbgnnbnno',
    'oooooooooooo',
    'owwwwwwwwwwo',
    '.oooooooooo.',
  ],
  pal: { o: INK, n: '#c8843a', b: '#9a5a2a', r: '#e04050', g: '#4a9a3a', w: '#e8eef4' },
};

// とうもろこし屋さん：やきとうもろこし（よこに した 1本。くしに さして、しょうゆで こげ目）
FOOD_ROWS.toumorokoshi = {
  rows: [
    '....oooooooo..',
    'ooooyYyYyYyYo.',
    'tttoYyYyYyYyYo',
    'tttoyYyYyYyYyo',
    'ooooYyYyYyYyo.',
    '....oooooooo..',
  ],
  pal: { o: INK, y: '#f0c030', Y: '#b8701a', t: '#c8a070' },
};

// からあげ屋さん：からあげ（紙の カップに 3こ。1こずつ 黒で かこむ。つまようじ）
FOOD_ROWS.karaage = {
  rows: [
    '....ooooo....',
    '...obBbbbo.t.',
    '..oobbbbboot.',
    '.obBbooobBbo.',
    'obbbbbobbbbbo',
    'ooooooooooooo',
    'owwrwwwwwrwwo',
    '.owwwwwwwwwo.',
    '..ooooooooo..',
  ],
  pal: { o: INK, t: '#e8d8a8', b: '#b86a2a', B: '#d88a3a', w: '#f6f2ea', r: '#e04040' },
};

// からあげ屋さん：フランクフルト（くしに さして、ケチャップと マスタード）
FOOD_ROWS.frank = {
  rows: [
    '..oooooooooo..',
    '.offrfyfrfyffo',
    'toffrfyfrfyffo',
    '.offffffffffo.',
    '..oooooooooo..',
  ],
  pal: { o: INK, f: '#c8603a', r: '#e02a2a', y: '#f0d030', t: '#c8a070' },
};

// のみもの屋さん：ラムネ（たて長の 水色の ガラスの びん。くびに ビー玉、青い キャップ）
FOOD_ROWS.ramune = {
  rows: [
    '.oooo.',
    '.obbo.',
    '.oggo.',
    'oggWgo',
    '.oggo.',
    '.oggo.',
    'oggggo',
    'olgggo',
    'olgggo',
    'olgggo',
    'olgggo',
    'oggggo',
    '.oooo.',
  ],
  pal: { o: INK, b: '#2a6ab0', g: '#9ad8ec', W: '#f6fbff', l: '#d8f2fa' },
};
// かいせんどん：白い どんぶり（青い 線）に まぐろ・サーモン・いくら・たまご・大葉（横から）
FOOD_ROWS.kaisendon = {
  rows: [
    '...ooooooo...',
    '..oMMoSSoiIo.',
    '.oMMMoSSSIiIo',
    'oggMMoSSSyyyo',
    'ooooooooooooo',
    'oBBBBBBBBBBBo',
    'oLLLLLLLLLLLo',
    '.oBBBBBBBBBo.',
    '..ooooooooo..',
    '....ooooo....',
  ],
  pal: { o: INK, M: '#d83a4a', S: '#f08a50', i: '#f05a20', I: '#c83010', y: '#f8d040', g: '#40a050', B: '#f6f2ea', L: '#3a6ab0' },
};

// うえの・学生・観光客・マダム・ばいてん：パンダまん（上野動物園の 売店の パンダの 中華まん。すこし ななめから 見た 丸い ドーム（手のひらに のる 大きさ：おにぎりより すこし 大きい）・黒い 耳・すこし 垂れた 黒い もようの 中に 白い 点・鼻と 口・背中の 黒い 帯）
FOOD_ROWS.pandaman = {
  rows: [
    '...oo.....oo......',
    '..obbooooobbo.....',
    '..obbbwwwwbbboo...',
    '..obbwwwwwwwwbbo..',
    '.owbbbwwwbbbwbbbo.',
    'owbbebwwwbebbwbbwo',
    'owbbbwwwwwbbbwbbwo',
    'owbbwwwkwwwbbwbbwo',
    'owwwwwkwkwwwwwbbwo',
    '.owwwwwwwwwwwbbwo.',
    '..oowwwwwwwwwboo..',
    '....oooooooooo....',
  ],
  pal: { o: INK, b: '#2e2a30', w: '#f6eedc', e: '#ffffff', k: '#2e2a30' },
};

// うえの・家族と 子ども・ばいてん：ソフトクリーム（白い うずまき 3だん。だんの さかいは うすい 線。あみ目の コーン）
FOOD_ROWS.softcream = {
  rows: [
    '....oo.....',
    '...owwo....',
    '...owsso...',
    '..owwwwwo..',
    '..ossssso..',
    '.owwwwwwwo.',
    '.ossssssso.',
    'owwwwwwwwwo',
    'ooooooooooo',
    '.ocdcdcdco.',
    '..odcdcdo..',
    '..ocdcdco..',
    '...odcdo...',
    '....oco....',
    '.....o.....',
  ],
  pal: { o: INK, w: '#fbf8f0', s: '#e0d6c0', c: '#e4ac64', d: '#c08440' },
};

// スカイツリー（ソラマチの 食べあるき）：たいやき（約15cm・1ドット 約1cm。左むきの 魚。上と 下の ひれの すじ・口の きれこみ・えら・うろこ・しっぽの すじ。
// やけて ふくらんだ すじは こい 色。2026-12-24 ユーザー 案A）
FOOD_ROWS.taiyaki = {
  rows: [
    '....oooooo......',
    '..ooxyxyxyoo..oo',
    '.oyyyyyyyyyyooxo',
    'oyykyxyyxyyxyxyo',
    '.oyyyxyyyxyyxyyo',
    'oyyyyxyyxyyxyxyo',
    '.oyyyyyyyyyyooxo',
    '..ooyxyxyyoo..oo',
    '....oooooo......',
  ],
  pal: { o: INK, y: '#e0a050', x: '#b0702e', k: INK },
};

// HUD の「ご飯」アイコン（猫のごはん皿）
export const FOOD_ICON = {
  rows: ['..c.c.c..', '.ccccccc.', 'ooooooooo', 'orrrrrrro', '.orrrrro.', '..ooooo..'],
  pal: { o: INK, c: '#b8783a', r: '#e05050' },
};

// ---- ビーチチェアに ねころぶ 人（sunbather） ----
// 町の 絵も てらまりんぐも、ほかの 絵と 同じく 正面から 見る。チェアは 足が 手前（頭は 奥の せもたれ）。
// look.lounger＝チェアの 布、loungerStripe＝しまの 色（なければ 1色）、loungerFrame＝わくと 足の 色。サングラスは ほかの 人と 同じ sunglasses と glasses
const LOUNGER_FRAME = '#f6f2ea';
const stripeCol = (look, i) => (look.loungerStripe && Math.floor(i / 2) % 2 ? look.loungerStripe : look.lounger);
export function makeSunbather(look) {
  const p = makePerson(look);
  const px = p.getContext('2d');
  const sx = 1 + PAD(look);
  if (!look.sunglasses) for (const ex of [sx + 3, sx + 7]) { px.fillStyle = look.skin; px.fillRect(ex, 8, 2, 2); px.fillStyle = INK; px.fillRect(ex, 9, 2, 1); } // とじた 目
  const fr = look.loungerFrame ?? LOUNGER_FRAME;
  // チェアは 上から 見た 長い 四角（ベッドと 同じ）。上の 3分の1は せもたれ（おりめの 線で 分ける）。人は その 上に ねる
  const PW = p.width, BW = 18, W = BW + 2, top = 3, H = PERSON_H + 6;
  const [c, x] = makeCanvas(W, H);
  const R = (xx, yy, w, h, col) => { x.fillStyle = col; x.fillRect(xx, yy, w, h); };
  const cx0 = (W - BW) / 2, cb = H - 3; // 布の 左はし・下はし
  R(cx0 - 1, top - 1, BW + 2, cb - top + 2, INK);
  for (let i = 0; i < BW; i++) R(cx0 + i, top, 1, cb - top, stripeCol(look, i));
  R(cx0 - 1, top + 11, BW + 2, 1, fr); // せもたれの おりめ（わく）
  R(cx0 - 1, cb, BW + 2, 1, fr); // 足もとの わく
  R(cx0 - 1, cb + 1, 2, 2, INK); R(cx0 + BW - 1, cb + 1, 2, 2, INK); // 手前の 足
  x.drawImage(p, Math.round((W - PW) / 2), 0);
  return c;
}
// てらまりんぐ画面（2倍）：足の ほうから 見る。手前に 座面の はしと 足の うら、奥に すね・半ズボン・おなか（頭は 画面の 上の 外）
const LOUNGE_SEAT = 34; // 座面の 高さ（地面から。30cm ほど）
function loungerLeg(ctx, look, leg, x, y) {
  const gy = y - (leg.y ?? 0);
  box(ctx, x - 3, gy - LOUNGE_SEAT, 6, y - (gy - LOUNGE_SEAT), (leg.y ?? 0) < 0 ? shade(look.loungerFrame ?? LOUNGER_FRAME, -0.25) : (look.loungerFrame ?? LOUNGER_FRAME));
}
// 台形（奥ほど せまい）：上 ty で はば tw、下 by で はば bw。2ドットの かいだん、ふちは 黒
function trap(ctx, x, ty, tw, by, bw, col, col2) {
  for (const pass of [0, 1]) for (let y = ty; y < by; y += 2) {
    const w = E(tw + ((bw - tw) * (y - ty)) / Math.max(1, by - ty - 2));
    const l = E(x - w / 2);
    if (!pass) { ctx.fillStyle = INK; ctx.fillRect(l - 2, y - 2, w + 4, 6); continue; }
    ctx.fillStyle = col; ctx.fillRect(l, y, w, 2);
    if (col2) { ctx.fillStyle = col2; for (let k = 1; k < 9; k += 2) ctx.fillRect(l + E((w * k) / 9), y, E((w * (k + 1)) / 9) - E((w * k) / 9), 2); } // しま（9本。奥ほど 細い）
  }
}
function loungerBody(ctx, look, x, gy) {
  const st = gy - LOUNGE_SEAT; // 手前の 座面の 高さ
  const fr = look.loungerFrame ?? LOUNGER_FRAME;
  // 座面と せもたれ：手前は ひろく、奥へ せまく（画面の 上の 外まで）
  trap(ctx, x, -8, 60, st - 6, 84, look.lounger, look.loungerStripe);
  box(ctx, x - 44, st - 8, 88, 8, fr); // 手前の わく
  // 人：奥から おなか → 半ズボン → すね（手前ほど 大きい）→ 足の うら
  const legs = look.legs ?? look.skin;
  trap(ctx, x, -8, 40, st - 58, 50, look.top);
  trap(ctx, x, st - 60, 52, st - 42, 58, look.bottom);
  ctx.fillStyle = shade(look.bottom, -0.15); ctx.fillRect(E(x), st - 60, 2, 18);
  for (const fx of [-15, 15]) {
    trap(ctx, x + fx, st - 42, 12, st - 26, 16, legs);
    box(ctx, x + fx - 10, st - 30, 20, 8, legs); // 足の ゆび（つま先が 上）
    box(ctx, x + fx - 10, st - 22, 20, 12, look.shoes ?? legs); // サンダルの うら
  }
}

// ---- おすもうさん（どすこい よこづな）----
// look：garment 'sumo'・mawashi（まわしの 色）・tsuna（よこづなの つなの 色。なければ つな なし）・mage（まげ）
// 街の 絵：はだかの 大きな 体。むねの 前で 腕を たらし、こしに つな（しめ なわ）と しで（白い 紙）、まわし、前に さがり（ひも）。足は はだし
// 左半分を 書いて 左右 はんてん（いつも まん中）。s 肌  S 体の 線  t つな  m まわし  M さがり  p しで
const SUMO_HALF = [
  '....sssssss', // かた
  '..sssssssss',
  '.ssSsssssss', // うでと 体の さかい（S）
  '.ssSsssssss',
  'sssSsssssss', // おなか（うでの 外まで ふくらむ）
  'sssSsssssss',
  'sssSssssssS', // へそ
  'sssSsssssss',
  'ss.tttttttt', // つな（手は その よこ）
  '..ttttttttt',
  '..mmmmpmmmp', // まわし・しで（ジグザグ）
  '..mmmmmpmmp',
  '..mmmmpmmmm',
  '..sssssmMmM', // もも・まわしの 前・さがり
  '..sssss.MmM',
  '..sssss.M.M',
  '..sssss....',
  '..sssss....',
  '.ssssss....', // はだしの 足
];
// 大きさ：torso・leg は 足す 行（おなか・すね）、wide は 1列 ふとく
export const SUMO_SIZE = { torso: 0, leg: 0, wide: 0 }; // 現実の 大きさ（背 190cm くらい）
export const SUMO_BIG = { torso: 4, leg: 2, wide: 1 }; // よこづな：ボスらしく おやぶんと 同じ 背に（2026-12-14 ユーザー B）
export function makeSumo(look, step = false, size = SUMO_SIZE) {
  let half = SUMO_HALF.slice();
  half.splice(5, 0, ...Array(size.torso).fill(half[4]));
  const legRow = half.length - 2;
  half.splice(legRow, 0, ...Array(size.leg).fill(half[legRow]));
  if (size.wide) half = half.map((r) => r.slice(0, 4) + r[4].repeat(size.wide) + r.slice(4));
  const hw = half[0].length;
  const tsunaY = half.findIndex((r) => r.includes('t'));
  // つなの ねじれ（ななめの 線）
  half = half.map((r, y) => (r.includes('t') ? [...r].map((ch, x) => (ch === 't' && (x + y) % 3 === 0 ? 'T' : ch)).join('') : r));
  const g = half.map((r) => [...(r + [...r].reverse().join(''))]);
  if (step) {
    // 向かって 左の 足を 1ドット 上げる（さがりは そのまま）
    const legTop = half.findIndex((r) => r.includes('.M.M'));
    const lw = half[half.length - 1].lastIndexOf('s');
    for (let y = legTop; y < g.length; y++) for (let x = 0; x <= lw; x++) g[y][x] = g[y + 1]?.[x] ?? '.';
  }
  const TOP = 12;
  const W = hw * 2 + 2;
  const H = TOP + g.length + 2;
  const [c, ctx] = makeCanvas(W, H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w, h); };
  const pal = { s: look.skin, S: shade(look.skin, -0.14), t: look.tsuna, T: look.tsuna && shade(look.tsuna, -0.22), m: look.mawashi, M: shade(look.mawashi, 0.3), p: '#ffffff' };
  if (!look.tsuna) for (const r of g) r.forEach((ch, x) => { if (ch === 't' || ch === 'T') r[x] = 's'; else if (ch === 'p') r[x] = 'm'; });
  g.forEach((r, y) => r.forEach((ch, x) => { if (pal[ch]) R0(x, TOP + y, 1, 1, pal[ch]); }));
  drawHead((x, y, w, h, col) => R0(x + hw - 6, y, w, h, col), look, 2);
  outline(c, ctx);
  c.tsunaY = tsunaY;
  return c;
}

// てらまりんぐ画面：太い はだしの 足（ふとさは 28。下の ほうが 少し 細い）。足の 指は 線で わける
function sumoLeg(ctx, look, x, fy, lift, side) {
  if (lift > 0.5) {
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(E(x) - 14, E(fy + lift) - 2, 28, 4);
  }
  box(ctx, x - 14, -4, 28, fy + 4 - 30, look.skin);
  box(ctx, x - 12, fy - 32, 24, 24, look.skin); // すね（足首へ 少し 細く）
  ctx.fillStyle = look.skin;
  ctx.fillRect(E(x) - 12, E(fy) - 36, 24, 6); // もも と すねの つなぎめの ふちを けす
  ctx.fillStyle = shade(look.skin, -0.14);
  ctx.fillRect(E(x) + 10, -4, 2, E(fy) - 30); // 右がわの 線（ほかの 人の 足と 同じ）
  box(ctx, x - 16, fy - 8, 32, 8, look.skin); // 足の こう
  ctx.fillStyle = shade(look.skin, -0.25);
  for (const dx of side < 0 ? [-12, -6, 0, 6] : [-8, -2, 4, 10]) ctx.fillRect(E(x) + dx, E(fy) - 4, 2, 4); // 足の 指 5本（親ゆびは 内がわで 太い）
}

// てらまりんぐ画面：足の 上の おなかの 下・つな・しで・まわし・さがり（街の 絵を 細かく したもの）
function sumoBody(ctx, look, x) {
  const X = E(x);
  box(ctx, X - 54, -4, 108, 10, look.skin); // おなかの 下
  if (look.tsuna) {
    // つな（太い なわ。ななめの ねじれ）
    box(ctx, X - 56, 6, 112, 14, look.tsuna);
    ctx.fillStyle = shade(look.tsuna, -0.22);
    for (let i = -66; i < 0; i += 10) for (let k = 0; k < 7; k++) { const px = X + i + k * 2; if (px >= X - 56 && px < X) { ctx.fillRect(px, 18 - k * 2, 2, 2); ctx.fillRect(2 * X - px - 2, 18 - k * 2, 2, 2); } } // 左右 はんてん（街の 絵と 同じ）
  }
  // まわし（つなの 下。前は 足の あいだへ 細く）
  const mt = look.tsuna ? 20 : 6;
  box(ctx, X - 50, mt, 100, 30 - mt + 6, look.mawashi);
  box(ctx, X - 12, 36, 24, 10, look.mawashi);
  // さがり（ひも 5本。長さを 少し ちがえる）
  const sg = shade(look.mawashi, 0.3);
  [[-12, 30], [-6, 34], [0, 36], [6, 34], [12, 30]].forEach(([dx, len]) => box(ctx, X + dx - 1, 36, 2, len, sg));
  if (look.tsuna) {
    // しで（白い 紙。ジグザグに たれる）：5まい
    for (const dx of [-36, -18, 18, 36]) shide(ctx, X + dx, 20, dx > 0);
    ctx.fillStyle = INK; ctx.fillRect(X - 4, 18, 8, 16); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 2, 20, 4, 12); // まん中の しでは まっすぐ
  }
}
const SHIDE = ['XX.', '.XX', 'XX.', '.XX']; // いなずまの 形（右がわの しでは 左右 はんてん）
function shide(ctx, x, y, flip) {
  // 2ドット ますで、まわりに ふち
  const cells = [];
  SHIDE.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'X') cells.push([x - 2 + (flip ? 2 - i : i) * 2, y + j * 4]); }));
  ctx.fillStyle = INK;
  for (const [px, py] of cells) ctx.fillRect(px - 2, py - 2, 6, 8);
  ctx.fillStyle = '#ffffff';
  for (const [px, py] of cells) ctx.fillRect(px, py, 2, 4);
}

// ---- 観客（どすこい よこづな の 会場。ますせきに すわって 応援する）----
// 街の 人の 絵の 上半分（頭・体は makePerson と 同じ）＋ ひざ。back：うしろ姿（土俵より 手前の 席）。cheer：両手を 上げて 応援
// 絵の はばは 左右 2ドットずつ ひろい（上げた 腕の ぶん）。下の まん中が ざぶとんの 上
export function makeSpectator(look, back = false, cheer = false) {
  const PADX = 2;
  const top = look.child ? 15 : 9;
  const bot = look.child ? 19 : 17;
  const W = PERSON_W + PADX * 2;
  const H = bot + DY + 2 + 2;
  const [c, ctx] = makeCanvas(W, H);
  const R0 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1 + PADX, y + 1, w, h); };
  const R = (x, y, w, h, col) => R0(x, y + DY, w, h, col);
  const lap = look.garment === 'skirt' ? look.skirt : look.garment === 'kimono' ? look.top : look.bottom ?? look.top;
  const sleeve = shortSleeve(look) ? look.skin : look.top;
  // ひざ（正面は 前に 出た ひざ、うしろ姿は こし）
  if (back) R(2, bot, 8, 2, lap);
  else R(1, bot, 10, 2, lap);
  // 体
  R(2, top, 8, bot - top, look.top);
  if (cheer) {
    // 両手を 上げる（かたから 頭の よこを 通って 上へ）
    R(1, top, 1, 2, look.top); R(10, top, 1, 2, look.top);
    for (const x of [-1, 12]) { R(x, top - 7, 1, 7, sleeve); R(x, top - 9, 1, 2, look.skin); }
    R(0, top - 1, 1, 2, look.top); R(11, top - 1, 1, 2, look.top);
  } else {
    R(1, top + 1, 1, bot - top - 1, look.top);
    R(10, top + 1, 1, bot - top - 1, look.top);
    if (shortSleeve(look)) { R(1, top + 3, 1, bot - top - 3, look.skin); R(10, top + 3, 1, bot - top - 3, look.skin); }
    R(1, bot - 1, 1, 1, look.skin); R(10, bot - 1, 1, 1, look.skin); // 手（ひざの 上）
  }
  if (!back) {
    if (look.garment === 'apron' || look.garment === 'longApron') R(3, top + 2, 6, bot - top - 2, look.apron);
    if (look.muffler) { R(2, top, 8, 1, look.muffler); R(7, top + 1, 2, 4, look.muffler); }
    drawDeco(R, look, top, bot);
  } else if (look.muffler) R(2, top, 8, 1, look.muffler);
  // 頭
  const y0 = top + DY - 10;
  drawHead(R0, look, y0);
  if (back) {
    // うしろ頭：顔を 髪で おおう（耳と 首は 肌）
    const H2 = look.hair;
    R0(2, y0 + 3, 8, 5, H2); R0(3, y0 + 8, 6, 1, H2);
    R0(1, y0 + 4, 1, 2, H2); R0(10, y0 + 4, 1, 2, H2);
  }
  outline(c, ctx);
  return c;
}
