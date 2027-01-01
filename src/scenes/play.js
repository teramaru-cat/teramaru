// プレイ画面（街を歩く・てらまりんぐ・お水・爪とぎ・トイレ・倒れて病院・ポーズ）

import { screen, snapPx, shade } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText, textWidth } from '../core/text.js';
import { Button, panel } from '../core/ui.js';
import { UI } from '../art/palette.js';
import { SPR } from '../art/sprites.js';
import { drawDigits, digitsWidth } from '../art/digits.js';
import { BAL } from '../data/balance.js';
import { ITEMS, dropItem } from '../data/targets.js';
import { getTown } from '../game/town.js';
import { STAGES, FIRST_STAGE } from '../data/areas.js';
import { Cat } from '../game/cat.js';
import { Spawner } from '../game/target.js';
import { Strays } from '../game/othercat.js';
import { claimMove, moveVector, drawSticks } from '../game/control.js';
import { Effects, PopText, Absorb, heartAbsorb } from '../game/effects.js';
import { WaterSellers } from '../game/mizuuri.js';
import { Asakusa } from '../game/asakusa.js';
import { Ueno } from '../game/ueno.js';
import { liveScore } from '../game/score.js';
import { RingingScene } from './ringing.js';
import { KamatteScene } from './kamatte.js';
import { CraneScene } from './crane.js';
import { TenboScene } from './tenbo.js';
import { audio } from '../core/audio.js';
import { ResultScene } from './result.js';
import { PauseScene } from './pause.js';
import { Tutorial, drawHowTo } from '../game/tutorial.js';
import { BossBattle } from '../game/boss.js';
import { OyabunBattle } from '../game/oyabun.js';
import { YokozunaBattle } from '../game/yokozuna.js';
import { SakuyaBattle, SakuyaSummit } from '../game/sakuya.js';
import { ClimbScene } from './climb.js';
import { CutinScene } from './cutin.js';
import { PunchPractice } from '../game/renshu.js';
import { Finds } from '../game/finds.js';
import { CatLovers } from '../game/catlover.js';
import { Obachans } from '../game/obachan.js';
import { Owners } from '../game/owners.js';
import { Kuro } from '../game/kuro.js';
import { Night } from '../game/night.js';
import { Waves } from '../game/wave.js';
import { Critters } from '../game/critters.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';

// てらまるボイスの 輪（「にゃ〜ん」が ひろがる）
class VoiceRing {
  constructor(x, y, r) { Object.assign(this, { x, y, r, t: 0 }); }
  update(dt) { this.t += dt; return this.t < 0.5; }
  draw(ctx) {
    const k = this.t / 0.5;
    const R = this.r * k;
    ctx.fillStyle = `rgba(255,140,180,${0.8 * (1 - k)})`;
    const n = 48;
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * Math.PI * 2;
      ctx.fillRect(Math.round(this.x + Math.cos(a) * R), Math.round(this.y + Math.sin(a) * R * 0.6), 2, 2);
    }
  }
}

const INK_LINE = '#2a1d17'; // ふち（リュックの 絵）

export class PlayScene {
  constructor(game, stageId = FIRST_STAGE) {
    this.game = game;
    this.stageId = stageId;
    this.stage = STAGES[stageId];
    this.rules = this.stage.rules; // このステージで使えるしくみ（areas.js）
    this.town = getTown(stageId);
    const s = this.town.stage.start;
    this.cat = new Cat(s.x, s.y);
    this.cam = { x: 0, y: 0 };
    this.snapCamera();
    this.banner = 2.6; // ステージ名の表示時間
    this.feverIntro = 0; // 「トイレフィーバー！」の表示時間
    this.bubble = 0; // 「にゃ」の吹き出し
    this.aim = null; // おねだりの照準中 { pointer | key | button, sel, t }
    this.leap = null; // おねだりで飛びついている途中
    this.timeBonus = 0; // 「+3びょう」を時計の下に出す残り秒
    this.timeBonusText = '';
    this.hintShown = false; // 「おねだりできるよ」を出したか
    this.t = 0;
    this.pauseBtn = new Button('pause', '', { icon: 'pause', pad: 6 });
    this.confirmBtn = new Button('confirm', tr('play.confirm'), { pad: 6 });
    this.voiceBtn = new Button('voice', tr('play.voiceBtn'), { pad: 6 }); // てらまるボイス（おぼえたら 出る）
    this.voiceCool = 0; // てらまるボイスが また つかえるまでの 秒数
    this.goroBtn = new Button('goronyan', tr('play.goroBtn'), { pad: 6 }); // ゴロニャン（おぼえたら 出る）
    this.goroCool = 0;
    this.ride = null; // 五合目：登山者の リュックに 入れて もらう とちゅう（{ t, tg, x0, y0 }。updateRide・drawCat）
    // 1プレイ分の状態
    this.state = {
      timeLeft: BAL.playSeconds,
      log: { met: {}, firstMet: [], found: [], firstFound: [] }, // にっきに 書くこと（メロメロにした相手・ひろった物・はじめての物）
      tp: game.tryKamatte ? 50 : 0, // 今持っているTP（おねだりで使う。?try=chase の ときは 50 から）
      fp: 0, // おなか（ご飯ポイントでたまる。BAL.tummy.full でいっぱい）
      tpTotal: 0, // スコア用：もらった合計
      fpTotal: 0,
      kamaware: 0,
      faints: 0,
      thirst: 0, // 最後に水を飲んでからの秒数
      lastDrink: -99, // 最後にご飯ポイントをもらった水飲みの時刻（連打よけ）
      over: 0, // おなかがいっぱいになってから食べたご飯ポイント
      scratch: 0, // 爪とぎボーナスの残り秒
      lastScratch: -99, // 最後に爪とぎした時刻
      toilet: 0, // トイレのあとのダッシュの残り秒
    };
    this.action = null; // { kind: 'scratch' | 'toilet' | 'faint', t } 動けない動作中
    this.ending = 0; // 時間切れの「おしまい！」を見せている残り秒
    this.spawner = new Spawner(this.town, stageId);
    this.spawner.fill(this.cat);
    this.strays = new Strays(this.town, stageId, this.cat); // ほかの猫（ステージ2〜）
    // おとしもの（ネジなど）。チュートリアルには 落ちていない
    this.finds = new Finds(this.stage.tutorial ? [] : this.spawner.spots, stageId, game.save.archive?.items ?? {}, this.cat);
    this.lovers = new CatLovers(this, this.spawner.spots, s); // ねこずきの人（まちなか〜。rules.catlover。はじめから 街に いる）
    this.obachans = new Obachans(this, this.spawner.spots, s); // あめちゃんの おばちゃん（くいだおれ どおり〜。rules.obachan）
    this.asakusa = new Asakusa(this); // あさくさの 人力車と 観光客の 写真
    this.ueno = new Ueno(this); // うえのの 動物園の さくと 不忍池の スワンボート
    this.mizuuri = new WaterSellers(this); // デパートの ウォーターサーバーの 売る人（紙コップで 水を くれる）
    this.owners = new Owners(this, this.spawner.spots, s); // ライトで さがしている かいぬしさん（rules.owners。みつかったら おしまい）
    this.kuro = new Kuro(this); // くろい スーツの 2人組（rules.kuro）
    this.night = this.town.stage.night ? new Night(this.town) : null; // 夜の ステージ
    this.waves = new Waves(this.town); // なみうちぎわ（地図の shore。みなみの うみべ〜）
    this.critters = new Critters(this.town, s, this.rules.critters); // すなはまの カニ・ヤドカリ（rules.critters。ぶつかると はじかれる）
    this.endText = 'play.end'; // おしまいの 字（かいぬしさんに みつかったときは かわる）
    this.hiss = 0; // シャー！の残り秒
    this.fx = new Effects(); // 街の中の演出（座標は街）
    this.flash = 0; // 白いフェード
    this.lastCam = { x: 0, y: 0 };
    this.tutorial = this.stage.tutorial ? new Tutorial(this) : null; // チュートリアルの流れ（game/tutorial.js）
    // ボス戦：ボスねこ（game/boss.js）・おやおやおやぶん（game/oyabun.js）
    this.boss = this.stage.boss === 'oyabun' ? new OyabunBattle(this) : this.stage.boss === 'yokozuna' ? new YokozunaBattle(this) : this.stage.boss === 'sakuya' ? new SakuyaBattle(this) : this.stage.boss === 'sakuyaSummit' ? new SakuyaSummit(this) : this.stage.boss === 'renshu' ? new PunchPractice(this) : this.stage.boss ? new BossBattle(this) : null;
    // そのステージで初めて出てくる しくみ の「あそびかた」（はじめて遊ぶときだけ。読んでいる間は時間が止まる）
    const seen = game.save.seenIntro ?? [];
    this.intro = this.stage.intro && !seen.includes(this.stage.id) ? { key: this.stage.id, pages: this.stage.intro, i: 0, t: 0 } : null;
    // おねだりの あそびかた：はじめて TP が たまった ときに 1回だけ（ふつうは 1-1。seenIntro の 'onedari'。?fresh=onedari で もう一度）
    this.teachOnedari = this.rules.onedari && !game.tryKamatte && !seen.includes('onedari');
  }

  enter() { input.releaseAll(); audio.music('play'); this.feverMusic = false; }
  resume() { input.releaseAll(); }

  onHidden() { if (!this.ending) this.openPause(); }

  openPause() {
    this.game.scenes.push(new PauseScene(this.game, this));
  }

  layoutButtons() {
    const W = screen.W;
    this.pauseBtn.place(W - 24, 4, 20, 16);
    this.confirmBtn.place(W - 58, screen.H - 30, 52, 22);
    this.voiceBtn.place(W - 58, screen.H - 56, 52, 22);
    this.goroBtn.place(W - 58, screen.H - (this.voiceOn() ? 82 : 56), 52, 22);
  }

  // てらまるの画面上の位置
  catScreen() {
    return { x: this.cat.x - this.cam.x, y: this.cat.y - 8 - this.cam.y };
  }

  // ---- 状態 ----

  // おなかの段階：0 ふつう、1 ぽっちゃり、2 いっぱい（がまん中）
  tummyLevel() {
    const f = this.state.fp;
    return f >= BAL.tummy.full ? 2 : f >= BAL.tummy.chubby ? 1 : 0;
  }

  full() { return this.state.fp >= BAL.tummy.full; }

  // 食べすぎの重さ（0〜1）。いっぱいのあと食べるたびに増える
  gamanRate() { return this.full() ? Math.min(1, this.state.over / BAL.tummy.over) : 0; }

  speedMul() {
    const T = BAL.tummy;
    const lv = this.tummyLevel();
    let s = T.speed[lv];
    if (lv === 2) s += (T.gamanSpeed - s) * this.gamanRate();
    if (this.waves.wet(this.cat.x, this.cat.y)) s *= BAL.wave.slow; // 水の ところは おそい
    return s * (this.state.toilet > 0 ? BAL.toilet.speed : 1);
  }

  turnRate() {
    const T = BAL.tummy;
    const lv = this.tummyLevel();
    let r = T.turn[lv];
    if (lv === 2) r += (T.gamanTurn - r) * this.gamanRate();
    return r;
  }

  addTp(n) {
    audio.sfx('heart');
    this.state.tp += n;
    this.state.tpTotal += n;
    if (!this.hintShown && this.state.tp >= BAL.onedari.minTp) {
      this.hintShown = true;
      this.hintT = 3;
    }
  }

  addFp(n, quiet = false) {
    const st = this.state;
    // ご飯のしくみがないステージ：点数だけ（おなかはたまらない）
    if (!this.rules.food) { st.fpTotal += n; return; }
    const wasFull = this.full();
    // フィーバー中は、おなかには半分だけたまる（点数はそのまま）
    const fill = st.toilet > 0 ? n * BAL.toilet.feverTummy : n;
    if (wasFull) st.over += fill;
    st.fp = Math.min(BAL.tummy.full, st.fp + fill);
    st.fpTotal += n;
    if (!quiet) audio.sfx('eat');
    if (!wasFull && this.full()) {
      st.over = 0;
      audio.sfx('full');
      this.fx.add(new PopText(this.cat.x, this.cat.y - 34, tr('play.mojimoji'), UI.pink, 1.4));
    }
  }

  // 残り時間・お水・ボーナスの時間を進める（てらまりんぐ中も RingingScene から呼ばれる）
  // thirst=false：お水の時間は進めない（てらまりんぐ中）
  tick(dt, thirst = true) {
    const st = this.state;
    const prevSec = Math.ceil(st.timeLeft);
    const prevThirst = st.thirst;
    // 水飲み・爪とぎ・トイレの動きの間は、時間もお水も止める
    const busy = ['drink', 'scratch', 'toilet'].includes(this.action?.kind);
    if (this.rules.timer && !busy && !this.boss?.holdTime?.()) st.timeLeft = Math.max(0, st.timeLeft - dt); // 時間なし（チュートリアル）なら減らない
    if (this.boss && !busy && st.timeLeft > 0) this.boss.tick(dt); // ボスねこは時間が進んでいる間だけ動く
    if (thirst && this.rules.water && this.action?.kind !== 'faint' && !busy) st.thirst += dt;
    if (prevThirst < BAL.water.warn && st.thirst >= BAL.water.warn) audio.sfx('warn');
    if (Math.ceil(st.timeLeft) < prevSec && prevSec <= BAL.hurryAt && st.timeLeft > 0) audio.sfx('tick');
    if (st.scratch > 0) st.scratch = Math.max(0, st.scratch - dt);
    if (st.toilet > 0) st.toilet = Math.max(0, st.toilet - dt);
  }

