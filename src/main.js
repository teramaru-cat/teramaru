// 起動とゲームループ

import { initScreen, screen } from './core/renderer.js';
import { input } from './core/input.js';
import { loadFonts, useLatinFont } from './core/text.js';
import { SceneStack } from './core/scenes.js';
import { load, save } from './core/save.js';
import { audio } from './core/audio.js';
import { buildSprites, dressCat, SPR } from './art/sprites.js';
import { wornItems } from './data/wear.js';
import { buildProps } from './art/props.js';
import { startRotateCat } from './art/rotateCat.js';
import { TitleScene } from './scenes/title.js';
import { PlayScene } from './scenes/play.js';
import { StageSelectScene } from './scenes/stageselect.js';
import { ShopScene } from './scenes/shop.js';
import { ArchiveScene } from './scenes/archive.js';
import { isReady, STAGES } from './data/areas.js';
import { setLang, detectLang, onLangChange, tr } from './i18n/index.js';

const STEP = 1 / 60;
const MAX_STEPS = 5;

const game = {
  scenes: new SceneStack(),
  save: load(),
  debug: new URLSearchParams(location.search).has('debug'),
  // ?try=chase（nade・toy も）：ためし用。おねだりすると かならず これに なり、TP が 足りなくても 50 として あつかう
  tryKamatte: new URLSearchParams(location.search).get('try'),
  fps: 0,
  alpha: 0, // 前回の更新から次の更新までの割合（描画の補間用）
  startPlay(stageId) { this.scenes.replace(new PlayScene(this, stageId)); },
  // ステージ選択から 入る：まえに あそぶ ところ（prelude。よこづなの まえの スカイツリー）が あれば そこから
  startStage(stageId) { this.startPlay(STAGES[stageId]?.prelude ?? stageId); },
  toTitle() { this.scenes.replace(new TitleScene(this)); },
  toStageSelect(id) { this.scenes.replace(new StageSelectScene(this, id)); },
  toShop() { this.scenes.replace(new ShopScene(this)); },
  toArchive() { this.scenes.replace(new ArchiveScene(this)); },
};
window.teramaru = game; // ブラウザのコンソールから確認できるように

// ?fresh=oyabun など：その ステージを はじめての ように もう一度 あそぶ（ためし用）。
// はじめの 説明を まだ 見て いない ことにして、その ボス戦で おそわる 技も わすれる（かてば また おそわる）。ほかの きろくは そのまま
const FRESH_SKILL = { bossneko: 'fever', oyabun: 'voice', yokozuna: 'punch' };
for (const id of new URLSearchParams(location.search).getAll('fresh')) {
  const sv = game.save;
  sv.seenIntro = (sv.seenIntro ?? []).filter((x) => x !== id);
  if (FRESH_SKILL[id] && sv.learned) delete sv.learned[FRESH_SKILL[id]];
  save(sv);
}
game.SPR = SPR;

async function boot() {
  const canvas = document.getElementById('screen');
  initScreen(canvas);
  input.init(canvas);
  audio.init(game.save.settings?.mute);
  // ことば：保存してあればそれ、なければブラウザの言語から
  const rotateText = document.querySelector('#rotate p');
  onLangChange((id) => {
    if (rotateText) rotateText.textContent = tr('rotate');
    useLatinFont(id !== 'ja'); // 日本語以外は、英数字を読みやすいドット文字で
  });
  setLang(game.save.settings?.lang ?? detectLang());
  await loadFonts();
  buildSprites();
  dressCat(wornItems(game.save)); // ショップで つけた 首輪・リボン
  // 「よこにしてね」の画面に、獲物をねらってフリフリするてらまる
  const rc = document.getElementById('rotate-cat');
  if (rc) startRotateCat(rc);
  buildProps();
  const playId = new URLSearchParams(location.search).get('play'); // ?debug=1&play=yokozuna：その ステージから いきなり はじめる（ためし用。保存データが なくても）
  if (game.tryKamatte === 'punch') game.startPlay('renshu'); // ?try=punch：パンチの れんしゅう（game/renshu.js）
  else if (game.debug && playId && isReady(playId)) game.startPlay(playId);
  else game.toTitle();

  // Android など：最初のタップで全画面にして横向きに固定（できない端末では何もしない）
  const goFull = () => {
    window.removeEventListener('pointerdown', goFull, true);
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const el = document.documentElement;
    if (!coarse || document.fullscreenElement || !el.requestFullscreen) return;
    el.requestFullscreen({ navigationUI: 'hide' })
      .then(() => window.screen.orientation?.lock?.('landscape'))
      .catch(() => {});
  };
  window.addEventListener('pointerdown', goFull, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) game.scenes.top()?.onHidden?.();
  });

  let last = performance.now();
  let acc = 0;
  let frames = 0;
  let fpsT = 0;

  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    fpsT += dt;
    frames++;
    if (fpsT >= 1) { game.fps = frames; frames = 0; fpsT = 0; }

    if (screen.portrait) {
      input.endTick();
    } else {
      acc += dt;
      let n = 0;
      while (acc >= STEP && n < MAX_STEPS) {
        game.scenes.update(STEP);
        input.endTick();
        acc -= STEP;
        n++;
      }
      if (n === MAX_STEPS) acc = 0; // 重いときは追いつくのをあきらめる
    }

    game.alpha = Math.min(1, acc / STEP);
    const ctx = screen.ctx;
    ctx.setTransform(screen.scale, 0, 0, screen.scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, screen.W, screen.H);
    game.scenes.draw(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
