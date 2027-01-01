// 街の小物（木・爪とぎ電柱・水皿・猫砂・ベンチ・自販機・噴水・植木鉢・公園の遊具）と、家の家具（ソファ・テレビ・テーブル・台所・冷蔵庫・三段ケージ・キャットタワー）
// それぞれ画像と「足元の位置（ox, oy）」「ぶつかる箱（solid）」を返す。

import { makeCanvas, fillCircle, fillEllipse } from '../core/renderer.js';
import { makePerson } from './people.js';
import { dohyoProp, tsuriyaneProp, masuProp } from './dohyo.js';
import { escalatorProp, waterServerProp, pillarProp, paperCupProp } from './depato.js';
import { kaminarimonProp, gojunotoProp, jokoroProp, jinrikishaProp } from './asakusa.js';
import { zooFenceProp, zoomonProp, swanBoatProp, boatDockProp } from './ueno.js';
import { craneGameProp, gachaProp, CRANE_COLORS } from './akiba.js';
import { tozanguchiProp, lavaRockProp, okumiyaProp, yamagoyaProp, resthouseProp, monumentProp, sokkojoProp, dakeProp, sakuraTreeProp } from './fuji.js';
import { kitchenCarProp, subwayEntranceProp, TAIYAKI_GOODS, SOFT_GOODS } from './skytree.js';
import { subwayEntranceNew } from './solamachi.js';
import { yataiNew, kitchenCarNew, gachaNew, craneGameNew, vendingNew, mailboxNew, bicycleNew, busStopNew, streetLampNew, clockPoleNew, standSignNew, chochinNew, tourouNew, toriiNew } from './komono.js';
import { swingNew, slideNew, sandboxNew, jungleGymNew, pipesNew, fountainNew, benchNew, scratchNew } from './yugu.js';
import { palmNew, parasolNew, PARASOL_COLORS } from './umi.js';
import { snowTreeNew, snowTreeBareNew, snowmanNew } from './yuki.js';
import { okumiyaNew, toriiShiraki, fujikanNew, yubinkyokuNew, ginmeikanNew, yamagoyaNew, kusushiNew, kasetsuBaiten, kasetsuToilet, tozanguchiNew, lavaRockNew, sekihiNew, sokkojoNew, dakeNew } from './sanchou.js';
import { softenProps } from './fuchi.js';
import { gateRoof } from './tatemono.js';
import { MACHI, treeNew, hedgeNew, flowerpotNew } from './machi.js';
import { tr } from '../i18n/index.js';
import { TARGETS } from '../data/targets.js';
import { drawText } from '../core/text.js';

function tree() {
  const [c, x] = makeCanvas(24, 32);
  // 幹
  x.fillStyle = '#5a3a24';
  x.fillRect(10, 18, 5, 13);
  x.fillStyle = '#7a5234';
  x.fillRect(11, 18, 2, 13);
  // 葉
  x.fillStyle = '#2f6e2a';
  fillCircle(x, 12, 11, 10);
  x.fillStyle = '#4c9a3c';
  fillCircle(x, 11, 10, 8);
  x.fillStyle = '#6cbc52';
  fillCircle(x, 9, 7, 4);
  x.fillStyle = '#8fd46a';
  x.fillRect(7, 5, 2, 1);
  x.fillRect(6, 6, 1, 2);
  return { img: c, ox: 12, oy: 31, solid: { w: 6, h: 4 } };
}

// 爪とぎ（電柱の根元に麻ひもが巻いてある）
function scratchPole() {
  const [c, x] = makeCanvas(14, 44);
  x.fillStyle = '#4a4a50';
  x.fillRect(1, 4, 12, 2); // 腕木
  x.fillStyle = '#7a6a58';
  x.fillRect(5, 0, 4, 44);
  x.fillStyle = '#9a8a74';
  x.fillRect(5, 0, 1, 44);
  x.fillStyle = '#5a4c3e';
  x.fillRect(8, 0, 1, 44);
  // 麻ひも
  x.fillStyle = '#dcc488';
  x.fillRect(4, 28, 6, 14);
  x.fillStyle = '#b89a5c';
  for (let y = 29; y < 42; y += 2) x.fillRect(4, y, 6, 1);
  x.fillStyle = '#8a7040';
  x.fillRect(4, 28, 1, 14);
  return { img: c, ox: 7, oy: 43, solid: { w: 6, h: 4 } };
}

// 水飲みのお皿（青い肉球のもようの白い器に、たっぷりの水）
function waterBowl() {
  const [c, x] = makeCanvas(18, 16);
  // 器（白い陶器、下がすぼまる）
  x.fillStyle = '#3a2a20';
  x.fillRect(1, 8, 16, 1);
  x.fillRect(0, 9, 18, 3);
  x.fillRect(1, 12, 16, 2);
  x.fillRect(3, 14, 12, 2);
  x.fillStyle = '#f6f2ea';
  x.fillRect(1, 11, 16, 1);
  x.fillRect(2, 12, 14, 2);
  x.fillRect(4, 14, 10, 1);
  x.fillStyle = '#d8d0c4';
  x.fillRect(4, 13, 10, 1); // かげ
  // 器のふちと、水
  x.fillStyle = '#e8e0d4';
  x.fillRect(1, 9, 16, 2);
  x.fillStyle = '#3a8ad0';
  x.fillRect(2, 9, 14, 2);
  x.fillStyle = '#9ad4f4';
  x.fillRect(4, 9, 4, 1);
  x.fillRect(11, 10, 3, 1);
  // 器のもよう（青い肉球）
  x.fillStyle = '#4aa0e0';
  x.fillRect(8, 12, 2, 2);
  x.fillRect(7, 12, 1, 1);
  x.fillRect(10, 12, 1, 1);
  return { img: c, ox: 9, oy: 15, solid: null };
}

// 猫砂のトイレ（水色の箱に砂）
function litterBox() {
  const [c, x] = makeCanvas(18, 11);
  x.fillStyle = '#2a5a7a';
  x.fillRect(0, 2, 18, 9);
  x.fillStyle = '#5aa8d8';
  x.fillRect(1, 3, 16, 7);
  x.fillStyle = '#8ccaee';
  x.fillRect(1, 3, 16, 1);
  // 砂
  x.fillStyle = '#e8d6a8';
  x.fillRect(2, 0, 14, 5);
  x.fillStyle = '#2a5a7a';
  x.fillRect(1, 0, 1, 3);
  x.fillRect(16, 0, 1, 3);
  x.fillStyle = '#c8b080';
  for (const [sx, sy] of [[4, 1], [8, 2], [12, 1], [6, 3], [14, 3], [10, 0]]) x.fillRect(sx, sy, 1, 1);
  x.fillStyle = '#fff4d8';
  x.fillRect(3, 0, 3, 1);
  return { img: c, ox: 9, oy: 9, solid: null };
}

// ベンチ。style：fill（板の すき間を こい 木の 線で うめる。きまり）| gap（まえ：すき間から 地面が 見えた）| posts（すき間＋両はしに 縦の 柱）
export function makeBench(style = 'fill') {
  const [c, x] = makeCanvas(28, 16);
  x.fillStyle = '#3a3a3a';
  if (style === 'posts') {
    x.fillRect(3, 0, 2, 16);
    x.fillRect(23, 0, 2, 16);
  } else {
    x.fillRect(3, 9, 2, 7);
    x.fillRect(23, 9, 2, 7);
  }
  if (style === 'fill') {
    x.fillStyle = '#5a3a20';
    x.fillRect(1, 3, 26, 1);
    x.fillRect(1, 7, 26, 1);
  }
  x.fillStyle = '#8a5a32';
  x.fillRect(1, 0, 26, 3);
  x.fillRect(1, 4, 26, 3);
  x.fillStyle = '#b07a48';
  x.fillRect(1, 0, 26, 2);
  x.fillRect(1, 4, 26, 2);
  x.fillStyle = '#9a6a3c';
  x.fillRect(0, 8, 28, 3);
  x.fillStyle = '#c08a58';
  x.fillRect(0, 8, 28, 1);
  return { img: c, ox: 14, oy: 15, solid: { w: 26, h: 5 } };
}