  thirsty() { return this.rules.water && this.state.thirst >= BAL.water.limit; }

  // ---- 更新 ----

  update(dt) {
    this.t += dt;
    // 描く 位置は 前と いまの 位置の あいだを つなぐので、てらまるが 動かない 更新（時間切れ・セリフ・あそびかた など）でも
    // 前の 位置を いまに そろえておく（そろえないと カメラが 2つの 位置を 行ったり来たりして 画面が ゆれる）
    this.cat.px = this.cat.x;
    this.cat.py = this.cat.y;
    this.waves.update(dt);
    this.layoutButtons();
    // トイレフィーバーの間は、てらまるの歌（頭から）
    const fever = this.state.toilet > 0;
    if (fever !== this.feverMusic) {
      this.feverMusic = fever;
      audio.music(fever ? 'song' : 'play', { restart: fever });
    }
    this.fx.update(dt);
    if (this.flash > 0) this.flash -= dt;
    if (this.tutorial?.update(dt)) return; // セリフ・病院の間は止める
    // ステージ名の 札は ボス戦の セリフの あいだも 進める（止まると すべりこむ 前の 半分 かくれた ところで 出た ままに なっていた）
    if (this.banner > 0) this.banner -= dt;
    if (this.boss?.update(dt)) return; // ボスねこ戦のセリフ・くらべっこの間は止める
    if (this.intro) { this.updateIntro(dt); return; }
    if (this.ride) { this.bubble = 0; this.updateRide(dt); return; }
    // ボス戦の カットイン：はじめの セリフと あそびかたの あと、たたかいが はじまる まえに 1回（サクヤヒメは あらわれた あと。boss.readyToFight）
    if (this.boss && !this.boss.practice && !this.cutinDone && (this.boss.readyToFight?.() ?? true)) {
      this.cutinDone = true;
      this.cat.stop();
      this.game.scenes.push(new CutinScene(this.game, this));
      return;
    }

    // 時間切れ → 「おしまい！」を少し見せてからリザルトへ
    if (this.ending > 0) {
      this.ending -= dt;
      if (this.ending <= 0) {
        if (this.boss) this.boss.startJudge(); // ボスねこ戦は、山の くらべっこ をしてから
        else this.finishPlay();
      }
      return;
    }
    if (this.state.timeLeft <= 0) { this.startEnding(); return; }
    if (this.teachOnedari && this.canOnedari()) { this.startOnedariIntro(); return; }

    if (input.hit(KEY.pause)) { this.openPause(); return; }
    if (this.game.debug) this.debugKeys();

    if (this.timeBonus > 0) this.timeBonus -= dt;
    if (this.hintT > 0) this.hintT -= dt;
    // おねだり：照準中・飛びついている途中は、街も時間も止まる
    if (this.aim) { this.updateAim(dt); return; }
    if (this.leap) { this.updateLeap(dt); return; }

    for (const p of input.fresh()) {
      if (this.pauseBtn.contains(p.x, p.y)) {
        p.role = 'button:pause';
        this.openPause();
        return;
      }
      if (this.voiceOn() && this.voiceBtn.contains(p.x, p.y)) {
        p.role = 'button:voice';
        this.useVoice();
        continue;
      }
      if (this.goronyanOn() && this.goroBtn.contains(p.x, p.y)) {
        p.role = 'button:goronyan';
        this.useGoronyan();
        continue;
      }
      if (this.confirmBtn.contains(p.x, p.y)) {
        p.role = 'button:confirm';
        if (this.onConfirm({ button: p })) return;
      } else if (this.grabsCat(p) && this.canOnedari()) {
        p.role = 'aim';
        this.startAim({ pointer: p });
        return;
      } else {
        if (this.grabsCat(p) && !this.action) this.needTpHint();
        claimMove(p);
      }
    }
    if (input.hit(KEY.confirm) && this.onConfirm({ key: true })) return;
    if (input.hit(KEY.voice)) this.useVoice();
    if (input.hit(KEY.goronyan)) this.useGoronyan();

    this.tick(dt);
    if (this.bubble > 0) this.bubble -= dt;
    if (this.voiceCool > 0) this.voiceCool -= dt;
    if (this.goroCool > 0) this.goroCool -= dt;
    if (this.feverIntro > 0) this.feverIntro -= dt;

    // 動けない動作（爪とぎ・トイレ・倒れる）
    if (this.hiss > 0) this.hiss -= dt;
    if (this.action) {
      this.cat.stop();
      this.updateAction(dt);
      this.spawner.update(dt, this.cat);
      this.strays.update(dt, this.town, this.spawner.targets, this.cat);
      this.critters.update(dt, this.cat, this.town, false);
      if (!['drink', 'scratch', 'toilet', 'found'].includes(this.action?.kind)) this.asakusa.update(dt, false);
      this.ueno.update(dt);
      // ねこずきの人は 時間が 進んでいる間だけ 動く（水飲み・爪とぎ・トイレの 動きの間は かたまる）
      if (!['drink', 'scratch', 'toilet', 'found'].includes(this.action?.kind)) {
        this.lovers.update(dt, this.cat, this.town, this.view(), false);
        this.obachans.update(dt, this.cat, this.town, false);
        this.kuro.update(dt, this.cat, this.town, this.view());
        // なでられている間も かいぬしさんは さがしている
        const o = this.owners.update(dt, this.cat, this.town);
        if (o) this.startFound(o);
      }
      return;
    }
    if (this.thirsty()) { this.startFaint(); return; }

    // こおりの 上は つるつる すべる（ゆきの きたぐに）
    const onIce = this.town.ground(this.cat.x, this.cat.y) === 'Z';
    if (onIce && !this.onIce && this.cat.moving) this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.ice'), '#3a7ab0', 0.8));
    this.onIce = onIce;
    // なみうちぎわ：水に 入ったら「ちゃぷ」
    const wet = this.waves.wet(this.cat.x, this.cat.y);
    if (wet && !this.wet) this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.wave'), '#2a7ab0', 0.8));
    this.wet = wet;
    const mv = moveVector(this.catScreen());
    this.cat.update(dt, mv, this.town, this.speedMul(), this.turnRate(), onIce ? BAL.ice : null);
    // うえのの さく：おしつづけると 細く なって すり ぬける
    const through = this.ueno.squeeze(dt, this.cat, mv);
    if (through) { this.startSqueeze(through); return; }
    // ニガテゾーンには入れない：押し戻されて「シャー！」
    const pushed = this.strays.repel(this.cat, this.town);
    if (pushed | (this.boss?.repel(this.cat, this.town) ?? false)) {
      if (this.hiss <= 0) {
        this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.hiss'), UI.red, 0.8));
        audio.sfx('hiss');
      }
      this.hiss = 0.6;
    }
    // カニ・ヤドカリに ぶつかったら 少し はじかれる
    const critter = this.critters.update(dt, this.cat, this.town, true);
    if (critter) { this.startKnock(critter); return; }
    // あさくさの 人力車に ぶつかったら はじかれる
    const cart = this.asakusa.update(dt, true);
    if (cart) { this.startKnock(cart, tr('play.rickshaw')); return; }
    this.ueno.update(dt);
    this.followCamera(dt);
    this.spawner.update(dt, this.cat);
    this.strays.update(dt, this.town, this.spawner.targets, this.cat);
    if (this.state.toilet > 0 && Math.random() < dt * (this.cat.moving ? 40 : 16)) this.addDashSpark();

    this.mizuuri.update(dt);
    this.checkWater();
    this.checkScratch();
    this.checkLitter();
    this.checkFlavor();
    this.checkFinds(dt);
    if (this.checkCrane()) return; // あきはばらの クレーンゲーム
    this.checkGacha(); // あきはばらの ガチャガチャ
    if (this.checkGate()) return; // スカイツリーの 入口

    // ねこずきの人：トイレフィーバー中は さわるだけで メロメロ。ふだんは つかまると なでられて しばらく 動けない
    if (this.state.toilet > 0) {
      const l = this.lovers.touching(this.cat);
      if (l) this.autoRing(l, 1);
    }
    const lover = this.lovers.update(dt, this.cat, this.town, this.view(), this.state.toilet <= 0);
    if (lover) { this.startPetted(lover); return; }
    // あめちゃんの おばちゃん：トイレフィーバー中は さわると あめちゃんだけ。ふだんは つかまると おしゃべりで しばらく 動けない
    if (this.state.toilet > 0) {
      const o = this.obachans.touching(this.cat);
      if (o) { this.giveAme(o); this.obachans.done(o); }
    }
    const oba = this.obachans.update(dt, this.cat, this.town, this.state.toilet <= 0);
    if (oba) { this.startChat(oba); return; }
    // かいぬしさん：ライトに てらされたら みつかって おしまい
    this.kuro.update(dt, this.cat, this.town, this.view());
    const owner = this.owners.update(dt, this.cat, this.town);
    if (owner) { this.startFound(owner); return; }

    // ターゲットに触れたら、てらまりんぐへ（トイレのあとのダッシュ中は自動で成功）
    const t = this.spawner.touching(this.cat, (x) => this.guarded(x));
    if (t) {
      const mult = this.takeScratchBonus(t);
      if (t.def.mannequin && this.state.toilet > 0) this.revealMannequin(t); // フィーバー中は さわっただけで マネキンと わかる
      else if (this.state.toilet > 0 && !t.def.noFever) this.autoRing(t, mult); // おやぶんには フィーバーが きかない
      else {
        t.held = true; // てらまりんぐ中の相手（ボスねこが とらない）
        this.game.scenes.push(new RingingScene(this.game, this, t, mult));
      }
    }
  }

  // マネキンだと わかった：もう てらまりんぐ しない（target.canRing）。街でも ことばを 出す
  revealMannequin(t) {
    if (t.revealed) return;
    t.revealed = true;
    this.fx.add(new PopText(t.x, t.y - 40, tr('play.mannequin'), UI.orangeD, 1.4));
  }

  // ボス戦から、その 相手の てらまりんぐを はじめる（よこづな戦：セリフの あと すぐ）
  ringWith(t) {
    t.held = true;
    this.cat.stop();
    this.game.scenes.push(new RingingScene(this.game, this, t, 1));
  }

  // ほかの猫・ボスねこの そばにいて、てらまりんぐ・おねだりできない
  guarded(t) { return this.strays.guards(t) || !!this.boss?.guards(t); }

  // メロメロにした相手：ふつうは満足して去っていく。ボスねこ戦では てらまるの山へ
  charmAway(t) {
    this.recordMet(t.id);
    // 五合目：登山者を メロメロに すると リュックに 入れて もらえる → 少し して 山頂へ（scenes/climb.js）
    if (t.def.climber && this.stage.next && !this.ride) {
      this.game.carrier = t.id; // 山頂で お礼を いう 人（game/sakuya.js）
      this.cat.stop();
      t.driven = true; // その場で まって くれる（去って いかない）
      t.bossHold = true;
      t.flip = this.cat.x < t.x;
      this.ride = { t: 0, tg: t, x0: this.cat.x, y0: this.cat.y };
      this.bubble = 0; // 「にゃ」の ふきだしが 顔に かぶらない よう
      this.fx.add(new PopText(t.x, t.y - 52, tr('gogome.ride'), UI.orangeD, 1.6));
      return;
    }
    if (this.boss && t.def.kind === 'human') this.boss.toPile(t, 'tera');
    else t.leave(this.cat.x, this.cat.y);
  }

  // 五合目：登山者の リュックに 入れて もらう（2026-12-25 ユーザー）。
  // BAL.gogome：hop 秒で てらまるが ぴょんと 山なりに とんで リュックへ → 肩の うしろから 顔を 出したまま、登山者が 登山口の ほう（上）へ 歩いて いく → 白く なって scenes/climb.js
  updateRide(dt) {
    const R = this.ride;
    const G = BAL.gogome;
    R.t += dt;
    const tg = R.tg;
    if (R.t >= G.hop + G.wait) { // 歩きだす
      tg.walking = true;
      const ny = tg.y - G.walkSpeed * dt;
      if (!this.town.blocked(tg.x, ny, 10, 4)) tg.y = ny;
    }
    tg.update(dt, this.town);
    if (R.t >= G.hop) { this.cat.x = this.cat.px = tg.x; this.cat.y = this.cat.py = tg.y - 1; } // リュックの 中（カメラも ついていく。登山者の うしろに 描く）
    if (R.t >= G.hop + G.wait + G.walk) { this.cat.stop(); this.game.scenes.replace(new ClimbScene(this.game, this.stage.next)); }
  }