function vending() {
  const [c, x] = makeCanvas(16, 26);
  x.fillStyle = '#9a2a24';
  x.fillRect(0, 0, 16, 26);
  x.fillStyle = '#d84a3a';
  x.fillRect(1, 1, 14, 24);
  x.fillStyle = '#e8eef4';
  x.fillRect(2, 3, 12, 9);
  const cols = ['#3a8ad0', '#f0c030', '#40b060', '#e05050', '#f08a30', '#8a5ab0'];
  for (let i = 0; i < 6; i++) {
    x.fillStyle = cols[i];
    x.fillRect(3 + (i % 3) * 4, 4 + Math.floor(i / 3) * 4, 2, 3);
  }
  x.fillStyle = '#2a2a2a';
  x.fillRect(3, 19, 10, 4);
  x.fillStyle = '#f0f0f0';
  x.fillRect(11, 14, 2, 3);
  return { img: c, ox: 8, oy: 25, solid: { w: 14, h: 6 }, light: { dy: -14, r: 18 } }; // light：夜の ステージで 光る
}

function fountain() {
  const [c, x] = makeCanvas(52, 40);
  x.fillStyle = '#7a766e';
  fillEllipse(x, 26, 28, 25, 11);
  x.fillStyle = '#c8c4bc';
  fillEllipse(x, 26, 27, 24, 10);
  x.fillStyle = '#4a98d0';
  fillEllipse(x, 26, 27, 20, 7);
  x.fillStyle = '#7ac0ec';
  fillEllipse(x, 26, 26, 17, 5);
  // 真ん中の柱と水しぶき
  x.fillStyle = '#a8a49c';
  x.fillRect(23, 10, 6, 17);
  x.fillStyle = '#d8d4cc';
  x.fillRect(23, 10, 2, 17);
  x.fillStyle = '#c8ecff';
  fillEllipse(x, 26, 9, 8, 3);
  x.fillRect(25, 2, 2, 7);
  x.fillStyle = '#ffffff';
  x.fillRect(25, 1, 2, 2);
  x.fillRect(19, 8, 2, 1);
  x.fillRect(31, 8, 2, 1);
  return { img: c, ox: 26, oy: 38, solid: { w: 48, h: 18 }, reach: { dy: -10, rx: 29, ry: 15 } };
}

function flowerpot() {
  const [c, x] = makeCanvas(10, 12);
  x.fillStyle = '#3c8a3a';
  fillCircle(x, 5, 4, 4);
  x.fillStyle = '#f07890';
  x.fillRect(2, 2, 2, 2);
  x.fillRect(6, 1, 2, 2);
  x.fillStyle = '#f0d040';
  x.fillRect(4, 4, 2, 2);
  x.fillStyle = '#a85a30';
  x.fillRect(1, 7, 8, 5);
  x.fillStyle = '#c8784a';
  x.fillRect(1, 7, 8, 1);
  return { img: c, ox: 5, oy: 11, solid: { w: 8, h: 4 } };
}

// ---- 家の家具（チュートリアル） ----

// テレビ台と大きいテレビ（ソファの方を向いている）
function tv() {
  const [c, x] = makeCanvas(48, 36);
  x.fillStyle = '#1e1e24';
  x.fillRect(2, 0, 44, 24); // 画面のふち
  x.fillStyle = '#3a5a7a';
  x.fillRect(4, 2, 40, 19);
  // 映っているもの（青空と草原、ねこじゃらし）
  x.fillStyle = '#7ab8e0';
  x.fillRect(4, 2, 40, 11);
  x.fillStyle = '#6aaa50';
  x.fillRect(4, 13, 40, 8);
  x.fillStyle = '#f6f2ea';
  x.fillRect(10, 5, 6, 2);
  x.fillRect(12, 4, 3, 1);
  x.fillStyle = '#c8b060';
  x.fillRect(30, 8, 1, 9);
  x.fillRect(29, 6, 3, 3);
  x.fillStyle = '#b0d8f0';
  x.fillRect(5, 3, 8, 1); // 光の反射
  x.fillRect(5, 4, 2, 2);
  x.fillStyle = '#1e1e24';
  x.fillRect(21, 24, 6, 3); // 足
  x.fillStyle = '#e04848';
  x.fillRect(42, 22, 1, 1); // 電源ランプ
  // テレビ台
  x.fillStyle = '#5a3c24';
  x.fillRect(0, 26, 48, 10);
  x.fillStyle = '#8a6440';
  x.fillRect(0, 26, 48, 2);
  x.fillStyle = '#6a4a30';
  x.fillRect(2, 29, 21, 6);
  x.fillRect(25, 29, 21, 6);
  x.fillStyle = '#c8a070';
  x.fillRect(21, 31, 1, 2);
  x.fillRect(26, 31, 1, 2);
  return { img: c, ox: 24, oy: 35, solid: { w: 48, h: 8 } };
}

// ソファのうしろ姿（テレビの方を向いている）
function sofaBack() {
  const [c, x] = makeCanvas(48, 22);
  x.fillStyle = '#2f5a48';
  x.fillRect(0, 0, 48, 20);
  x.fillStyle = '#3e7a5c';
  x.fillRect(1, 1, 46, 18);
  x.fillStyle = '#4a8a6a';
  x.fillRect(1, 1, 6, 18); // ひじかけ
  x.fillRect(41, 1, 6, 18);
  x.fillStyle = '#5aa07c';
  x.fillRect(1, 1, 46, 2);
  x.fillStyle = '#356a50'; // 背もたれのぬい目
  x.fillRect(24, 4, 1, 14);
  x.fillStyle = '#f0c060'; // 上からのぞくクッション
  x.fillRect(10, 0, 8, 2);
  x.fillStyle = '#2a1d17';
  x.fillRect(3, 20, 2, 2);
  x.fillRect(43, 20, 2, 2);
  return { img: c, ox: 24, oy: 21, solid: { w: 48, h: 10 } };
}

// ひくいテーブル（みかんつき）
function lowTable() {
  const [c, x] = makeCanvas(30, 14);
  x.fillStyle = '#6a4428';
  x.fillRect(0, 0, 30, 9);
  x.fillStyle = '#a87448';
  x.fillRect(1, 1, 28, 6);
  x.fillStyle = '#c08a58';
  x.fillRect(1, 1, 28, 1);
  x.fillStyle = '#6a4428';
  x.fillRect(2, 9, 3, 5);
  x.fillRect(25, 9, 3, 5);
  x.fillStyle = '#f08a20';
  fillCircle(x, 10, 3, 2);
  fillCircle(x, 15, 4, 2);
  x.fillStyle = '#4a9a3c';
  x.fillRect(10, 1, 1, 1);
  x.fillRect(15, 2, 1, 1);
  return { img: c, ox: 15, oy: 13, solid: { w: 30, h: 6 } };
}

// 台所（流しとコンロ）
function counter() {
  const [c, x] = makeCanvas(56, 26);
  x.fillStyle = '#8a8a90';
  x.fillRect(0, 0, 56, 26);
  x.fillStyle = '#d8d8dc';
  x.fillRect(1, 1, 54, 8); // 天板
  x.fillStyle = '#f0f0f2';
  x.fillRect(1, 1, 54, 1);
  x.fillStyle = '#9a9aa2';
  x.fillRect(6, 3, 16, 5); // 流し
  x.fillStyle = '#7ab8d8';
  x.fillRect(7, 4, 14, 3);
  x.fillStyle = '#2a2a30';
  fillCircle(x, 36, 5, 2); // コンロ
  fillCircle(x, 46, 5, 2);
  x.fillStyle = '#e8e0d0';
  x.fillRect(1, 10, 54, 15); // 戸棚
  x.fillStyle = '#b8ae9a';
  for (const dx of [1, 19, 37]) x.fillRect(dx + 17, 10, 1, 15);
  x.fillStyle = '#8a8070';
  for (const dx of [14, 22, 32, 40]) x.fillRect(dx, 16, 2, 1);
  return { img: c, ox: 28, oy: 25, solid: { w: 56, h: 10 } };
}

function fridge() {
  const [c, x] = makeCanvas(18, 34);
  x.fillStyle = '#7a8a92';
  x.fillRect(0, 0, 18, 34);
  x.fillStyle = '#e8f0f2';
  x.fillRect(1, 1, 16, 32);
  x.fillStyle = '#c8d4d8';
  x.fillRect(1, 12, 16, 1);
  x.fillRect(15, 3, 1, 6);
  x.fillRect(15, 15, 1, 8);
  x.fillStyle = '#f07890'; // マグネット
  x.fillRect(4, 4, 2, 2);
  x.fillStyle = '#f0c030';
  x.fillRect(7, 18, 2, 2);
  return { img: c, ox: 9, oy: 33, solid: { w: 18, h: 8 } };
}

// ダイニングテーブルと いす2つ
function diningTable() {
  const [c, x] = makeCanvas(36, 26);
  x.fillStyle = '#6a4428';
  x.fillRect(3, 0, 6, 8); // 奥のいす
  x.fillRect(27, 0, 6, 8);
  x.fillStyle = '#5a3a24';
  x.fillRect(0, 7, 36, 12);
  x.fillStyle = '#b07c4c';
  x.fillRect(1, 8, 34, 9);
  x.fillStyle = '#c8935e';
  x.fillRect(1, 8, 34, 1);
  x.fillStyle = '#f6f2ea'; // お皿
  x.fillRect(8, 11, 6, 3);
  x.fillRect(22, 11, 6, 3);
  x.fillStyle = '#5a3a24';
  x.fillRect(2, 19, 3, 7);
  x.fillRect(31, 19, 3, 7);
  return { img: c, ox: 18, oy: 25, solid: { w: 36, h: 9 } };
}

// 三段ケージ（てらまるのおうち）：白い金網、段ごとの棚、ハンモックとベッド
function cage() {
  const [c, x] = makeCanvas(30, 54);
  x.fillStyle = '#e8e4dc';
  x.fillRect(0, 50, 30, 4); // 台（キャスター）
  x.fillStyle = '#5a5a60';
  x.fillRect(2, 53, 2, 1);
  x.fillRect(26, 53, 2, 1);
  // 中（うすい影）
  x.fillStyle = '#d8d0c4';
  x.fillRect(1, 1, 28, 49);
  // 棚（3段）
  x.fillStyle = '#c8a070';
  for (const y of [16, 33]) { x.fillRect(1, y, 18, 3); }
  x.fillStyle = '#a87c50';
  for (const y of [18, 35]) x.fillRect(1, y, 18, 1);
  // 上の段：ハンモック
  x.fillStyle = '#f07890';
  x.fillRect(5, 9, 18, 2);
  x.fillRect(7, 11, 14, 2);
  x.fillStyle = '#ffffff';
  x.fillRect(9, 9, 2, 2);
  x.fillRect(15, 11, 2, 2);
  // まん中：はしご
  x.fillStyle = '#c8a070';
  x.fillRect(22, 19, 1, 14);
  x.fillRect(26, 19, 1, 14);
  for (let y = 21; y < 33; y += 3) x.fillRect(22, y, 5, 1);
  // 下の段：ベッド
  x.fillStyle = '#7a9ac8';
  x.fillRect(4, 43, 16, 6);
  x.fillStyle = '#f6f2ea';
  x.fillRect(6, 44, 12, 3);
  // 金網（白い格子）
  x.fillStyle = '#ffffff';
  for (let xx = 0; xx < 30; xx += 3) x.fillRect(xx, 0, 1, 50);
  x.fillRect(0, 0, 30, 1);
  x.fillRect(0, 17, 30, 1);
  x.fillRect(0, 34, 30, 1);
  x.fillStyle = '#9a9690'; // ふち
  x.fillRect(0, 0, 1, 50);
  x.fillRect(29, 0, 1, 50);
  x.fillRect(0, 49, 30, 1);
  return { img: c, ox: 15, oy: 53, solid: { w: 30, h: 8 } };
}

// キャットタワー（麻ひもの柱、3つの台、ぶら下がるボール）
function catTower() {
  const [c, x] = makeCanvas(22, 44);
  x.fillStyle = '#dcc488';
  x.fillRect(9, 6, 4, 36); // 柱（麻ひも）
  x.fillStyle = '#b89a5c';
  for (let y = 7; y < 42; y += 2) x.fillRect(9, y, 4, 1);
  x.fillStyle = '#8a5a3a';
  x.fillRect(1, 2, 20, 5); // 上の台
  x.fillRect(0, 22, 14, 4); // 中の台
  x.fillRect(2, 40, 18, 4); // 土台
  x.fillStyle = '#c87850';
  x.fillRect(2, 2, 18, 3);
  x.fillRect(1, 22, 12, 2);
  x.fillRect(3, 40, 16, 2);
  x.fillStyle = '#f6f2ea'; // ぶら下がるボール
  x.fillRect(17, 26, 1, 4);
  x.fillStyle = '#f07890';
  x.fillRect(16, 30, 3, 3);
  return { img: c, ox: 11, oy: 43, solid: { w: 18, h: 5 } };
}

// 三段ケージを横から見たところ（壁ぎわに90度まわして置く）：奥行きだけの細い姿
function cageSide() {
  const [c, x] = makeCanvas(20, 54);
  x.fillStyle = '#e8e4dc';
  x.fillRect(0, 50, 20, 4); // 台
  x.fillStyle = '#5a5a60';
  x.fillRect(1, 53, 2, 1);
  x.fillRect(17, 53, 2, 1);
  x.fillStyle = '#d8d0c4';
  x.fillRect(1, 1, 18, 49);
  // 棚（横から見ると細い板）
  x.fillStyle = '#c8a070';
  x.fillRect(1, 16, 12, 2);
  x.fillRect(7, 33, 12, 2);
  // 上の段：ハンモック（横から見ると、たれた布）
  x.fillStyle = '#f07890';
  x.fillRect(3, 8, 1, 2);
  x.fillRect(16, 8, 1, 2);
  x.fillRect(4, 10, 2, 1);
  x.fillRect(14, 10, 2, 1);
  x.fillRect(6, 11, 8, 2);
  // はしご（ななめ）
  x.fillStyle = '#c8a070';
  for (let i = 0; i < 14; i++) x.fillRect(14 - Math.floor(i / 3), 19 + i, 1, 1);
  for (let i = 0; i < 14; i++) x.fillRect(17 - Math.floor(i / 3), 19 + i, 1, 1);
  // 下の段：ベッド
  x.fillStyle = '#7a9ac8';
  x.fillRect(3, 44, 12, 5);
  x.fillStyle = '#f6f2ea';
  x.fillRect(5, 45, 8, 2);
  // 金網
  x.fillStyle = '#ffffff';
  for (let xx = 0; xx < 20; xx += 3) x.fillRect(xx, 0, 1, 50);
  x.fillRect(0, 0, 20, 1);
  x.fillRect(0, 17, 20, 1);
  x.fillRect(0, 34, 20, 1);
  x.fillStyle = '#9a9690';
  x.fillRect(0, 0, 1, 50);
  x.fillRect(19, 0, 1, 50);
  x.fillRect(0, 49, 20, 1);
  return { img: c, ox: 10, oy: 53, solid: { w: 20, h: 10 } };
}

// ---- 住宅地 ----

// 生け垣（家の前の、低い植えこみ）
function hedge() {
  const [c, x] = makeCanvas(16, 11);
  x.fillStyle = '#2f6e2a';
  x.fillRect(0, 3, 16, 8);
  x.fillRect(1, 2, 14, 1);
  x.fillStyle = '#4c9a3c';
  x.fillRect(1, 3, 14, 6);
  x.fillStyle = '#6cbc52';
  for (const [hx, hy] of [[2, 3], [6, 4], [10, 3], [13, 5], [4, 6], [9, 6]]) x.fillRect(hx, hy, 2, 1);
  x.fillStyle = '#5a3a24';
  x.fillRect(0, 9, 16, 2);
  return { img: c, ox: 8, oy: 10, solid: { w: 16, h: 4 } };
}

// 郵便ポスト（赤くて丸い頭）
function mailbox() {
  const [c, x] = makeCanvas(10, 18);
  x.fillStyle = '#7a1818';
  x.fillRect(1, 1, 8, 13);
  x.fillRect(2, 0, 6, 1);
  x.fillStyle = '#d83a30';
  x.fillRect(2, 1, 6, 12);
  x.fillStyle = '#f07060';
  x.fillRect(2, 1, 6, 1);
  x.fillStyle = '#3a1010';
  x.fillRect(3, 4, 4, 1); // 投入口
  x.fillStyle = '#ffffff';
  x.fillRect(3, 8, 4, 2); // 〒のふだ
  x.fillStyle = '#d83a30';
  x.fillRect(4, 8, 2, 1);
  x.fillStyle = '#3a3a3a';
  x.fillRect(4, 14, 2, 4);
  return { img: c, ox: 5, oy: 17, solid: { w: 6, h: 4 } };
}