  // リュックへ とぶ／リュックから 顔を 出す てらまる（drawCat から。登山者より 先に 描くので 登山者の 頭の うしろに なる）
  // 大きな リュックは 登山者の 頭の うしろから 上に はみ出して 見える（口の ふちに てらまるが あごを のせる）
  drawRide(ctx, cx, cy) {
    const R = this.ride;
    const G = BAL.gogome;
    const tg = R.tg;
    const px = Math.round(tg.x - cx), py = Math.round(tg.y - cy);
    const top = py - 30; // リュックの 口（のぼる 場面と 同じ はば 12・高さ 14。頭の 上に 4ドット 出る）
    if (R.t < G.hop) {
      const k = Math.floor((R.t / G.hop) * 8) / 8; // 1秒 8コマ くらいで 山なり
      const x = R.x0 - cx + (px - (R.x0 - cx)) * k, y = R.y0 - cy + (top - (R.y0 - cy)) * k - Math.sin(k * Math.PI) * 26;
      const img = SPR.cat[px < R.x0 - cx ? 'left' : 'right'][1];
      ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height));
      return;
    }
    // リュック（頭の うしろ。登山者の リュックの 色）
    const col = tg.def.look.backpack ?? '#3a6ac8';
    ctx.fillStyle = INK_LINE; ctx.fillRect(px - 6, top - 1, 12, 16);
    ctx.fillStyle = col; ctx.fillRect(px - 5, top, 10, 14);
    // てらまるの 顔（耳と 目まで。口の ふちから 上 7ドット：のぼる 場面と 同じ）
    const img = SPR.cat.down[0];
    const peek = 7;
    ctx.drawImage(img, 0, 0, img.width, peek, px - Math.floor(img.width / 2), top - peek, img.width, peek);
    ctx.fillStyle = INK_LINE; ctx.fillRect(px - 6, top - 1, 12, 1); // 口の ふち（てらまるの 前）
    ctx.fillStyle = shade(col, -0.2); ctx.fillRect(px - 5, top + 4, 10, 1); // ふたの さかい
  }

  // アーカイブの ずかんに のせる（メロメロにした回数）。とちゅうで やめても のこるよう、すぐ保存
  recordMet(id) {
    if (this.stage.practice) return; // パンチの れんしゅうは ずかんに のこさない
    const sv = this.game.save;
    const log = this.state.log;
    log.met[id] = (log.met[id] ?? 0) + 1;
    if (!sv.archive?.met?.[id]) log.firstMet.push(id);
    sv.archive = { ...sv.archive, met: { ...sv.archive?.met, [id]: (sv.archive?.met?.[id] ?? 0) + 1 } };
    save(sv);
  }

  // おとしものに ふれたら ひろう（時間は 止まらない）。とちゅうで やめても のこるよう、すぐ保存
  checkFinds(dt) {
    this.finds.update(dt);
    const f = this.finds.take(this.cat);
    if (!f) return;
    const sv = this.game.save;
    const items = sv.archive?.items ?? {};
    const first = !items[f.id];
    this.state.log.found.push(f.id);
    if (first) this.state.log.firstFound.push(f.id);
    sv.archive = { ...sv.archive, items: { ...items, [f.id]: (items[f.id] ?? 0) + 1 } };
    save(sv);
    audio.sfx('catch');
    const name = tr(`find.${f.id}`);
    this.fx.add(new PopText(f.x, f.y - 18, tr('play.found', { name }), UI.orangeD, 1.4));
    if (first) this.fx.add(new PopText(f.x, f.y - 28, tr('play.foundNew'), UI.pink, 1.4));
  }

  // あきはばらの クレーンゲーム（地図の craneGame）：ふれたら あそぶ。1だい 1回
  checkCrane() {
    const p = this.findProp(['craneGame'], 4);
    const entered = p && this.atCrane !== p;
    this.atCrane = p;
    if (!entered) return false;
    if (p.played) {
      this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('crane.done'), '#8a8a9a', 0.9));
      return false;
    }
    p.played = true;
    this.cat.stop();
    this.game.scenes.push(new CraneScene(this.game, this, p));
    return true;
  }

  // スカイツリーの 入口（地図の gate）：ふれたら てんぼうだいへ のぼる（scenes/tenbo.js）→ そのまま つぎの ステージ（よこづな）へ
  checkGate() {
    const g = this.town.stage.gate;
    if (!g || !this.stage.next || this.intro) return false;
    if (Math.hypot(this.cat.x - g.x, this.cat.y - g.y) > g.r) return false;
    this.cat.stop();
    audio.sfx('ui');
    this.game.scenes.push(new TenboScene(this.game, this));
    return true;
  }

  // 入口の 上の「のぼる ↑」（ゆっくり 上下）
  drawGate(ctx, cx, cy) {
    const g = this.town.stage.gate;
    if (!g || !this.stage.next) return;
    const bob = Math.floor(this.t * 2) % 2;
    const x = Math.round(g.x - cx);
    const y = Math.round(g.y - cy) - 30 - bob;
    drawText(ctx, tr('skytree.gate'), x, y, { font: 'small', color: UI.orangeD, outline: UI.white, align: 'center' });
    ctx.fillStyle = UI.orangeD;
    for (let i = 0; i < 4; i++) ctx.fillRect(x - i, y + 12 + i, i * 2 + 1, 1); // ▼
  }

  // ガチャガチャ（地図の gacha。あきはばら・スカイツリー）：ふれたら 1回 まわす。1だい 1回。カプセルから あめか TP。p.prize が あれば その おとしものが 出ることも
  checkGacha() {
    const p = this.findProp(['gacha'], 4);
    const entered = p && this.atGacha !== p;
    this.atGacha = p;
    if (!entered) return;
    if (p.played) {
      this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('gacha.done'), '#8a8a9a', 0.9));
      return;
    }
    p.played = true;
    const G = BAL.gacha;
    audio.sfx('catch');
    this.fx.add(new PopText(p.x, p.y - 26, tr('gacha.spin'), UI.orangeD, 1.0));
    const getCat = () => ({ x: this.cat.x, y: this.cat.y - 8 });
    const prize = p.prize && SPR.finds?.[p.prize] && Math.random() < G.prizeP ? p.prize : null; // スカイツリーの おみやげの ガチャ：ミニスカイツリー（おとしもの）
    const candy = !prize && Math.random() < G.candyP;
    // カプセルが ころがり 出て、ひらくと あめか ハート（カプセルの 絵が まだなら すぐ 中身）
    const open = (x, y) => {
      if (prize) {
        this.addFind(prize);
        this.fx.add(new PopText(x, y - 22, tr('gacha.get', { name: tr(`find.${prize}`) }), UI.pink, 1.4));
        this.fx.add(new Absorb({ img: SPR.finds[prize], x, y, vx: 0, vy: 0, floor: 0, wait: 0.8, getTarget: getCat, onArrive: () => {} }));
        const n = 3;
        for (let i = 0; i < n; i++) this.fx.add(heartAbsorb(x, y - 4, getCat, () => this.addTp(G.tp / n)));
      } else if (candy) {
        for (let i = 0; i < G.candy; i++) {
          const a = Math.random() * Math.PI * 2;
          this.fx.add(new Absorb({
            img: SPR.food.candy, x, y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 15,
            floor: 0, wait: 0.4, getTarget: getCat, onArrive: () => this.addFp(ITEMS.candy.fp),
          }));
        }
      } else {
        const n = 3;
        for (let i = 0; i < n; i++) this.fx.add(heartAbsorb(x, y - 4, getCat, () => this.addTp(G.tp / n)));
      }
    };
    const caps = SPR.capsules;
    if (!caps?.length) { open(p.x, p.y - 4); return; }
    const cap = new Absorb({
      img: caps[Math.floor(Math.random() * caps.length)], x: p.x, y: p.y + 2, vx: (Math.random() < 0.5 ? -1 : 1) * 50, vy: 22, // てらまるの 足もとに かくれないよう よこへ ころがる
      floor: 0, wait: 0.7, getTarget: () => ({ x: cap.x, y: cap.y }), onArrive: () => {},
    });
    // ころがって とまったら（wait の あと）その 場で ひらく
    const upd = cap.update.bind(cap);
    cap.update = (dt) => {
      if (cap.t + dt < cap.wait) return upd(dt);
      open(cap.x, cap.y - cap.z);
      return false;
    };
    this.fx.add(cap);
  }

  // おとしものを 1こ アーカイブに（クレーンゲームの ぬいぐるみ・ガチャの ミニスカイツリー）。はじめてなら「はじめて」
  addFind(id) {
    const sv = this.game.save;
    const items = sv.archive?.items ?? {};
    const first = !items[id];
    this.state.log.found.push(id);
    if (first) this.state.log.firstFound.push(id);
    sv.archive = { ...sv.archive, items: { ...items, [id]: (items[id] ?? 0) + 1 } };
    save(sv);
    if (first) this.fx.add(new PopText(this.cat.x, this.cat.y - 40, tr('play.foundNew'), UI.pink, 1.4));
  }

  // クレーンゲームの あと：ぬいぐるみは おとしもの（アーカイブ）と TP、おかしは ご飯
  onCraneEnd(id, p) {
    input.releaseAll();
    if (!id) return;
    const C = BAL.crane;
    const getCat = () => ({ x: this.cat.x, y: this.cat.y - 8 });
    if (id === 'nuigurumi') {
      this.addFind(id); // とれた ことは クレーンの 画面で 出したので、はじめての ときだけ「はじめて」
      const n = 5;
      for (let i = 0; i < n; i++) this.fx.add(heartAbsorb(p.x, p.y - 20, getCat, () => this.addTp(C.tp / n)));
    } else {
      for (let i = 0; i < C.okashi; i++) {
        const a = Math.random() * Math.PI * 2;
        this.fx.add(new Absorb({
          img: SPR.food[id] ?? SPR.food.candy, x: p.x, y: p.y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 15,
          floor: 0, wait: 0.5, getTarget: getCat, onArrive: () => this.addFp(ITEMS[id].fp),
        }));
      }
    }
  }

  finishPlay() {
    this.game.scenes.replace(new ResultScene(this.game, this.stageId, this.state));
  }

  debugKeys() {
    if (input.hit(['KeyT'])) this.state.timeLeft = Math.min(this.state.timeLeft, 5);
    if (input.hit(['KeyF'])) this.addFp(30);
    if (input.hit(['KeyH'])) this.state.thirst = BAL.water.limit - 3;
    if (input.hit(['KeyG'])) this.addFp(BAL.tummy.full);
    if (input.hit(['KeyK'])) this.addTp(30);
  }

  // 爪とぎボーナス：人に触れたら使う（TP2倍）
  takeScratchBonus(target) {
    if (this.state.scratch > 0 && target.def.scratchBonus) {
      this.state.scratch = 0;
      return BAL.scratch.mult;
    }
    return 1;
  }

  // 近くの小物（水飲み・爪とぎ）。当たり箱を pad だけ広げて重なるか
  findProp(types, pad) {
    const c = this.cat;
    for (const p of this.town.props) {
      if (!types.includes(p.type)) continue;
      const s = p.def.solid;
      const r = p.def.reach;
      if (r) {
        // 丸い小物（噴水）は 見た目の水盤（だ円）に、足もと（はば10・高さ6）の いちばん近い点が とどくか
        const cy = p.y + r.dy;
        const nx = Math.max(c.x - 5, Math.min(p.x, c.x + 5));
        const ny = Math.max(c.y - 6, Math.min(cy, c.y));
        if (((nx - p.x) / r.rx) ** 2 + ((ny - cy) / r.ry) ** 2 < 1) return p;
      } else if (s) {
        if (c.x > p.x - s.w / 2 - pad && c.x < p.x + s.w / 2 + pad && c.y > p.y - s.h - pad && c.y < p.y + pad + 4) return p;
      } else if (Math.hypot(c.x - p.x, c.y - p.y) < 12) {
        return p;
      }
    }
    return null;
  }

  // 水飲み・噴水・池のふち。近づいたとき（はなれてから、また来たとき）に、ぺろぺろ飲む
  waterNear() {
    // デパートの ウォーターサーバーは そのままでは のめない（売る人が おいた 紙コップから）
    return this.findProp(['water', 'fountain'], 8) ?? this.mizuuri.cupNear(this.cat) ?? (this.town.nearPond(this.cat.x, this.cat.y) ? 'pond' : null);
  }

  checkWater() {
    const p = this.waterNear();
    const entered = p && !this.atWater;
    this.atWater = !!p;
    if (!entered) return;
    if (this.rules.water) {
      if (this.state.thirst < 0.5) return; // 飲んだばかり
      this.startDrink(p, false);
    } else if (this.flavorReady('water')) {
      this.startDrink(p, true); // まだお水のしくみがないステージ：飲む動きだけ
    }
  }

  // flavor＝true：まだそのしくみがないステージ（動きと音だけ。ゲームには何も影響しない）
  // 小物のほうを向く
  faceTo(p) {
    if (!p || p === 'pond') return;
    const c = this.cat;
    const dx = p.x - c.x;
    const dy = (p.y - (p.def?.solid?.h ?? 0) / 2) - c.y; // 小物のまん中（足元より少し奥）
    c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  }

  startDrink(p, flavor) {
    const c = this.cat;
    this.faceTo(p);
    this.action = { kind: 'drink', t: 0, flavor, award: !flavor && this.t - this.state.lastDrink >= BAL.water.refill };
    if (p?.type === 'paperCup') this.mizuuri.drunk(p); // 紙コップは のみおわったら なくなる
    this.fx.add(new PopText(c.x, c.y - 26, tr('play.drink'), '#2a70c0'));
    audio.sfx('drink');
  }

  // まだこのステージで使えないしくみ（トイレ・爪とぎ）：近づくと動きと音だけ出る。ゲームには何も影響しない（時間も止まる）
  flavorReady(k) {
    this.flavor ??= {};
    if (this.flavor[k] > this.t) return false;
    this.flavor[k] = this.t + 3;
    return true;
  }

  checkFlavor() {
    const R = this.rules;
    const litter = !R.food && this.findProp(['litter'], 4);
    const enteredLitter = litter && !this.atLitter;
    this.atLitter = !!litter;
    if (enteredLitter && this.flavorReady('litter')) { this.startToilet(true); return; }
    const pole = !R.scratch && this.findProp(['scratch', 'catTower', 'pillar'], 6);
    const enteredPole = pole && !this.atPole;
    this.atPole = !!pole;
    if (enteredPole && this.flavorReady('scratch')) this.startScratch(true);
  }

  // 爪とぎのくず（麻ひもの毛がとぶ）
  addFiber() {
    const c = this.cat;
    const sp = { x: c.x + (Math.random() - 0.5) * 8, y: c.y - 14 - Math.random() * 6, vx: (Math.random() - 0.5) * 40, vy: -10 - Math.random() * 20, t: 0 };
    this.fx.add({
      update(dt) { sp.t += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 90 * dt; return sp.t < 0.45; },
      draw(ctx) { ctx.fillStyle = '#c8a868'; ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1); },
    });
  }

  // 小さな水しぶき
  addDrop(x, y, col) {
    const sp = { x, y, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 20, t: 0 };
    this.fx.add({
      update(dt) { sp.t += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 160 * dt; return sp.t < 0.4; },
      draw(ctx) { ctx.fillStyle = col; ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1); },
    });
  }

  // 決定：TPが足りていればおねだりの照準（押している間）。足りなければ「にゃ」
  onConfirm(src) {
    if (this.action) return false;
    if (this.canOnedari()) { this.startAim(src); return true; }
    this.bubble = 1.0;
    this.needTpHint();
    return false;
  }

  // ---- てらまるボイス ----

  // おぼえていて、この ステージで つかえるか（おやぶん戦では とちゅうで おぼえる）
  // てらまるパンチ（よこづな戦で おぼえる。てらまりんぐ中に 使う）
  punchOn() { return !!this.rules.punch && (this.boss?.punchLearned ?? !!this.game.save.learned?.punch); }

  goronyanOn() { return !!this.rules.goronyan && (this.boss?.goronyanLearned ?? !!this.game.save.learned?.goronyan); }

  voiceOn() { return !!this.rules.voice && (this.boss?.voiceLearned ?? !!this.game.save.learned?.voice); }

  // 「にゃ〜ん」：まわりの 人が「てらまる〜？」と よってくる（とどくと てらまりんぐ）
  useVoice() {
    if (!this.voiceOn() || this.voiceCool > 0 || this.action || this.aim || this.leap) return;
    const V = BAL.voice;
    this.voiceCool = V.cooldown;
    audio.sfx('meow');
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.voiceMeow'), UI.pink, 1.2));
    this.fx.add(new VoiceRing(this.cat.x, this.cat.y - 6, V.radius));
    let said = 0;
    for (const t of this.spawner.targets) {
      if (t.state !== 'idle' || t.held || t.def.kind === 'landmark') continue;
      if (t.def.fixed && !this.boss?.callable?.(t)) continue;
      if (Math.hypot(t.x - this.cat.x, t.y - this.cat.y) > V.radius) continue;
      t.callT = V.call;
      t.callTo = this.cat;
      if (said++ < 3) this.fx.add(new PopText(t.x, t.y - 36, tr(t.def.fixed ? 'play.voiceKobun' : 'play.voiceCome'), UI.orangeD, 1.2));
    }
  }

  // ゴロニャン：ゴロンと あおむけに なって おなかを 見せる。まわり（BAL.goronyan.radius）の 人が いっせいに メロメロ（近い 人から max 人。TP も もらえる）
  useGoronyan() {
    if (!this.goronyanOn() || this.goroCool > 0 || this.action || this.aim || this.leap) return;
    const G = BAL.goronyan;
    this.goroCool = this.boss?.goroCooldown ?? G.cooldown; // サクヤヒメ戦は みじかい（BAL.sakuya.goroCool）
    this.action = { kind: 'goronyan', t: 0 };
    this.boss?.onGoronyanUse?.(); // サクヤヒメ戦：さくらびとを こわし、画面の 花びらを ふきとばす
    audio.sfx('meow');
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.goronyan'), UI.pink, 1.4));
    const near = this.spawner.targets.filter((t) => t.state === 'idle' && !t.held && t.def.kind !== 'landmark' && !t.def.fixed && t.canRing?.() !== false
      && Math.hypot(t.x - this.cat.x, t.y - this.cat.y) <= G.radius).sort((a, b) => Math.hypot(a.x - this.cat.x, a.y - this.cat.y) - Math.hypot(b.x - this.cat.x, b.y - this.cat.y)).slice(0, G.max);
    const getCat = () => ({ x: this.cat.x, y: this.cat.y - 8 });
    for (const t of near) {
      const n = 4;
      for (let i = 0; i < n; i++) this.fx.add(heartAbsorb(t.x, t.y - 20, getCat, () => this.addTp(t.def.tp / n)));
      this.fx.add(new PopText(t.x, t.y - 40, t.def.winText ?? tr('kind.human.winText'), UI.pink, 1.2));
      this.charmAway(t);
    }
  }

  // ---- おねだり ----

  canOnedari() { return this.rules.onedari && !this.action && this.state.tp >= BAL.onedari.minTp; }

  grabsCat(p) {
    const cs = this.catScreen();
    return Math.hypot(p.x - cs.x, p.y - (cs.y - 2)) < BAL.onedari.grab;
  }

  needTpHint() {
    const need = BAL.onedari.minTp - this.state.tp;
    if (need <= 0) return;
    if (this.fx.list.some((e) => e.hint)) return;
    const e = new PopText(this.cat.x, this.cat.y - 34, tr('play.needTp', { n: need }), UI.ink, 1.2);
    e.hint = true;
    this.fx.add(e);
  }

  // おねだりできる相手（人・動物で、近くにいて、去っていないもの）
  onedariList() {
    const R = BAL.onedari.radius;
    return this.spawner.targets.filter((t) => t.state === 'idle' && t.def.canOnedari && !this.guarded(t)
      && Math.hypot(t.x - this.cat.x, t.y - this.cat.y) <= R);
  }

  chance(t) {
    const o = t.def.onedari;
    return Math.min(1, o.base + this.state.tp * o.perTp);
  }

  startAim(src) {
    this.cat.stop();
    this.aim = { ...src, sel: null, t: 0 };
    if (!src.pointer) {
      // キーボード・ボタン：いちばん確率の高い相手（同じなら近い方）を最初に狙う
      const list = this.onedariList();
      list.sort((a, b) => this.chance(b) - this.chance(a) || this.distTo(a) - this.distTo(b));
      this.aim.sel = list[0] ?? null;
    }
  }

  distTo(t) { return Math.hypot(t.x - this.cat.x, t.y - this.cat.y); }

  updateAim(dt) {
    const a = this.aim;
    a.t += dt;
    const list = this.onedariList();
    for (const t of list) t.t += dt; // その場でぴこぴこ
    const cs = this.catScreen();

    if (a.pointer) {
      const p = a.pointer;
      const dx = p.x - cs.x;
      const dy = p.y - cs.y;
      // 指が相手の絵の上にあれば、その相手
      let sel = list.find((t) => {
        const s = this.worldToScreen(t.x, t.y);
        return p.x > s.x - 9 && p.x < s.x + 9 && p.y > s.y - 28 && p.y < s.y + 2;
      }) ?? null;
      if (!sel && Math.hypot(dx, dy) >= BAL.onedari.dead) {
        const ang = Math.atan2(dy, dx);
        let best = Infinity;
        for (const t of list) {
          const ta = Math.atan2(t.y - 12 - this.cat.y + 8, t.x - this.cat.x);
          let diff = Math.abs(ang - ta);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff > BAL.onedari.cone) continue;
          const score = diff * 60 + this.distTo(t) * 0.2;
          if (score < best) { best = score; sel = t; }
        }
      }
      a.sel = sel;
      if (p.up) this.fireOnedari();
      return;
    }

    // キーボード・ボタン：方向キーで狙いを切り替える
    const dirs = [[KEY.left, -1, 0], [KEY.right, 1, 0], [KEY.up, 0, -1], [KEY.down, 0, 1]];
    for (const [k, vx, vy] of dirs) {
      if (!input.hit(k)) continue;
      const from = a.sel ?? this.cat;
      let best = null;
      let bs = Infinity;
      for (const t of list) {
        if (t === a.sel) continue;
        const dx = t.x - from.x;
        const dy = t.y - from.y;
        const along = dx * vx + dy * vy;
        if (along <= 0) continue;
        const side = Math.abs(dx * vy - dy * vx);
        const sc = along + side * 2;
        if (sc < bs) { bs = sc; best = t; }
      }
      if (best) a.sel = best;
    }
    // ボタンを押している別の指で相手をタップしても選べる
    for (const p of input.fresh()) {
      p.role = 'none';
      const hit = list.find((t) => {
        const s = this.worldToScreen(t.x, t.y);
        return p.x > s.x - 10 && p.x < s.x + 10 && p.y > s.y - 30 && p.y < s.y + 4;
      });
      if (hit) a.sel = hit;
    }
    if (a.sel && !list.includes(a.sel)) a.sel = null;
    const released = a.key ? !input.down(KEY.confirm) : a.button.up;
    if (released) this.fireOnedari();
  }

  fireOnedari() {
    const t = this.aim.sel;
    this.aim = null;
    input.releaseAll();
    if (!t) return; // 相手のいない方で離した：何も起きない（TPも減らない）
    const st = this.state;
    const chance = this.chance(t);
    const spent = st.tp;
    st.tp = this.game.tryKamatte ? 50 : 0; // ?try=chase：何度でも ためせる
    const win = this.game.tryKamatte ? true : Math.random() < chance;
    this.leap = { t: 0, target: t, fx: this.cat.x, fy: this.cat.y, win, spent, base: t.def.onedari.base };
    const dx = t.x - this.cat.x;
    const dy = t.y - this.cat.y;
    this.cat.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.meow'), UI.pink, 0.8));
    audio.sfx('meow');
  }

  updateLeap(dt) {
    const L = this.leap;
    L.t += dt;
    const k = Math.min(1, L.t / BAL.onedari.leap);
    const t = L.target;
    // 相手の手前（てらまる側）まで飛ぶ
    const dx = L.fx - t.x;
    const dy = L.fy - t.y;
    const d = Math.hypot(dx, dy) || 1;
    let ex = t.x + (dx / d) * 12;
    let ey = t.y + (dy / d) * 4 + 2;
    // 着地点が建物などにめり込むなら、手前（飛んできた方）へずらす
    if (L.land === undefined) {
      const { footW, footH } = BAL.cat;
      let land = { x: L.fx, y: L.fy };
      for (let i = 0; i <= 10; i++) {
        const x = ex + (L.fx - ex) * (i / 10);
        const y = ey + (L.fy - ey) * (i / 10);
        if (!this.town.blocked(x, y, footW, footH)) { land = { x, y }; break; }
      }
      L.land = land;
    }
    ex = L.land.x;
    ey = L.land.y;
    this.cat.px = this.cat.x;
    this.cat.py = this.cat.y;
    this.cat.x = L.fx + (ex - L.fx) * k;
    this.cat.y = L.fy + (ey - L.fy) * k;
    L.z = Math.sin(Math.PI * k) * 12;
    this.snapCamera();
    if (k < 1) return;
    L.z = 0;
    this.cat.px = this.cat.x;
    this.cat.py = this.cat.y;
    if (L.wait === undefined) {
      L.wait = 0;
      if (L.win) this.fx.add(new PopText(t.x, t.y - 34, tr('play.yes'), UI.pink, 0.9));
      else this.fx.add(new PopText(t.x, t.y - 34, tr('play.no'), UI.ink, 1.2));
      audio.sfx(L.win ? 'yes' : 'no');
    }
    L.wait += dt;
    if (L.wait < 0.5) return;
    this.leap = null;
    if (L.win) {
      this.game.scenes.push(new KamatteScene(this.game, this, t, this.pickKamatte(L.spent, L.base)));
    } else {
      t.leave(this.cat.x, this.cat.y);
      this.fx.add(new PopText(this.cat.x, this.cat.y - 28, tr('play.sad'), '#6a7a9a', 1.0));
    }
  }

  // 使ったTPで内容を選ぶ（確率の低い相手は、ときどき一段よい内容に）
  pickKamatte(spent, base) {
    if (['nade', 'toy', 'chase'].includes(this.game.tryKamatte)) return this.game.tryKamatte; // ?try=chase
    const K = BAL.kamatte;
    const kinds = ['nade', 'toy', 'chase'];
    const w = K.weights.find((r) => spent >= r.tp).w;
    let r = Math.random() * w.reduce((s, x) => s + x, 0);
    let i = 0;
    while (r >= w[i]) { r -= w[i]; i++; }
    if (base < K.upgradeBelow && i < 2 && Math.random() < K.upgrade) i++;
    return kinds[i];
  }

  onKamatteEnd(target, score, sec) {
    const st = this.state;
    st.kamaware += score;
    st.timeLeft += sec;
    this.timeBonus = 1.8;
    this.timeBonusText = `+${sec}`;
    audio.sfx('timeBonus');
    this.charmAway(target);
    this.flash = 0.3;
    input.releaseAll();
  }

  // 爪とぎスポットに触れたら、勝手にガリガリ（ボーナス中・したばかりのときはしない）
  checkScratch() {
    if (!this.rules.scratch) return;
    const st = this.state;
    if (st.scratch > 0 || this.t - st.lastScratch < BAL.scratch.again) return;
    const p = this.findProp(['scratch', 'pillar'], 6);
    if (p) this.startScratch(false);
  }

  startScratch(flavor = false) {
    if (!flavor) this.state.lastScratch = this.t;
    this.action = { kind: 'scratch', t: 0, flavor };
    // 向きは、歩いてきた向きのまま（前から来たら前向き、横から来たら横向き）
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.scratch'), UI.orangeD));
    audio.sfx('scratch');
  }

  // おなかがいっぱいで猫砂に着いたら、トイレ
  checkLitter() {
    if (!this.rules.food || !this.full()) return;
    const p = this.findProp(['litter'], BAL.toilet.reach);
    if (!p) return;
    this.cat.x = this.cat.px = p.x;
    this.cat.y = this.cat.py = p.y + 2;
    this.startToilet();
  }

  startToilet(flavor = false) {
    this.action = { kind: 'toilet', t: 0, sand: 0, flavor };
    this.cat.dir = 'down';
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.litter'), UI.orangeD));
    audio.sfx('toilet');
  }

  // 猫砂が飛ぶ
  addSand() {
    const c = this.cat;
    const side = Math.random() < 0.5 ? -1 : 1;
    const sp = { x: c.x + side * 4, y: c.y - 1, vx: side * (20 + Math.random() * 30), vy: -30 - Math.random() * 30, t: 0 };
    this.fx.add({
      update(dt) { sp.t += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 160 * dt; return sp.t < 0.4; },
      draw(ctx) { ctx.fillStyle = '#d8c090'; ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1); },
    });
  }

  // いまの画面（街の座標）
  view() { return { x: this.cam.x, y: this.cam.y, w: screen.W, h: screen.H }; }

  // ねこずきの人が てらまるに 気づいた
  onLoverNotice(l) {
    this.fx.add(new PopText(l.x, l.y - 34, tr('play.loverCome'), UI.pink, 1.2));
    audio.sfx('poke');
  }

  // ねこずきの人に にげきった：はぁ はぁ…と つかれて、そのあと 消える
  onLoverTired(l) {
    this.fx.add(new PopText(l.x, l.y - 34, tr('play.loverTired'), UI.pink, 1.6));
  }

  // かいぬしさんが「ん？」と 立ち止まる（ライトの そばに てらまるが いる）
  onOwnerHuh(o) {
    this.fx.add(new PopText(o.x, o.y - 34, tr('play.ownerHuh'), UI.orangeD, 1.0));
    audio.sfx('warn');
  }

  // くろい スーツの 人が ちらっと 見る
  onKuroGlance(k) {
    this.fx.add(new PopText(k.x, k.y - 34, tr('play.kuro'), '#8a8a9a', 1.2));
  }

  // かいぬしさんに みつかった：少し 見せてから おしまい（おうちに つれて かえられる）
  startFound(owner) {
    this.state.toilet = 0;
    this.state.scratch = 0;
    this.state.caughtHome = true;
    this.action = { kind: 'found', t: 0, owner };
    this.cat.stop();
    this.cat.dir = owner.x < this.cat.x ? 'left' : 'right';
    this.fx.add(new PopText(owner.x, owner.y - 34, tr('play.ownerFound'), UI.red, 1.6));
    audio.sfx('hiss');
    audio.buzz([80, 60, 80]);
  }

  // ねこずきの人に つかまった：なでられている間は 動けない（時間は へる）
  startPetted(lover) {
    this.action = { kind: 'petted', t: 0, lover };
    this.cat.dir = 'down';
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.petted'), UI.pink, 1.2));
    audio.sfx('catch');
  }

  // カニ・ヤドカリに ぶつかった：はんたいがわへ 少し はじかれる（その間は 動かせない）
  startKnock(k, text) {
    const C = BAL.critter;
    const dx = this.cat.x - k.x;
    const dy = this.cat.y - k.y;
    const d = Math.hypot(dx, dy) || 1;
    this.action = { kind: 'knock', t: 0, vx: (dx / d) * C.knock, vy: (dy / d) * C.knock };
    this.cat.stop();
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, text ?? tr(k.kind === 'kani' ? 'play.kani' : 'play.yadokari'), UI.red, 0.8));
    audio.sfx('poke');
  }

  // うえのの 動物園の さくを 細く なって すり ぬける（game/ueno.js）
  // まず 柱と 柱の あいだの まん中（via）へ 横に よって、それから 向こうがわ（to）へ
  startSqueeze({ to, via }) {
    this.action = { kind: 'squeeze', t: 0, from: { x: this.cat.x, y: this.cat.y }, via, to, dir: this.cat.dir };
    this.cat.stop();
    this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.squeeze'), UI.ink, 0.8));
  }

  // あさくさの 観光客が てらまるの 写真を とった（フラッシュは なし）
  onPhoto(t) {
    this.fx.add(new PopText(t.x, t.y - 52, tr('play.photo'), UI.ink, 0.9));
  }

  // あめちゃんの おばちゃんが てらまるに 気づいた
  onObachanNotice(o) {
    this.fx.add(new PopText(o.x, o.y - 34, tr('play.obachanCome'), UI.orangeD, 1.0));
  }

  // あめちゃんの おばちゃんに つかまった：おしゃべりの 間は 動けない（時間は へる）
  startChat(o) {
    const lines = tr('play.obachanTalk');
    this.action = { kind: 'chat', t: 0, o, said: 0, lines };
    this.cat.stop();
    this.cat.dir = o.x < this.cat.x ? 'left' : 'right';
    audio.sfx('poke');
  }

  // あめちゃんを もらう（おなかが ふえる）。ご飯の しくみが ない ステージでも もらえる
  giveAme(o) {
    const item = 'ame';
    const fp = ITEMS[item].fp;
    const img = SPR.food[item] ?? SPR.food.candy;
    const getCat = () => ({ x: this.cat.x, y: this.cat.y - 8 });
    for (let i = 0; i < BAL.obachan.ame; i++) {
      const a = Math.random() * Math.PI * 2;
      this.fx.add(new Absorb({
        img, x: o.x, y: o.y - 10, vx: Math.cos(a) * 30, vy: Math.sin(a) * 15,
        floor: 0, wait: 0.4, getTarget: getCat, onArrive: () => this.addFp(fp),
      }));
    }
    this.fx.add(new PopText(o.x, o.y - 34, tr('play.obachanGive'), UI.orangeD, 1.2));
    audio.sfx('catch');
  }

  startFaint() {
    const st = this.state;
    st.faints++;
    st.scratch = 0;
    st.toilet = 0;
    this.action = { kind: 'faint', t: 0, moved: false };
    this.fx.add(new PopText(this.cat.x, this.cat.y - 26, tr('play.faint'), UI.red));
    audio.sfx('faint');
    audio.buzz([60, 60, 120]);
  }

  updateAction(dt) {
    const a = this.action;
    a.t += dt;
    const st = this.state;
    if (a.kind === 'drink') {
      // ぺろぺろ：ときどき水しぶき
      if (Math.random() < dt * 8) this.addDrop(this.cat.x + (Math.random() - 0.5) * 8, this.cat.y - 2, '#7ac0ec');
      if (a.t >= BAL.water.drink) {
        if (!a.flavor) {
          st.thirst = 0;
          if (a.award) {
            st.lastDrink = this.t;
            this.addFp(BAL.water.fp, true);
            this.fx.add(new PopText(this.cat.x + 10, this.cat.y - 18, `+${BAL.water.fp}`, UI.orangeD, 0.8));
          }
        }
        this.action = null;
      }
    } else if (a.kind === 'scratch' && a.t < BAL.scratch.motion) {
      if (Math.random() < dt * 14) this.addFiber();
    } else if (a.kind === 'scratch') {
      if (!a.flavor) {
        st.scratch = BAL.scratch.window;
        this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.scratchDone'), UI.orangeD));
      }
      this.action = null;
    } else if (a.kind === 'toilet' && a.t < BAL.toilet.motion) {
      if (Math.random() < dt * 25) this.addSand();
    } else if (a.kind === 'toilet' && a.flavor) {
      this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.toiletDone'), UI.orangeD));
      this.action = null;
    } else if (a.kind === 'toilet') {
      st.fp = 0;
      st.over = 0;
      this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.toiletDone'), UI.orangeD));
      // トイレフィーバーは、使えるステージだけ（ボス猫戦で覚える）
      if (this.rules.fever && (this.boss?.feverLearned ?? true)) {
        st.toilet = BAL.toilet.buff;
        this.feverIntro = 1.8;
        audio.sfx('fever');
      } else {
        audio.sfx('recover');
      }
      this.action = null;
    } else if (a.kind === 'found') {
      // かいぬしさんに みつかった → おしまい
      if (a.t >= BAL.owners.found) { this.action = null; this.startEnding('play.ownerEnd'); }
    } else if (a.kind === 'squeeze') {
      // さくの 柱の あいだを にゅるっと とおる（まっすぐ 動く）
      const k = Math.min(1, a.t / BAL.zooFence.squeeze);
      const K = 0.25; // はじめの 1/4 で あいだの まん中へ よる
      const [p, q, u] = k < K ? [a.from, a.via, k / K] : [a.via, a.to, (k - K) / (1 - K)];
      this.cat.px = this.cat.x;
      this.cat.py = this.cat.y;
      this.cat.x = p.x + (q.x - p.x) * u;
      this.cat.y = p.y + (q.y - p.y) * u;
      this.cat.dir = a.dir;
      this.followCamera(dt);
      if (k >= 1) this.action = null;
    } else if (a.kind === 'knock') {
      // はじかれて すべる（だんだん おそく）。かべが あれば そこで 止まる
      const C = BAL.critter;
      const k = Math.max(0, 1 - a.t / C.knockTime);
      const nx = this.cat.x + a.vx * k * dt;
      const ny = this.cat.y + a.vy * k * dt;
      this.cat.px = this.cat.x;
      this.cat.py = this.cat.y;
      if (!this.town.blocked(nx, ny, BAL.cat.footW, BAL.cat.footH)) { this.cat.x = nx; this.cat.y = ny; }
      this.followCamera(dt);
      if (a.t >= C.knockTime) this.action = null;
    } else if (a.kind === 'chat') {
      // おしゃべり：ことばを じゅんばんに 出して、おわったら あめちゃん
      const T = BAL.obachan.talk;
      const n = a.lines.length;
      if (a.said < n && a.t >= (a.said * T) / n) {
        this.fx.add(new PopText(a.o.x, a.o.y - 34 - (a.said % 2) * 8, a.lines[a.said], '#c04a7a', T / n + 0.2));
        a.said++;
      }
      if (a.t >= T) {
        this.giveAme(a.o);
        this.obachans.done(a.o);
        this.action = null;
      }
    } else if (a.kind === 'goronyan') {
      if (a.t >= BAL.goronyan.time) this.action = null;
    } else if (a.kind === 'petted') {
      if (a.t >= BAL.catlover.pet) {
        const n = BAL.catlover.tp;
        this.addTp(n);
        this.fx.add(new PopText(this.cat.x, this.cat.y - 30, tr('play.pettedDone', { n }), UI.orangeD));
        this.action = null;
      }
    } else if (a.kind === 'faint') {
      // 倒れる → 白くなって病院へ → 休んで復帰
      const F = BAL.faint;
      if (!a.moved && a.t >= F.fall + 0.4) {
        a.moved = true;
        // 病院の ない ところ（デパート）では、たすけて くれる 人（地図の rescuer）の 前で やすむ
        const r = this.town.stage.rescuer && this.spawner.targets.find((t) => t.id === this.town.stage.rescuer);
        const h = r ? { x: r.x, y: r.y + F.rescueY } : this.town.stage.hospital;
        if (r) {
          a.rescuer = r;
          r.serveT = F.total; // しゃがんで 見て くれる（target.sprite）
          this.fx.add(new PopText(r.x + 22, r.y - 30, tr('play.rescue'), UI.pink, 1.2));
        }
        this.cat.x = this.cat.px = h.x;
        this.cat.y = this.cat.py = h.y;
        this.cat.dir = 'down';
        this.snapCamera();
        st.thirst = 0;
      }
      if (a.t >= F.total) {
        if (a.rescuer) a.rescuer.serveT = 0;
        this.action = null;
        this.fx.add(new PopText(this.cat.x, this.cat.y - 26, tr('play.recovered'), UI.orangeD));
        audio.sfx('recover');
      }
    }
  }

  // トイレのあとのダッシュ中：触れるだけで成功（ミニゲームなし）。ごほうびは同じ
  autoRing(target, mult) {
    const tp = target.def.tp * mult;
    const getCat = () => ({ x: this.cat.x, y: this.cat.y - 8 });
    this.fx.add(new PopText(target.x, target.y - 34, target.def.winText, UI.pink));
    audio.sfx('win');
    if (mult > 1) this.fx.add(new PopText(target.x, target.y - 44, `TP×${mult}`, UI.orangeD));
    const n = Math.max(3, Math.min(10, tp));
    for (let i = 0; i < n; i++) {
      const v = Math.floor(tp / n) + (i < tp % n ? 1 : 0);
      this.fx.add(heartAbsorb(target.x + (Math.random() - 0.5) * 12, target.y - 16, getCat, () => { if (v > 0) this.addTp(v); }));
    }
    const drop = this.rules.food ? this.stage.drops?.[target.id] ?? target.def.drops : null; // ご飯を落とすのは、ご飯のしくみがあるステージだけ。stage.drops：その ステージだけの おとしもの（うえのの 家族は ソフトクリーム など）
    if (drop) {
      for (let i = 0; i < drop.count; i++) {
        const item = dropItem(drop, i);
        const fp = ITEMS[item].fp;
        const a = Math.random() * Math.PI * 2;
        this.fx.add(new Absorb({
          img: SPR.food[item] ?? SPR.food.candy, x: target.x, y: target.y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 15,
          floor: 0, wait: 0.5, getTarget: getCat, onArrive: () => this.addFp(fp),
        }));
      }
    }
    this.charmAway(target);
  }

  addDashSpark() {
    const c = this.cat;
    const cols = ['#ff7090', '#f8c838', '#70d0ff', '#90e070', '#c090ff'];
    const sp = {
      x: c.x + (Math.random() - 0.5) * 22, y: c.y - 2 - Math.random() * 22, t: 0,
      col: cols[Math.floor(Math.random() * cols.length)], big: Math.random() < 0.6,
    };
    this.fx.add({
      update(dt) { sp.t += dt; sp.y -= 8 * dt; return sp.t < 0.5; },
      draw(ctx) {
        const x = Math.round(sp.x);
        const y = Math.round(sp.y);
        ctx.fillStyle = sp.t < 0.12 ? '#ffffff' : sp.col;
        ctx.fillRect(x, y, 1, 1);
        if (sp.big && sp.t < 0.35) {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        }
      },
    });
  }

  startEnding(text = 'play.end') {
    this.endText = text;
    this.ending = 1.8;
    audio.sfx('end');
    this.action = null;
    this.cat.stop(); // 歩いている とちゅうでも その場で 止まる
    input.releaseAll();
  }

  // てらまりんぐが終わったとき（RingingScene から呼ばれる）
  onRingingEnd(target, won, result) {
    target.held = false;
    if (result === 'mannequin') this.revealMannequin(target);
    if (won) this.charmAway(target);
    if (result === 'stomped') this.boss?.onStomped?.(); // おやぶんの 足ぶみで ふまれそうに なりすぎた → アウト
    if (result === 'oshidashi') this.boss?.onOut?.(); // よこづなの 土俵から 出た → まけ
    this.flash = 0.3;
    this.tutorial?.onRingingEnd(target, won);
  }

  worldToScreen(x, y) {
    return { x: x - this.lastCam.x, y: y - this.lastCam.y };
  }

  // カメラはてらまるにぴったり付いていく（遅れて追うと、マウス操作のときに
  // てらまるの画面位置が前後に揺れて方向が変わり、画面が揺れて見えるため）
  camAt(x, y) {
    const W = screen.W;
    const H = screen.H;
    return {
      x: Math.max(0, Math.min(this.town.w - W, x - W / 2)),
      y: Math.max(0, Math.min(this.town.h - H, y - 8 - H / 2)),
    };
  }

  snapCamera() {
    const c = this.camAt(this.cat.x, this.cat.y);
    this.cam.x = c.x;
    this.cam.y = c.y;
  }

  followCamera() {
    this.snapCamera();
  }

  // ---- 描画 ----

  // ---- はじめての しくみ の あそびかた ----
  // はじめて おねだり できるように なった ところで、時間を 止めて 説明する
  startOnedariIntro() {
    this.teachOnedari = false;
    this.cat.stop();
    this.hintT = 8; // 読みおわった あとも、やりかたを 下に 少し 長く 出す
    const how = input.lastDevice === 'keyboard' ? 'onedariKey' : 'onedariTouch';
    this.intro = { key: 'onedari', pages: ['onedari', how, 'onedariRate'], i: 0, t: 0, wait: 1.2 }; // あるいている 指の つづきで とばさない よう 長めに まつ
    audio.sfx('sparkle');
  }

  updateIntro(dt) {
    const it = this.intro;
    it.t += dt;
    let next = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; next = true; }
    // ボス戦の セリフの すぐ あとに 出る ときは、セリフを おくる タップの つづきで とばして しまわない よう 長めに まつ（2026-12-25 ユーザー：はやく きえて 読めない）
    if (!next || it.t < (it.i === 0 && it.wait ? it.wait : this.boss ? 1.2 : 0.4)) return;
    audio.sfx('ui');
    it.i++;
    it.t = 0;
    if (it.i >= it.pages.length) {
      this.intro = null;
      const sv = this.game.save;
      sv.seenIntro = [...new Set([...(sv.seenIntro ?? []), it.key])];
      save(sv);
      input.releaseAll();
    }
  }

  drawIntro(ctx) {
    const it = this.intro;
    ctx.fillStyle = 'rgba(20,12,8,0.4)';
    ctx.fillRect(0, 0, screen.W, screen.H);
    const lines = [...tr(`intro.${it.pages[it.i]}`, { n: BAL.onedari.minTp })];
    drawHowTo(ctx, lines, 52);
    const more = it.pages.length > 1 ? ` (${it.i + 1}/${it.pages.length})` : '';
    const go = (input.lastDevice === 'keyboard' ? tr('intro.nextKey') : tr('intro.nextTouch')) + more;
    if (Math.floor(it.t * 2) % 2 === 0 || it.t > 1) drawText(ctx, go, screen.W / 2, 52 + lines.length * 10 + 16, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
  }

  draw(ctx) {
    this.layoutButtons();
    this.drawWorld(ctx);
    if (this.game.debug) this.drawDebug(ctx, this.lastCam.x, this.lastCam.y);
    this.boss?.drawUnderHud?.(ctx); // サクヤヒメ戦の 画面を おおう 桜（文字や ボタンは その 上）
    this.drawHud(ctx);
    if (this.action?.kind === 'faint') this.drawFaint(ctx);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,250,240,${Math.min(1, this.flash / 0.3)})`;
      ctx.fillRect(0, 0, screen.W, screen.H);
    }
    if (this.ride) { // 五合目：歩いて いく おわりに 白く なって のぼる 場面へ
      const G = BAL.gogome;
      const w = (this.ride.t - (G.hop + G.wait + G.walk - 0.4)) / 0.4;
      if (w > 0) { ctx.fillStyle = `rgba(255,250,240,${Math.min(1, w)})`; ctx.fillRect(0, 0, screen.W, screen.H); }
    }
    this.tutorial?.draw(ctx);
    if (this.intro && !this.boss?.dialog) this.drawIntro(ctx); // ボスねこのセリフのあとに出す
    this.boss?.drawOverlay(ctx);
    if (this.ending > 0) {
      const a = Math.min(1, (1.8 - this.ending) * 4);
      ctx.fillStyle = `rgba(20,12,8,${0.45 * a})`;
      ctx.fillRect(0, 0, screen.W, screen.H);
      const pop = Math.round(Math.max(0, 1 - (1.8 - this.ending) * 5) * -20);
      drawText(ctx, tr(this.endText), screen.W / 2, 70 + pop, { scale: 2, color: UI.orange, outline: UI.ink, align: 'center' });
    }
  }

  // 倒れたとき：白くなって病院へ。病院では「やすみちゅう」と残り秒
  drawFaint(ctx) {
    const a = this.action;
    const F = BAL.faint;
    const W = screen.W;
    let white = 0;
    if (a.t > F.fall && a.t < F.fall + 0.4) white = (a.t - F.fall) / 0.4;
    else if (a.t >= F.fall + 0.4 && a.t < F.fall + 0.8) white = 1 - (a.t - F.fall - 0.4) / 0.4;
    if (a.t >= F.fall + 0.4) {
      const left = Math.max(0, Math.ceil(F.total - a.t));
      const msg = a.rescuer ? tr('play.restingRescue', { name: a.rescuer.def.name }) : tr('play.resting');
      const w = textWidth(msg, 'small') + 30;
      panel(ctx, Math.round(W / 2 - w / 2), 44, w, 14, UI.cream);
      drawText(ctx, msg, Math.round(W / 2 - w / 2) + 6, 47, { font: 'small', color: UI.ink });
      drawDigits(ctx, left, Math.round(W / 2 + w / 2) - 8, 48, { color: UI.red, align: 'right' });
    }
    if (white > 0) {
      ctx.fillStyle = `rgba(255,250,240,${white})`;
      ctx.fillRect(0, 0, W, screen.H);
    }
  }

  // 残り時間（てらまりんぐ画面でも使う）
  drawTimer(ctx) {
    if (!this.rules.timer) return; // 時間なし（チュートリアル）
    const W = screen.W;
    const sec = Math.ceil(this.state.timeLeft);
    const hurry = sec <= BAL.hurryAt;
    const w = 44;
    const x = Math.round(W / 2 - w / 2);
    panel(ctx, x, 3, w, 20, hurry ? '#ffe0d8' : UI.cream);
    ctx.drawImage(SPR.clock, x + 5, 9);
    const blink = hurry && Math.floor(this.state.timeLeft * 4) % 2 === 0;
    drawDigits(ctx, sec, x + w - 6, 6, { color: hurry ? (blink ? UI.red : '#a02020') : UI.ink, align: 'right', scale: 2 });
  }

  drawScore(ctx, rightX, y) {
    const sc = String(liveScore(this.state));
    const w = 4 + 7 + 3 + digitsWidth(sc) + 5;
    const x = rightX - w;
    panel(ctx, x, y, w, 16, UI.cream);
    ctx.drawImage(SPR.star, x + 4, y + 5);
    drawDigits(ctx, sc, x + 14, y + 5, { color: UI.ink });
  }

  // 街（地面・物・ターゲット・てらまる）。てらまりんぐのズームインでも使う
  drawWorld(ctx) {
    // 描画は更新の合間を補間した位置で。カメラは端末の1ピクセル単位で動かす
    const cp = this.cat.drawPos(this.game.alpha);
    const focus = this.boss?.camFocus?.(); // ボス戦の はじめの セリフの 間は ボスを 見せる
    const cam = focus ? this.camAt(focus.x, focus.y) : this.camAt(cp.x, cp.y);
    const cx = snapPx(cam.x);
    const cy = snapPx(cam.y);
    this.drawPosCat = cp;
    this.lastCam = { x: cx, y: cy };
    ctx.drawImage(this.town.image, -cx, -cy);
    this.waves.draw(ctx, cx, cy, screen.W);

    // 奥（上）から順に描く
    // under の 小物（橋の らんかんなど）は いつも いちばん 奥（人や 猫は その 前）
    const things = this.town.props.map((p) => ({ y: p.def.under ? -Infinity : p.y, draw: () => this.drawProp(ctx, p, cx, cy) }));
    for (const t of this.spawner.targets) if (t.state !== 'gone') things.push({ y: t.y + (t.def.sortAfter ?? 0), draw: () => t.draw(ctx, cx, cy) }); // sortAfter：うしろの 小物より 手前に 描く（かみなりもんの 部屋の 像）
    if (this.boss) things.push(...this.boss.things(ctx, cx, cy));
    things.push(...this.finds.things(ctx, cx, cy));
    for (const s of this.strays.list) things.push({ y: s.y, draw: () => this.drawStray(ctx, s, cx, cy) });
    things.push(...this.lovers.things(ctx, cx, cy));
    things.push(...this.obachans.things(ctx, cx, cy));
    things.push(...this.critters.things(ctx, cx, cy));
    things.push(...this.owners.things(ctx, cx, cy));
    things.push(...this.kuro.things(ctx, cx, cy));
    things.push(...this.mizuuri.things(ctx, cx, cy));
    things.push(...this.asakusa.things(ctx, cx, cy));
    things.push(...this.ueno.things(ctx, cx, cy));
    things.push({ y: this.cat.y, draw: () => this.drawCat(ctx, cx, cy) });
    this.drawZones(ctx, cx, cy);
    this.boss?.drawZone(ctx, cx, cy);
    things.sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();
    if (this.hiss > 0) {
      // 毛を逆立てる：頭のまわりに赤いギザギザ
      const hx = Math.round(this.cat.x - cx);
      const hy = Math.round(this.cat.y - cy) - 20;
      ctx.fillStyle = UI.red;
      for (const [dx, dy] of [[-9, -2], [-5, -7], [0, -9], [5, -7], [9, -2]]) {
        ctx.fillRect(hx + dx, hy + dy, 1, 3);
        ctx.fillRect(hx + dx + (dx < 0 ? -1 : dx > 0 ? 1 : 0), hy + dy - 1, 1, 1);
      }
    }

    // 夜の ステージ：やみを かぶせて、あかりと かいぬしさんの ライトの ところだけ 明るく
    if (this.night) this.night.draw(ctx, cx, cy, screen.W, screen.H, this.owners.lights());

    ctx.save();
    ctx.translate(-cx, -cy);
    this.fx.draw(ctx);
    ctx.restore();
    this.drawGate(ctx, cx, cy);

    if (this.bubble > 0) this.drawBubble(ctx, cx, cy);
    if (this.aim) this.drawAim(ctx, cx, cy);
    if (this.full() && this.action?.kind !== 'toilet') this.drawLitterGuide(ctx, cx, cy);
  }

  // ほかの猫
  drawStray(ctx, s, cx, cy) {
    const img = s.sprite();
    const x = Math.round(s.x) - cx;
    const y = Math.round(s.y) - cy;
    ctx.fillStyle = 'rgba(40,30,20,0.25)';
    ctx.fillRect(x - 6, y - 1, 12, 2);
    ctx.drawImage(img, x - 8, y - img.height + 1);
  }

  // ニガテゾーン：てらまるが近づくと、猫のまわりに赤い点の輪が見える
  drawZones(ctx, cx, cy) {
    const R = BAL.strays.radius;
    for (const s of this.strays.list) {
      const d = Math.hypot(this.cat.x - s.x, this.cat.y - s.y);
      if (d > R + 50) continue;
      const a = Math.min(1, (R + 50 - d) / 40);
      ctx.fillStyle = `rgba(224,72,72,${0.7 * a})`;
      const n = 40;
      for (let i = 0; i < n; i++) {
        if (i % 2) continue;
        const ang = (i / n) * Math.PI * 2 + this.t * 0.5;
        ctx.fillRect(Math.round(s.x - cx + Math.cos(ang) * R), Math.round(s.y - cy - 2 + Math.sin(ang) * R), 2, 2);
      }
    }
  }

  // おなかがいっぱいのとき：猫砂の上で矢印が跳ねる。画面の外なら、いちばん近い猫砂の方向を画面の端に出す
  drawLitterGuide(ctx, cx, cy) {
    const W = screen.W;
    const H = screen.H;
    const bob = Math.round(Math.abs(Math.sin(this.t * 5)) * -4);
    const col = Math.floor(this.t * 4) % 2 ? UI.pink : '#ff9ab8';
    let near = null;
    let nd = Infinity;
    for (const p of this.town.props) {
      if (p.type !== 'litter') continue;
      const sx = p.x - cx;
      const sy = p.y - cy;
      const d = Math.hypot(p.x - this.cat.x, p.y - this.cat.y);
      const seen = sx > 6 && sx < W - 6 && sy > 44 && sy < H + 4; // 矢印まで見えるか（上はHUDの下から）
      if (d < nd) { nd = d; near = { sx, sy, seen }; }
      if (!seen) continue;
      // 下向きの矢印
      const ax = Math.round(sx);
      const ay = Math.round(sy) - 22 + bob;
      ctx.fillStyle = UI.white;
      ctx.fillRect(ax - 4, ay - 1, 9, 5);
      ctx.fillRect(ax - 2, ay + 4, 5, 3);
      ctx.fillStyle = col;
      ctx.fillRect(ax - 3, ay, 7, 3);
      ctx.fillRect(ax - 1, ay + 3, 3, 2);
      ctx.fillRect(ax, ay + 5, 1, 1);
      drawText(ctx, tr('play.toilet'), ax, ay - 9, { font: 'small', color: UI.pink, outline: UI.white, align: 'center' });
    }
    // いちばん近い猫砂が画面の外 → 端に三角
    if (near && !near.seen) {
      const ccx = this.cat.x - cx;
      const ccy = this.cat.y - 8 - cy;
      const ang = Math.atan2(near.sy - ccy, near.sx - ccx);
      const m = 22;
      const k = Math.min(Math.abs((W / 2 - m) / (Math.cos(ang) || 1e-6)), Math.abs((H / 2 - m) / (Math.sin(ang) || 1e-6)));
      const ex = Math.round(W / 2 + Math.cos(ang) * k);
      const ey = Math.round(H / 2 + Math.sin(ang) * k);
      // 白い丸に猫砂の絵、外側にピンクの三角
      const R = 12;
      const tx = ex + Math.cos(ang) * (R + 5);
      const ty = ey + Math.sin(ang) * (R + 5);
      const nx = -Math.sin(ang);
      const ny = Math.cos(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(ex + Math.cos(ang) * (R - 2) + nx * 6, ey + Math.sin(ang) * (R - 2) + ny * 6);
      ctx.lineTo(ex + Math.cos(ang) * (R - 2) - nx * 6, ey + Math.sin(ang) * (R - 2) - ny * 6);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(ex, ey, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = UI.white;
      ctx.beginPath();
      ctx.arc(ex, ey, R - 2, 0, Math.PI * 2);
      ctx.fill();
      const li = this.town.props.find((p) => p.type === 'litter').def.img;
      ctx.drawImage(li, ex - Math.floor(li.width / 2), ey - Math.floor(li.height / 2));
    }
  }

  // TP・ご飯（トイレまで ○/100）の数（てらまりんぐ画面でも使う）。right=true なら x を右端として並べる
  // TP（ハートの数）。おねだりできるステージでは、次の目安までのゲージも出す（10目盛り）
  //   おねだり（10）まで ピンク「あと○」→ おもちゃ（30）まで オレンジ「おもちゃ あと○」
  //   → おいかけっこ（50）まで 青「おいかけっこ あと○」→ 「おいかけっこOK」
  // 目安の数は balance.js（onedari.minTp と kamatte.weights）から。右よせ＝てらまりんぐ画面は、時計にかからないよう目盛りだけ
  tpGoals() {
    const W = BAL.kamatte.weights;
    const from = (k) => Math.min(...W.filter((r) => r.w[k] > 0).map((r) => r.tp));
    return [
      { tp: BAL.onedari.minTp, key: 'play.tpLeft', col: UI.pink },
      { tp: from(1), key: 'play.tpToy', col: UI.orange },
      { tp: from(2), key: 'play.tpChase', col: '#4a90d0' },
    ];
  }

  drawCounters(ctx, x, y, right = false) {
    const tp = String(this.state.tp);
    const now = this.state.tp;
    const ready = now >= BAL.onedari.minTp;
    const gauge = this.rules.onedari;
    const SEG = 10;
    const gw = SEG * 3 - 1;
    const goals = this.tpGoals();
    const gi = goals.findIndex((g) => now < g.tp);
    const goal = goals[gi] ?? goals[goals.length - 1];
    const base = gi > 0 ? goals[gi - 1].tp : 0;
    const rate = gi < 0 ? 1 : (now - base) / (goal.tp - base);
    let label = right ? '' : gi < 0 ? tr('play.tpAll') : tr(goal.key, { n: goal.tp - now });
    const head = 4 + 10 + digitsWidth(tp) + 5 + gw + 4;
    // せまい画面で時計にかかるときは「あと○」だけ（どの目安かは目盛りの色で）
    if (label && x + head + textWidth(label, 'small') + 4 > screen.W / 2 - 26) label = gi < 0 ? '' : tr('play.tpLeft', { n: goal.tp - now });
    const lw = label ? textWidth(label, 'small') + 4 : 0;
    const w = gauge ? head + lw : 4 + 10 + digitsWidth(tp) + 5;
    if (right) x -= w;
    panel(ctx, x, y, w, 16, ready && gauge ? '#ffe0ea' : UI.cream); // おねだりできるときはピンク
    ctx.drawImage(SPR.heart, x + 4, y + 5);
    let cx = x + 14 + drawDigits(ctx, tp, x + 14, y + 5, { color: UI.ink }) + 5;
    if (!gauge) return w;
    const blink = gi < 0 && Math.floor(this.t * 2) % 2 === 0; // ぜんぶ出るようになったら点滅
    for (let i = 0; i < SEG; i++) {
      const on = rate >= (i + 1) / SEG - 1e-9;
      ctx.fillStyle = on ? (blink ? '#9cc8f0' : goal.col) : '#e0d4c0';
      ctx.fillRect(cx + i * 3, y + 5, 2, 6);
    }
    cx += gw + 4;
    if (label) drawText(ctx, label, cx, y + 4, { font: 'small', color: gi === 0 ? '#8a7a6a' : goal.col });
    return w;
  }

  // お水・体重・ボーナス（2段目）。てらまりんぐ画面でも使う
  drawStatus(ctx, x, y, right = false) {
    const st = this.state;
    const R = this.rules;
    const parts = [];
    // お水：残り時間を4つのしずくで（お水のしくみがあるステージだけ）
    const left = Math.max(0, BAL.water.limit - st.thirst);
    const warn = R.water && st.thirst >= BAL.water.warn;
    const blink = warn && Math.floor(this.t * 6) % 2 === 0;
    const wW = 4 * 6 - 1;
    // おなか：6つの目盛り（いっぱいで赤く点滅。ご飯のしくみがあるステージだけ）
    const SEG = 6;
    const wl = this.tummyLevel();
    const weightCol = ['#7ab050', '#e0a030', UI.red][wl];
    const fullBlink = R.food && wl === 2 && Math.floor(this.t * 4) % 2 === 0;
    const lab = tr('play.tummy');
    const lw = textWidth(lab, 'small');
    if (st.scratch > 0) parts.push({ img: SPR.paw, sec: Math.ceil(st.scratch) });
    if (st.toilet > 0) parts.push({ img: SPR.bolt, sec: Math.ceil(st.toilet) });
    let w = 4;
    if (R.water) w += wW + 6;
    if (R.food) w += lw + 2 + SEG * 3 + 3;
    for (const p of parts) w += 6 + 9 + digitsWidth(String(p.sec));
    if (w <= 4) return; // 出すものがない
    if (!R.food) w -= 3; // 右の余白をそろえる
    if (right) x -= w;
    panel(ctx, x, y, w, 13, warn || fullBlink ? '#ffe0d8' : UI.cream);
    let cx = x + 4;
    if (R.water) {
      for (let i = 0; i < 4; i++) {
        const full = left > i * (BAL.water.limit / 4);
        if (blink && full) continue;
        ctx.drawImage(full ? SPR.drop : SPR.dropEmpty, cx + i * 6, y + 3);
      }
      cx += wW + 6;
    }
    if (R.food) {
      drawText(ctx, lab, cx, y + 3, { font: 'small', color: UI.ink });
      cx += lw + 2;
      for (let i = 0; i < SEG; i++) {
        ctx.fillStyle = st.fp >= ((i + 1) * BAL.tummy.full) / SEG ? weightCol : '#d8d0c0';
        ctx.fillRect(cx + i * 3, y + 4, 2, 5);
      }
      cx += SEG * 3;
    } else {
      cx -= 6;
    }
    for (const p of parts) {
      cx += 6;
      ctx.drawImage(p.img, cx, y + 3);
      cx += 9;
      cx += drawDigits(ctx, p.sec, cx, y + 3, { color: UI.ink });
    }
  }

  drawProp(ctx, p, cx, cy) {
    const d = p.def;
    const x = Math.round(p.x - d.ox) - cx;
    const y = Math.round(p.y - d.oy) - cy;
    if (x > screen.W || y > screen.H || x + d.img.width < 0 || y + d.img.height < 0) return;
    const img = d.frames ? d.frames[Math.floor(this.t / 0.3) % d.frames.length] : d.img; // コマ切りかえ（あさくさの 常香炉の けむり）
    ctx.drawImage(img, x, y);
  }

  drawCat(ctx, cx, cy) {
    if (this.ride) { this.drawRide(ctx, cx, cy); return; }
    let x = snapPx(this.drawPosCat.x - cx);
    const y = snapPx(this.drawPosCat.y - cy);
    const a = this.action;
    ctx.fillStyle = 'rgba(40,30,20,0.28)';
    ctx.fillRect(x - 6, y - 1, 12, 2);
    ctx.fillRect(x - 4, y - 2, 8, 4);

    // 倒れている（横向きの絵を倒して描く）
    if (a?.kind === 'faint') {
      const img = SPR.cat.right[0];
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width + 2, -8);
      ctx.restore();
      // 目が回っている
      for (let i = 0; i < 3; i++) {
        const ang = this.t * 4 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#f8c838';
        ctx.fillRect(Math.round(x + Math.cos(ang) * 7), Math.round(y - 14 + Math.sin(ang) * 2), 2, 2);
      }
      return;
    }

    // ゴロニャン：横むき → 90度 → あおむけ（180度）で おなかを 見せて 足を ぱたぱた → もどる（コマ切り替え）
    if (a?.kind === 'goronyan') {
      const k = a.t / BAL.goronyan.time;
      const step = k < 0.12 || k > 0.88 ? 1 : 2; // 90度ずつ
      const img = SPR.cat.right[step === 2 ? 1 + (Math.floor(a.t * 8) % 2) : 0];
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y - img.height / 2));
      ctx.rotate((Math.PI / 2) * step);
      ctx.drawImage(img, -Math.floor(img.width / 2), -Math.floor(img.height / 2));
      ctx.restore();
      return;
    }

    let img = this.cat.sprite();
    const lz = Math.round(this.leap?.z ?? 0); // おねだりで飛びつく高さ
    let yy = y;
    const step = (fps) => 1 + (Math.floor((a?.t ?? 0) * fps) % 2); // 前足を交互に（a・b のコマ）
    if (a?.kind === 'drink') img = SPR.cat[this.cat.dir][0];
    if (a?.kind === 'scratch') img = SPR.cat[this.cat.dir][step(10)]; // 柱に向かって、前足でバリバリ
    if (a?.kind === 'toilet') img = SPR.cat.down[step(8)]; // 前足で砂をカキカキ
    if (a?.kind === 'squeeze') img = SPR.catThin?.[a.dir]?.[step(8) - 1] ?? SPR.cat[a.dir][step(8)]; // さくを すり ぬける 細い てらまる（絵は ヴィジュアル班。ない あいだは ふつうの 歩き）
    // 太ると横に広がる
    const w = img.width + this.tummyLevel() * 2;
    let h = img.height;
    if (this.hiss > 0) x += Math.floor(this.t * 20) % 2 ? 1 : -1;
    if (a?.kind === 'scratch') { h += 3; yy -= Math.floor(a.t * 10) % 2; } // のびあがって、上下にバリバリ
    if (a?.kind === 'drink') { h -= 3; yy += Math.floor(a.t * 7) % 2; } // 頭を下げて、ぺろぺろ
    if (a?.kind === 'toilet') { h -= 2; x += Math.floor(this.t * 12) % 2 ? 1 : 0; } // しゃがんでカキカキ
    else if (!a && this.full() && !this.cat.moving) x += Math.floor(this.t * 3) % 2; // 止まっているときだけ、ゆっくりもじもじ
    ctx.drawImage(img, x - w / 2, yy - h - lz, w, h);

    // おなかいっぱい：頭の横にピンクの線（体は揺らさない）
    if (!a && this.full() && Math.floor(this.t * 2) % 2 === 0) {
      ctx.fillStyle = UI.pink;
      ctx.fillRect(x - w / 2 - 3, y - h + 4, 2, 1);
      ctx.fillRect(x - w / 2 - 4, y - h + 6, 2, 1);
      ctx.fillRect(x + w / 2 + 1, y - h + 4, 2, 1);
      ctx.fillRect(x + w / 2 + 2, y - h + 6, 2, 1);
    }

    // 汗（お水が足りない）
    if (this.state.thirst >= BAL.water.warn && Math.floor(this.t * 4) % 2 === 0) {
      ctx.fillStyle = '#4aa0e0';
      ctx.fillRect(x + 6, y - h - 1, 1, 2);
      ctx.fillRect(x + 7, y - h + 1, 2, 2);
    }
  }

  drawBubble(ctx, cx, cy) {
    const x = snapPx(Math.round(this.drawPosCat.x) - cx);
    const y = snapPx(Math.round(this.drawPosCat.y) - cy) - 32;
    panel(ctx, x - 10, y, 22, 12, UI.white);
    ctx.fillStyle = UI.ink;
    ctx.fillRect(x - 1, y + 12, 3, 1);
    ctx.fillRect(x, y + 13, 1, 1);
    drawText(ctx, tr('play.nya'), x + 1, y + 2, { font: 'small', color: UI.ink, align: 'center' });
  }

  drawHud(ctx) {
    this.drawCounters(ctx, 4, 4);
    this.drawStatus(ctx, 4, 22);
    this.drawTimer(ctx);
    if (this.rules.timer) this.drawScore(ctx, screen.W - 28, 4);

    this.drawFever(ctx);

    // ステージ名
    if (this.banner > 0) {
      const a = Math.min(1, this.banner * 2, (2.6 - this.banner) * 4);
      const slide = Math.round((1 - a) * -60);
      panel(ctx, 6 + slide, 40, 112, 30, UI.cream);
      drawText(ctx, tr('common.stage', { label: this.stage.label }), 12 + slide, 43, { font: 'small', color: UI.orangeD });
      drawText(ctx, this.stage.name, 12 + slide, 53, { color: UI.ink });
    }

    this.boss?.drawHud(ctx);
    this.drawOnedariHint(ctx);
    this.pauseBtn.draw(ctx, { pressed: this.pauseBtn.isHeld() });
    if (this.voiceOn()) {
      const cool = this.voiceCool > 0;
      this.voiceBtn.label = cool ? `${Math.ceil(this.voiceCool)}` : tr('play.voiceBtn');
      ctx.globalAlpha = cool ? 0.55 : 1;
      this.voiceBtn.draw(ctx, { pressed: this.voiceBtn.isHeld() });
      ctx.globalAlpha = 1;
    }
    if (this.goronyanOn()) {
      const cool = this.goroCool > 0;
      this.goroBtn.label = cool ? `${Math.ceil(this.goroCool)}` : tr('play.goroBtn') + (input.lastDevice === 'keyboard' ? ' G' : '');
      ctx.globalAlpha = cool ? 0.55 : 1;
      this.goroBtn.draw(ctx, { pressed: this.goroBtn.isHeld(), lit: !cool && this.boss?.goroHint?.() && Math.floor(this.t * 4) % 2 === 0 }); // サクヤヒメ戦：桜が つもったら ひかって 知らせる
      ctx.globalAlpha = 1;
    }
    const ok = this.canOnedari();
    this.confirmBtn.label = ok ? tr('play.onedari') : tr('play.confirm');
    this.confirmBtn.draw(ctx, { pressed: this.confirmBtn.isHeld(), lit: ok && Math.floor(this.t * 2) % 2 === 0 });

    drawSticks(ctx);
  }

  // トイレフィーバー：始まりの大きな文字と、残り時間のバー
  drawFever(ctx) {
    const W = screen.W;
    const left = this.state.toilet;
    if (left <= 0) return;
    const rainbow = ['#ff5080', '#f8a020', '#e8c000', '#40b040', '#3090e0', '#9050e0'];
    const k = Math.floor(this.t * 8);

    // 残り時間のバー（時計の下）
    const lw = textWidth(tr('play.fever'), 'small');
    const bw = lw + 40;
    const bx = Math.round(W / 2 - bw / 2);
    const by = 26;
    const end = left < 3 && Math.floor(left * 6) % 2 === 0; // 終わりぎわは点滅
    panel(ctx, bx, by, bw, 15, end ? '#fff0f4' : UI.cream);
    drawText(ctx, tr('play.fever'), bx + 4, by + 4, { font: 'small', color: rainbow[k % rainbow.length] });
    const gx = bx + lw + 8;
    const gw = bw - lw - 12;
    ctx.fillStyle = '#e0d4c0';
    ctx.fillRect(gx, by + 5, gw, 5);
    ctx.fillStyle = rainbow[(k + 2) % rainbow.length];
    ctx.fillRect(gx, by + 5, Math.ceil(gw * left / BAL.toilet.buff), 5);

    // はじまり：「トイレフィーバー！」を大きく（1文字ずつ色が変わる）
    if (this.feverIntro > 0) {
      const t = 1.8 - this.feverIntro;
      const a = Math.min(1, this.feverIntro * 3);
      const pop = t < 0.15 ? 3 : 2;
      const text = tr('play.feverBig');
      const chars = [...text];
      const total = chars.reduce((w, ch) => w + textWidth(ch, 'small') * pop + pop, 0) - pop;
      let x = Math.round(W / 2 - total / 2);
      const y = 44 - (pop - 2) * 4;
      ctx.globalAlpha = a;
      chars.forEach((ch, i) => {
        const bob = Math.round(Math.sin(this.t * 10 + i * 0.8) * 2);
        drawText(ctx, ch, x, y + bob, { font: 'small', scale: pop, color: rainbow[(i + k) % rainbow.length], outline: UI.white });
        x += textWidth(ch, 'small') * pop + pop;
      });
      drawText(ctx, tr('play.feverSub'), W / 2, y + 22, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
      ctx.globalAlpha = 1;
    }
  }

  // おねだりの照準：街を少し暗くして、相手と確率・矢印を出す
  drawAim(ctx, cx, cy) {
    const a = this.aim;
    const list = this.onedariList();
    ctx.fillStyle = 'rgba(20,12,8,0.35)';
    ctx.fillRect(0, 0, screen.W, screen.H);
    // 届く範囲（点の輪）
    const ccx = Math.round(this.cat.x - cx);
    const ccy = Math.round(this.cat.y - 8 - cy);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    const R = BAL.onedari.radius;
    for (let i = 0; i < 64; i++) {
      const ang = (i / 64) * Math.PI * 2 + this.t * 0.3;
      ctx.fillRect(Math.round(ccx + Math.cos(ang) * R), Math.round(ccy + Math.sin(ang) * R * 0.8), 1, 1);
    }
    // 相手とてらまるを明るく描き直す
    const things = list.map((t) => ({ y: t.y, draw: () => t.draw(ctx, cx, cy) }));
    things.push({ y: this.cat.y, draw: () => this.drawCat(ctx, cx, cy) });
    things.sort((p, q) => p.y - q.y);
    for (const t of things) t.draw();

    // 矢印：指の方（キーボードは狙っている相手の方）
    let ex = null;
    let ey = null;
    if (a.pointer) { ex = a.pointer.x; ey = a.pointer.y; }
    if (a.sel) { ex = Math.round(a.sel.x - cx); ey = Math.round(a.sel.y - 14 - cy); }
    if (ex !== null && Math.hypot(ex - ccx, ey - ccy) > 6) {
      const d = Math.hypot(ex - ccx, ey - ccy);
      const ux = (ex - ccx) / d;
      const uy = (ey - ccy) / d;
      const off = (this.t * 20) % 6;
      ctx.fillStyle = a.sel ? UI.pink : 'rgba(255,255,255,0.8)';
      for (let s = 8 + off; s < d - 6; s += 6) ctx.fillRect(Math.round(ccx + ux * s) - 1, Math.round(ccy + uy * s) - 1, 2, 2);
      if (a.sel) {
        // 矢じり
        const tx = ccx + ux * (d - 4);
        const ty = ccy + uy * (d - 4);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - ux * 6 - uy * 4, ty - uy * 6 + ux * 4);
        ctx.lineTo(tx - ux * 6 + uy * 4, ty - uy * 6 - ux * 4);
        ctx.fill();
      }
    }

    // 確率
    for (const t of list) {
      const p = Math.round(this.chance(t) * 100);
      const sel = t === a.sel;
      const str = `${p}%`;
      const w = digitsWidth(str) + 6;
      const x = Math.round(t.x - cx - w / 2);
      const y = Math.round(t.y - cy) - 44 - (sel ? 2 : 0);
      const blink = sel && Math.floor(this.t * 6) % 2 === 0;
      panel(ctx, x, y, w, 12, sel ? (blink ? '#ffd0dc' : UI.white) : UI.cream);
      const col = p >= 100 ? '#c88a10' : sel ? UI.pink : UI.ink;
      drawDigits(ctx, str, x + 3, y + 3, { color: col });
      if (sel) {
        ctx.fillStyle = UI.pink;
        ctx.fillRect(x + Math.floor(w / 2) - 2, y + 12, 5, 1);
        ctx.fillRect(x + Math.floor(w / 2) - 1, y + 13, 3, 1);
      }
    }
    // 猫のそばにいて ねらえない相手には ×
    for (const t of this.spawner.targets) {
      if (t.state !== 'idle' || !this.strays.guards(t)) continue;
      if (Math.hypot(t.x - this.cat.x, t.y - this.cat.y) > BAL.onedari.radius) continue;
      const x = Math.round(t.x - cx) - 6;
      const y = Math.round(t.y - cy) - 44;
      panel(ctx, x, y, 12, 12, '#f0d8d8');
      ctx.fillStyle = UI.red;
      for (let i = 0; i < 6; i++) { ctx.fillRect(x + 3 + i, y + 3 + i, 1, 1); ctx.fillRect(x + 8 - i, y + 3 + i, 1, 1); }
    }
    // 説明
    const msg = list.length === 0 ? tr('play.aimNone')
      : a.pointer ? tr('play.aimSlide') : tr('play.aimKeys');
    drawText(ctx, msg, screen.W / 2, screen.H - 40, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
    drawText(ctx, tr('play.aimTp', { n: this.state.tp }), screen.W / 2, screen.H - 30, { font: 'small', color: '#ffd0dc', outline: UI.ink, align: 'center' });
  }

  // はじめてTPが10になったとき・時間がのびたとき
  drawOnedariHint(ctx) {
    if (this.hintT > 0 && !this.aim) {
      const msg = input.lastDevice === 'keyboard' ? tr('play.hintKey') : tr('play.hintTouch');
      const a = Math.min(1, this.hintT * 2);
      ctx.globalAlpha = a;
      const w = textWidth(msg, 'small') + 12;
      panel(ctx, Math.round(screen.W / 2 - w / 2), screen.H - 44, w, 14, '#ffe8f0');
      drawText(ctx, msg, screen.W / 2, screen.H - 41, { font: 'small', color: UI.pink, align: 'center' });
      ctx.globalAlpha = 1;
    }
    if (this.timeBonus > 0) {
      const a = Math.min(1, this.timeBonus * 2);
      ctx.globalAlpha = a;
      const y = 26 - Math.round((1.8 - this.timeBonus) * 4);
      const tw = digitsWidth(this.timeBonusText, 2);
      drawDigits(ctx, this.timeBonusText, screen.W / 2 - 6, y, { color: '#2a70c0', outline: UI.white, align: 'center', scale: 2 });
      drawText(ctx, tr('play.sec'), screen.W / 2 - 6 + tw / 2 + 2, y + 5, { font: 'small', color: '#2a70c0', outline: UI.white });
      ctx.globalAlpha = 1;
    }
  }

  drawDebug(ctx, cx, cy) {
    ctx.strokeStyle = 'rgba(255,0,0,0.8)';
    ctx.lineWidth = 1;
    const { footW, footH } = BAL.cat;
    ctx.strokeRect(Math.round(this.cat.x - footW / 2 - cx) + 0.5, Math.round(this.cat.y - footH - cy) + 0.5, footW - 1, footH - 1);
    for (const p of this.town.props) {
      const s = p.def.solid;
      if (!s) continue;
      ctx.strokeRect(Math.round(p.x - s.w / 2 - cx) + 0.5, Math.round(p.y - s.h - cy) + 0.5, s.w - 1, s.h - 1);
    }
    const st = this.state;
    drawText(ctx, `${Math.round(this.cat.x)},${Math.round(this.cat.y)} ${this.game.fps}fps お${st.fp} 水${st.thirst.toFixed(1)}`, 4, screen.H - 10, { font: 'small', color: '#ffffff', outline: '#000000' });
  }
}