// 止めてある自転車（横向き）
function bicycle() {
  const [c, x] = makeCanvas(22, 14);
  const wheel = (cx) => {
    x.fillStyle = '#2a2a30';
    x.fillRect(cx - 3, 6, 7, 1);
    x.fillRect(cx - 3, 12, 7, 1);
    x.fillRect(cx - 4, 7, 1, 5);
    x.fillRect(cx + 4, 7, 1, 5);
    x.fillStyle = '#a8a8b0';
    x.fillRect(cx, 7, 1, 5);
    x.fillRect(cx - 3, 9, 7, 1);
  };
  wheel(5);
  wheel(17);
  x.fillStyle = '#3a8ad0'; // フレーム
  x.fillRect(5, 9, 6, 1);
  x.fillRect(10, 5, 1, 5);
  x.fillRect(10, 5, 6, 1);
  x.fillRect(15, 5, 1, 4);
  x.fillRect(11, 8, 5, 1);
  x.fillStyle = '#2a2a30';
  x.fillRect(8, 3, 4, 2); // サドル
  x.fillRect(15, 2, 1, 3); // ハンドル
  x.fillRect(14, 1, 4, 1);
  x.fillStyle = '#c8c8d0';
  x.fillRect(17, 2, 3, 3); // かご
  return { img: c, ox: 11, oy: 13, solid: { w: 18, h: 4 } };
}

// ---- 公園の遊具（ブランコ・すべり台・砂場・ジャングルジム） ----
const INK = '#2a1d17';
// 1ドットのふちを付けた四角
function boxO(x, X, Y, w, h, col) {
  x.fillStyle = INK;
  x.fillRect(X - 1, Y - 1, w + 2, h + 2);
  x.fillStyle = col;
  x.fillRect(X, Y, w, h);
}

// ブランコ：赤い柱の門と、くさりでつった座席2つ
function swing() {
  const [c, x] = makeCanvas(46, 40);
  const pole = '#d04a3a';
  // 柱（左右とも ハの字の2本）
  for (const [x0, dir] of [[3, 1], [42, -1]]) {
    for (let y = 2; y < 38; y++) {
      const off = Math.floor((38 - y) / 10) * dir;
      x.fillStyle = INK;
      x.fillRect(x0 + off - 1, y, 4, 1);
      x.fillStyle = pole;
      x.fillRect(x0 + off, y, 2, 1);
    }
  }
  boxO(x, 2, 2, 42, 3, pole); // 上の横棒
  // くさりと座席
  for (const sx of [12, 28]) {
    x.fillStyle = '#8a8a92';
    for (let y = 6; y < 27; y += 2) { x.fillRect(sx, y, 1, 1); x.fillRect(sx + 6, y, 1, 1); }
    boxO(x, sx - 1, 27, 9, 2, '#f0c040');
  }
  return { img: c, ox: 23, oy: 38, solid: { w: 44, h: 3 } };
}

// すべり台：右にはしご、上に台、左へすべる面
function slide() {
  const [c, x] = makeCanvas(52, 40);
  const metal = '#5aa0d8';
  // すべる面（左下へ）
  for (let i = 0; i < 30; i++) {
    const X = 6 + i;
    const Y = 36 - Math.floor(i * 0.9);
    x.fillStyle = INK;
    x.fillRect(X, Y - 1, 1, 6);
    x.fillStyle = '#f0c040';
    x.fillRect(X, Y, 1, 4);
  }
  x.fillStyle = INK;
  x.fillRect(2, 33, 6, 6);
  x.fillStyle = '#f0c040';
  x.fillRect(3, 34, 5, 4);
  // 台
  boxO(x, 34, 8, 12, 3, metal);
  // 柱
  boxO(x, 35, 11, 2, 27, metal);
  boxO(x, 44, 11, 2, 27, metal);
  // てすり
  boxO(x, 34, 2, 1, 6, metal);
  boxO(x, 45, 2, 1, 6, metal);
  boxO(x, 34, 2, 12, 1, metal);
  // はしごの段
  x.fillStyle = INK;
  for (let y = 15; y < 37; y += 5) x.fillRect(37, y, 7, 2);
  x.fillStyle = '#d8d8e0';
  for (let y = 15; y < 37; y += 5) x.fillRect(37, y, 7, 1);
  return { img: c, ox: 26, oy: 38, solid: { w: 46, h: 4 } };
}

// 砂場：木のわくの中に砂。バケツとシャベル（上を歩ける）
function sandbox() {
  const [c, x] = makeCanvas(48, 26);
  boxO(x, 1, 1, 46, 24, '#a87848'); // わく
  x.fillStyle = '#ecd8a6';
  x.fillRect(4, 4, 40, 18); // 砂
  x.fillStyle = '#dcc28a';
  for (const [X, Y] of [[8, 7], [20, 14], [33, 9], [14, 18], [38, 17], [27, 6]]) x.fillRect(X, Y, 3, 1);
  // 砂山
  x.fillStyle = '#dcc28a';
  x.fillRect(10, 11, 9, 3);
  x.fillRect(12, 9, 5, 2);
  // バケツ（赤）とシャベル（青）
  boxO(x, 31, 12, 6, 6, '#e05a5a');
  x.fillStyle = INK;
  x.fillRect(31, 11, 6, 1);
  boxO(x, 22, 17, 6, 2, '#4a8ad0');
  boxO(x, 27, 16, 3, 4, '#4a8ad0');
  return { img: c, ox: 24, oy: 25, solid: null };
}

// ジャングルジム：色つきの鉄の棒を組んだ立方体
function jungleGym() {
  const [c, x] = makeCanvas(40, 40);
  const cols = ['#e05a5a', '#f0c040', '#4a8ad0', '#5ab060'];
  // うしろの面（少し上・右にずらす）と前の面
  const grid = (ox, oy, col) => {
    for (let i = 0; i < 4; i++) {
      boxO(x, ox + i * 10, oy, 2, 30, col);
      boxO(x, ox, oy + i * 10, 32, 2, cols[(i + 1) % 4]);
    }
  };
  grid(6, 2, cols[2]);
  grid(1, 7, cols[0]);
  return { img: c, ox: 18, oy: 39, solid: { w: 34, h: 5 } };
}

// 空き地の土管（3本つみ。ボスねこの なわばり）：口を手前に向けたコンクリートの筒
function pipes() {
  const [c, x] = makeCanvas(46, 36);
  const pipe = (cx, cy) => {
    x.fillStyle = INK;
    fillCircle(x, cx, cy, 11);
    x.fillStyle = '#b4b0a8';
    fillCircle(x, cx, cy, 10);
    x.fillStyle = INK;
    fillCircle(x, cx, cy, 7);
    x.fillStyle = '#4a4648';
    fillCircle(x, cx, cy, 6);
  };
  pipe(12, 24);
  pipe(34, 24);
  pipe(23, 11);
  return { img: c, ox: 23, oy: 35, solid: { w: 42, h: 8 } };
}

// バス停：ポールの上に まるい 標識、まん中に 時刻表
function busStop() {
  const [c, x] = makeCanvas(14, 32);
  x.fillStyle = INK;
  x.fillRect(5, 9, 4, 22); // ポール（ふち）
  x.fillStyle = '#b8bcc4';
  x.fillRect(6, 10, 2, 21);
  x.fillStyle = INK;
  fillCircle(x, 7, 6, 6);
  x.fillStyle = '#f6f2ea';
  fillCircle(x, 7, 6, 5);
  x.fillStyle = '#3a8ad0';
  fillCircle(x, 7, 6, 3);
  x.fillStyle = INK;
  x.fillRect(3, 15, 8, 8); // 時刻表
  x.fillStyle = '#f6f2ea';
  x.fillRect(4, 16, 6, 6);
  x.fillStyle = '#8a8a92';
  for (const yy of [17, 19, 21]) x.fillRect(5, yy, 4, 1);
  x.fillStyle = INK;
  x.fillRect(3, 30, 8, 2); // 台
  return { img: c, ox: 7, oy: 31, solid: { w: 6, h: 3 } };
}

// 駅前の 時計（ポールの上に まるい 時計）
function clockPole() {
  const [c, x] = makeCanvas(16, 40);
  x.fillStyle = INK;
  x.fillRect(6, 13, 4, 26);
  x.fillStyle = '#5a6a7a';
  x.fillRect(7, 14, 2, 25);
  x.fillStyle = INK;
  fillCircle(x, 8, 7, 7);
  x.fillStyle = '#f6f2ea';
  fillCircle(x, 8, 7, 6);
  x.fillStyle = INK;
  x.fillRect(8, 3, 1, 5); // 長い針
  x.fillRect(8, 7, 3, 1); // 短い針
  x.fillRect(4, 38, 8, 2);
  return { img: c, ox: 8, oy: 39, solid: { w: 8, h: 4 } };
}

// お寺の 山門（参道を またぐ 門。かわらの 屋根と 朱色の 柱 4本。くぐれる）
// newRoof：入母屋造の 新しい 屋根（art/tatemono.js）
export function sanmon(newRoof = false) {
  const W = 96, H = 56, up = newRoof ? 2 : 0; // むねの かざりの 分
  const [c, x] = makeCanvas(W, H + up);
  x.translate(0, up);
  const RED = '#c8402a';
  // 柱（外に 2本、内に 2本。内の 2本の 間を 通る）
  for (const cx of [6, 24, 68, 86]) {
    x.fillStyle = INK;
    x.fillRect(cx - 1, 18, 6, 38);
    x.fillStyle = RED;
    x.fillRect(cx, 18, 4, 38);
  }
  // はり
  x.fillStyle = INK;
  x.fillRect(2, 17, 92, 6);
  x.fillStyle = RED;
  x.fillRect(3, 18, 90, 4);
  // 屋根（上が せまい）
  if (newRoof) gateRoof(x, 0, 0, W, 18, 'irimoya');
  else {
  const roof = '#4a4e58';
  for (let yy = 0; yy < 16; yy++) {
    const k = Math.floor(14 * (1 - yy / 15));
    x.fillStyle = yy % 4 === 3 ? '#3a3e46' : roof;
    x.fillRect(k, yy + 1, W - k * 2, 1);
  }
  x.fillStyle = INK;
  x.fillRect(14, 0, W - 28, 1);
  x.fillRect(0, 17, W, 1);
  x.fillStyle = '#6a6e78';
  x.fillRect(14, 1, W - 28, 2); // むね
  }
  // まん中の 大きな ちょうちん
  x.fillStyle = INK;
  fillEllipse(x, 48, 30, 8, 9);
  x.fillStyle = '#d84a3a';
  fillEllipse(x, 48, 30, 7, 8);
  x.fillStyle = '#b8302a';
  for (const yy of [25, 30, 35]) x.fillRect(42, yy, 13, 1);
  x.fillStyle = INK;
  x.fillRect(44, 21, 9, 2);
  x.fillRect(44, 38, 9, 2);
  return { img: c, ox: 48, oy: 55 + up, solid: null };
}

// 神社の 鳥居（朱色。くぐれる）
function torii() {
  const W = 44, H = 40;
  const [c, x] = makeCanvas(W, H);
  const RED = '#d8482e';
  for (const cx of [8, 32]) {
    x.fillStyle = INK;
    x.fillRect(cx - 1, 8, 6, 32);
    x.fillStyle = RED;
    x.fillRect(cx, 8, 4, 32);
  }
  // かさ木（上の 黒い 横木。はしが そり上がる）
  x.fillStyle = INK;
  x.fillRect(0, 0, 2, 2);
  x.fillRect(W - 2, 0, 2, 2);
  x.fillRect(1, 2, W - 2, 4);
  x.fillStyle = '#3a3a40';
  x.fillRect(2, 3, W - 4, 2);
  x.fillStyle = INK;
  x.fillRect(3, 6, W - 6, 2);
  x.fillStyle = RED;
  x.fillRect(4, 6, W - 8, 1);
  // ぬき（下の 横木）
  x.fillStyle = INK;
  x.fillRect(4, 13, W - 8, 4);
  x.fillStyle = RED;
  x.fillRect(5, 14, W - 10, 2);
  return { img: c, ox: 22, oy: 39, solid: null };
}

// 石の 灯ろう
function tourou() {
  const [c, x] = makeCanvas(14, 26);
  const S = '#b4b0a8', D = '#8a867e';
  x.fillStyle = INK;
  x.fillRect(5, 0, 4, 2);
  x.fillRect(1, 2, 12, 4);
  x.fillRect(3, 6, 8, 7);
  x.fillRect(5, 13, 4, 9);
  x.fillRect(2, 22, 10, 4);
  x.fillStyle = S;
  x.fillRect(6, 1, 2, 1);
  x.fillRect(2, 3, 10, 2);
  x.fillRect(4, 7, 6, 5);
  x.fillRect(6, 14, 2, 8);
  x.fillRect(3, 23, 8, 2);
  x.fillStyle = D;
  x.fillRect(2, 4, 10, 1);
  x.fillStyle = '#f0d070'; // 火を 入れる まど
  x.fillRect(5, 8, 4, 3);
  return { img: c, ox: 7, oy: 25, solid: { w: 10, h: 4 } };
}

// よるの はんかがい：ちょうちん（ぼうの 上に 赤い ちょうちん 2つ。light：夜に 光る まるの 大きさ）
function chochin() {
  const [c, x] = makeCanvas(22, 40);
  x.fillStyle = INK;
  x.fillRect(10, 6, 3, 34);
  x.fillStyle = '#6a4a30';
  x.fillRect(11, 7, 1, 33);
  x.fillStyle = INK;
  x.fillRect(1, 5, 20, 2); // うで
  for (const cx of [4, 17]) {
    x.fillStyle = INK;
    x.fillRect(cx - 4, 8, 9, 13);
    x.fillStyle = '#e84a3a';
    x.fillRect(cx - 3, 9, 7, 11);
    x.fillStyle = '#b8302a';
    for (const yy of [11, 14, 17]) x.fillRect(cx - 3, yy, 7, 1);
    x.fillStyle = INK;
    x.fillRect(cx - 2, 7, 5, 1);
    x.fillRect(cx - 2, 21, 5, 1);
  }
  x.fillRect(6, 38, 11, 2);
  return { img: c, ox: 11, oy: 39, solid: { w: 6, h: 4 }, light: { dy: -25, r: 26 } };
}

// 屋台（のれんと 赤い ちょうちん、木の 台。まわりに 人が 立つ）
// のれんには お店の 名前を 1まいに 1字ずつ 書く（絵の しるしでは 何の 屋台か わからないため）
// style：yakitori（白い のれんに 赤い 字）| ramen（赤い のれんに 白い 字）| oden（紺の のれんに 白い 字）| amazake（白い のれんに 紺の 字）| takoyaki（オレンジの のれんに 白い 字）| kakigori（白い のれんに 青い 字「こおり」）
const YATAI = {
  yakitori: { noren: '#f6f2ea', mark: '#d84040', word: 'やきとり' },
  ramen: { noren: '#c8302a', mark: '#f6f2ea', word: 'ラーメン' },
  oden: { noren: '#2a3a6a', mark: '#f6f2ea', word: 'おでん' },
  amazake: { noren: '#f6f2ea', mark: '#2a3a6a', word: 'あまざけ' },
  takoyaki: { noren: '#f08030', mark: '#f6f2ea', word: 'たこやき' },
  kakigori: { noren: '#f6f2ea', mark: '#2a6ab0', word: 'こおり' },
};
function yatai(style = 'yakitori') {
  const Y = YATAI[style];
  const W = 54, H = 40, PW = 9; // PW：のれん 1まいの はば（字が 入る）
  const [c, x] = makeCanvas(W, H);
  // 屋根
  x.fillStyle = INK;
  x.fillRect(0, 0, W, 8);
  x.fillStyle = '#8a5a34';
  x.fillRect(1, 1, W - 2, 6);
  x.fillStyle = '#a8703e';
  x.fillRect(1, 1, W - 2, 2);
  // はしら
  x.fillStyle = INK;
  x.fillRect(3, 8, 3, 32);
  x.fillRect(W - 6, 8, 3, 32);
  // のれん（字の 数だけ）と 字
  const chars = [...Y.word];
  chars.forEach((ch, i) => {
    const nx = 6 + i * PW;
    x.fillStyle = INK;
    x.fillRect(nx, 8, PW, 12);
    x.fillStyle = Y.noren;
    x.fillRect(nx + 1, 8, PW - 2, 11);
    drawText(x, ch, nx + 1, 10, { font: 'small', color: Y.mark });
  });
  // ちょうちん
  x.fillStyle = INK;
  x.fillRect(W - 10, 8, 8, 10);
  x.fillStyle = '#e84a3a';
  x.fillRect(W - 9, 9, 6, 8);
  // 台
  x.fillStyle = INK;
  x.fillRect(1, 24, W - 2, 16);
  x.fillStyle = '#9a6a3c';
  x.fillRect(2, 25, W - 4, 14);
  x.fillStyle = '#c08a58';
  x.fillRect(2, 25, W - 4, 2);
  x.fillStyle = '#7a5030';
  for (let xx = 8; xx < W - 4; xx += 8) x.fillRect(xx, 28, 1, 11);
  return { img: c, ox: W / 2, oy: 39, solid: { w: W - 4, h: 10 }, light: { dy: -20, r: 38 } };
}

// 絵を 文字の 行で かく（'.' は すきま）
function fromRows(rows, pal) {
  const [c, x] = makeCanvas(rows[0].length, rows.length);
  rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(xx, yy, 1, 1); } }));
  return c;
}

// パラソル（すなはま）：かさは しまの 色 c1・c2（上の 1点から 放射状に わける）。ぼうは 白
function parasol(c1, c2) {
  const W = 36, H = 40, cx = 18, cy = 12, rx = 16, ry = 10, flat = cy + 3;
  const [c, x] = makeCanvas(W, H);
  // ぼう
  x.fillStyle = INK; x.fillRect(16, 10, 4, H - 10);
  x.fillStyle = '#eeeae0'; x.fillRect(17, 11, 2, H - 12);
  // かさ（ふち → しま）
  const inside = (px, py, r) => py <= flat + (r ? 0 : 1) && ((px + 0.5 - cx) / (rx + r)) ** 2 + ((py + 0.5 - cy) / (ry + r)) ** 2 <= 1;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    if (inside(px, py, 0)) {
      const a = Math.atan2(px + 0.5 - cx, py + 0.5 - (cy - 14));
      x.fillStyle = Math.floor((a + Math.PI) / (Math.PI / 14)) % 2 ? c1 : c2;
    } else if (inside(px, py, 1)) x.fillStyle = INK;
    else continue;
    x.fillRect(px, py, 1, 1);
  }
  // てっぺんの つまみ
  x.fillStyle = INK; x.fillRect(17, 0, 2, 2);
  return { img: c, ox: 18, oy: H - 1, solid: { w: 4, h: 3 } };
}

// シーサー（石の 台に すわる。口を あけた 阿 と とじた 吽）。たてがみ m・顔と 体 f/b・台 p
const SHISA_PAL = { o: INK, m: '#b8562a', f: '#e08a4a', b: '#e08a4a', e: '#fbf8f0', n: '#7a3a1a', W: '#fbf8f0', p: '#b0aca4' };
function shisa(open) {
  const rows = open ? [
    '....oooooooo....',
    '..oommmmmmmmoo..',
    '.ommmmmmmmmmmmo.',
    '.ommffffffffmmo.',
    'ommfeoffffeofmmo',
    'ommffffnnffffmmo',
    '.ommfoWWWWofmmo.',
    '.ommfoooooofmmo.',
    '..oomffffffmoo..',
    '...obbbbbbbbo...',
    '..obbbbbbbbbbo..',
    '..obbmbbbbmbbo..',
    '..obbbbbbbbbbo..',
    '..offbbbbbbffo..',
    '.oooooooooooooo.',
    '.oppppppppppppo.',
    '.oppppppppppppo.',
    '.oooooooooooooo.',
  ] : [
    '....oooooooo....',
    '..oommmmmmmmoo..',
    '.ommmmmmmmmmmmo.',
    '.ommffffffffmmo.',
    'ommfeoffffeofmmo',
    'ommffffnnffffmmo',
    '.ommffffffffmmo.',
    '.ommfoooooofmmo.',
    '..oomffffffmoo..',
    '...obbbbbbbbo...',
    '..obbbbbbbbbbo..',
    '..obbmbbbbmbbo..',
    '..obbbbbbbbbbo..',
    '..offbbbbbbffo..',
    '.oooooooooooooo.',
    '.oppppppppppppo.',
    '.oppppppppppppo.',
    '.oooooooooooooo.',
  ];
  return { img: fromRows(rows, SHISA_PAL), ox: 8, oy: rows.length - 1, solid: { w: 14, h: 4 } };
}

// ヤシの木（海がわの 歩道）：少し まがった みき（ふしの 線）、上に 葉 5まいと ヤシの 実
function palmTree() {
  const W = 44, H = 62;
  const [c, x] = makeCanvas(W, H);
  const tx = (y) => 22 + Math.round(3 * Math.sin((H - y) / 14));
  // みき（ふち → 中）
  for (const [col, w] of [[INK, 7], ['#a87a4a', 5]]) {
    x.fillStyle = col;
    for (let y = 16; y < H; y++) x.fillRect(tx(y) - (w >> 1), y, w, 1);
  }
  x.fillStyle = '#7a5530';
  for (let y = 20; y < H - 1; y += 4) x.fillRect(tx(y) - 2, y, 5, 1);
  // 葉：てっぺんから 5方向へ たれる（ふち → 葉 → まん中の すじ）
  const top = [tx(16), 15];
  const leaves = [[-1, -0.2], [-0.8, -0.9], [0.1, -1], [0.85, -0.8], [1, -0.15]];
  const path = ([dx, dy]) => { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([top[0] + dx * 19 * t, top[1] + dy * 12 * t + 10 * t * t]); } return pts; };
  for (const [col, w] of [[INK, 5], ['#3a9a4a', 3], ['#2a7a3a', 1]]) {
    x.fillStyle = col;
    for (const l of leaves) for (const [px, py] of path(l)) { const ww = col === INK ? w : w; x.fillRect(Math.round(px - ww / 2), Math.round(py - ww / 2), ww, ww); }
  }
  // ヤシの 実
  for (const [px, py] of [[top[0] - 3, top[1] + 3], [top[0] + 2, top[1] + 4]]) { x.fillStyle = INK; fillCircle(x, px, py, 2); x.fillStyle = '#6a4a24'; fillCircle(x, px, py, 1); }
  return { img: c, ox: tx(H - 1), oy: H - 1, solid: { w: 8, h: 4 } };
}

// 橋の らんかん（川を たてに わたる 橋の 左右の はし。上から 見て たてに 長い）
// 親柱（はしの 太い 柱）を 上と 下に、あいだは 細い 柱と 上の 手すり。L：手すりの 長さ（ドット）
// 石（灰色）。絵は はば 8・高さ L+10、足もと（ox, oy）は 下の まん中。橋の 歩く ところの 外（川の 上）に おく
const RAIL = { top: '#c8c4bc', side: '#8a8680', post: '#b0aca4', cap: '#dcd8d0' };
function bridgeRail(L = 64) {
  const S = RAIL;
  const W = 8, H = L + 10;
  const [c, x] = makeCanvas(W, H);
  // 手すり（上の 面と、川がわの 横の 面）
  x.fillStyle = INK;
  x.fillRect(2, 4, 4, H - 8);
  x.fillStyle = S.side;
  x.fillRect(3, 4, 2, H - 8);
  x.fillStyle = S.top;
  x.fillRect(3, 4, 1, H - 8);
  // 細い 柱（12ドットごと）
  for (let y = 14; y < H - 14; y += 12) {
    x.fillStyle = INK;
    x.fillRect(1, y, 6, 4);
    x.fillStyle = S.post;
    x.fillRect(2, y + 1, 4, 2);
  }
  // 親柱（上と 下）。上に かざり（cap）
  for (const y of [0, H - 10]) {
    x.fillStyle = INK;
    x.fillRect(0, y, W, 10);
    x.fillStyle = S.post;
    x.fillRect(1, y + 3, W - 2, 6);
    x.fillStyle = S.cap;
    x.fillRect(1, y + 1, W - 2, 2);
  }
  return { img: c, ox: W / 2, oy: H - 1, under: true }; // under：ひくい らんかんなので、人や 猫は いつも その 前に 描く
}

// ベンチで ねている よっぱらい（よるの はんかがい）：ベンチの 上に あおむけ（頭は 向かって 左）。目を とじている
function benchSleeper(look) {
  const bench = (MACHI.on ? benchNew() : makeBench()).img;
  const p = makePerson(look);
  const px = p.getContext('2d');
  const skin = look.skin;
  for (const ex of [4, 8]) { px.fillStyle = skin; px.fillRect(ex, 8, 2, 2); px.fillStyle = INK; px.fillRect(ex, 9, 2, 1); } // とじた 目
  const [c, x] = makeCanvas(32, 24);
  x.drawImage(bench, 2, 24 - bench.height);
  x.save(); x.translate(1, 3 + p.width); x.rotate(-Math.PI / 2); x.drawImage(p, 0, 0); x.restore();
  return { img: c, ox: 16, oy: 23, solid: { w: 26, h: 5 } };
}

// 置き看板（スナック・バーの 前。光る）
function standSign(neon) {
  const [c, x] = makeCanvas(12, 16);
  x.fillStyle = INK;
  x.fillRect(0, 0, 12, 12);
  x.fillStyle = neon;
  x.fillRect(1, 1, 10, 10);
  x.fillStyle = '#2a1a3a';
  x.fillRect(2, 2, 8, 8);
  x.fillStyle = neon;
  x.fillRect(3, 4, 6, 1);
  x.fillRect(3, 7, 4, 1);
  x.fillStyle = INK;
  x.fillRect(2, 12, 1, 4);
  x.fillRect(9, 12, 1, 4);
  return { img: c, ox: 6, oy: 15, solid: { w: 10, h: 3 }, light: { dy: -8, r: 14 } };
}

// 雪を かぶった 木（針葉樹。ゆきの きたぐに）：3段の 三角の 葉に、それぞれ 上から 雪が つもる
function snowTree() {
  const [c, x] = makeCanvas(26, 40);
  const LEAF = '#2f5e3a', SNOW = '#f6f8fc', SNOWD = '#d6dee8';
  x.fillStyle = '#5a3a24';
  x.fillRect(11, 31, 4, 8);
  // 葉の 段（上から）：[上の y, 高さ, 下の はば]
  const tiers = [[2, 12, 12], [10, 13, 18], [19, 13, 24]];
  for (const [ty, th, bw] of tiers) {
    for (let i = 0; i < th; i++) {
      const w = Math.max(2, Math.round((bw * (i + 1)) / th));
      const xx = 13 - Math.floor(w / 2);
      x.fillStyle = INK; x.fillRect(xx - 1, ty + i, w + 2, 1);
      x.fillStyle = LEAF; x.fillRect(xx, ty + i, w, 1);
      // 雪：段の 上 半分は 白（はしは 葉が のぞく）、下の はしに うすい 影の 線
      if (i < th * 0.55) { x.fillStyle = SNOW; x.fillRect(xx + (i > 2 ? 1 : 0), ty + i, Math.max(1, w - (i > 2 ? 2 : 0)), 1); }
      if (Math.abs(i - Math.round(th * 0.55)) < 1) { x.fillStyle = SNOWD; x.fillRect(xx + 2, ty + i, Math.max(1, w - 4), 1); }
    }
    x.fillStyle = INK; x.fillRect(13 - Math.floor(bw / 2) - 1, ty + th, bw + 2, 1);
  }
  x.fillStyle = INK; x.fillRect(12, 1, 2, 1);
  return { img: c, ox: 13, oy: 38, solid: { w: 8, h: 4 } };
}

// 雪を かぶった 落葉樹（冬で 葉が ない）：幹から 枝が 広がり、枝の 上に 雪が つもる
function snowTreeBare() {
  const [c, x] = makeCanvas(26, 36);
  const TR = '#6a4a30', SNOW = '#f6f8fc';
  const px = (xx, yy, col) => { x.fillStyle = col; x.fillRect(xx, yy, 1, 1); };
  const line = (x0, y0, x1, y1, w = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) { const xx = Math.round(x0 + ((x1 - x0) * i) / n), yy = Math.round(y0 + ((y1 - y0) * i) / n); x.fillStyle = TR; x.fillRect(xx, yy, w, 1); }
  };
  // 幹と 枝
  x.fillStyle = TR; x.fillRect(11, 18, 4, 17);
  const branches = [[12, 18, 4, 9], [13, 16, 21, 7], [12, 12, 7, 3], [13, 12, 18, 2], [12, 10, 12, 1], [12, 20, 1, 15], [14, 20, 24, 14], [13, 14, 9, 8], [13, 14, 17, 9]];
  for (const [a, b, cc, d] of branches) line(a, b + 2, cc, d + 2, 2); // 上に 雪と ふちの ぶん 2ドット あける
  // ふち（雪の 上も ふくめて あとで 外がわに 線）
  // 枝の 上に 雪：枝の ドットの すぐ 上を 白く
  const img = x.getImageData(0, 0, 26, 36);
  const isTr = (xx, yy) => yy >= 0 && img.data[(yy * 26 + xx) * 4 + 3] > 0;
  for (let yy = 1; yy < 36; yy++) for (let xx = 0; xx < 26; xx++) if (isTr(xx, yy) && !isTr(xx, yy - 1) && yy < 26) px(xx, yy - 1, SNOW);
  // 外がわの ふち：はしに ついた 雪や 枝の 先も かこめるように、まわりに 1ドット ずつ 広げた 絵に うつしてから 描く
  const [c2, x2] = makeCanvas(28, 38);
  x2.drawImage(c, 1, 1);
  const all = x2.getImageData(0, 0, 28, 38);
  const on = (xx, yy) => xx >= 0 && yy >= 0 && xx < 28 && yy < 38 && all.data[(yy * 28 + xx) * 4 + 3] > 0;
  x2.fillStyle = INK;
  for (let yy = 0; yy < 38; yy++) for (let xx = 0; xx < 28; xx++) if (!on(xx, yy) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => on(xx + dx, yy + dy))) x2.fillRect(xx, yy, 1, 1);
  return { img: c2, ox: 14, oy: 36, solid: { w: 6, h: 4 } };
}

// 雪だるま（2段。バケツの 帽子・炭の 目・にんじんの 鼻・木の 枝の 手）
function snowman() {
  const [c, x] = makeCanvas(22, 26);
  const W = '#f6f8fc';
  x.fillStyle = INK; fillCircle(x, 11, 18, 7); fillCircle(x, 11, 9, 5);
  x.fillStyle = W; fillCircle(x, 11, 18, 6); fillCircle(x, 11, 9, 4);
  // 下の 玉は 地面に すわって 平ら（下の まるみを けずる）
  x.clearRect(0, 23, 22, 3);
  x.fillStyle = INK; x.fillRect(5, 23, 12, 1);
  x.fillStyle = W; x.fillRect(6, 22, 10, 1);
  // 枝の 手
  x.fillStyle = '#6a4a2a';
  x.fillRect(1, 13, 4, 1); x.fillRect(0, 12, 1, 1); x.fillRect(17, 13, 4, 1); x.fillRect(21, 12, 1, 1);
  // バケツの 帽子
  x.fillStyle = INK; x.fillRect(7, 1, 8, 5);
  x.fillStyle = '#d84a3a'; x.fillRect(8, 2, 6, 3);
  // 顔：炭の 目・にんじんの 鼻
  x.fillStyle = INK; x.fillRect(9, 8, 1, 1); x.fillRect(12, 8, 1, 1);
  x.fillStyle = '#f08a30'; x.fillRect(10, 10, 3, 1);
  // ボタン
  x.fillStyle = INK; x.fillRect(11, 16, 1, 1); x.fillRect(11, 19, 1, 1);
  return { img: c, ox: 11, oy: 23, solid: { w: 12, h: 4 } };
}

// 街灯
function streetLamp() {
  const [c, x] = makeCanvas(14, 44);
  x.fillStyle = INK;
  x.fillRect(6, 8, 3, 36);
  x.fillStyle = '#5a6a7a';
  x.fillRect(7, 9, 1, 35);
  x.fillStyle = INK;
  x.fillRect(1, 2, 12, 7);
  x.fillStyle = '#f8e8a0';
  x.fillRect(2, 4, 10, 4);
  x.fillStyle = '#4a5a6a';
  x.fillRect(2, 2, 10, 2);
  x.fillStyle = INK;
  x.fillRect(3, 42, 9, 2);
  return { img: c, ox: 7, oy: 43, solid: { w: 6, h: 4 }, light: { dy: -38, r: 40 } };
}

export const PROPS = {};

export function buildProps() {
  Object.assign(PROPS, {
    tree: MACHI.on ? { ...treeNew(0), variants: [treeNew(0), treeNew(1)] } : tree(),
    scratch: scratchPole(),
    water: waterBowl(),
    litter: litterBox(),
    bench: makeBench(),
    vending: vending(),
    fountain: fountain(),
    flowerpot: MACHI.on ? flowerpotNew() : flowerpot(),
    sofaBack: sofaBack(),
    tv: tv(),
    lowTable: lowTable(),
    counter: counter(),
    fridge: fridge(),
    diningTable: diningTable(),
    cage: cage(),
    hedge: MACHI.on ? hedgeNew() : hedge(),
    mailbox: mailbox(),
    bicycle: bicycle(),
    cageSide: cageSide(),
    catTower: catTower(),
    swing: swing(),
    slide: slide(),
    sandbox: sandbox(),
    jungleGym: jungleGym(),
    pipes: pipes(),
    busStop: busStop(),
    clockPole: clockPole(),
    sanmon: sanmon(MACHI.on),
    torii: torii(),
    tourou: tourou(),
    chochin: chochin(),
    yatai: yatai(),
    snowTree: snowTree(),
    snowman: snowman(),
    snowTreeBare: snowTreeBare(),
    yataiRamen: yatai('ramen'),
    yataiOden: yatai('oden'),
    yataiAmazake: yatai('amazake'),
    yataiTakoyaki: yatai('takoyaki'),
    bridgeRail: bridgeRail(),
    yataiKakigori: yatai('kakigori'),
    parasol: parasol('#e04040', '#f6f2ea'),
    parasolB: parasol('#3a8ad0', '#f6f2ea'),
    parasolC: parasol('#f0c020', '#40a860'),
    shisa: shisa(true),
    shisaB: shisa(false),
    palmTree: palmTree(),
    benchSleeper: benchSleeper(TARGETS.yopparai.look),
    benchSleeperB: benchSleeper(TARGETS.yopparaiB.look),
    standSign: standSign('#f070c0'),
    standSignB: standSign('#40d8f0'),
    streetLamp: streetLamp(),
    dohyo: dohyoProp(), // 大相撲の 会場の 土俵（art/dohyo.js。x, y は 輪の まん中）
    tsuriyane: tsuriyaneProp(), // 土俵の 上の つり屋根（x, y は 土俵と 同じ）
    masu: masuProp('#7a3a8a'), // ますせき（24×17。ざぶとん 4まい）
    // あきはばらの クレーンゲームの 台（色ちがい 3つを まぜて ならべる。art/akiba.js）と ガチャガチャ（白い わく。カードと カプセルの ならびが ちがう 6つ）
    craneGame: craneGameProp(CRANE_COLORS.craneGame),
    craneGameB: craneGameProp(CRANE_COLORS.craneGameB),
    craneGameC: craneGameProp(CRANE_COLORS.craneGameC),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((k) => [k ? `gacha${k + 1}` : 'gacha', gachaProp({ seed: k })])),
    zooFence: zooFenceProp(), // うえのの 動物園の さく（drawH・drawV。game/ueno.js）・表門（看板）・スワンボート（2コマ）・ボート乗り場（art/ueno.js）
    zoomon: zoomonProp(),
    swanBoat: swanBoatProp(),
    boatDock: boatDockProp(),
    kaminarimon: kaminarimonProp(MACHI.on ? 8 : null), // あさくさの かみなりもん・五重塔・常香炉（けむり 3コマ）・人力車（車輪 2コマ）（art/asakusa.js）
    gojunoto: gojunotoProp(MACHI.on),
    jokoro: jokoroProp(),
    jinrikisha: jinrikishaProp(),
    // スカイツリーの ふもと（art/skytree.js）：キッチンカー（yatai〇〇 なので 前に お店の 人が 立つ）と 押上駅の 入口
    yataiTaiyaki: kitchenCarProp('#f0a040', tr('sign.taiyaki'), TAIYAKI_GOODS),
    yataiSoftcream: kitchenCarProp('#f6c8d8', tr('sign.softcream'), SOFT_GOODS),
    subway: (MACHI.on ? subwayEntranceNew : subwayEntranceProp)(tr('sign.oshiage')),
    // 富士山（art/fuji.js）：五合目の 登山口の 看板・レストハウス・岩、山頂の 奥宮・山小屋
    tozanguchi: tozanguchiProp(tr('sign.fujinomiyaguchi'), tr('sign.gogome2400')),
    resthouse: resthouseProp(tr('sign.resthouse')),
    lavaRock: lavaRockProp(true),
    lavaRockS: lavaRockProp(false),
    okumiya: okumiyaProp(tr('sign.okumiya')),
    yamagoya: yamagoyaProp(tr('sign.yamagoya')),
    yubinkyoku: yamagoyaProp(tr('sign.yubin'), '#c83a3a'), // 富士山頂 郵便局（あかい やね）
    kengamine: monumentProp(tr('sign.kengamine'), tr('sign.kengamine2')), // 剣ヶ峰の 石碑（日本最高峰）
    sokkojo: sokkojoProp(), // 旧富士山測候所
    dake: dakeProp(true), // 火口の ふちの 峰
    dakeS: dakeProp(false),
    fujikan: yamagoyaProp(tr('sign.fujikan')), // 頂上富士館
    ginmeikan: yamagoyaProp(tr('sign.ginmeikan'), '#8a5a3a'), // 銀明館
    tokyoya: yamagoyaProp(tr('sign.tokyoya'), '#3a7a5a'), // 東京屋（吉田口頂上）
    kusushi: okumiyaProp(tr('sign.kusushi')), // 久須志神社（吉田口・須走口 頂上）
    sakuraTree: sakuraTreeProp(false), // 奥宮の 奥の 桜の せかい
    sakuraTreeBig: sakuraTreeProp(true),
    escalator: escalatorProp(), // デパートの エスカレーター（art/depato.js）
    waterServer: waterServerProp(), // デパートの ウォーターサーバー（水のみ）
    pillar: pillarProp(), // デパートの はしら（下に 麻ひも。爪とぎ）
    paperCup: paperCupProp(), // 水の 入った 紙コップ（ウォーターサーバーを 売る 人が 床に おく）
  });
  // 街の 小物は 新しい 絵に（art/komono.js）
  if (MACHI.on) Object.assign(PROPS, {
    vending: vendingNew(), mailbox: mailboxNew(), bicycle: bicycleNew(), busStop: busStopNew(), clockPole: clockPoleNew(), streetLamp: streetLampNew(),
    chochin: chochinNew(), tourou: tourouNew(), torii: toriiNew(), standSign: standSignNew('#f070c0'), standSignB: standSignNew('#40d8f0'),
    yatai: yataiNew('yakitori', YATAI.yakitori), yataiRamen: yataiNew('ramen', YATAI.ramen), yataiOden: yataiNew('oden', YATAI.oden), yataiAmazake: yataiNew('amazake', YATAI.amazake), yataiTakoyaki: yataiNew('takoyaki', YATAI.takoyaki), yataiKakigori: yataiNew('kakigori', YATAI.kakigori),
    yataiTaiyaki: kitchenCarNew('#f0a040', tr('sign.taiyaki'), 'taiyaki'), yataiSoftcream: kitchenCarNew('#f4b4cc', tr('sign.softcream'), 'softcream'),
    ...Object.fromEntries(Object.entries(CRANE_COLORS).map(([k, o]) => [k, craneGameNew(o)])),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((k) => [k ? `gacha${k + 1}` : 'gacha', gachaNew(k)])),
  });
  // 公園の 遊具（art/yugu.js）
  if (MACHI.on) Object.assign(PROPS, { swing: swingNew(), slide: slideNew(), sandbox: sandboxNew(), jungleGym: jungleGymNew(), pipes: pipesNew(), fountain: fountainNew(), bench: benchNew(), scratch: scratchNew() });
  if (MACHI.on) Object.assign(PROPS, { palmTree: palmNew(), ...Object.fromEntries(Object.keys(PARASOL_COLORS).map((k) => [k, parasolNew(k)])) }); // うみべの ヤシの木・パラソル（art/umi.js）
  if (MACHI.on) Object.assign(PROPS, { snowTree: snowTreeNew(), snowTreeBare: snowTreeBareNew(), snowman: snowmanNew() }); // ゆきの きたぐに（art/yuki.js）
  // 富士山の 山頂の たてもの（art/sanchou.js）
  if (MACHI.on) Object.assign(PROPS, {
    okumiya: okumiyaNew(tr('sign.okumiya')), toriiShiraki: toriiShiraki(), fujikan: fujikanNew(tr('sign.fujikan')), yubinkyoku: yubinkyokuNew(tr('sign.yubin')),
    ginmeikan: ginmeikanNew(tr('sign.ginmeikan')), tokyoya: yamagoyaNew(tr('sign.tokyoya')), yamagoya: yamagoyaNew(tr('sign.yamagoya')), kusushi: kusushiNew(tr('sign.kusushi')),
    kasetsuBaiten: kasetsuBaiten(tr('sign.kiosk')), kasetsuToilet: kasetsuToilet(), // 五合目の 仮の 売店と トイレ
    tozanguchi: tozanguchiNew(tr('sign.fujinomiyaguchi'), tr('sign.gogome2400')), lavaRock: lavaRockNew('big'), lavaRockS: lavaRockNew('small'), kengamine: sekihiNew(), sokkojo: sokkojoNew(),
    ...Object.fromEntries(['Asahi', 'Izu', 'Joju', 'Hakusan', 'Mishima', 'Koma', 'Sengen', 'Kusushi'].map((k, i) => [`dake${k}`, dakeNew(i < 4, i + 1)])), // 火口の まわりの 峰（ひとつずつ 形が ちがう）
  });
  if (MACHI.on) softenProps(PROPS); // ふちを 新しい 背景に そろえる（art/fuchi.js）
}
