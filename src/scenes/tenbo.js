// スカイツリーの てんぼうだい（かくしステージ skytree の 入口に ふれると。2026-12-23・24 ユーザー）
// エレベーターで のぼる → まどの 外を ぐるっと 見わたせる（← → か ゆびで よこに。360度 つながっている）。
// 見どころ（SPOTS）を おす（キーは まん中の ものを けってい）と、そこを まん中へ よせて ウィルニャが ひとこと（2026-12-24 ストーリー班：クリックしたら しゃべる）。
// まだ 聞いていない 見どころの 上に「…」の ふきだし（聞いたら きえる）。
// ぐるっと 1しゅう 見わたすと 国技館（みどりの やね）へ 向きを よせて 目じるしを 出す。そのあと 国技館を おすと「ファクタの けはい」→ 白く ひかって ワープ → つぎの ステージ（stage.next：どすこい よこづな）。
// 目じるしが 出てからも ほかの 見どころを おせば ふつうに しゃべる。1しゅう する まえに 国技館を おしたときは「なんだろう」と 言うだけ。
// ↓ か「したを 見る」で ガラスの 床から ま下の まち。
// ながめの 絵は ヴィジュアル班：SPR.tenbo.drawPano(ctx, W, H, t, ang, PW) が あれば それ（ang：まん中の 向き 0〜1、北から 時計まわり。PW：1しゅうの はば）。
// ない ときは かりの ベタぬり。まどの わく・てすりは 見わたしても 動かない。てらまるは しゃべらない。セリフは i18n の tenbo

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, drawSpark, shownChars, totalChars, typeTime } from '../game/voice.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { tr } from '../i18n/index.js';
import { SPR } from '../art/sprites.js';
import { Button } from '../core/ui.js';

const UP = 1.4; // のぼる 秒数
const WARP = 0.9; // ワープの 白い ひかりの 秒数
const TURN = 0.16; // ← → で まわる はやさ（1秒で 何しゅう）
const START = 0.25; // さいしょに むいている 向き（東）
const NEAR = 0.03; // けってい（キー）で まん中の 見どころを えらぶ ずれ（しゅう）
const TAPR = 0.035; // おした ところから 見どころを えらぶ ずれ（しゅう。画面の はばの 14%）
const BINS = 24; // 1しゅう 見わたしたかを 向きを 24に わけて しらべる
const HOLD = 1.2; // ひとことを 出しきってから また まわれるまでの 秒数（コメントの あいだは 少し 止まる。2026-12-24 ユーザー）

// 見どころ：a は 向き（北が 0、時計まわり）。スカイツリーから 見た だいたいの 方角
// （2026-12-24 ユーザー：もう少し いろいろ → 東京タワー・ひこうき・うえの・あきはばら・しんじゅくを たした）
// 向きは スカイツリーから 見た ほんとうの 方角（方位÷360。2026-12-24 ユーザー：町の 位置関係は できるだけ 事実に）。
// 方角が ほぼ 同じ ものは 1つに まとめる：国技館の むこうに 東京タワー、富士山の 手前に あきはばら
export const SPOTS = [
  { id: 'tsukuba', a: 0.069 }, // 北東：つくば山（ふたつの あたま）
  { id: 'umi', a: 0.46 }, // 南：東京湾の 海と 船
  { id: 'hikouki', a: 0.52 }, // 南：羽田へ おりていく ひこうき
  { id: 'rainbow', a: 0.577 }, // 南南西：海の 上の 白い つり橋（レインボーブリッジ）
  { id: 'kokugikan', a: 0.631 }, // 南西：隅田川の そばの 国技館（みどりの やね）。むこうに 東京タワー
  { id: 'fuji', a: 0.691 }, // 西南西：富士山。手前に あきはばら
  { id: 'shinjuku', a: 0.717 }, // 西南西：とおくの しんじゅくの 高い ビル
  { id: 'dome', a: 0.735 }, // 西：白い 屋根の 東京ドーム
  { id: 'ueno', a: 0.77 }, // 西：うえの（動物園の 森と 不忍池）
  { id: 'asakusa', a: 0.812 }, // 西：あさくさ（浅草寺・かみなりもん・五重塔）
];
// 目じるしの 光の つぶ：国技館の まん中からの x と はじまりの ずれ
const MARK_RISE = [[-20, 0], [-8, 0.45], [4, 0.2], [15, 0.7], [24, 0.35]];

const wrap = (d) => d - Math.round(d); // -0.5〜0.5
const riverY = (a) => (SPR.tenbo?.riverY ? SPR.tenbo.riverY(a) : 85); // art/skytree.js の 川の 高さ（絵を かえても ずれない）

// 見どころの 絵の てっぺんの 画面の y（art/skytree.js の 絵に あわせる）。ひこうきは うごくので x も
const TOPS = {
  tsukuba: () => 44, umi: () => 52, rainbow: () => 46, fuji: () => 35, shinjuku: () => 30, dome: () => 69,
  kokugikan: () => riverY(0.631) + 1, ueno: () => riverY(0.77) - 21, asakusa: () => riverY(0.812) - 13,
  hikouki: (t) => { const k = (t * 0.05) % 1; return { a: 0.51 + k * 0.02, y: 12 + Math.round(k * 30) }; },
};
export function spotPos(sp, t) {
  const v = TOPS[sp.id](t);
  return typeof v === 'number' ? { a: sp.a, y: v } : v;
}

// ウィルニャが しゃべる 見どころの 目じるし：「…」の ふきだし（2コマで 上下。x：まん中、by：絵の てっぺん。2026-12-24 ユーザー：A案）
export function drawSpotHint(ctx, x, by, now) {
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  const y = by - 12 - (Math.floor(now * 3) % 2);
  R(x - 6, y, 13, 8, UI.ink); R(x - 5, y + 1, 11, 6, '#ffffff');
  for (const dx of [-3, 0, 3]) R(x + dx, y + 4, 1, 1, UI.ink);
  R(x - 2, y + 8, 3, 1, UI.ink); R(x - 1, y + 7, 1, 1, '#ffffff'); R(x - 1, y + 9, 1, 1, UI.ink);
}

export class TenboScene {
  constructor(game, play) {
    this.game = game;
    this.play = play;
    this.next = play.stage.next;
    this.phase = 'up';
    this.t = 0;
    this.now = 0;
    this.ang = START;
    this.heard = new Set(); // ウィルニャが もう しゃべった 見どころ（目じるしを けす）
    this.bins = new Set(); // 見わたした 向き（まん中の 向きを BINS に わけた ばんごう）
    this.focus = false; // 1しゅう 見わたして 国技館に 目じるしが 出た
    this.again = (game.save.seenIntro ?? []).includes('tenbo'); // 2回目からは セリフを 短く
    this.say = null; // いまの ひとこと { lines, t }（見わたしながら 読める）
    this.talk = null; // ファクタの セリフ（けっていで すすむ）{ pages, i, t }
    this.floor = false; // ガラスの 床から ま下を 見ている（↓ か ボタン。↑ か ボタンで もどる。2026-12-24 ユーザー）
    this.floorBtn = new Button('floor', tr('tenbo.floorBtn'), { font: 'small', pad: 6 });
  }

  // 下を 見る／もどる
  toggleFloor() {
    this.floor = !this.floor;
    audio.sfx('ui');
    this.floorBtn.label = tr(this.floor ? 'tenbo.backBtn' : 'tenbo.floorBtn');
    this.say = this.floor ? { lines: tr('tenbo.floor'), t: 0, stop: false, a: null } : null;
  }

  get PW() { return screen.W * 4; } // 1しゅうの はば（画面 4まいぶん）

  enter() { input.releaseAll(); }

  // stop：読む あいだ 止まる（見どころの ひとこと）。はじめの「見わたすにゃ」は 止めない
  // a：その 見どころの 向き（止まる あいだに まん中へ すっと よせる）
  speak(key, stop = true, a = null) {
    const lines = tr(key);
    this.say = { lines, t: 0, stop, a };
  }

  update(dt) {
    this.t += dt;
    this.now += dt;
    if (this.say) this.say.t += dt;
    if (this.phase === 'up') {
      if (this.t >= UP) {
        this.phase = 'look';
        this.t = 0;
        this.speak(this.again ? 'tenbo.startShort' : input.lastDevice === 'keyboard' ? 'tenbo.startKey' : 'tenbo.startTouch', false);
      }
      return;
    }
    if (this.phase === 'look') { this.updateLook(dt); return; }
    if (this.phase === 'talk') { this.updateTalk(dt); return; }
    if (this.phase === 'warp' && this.t >= WARP) {
      input.releaseAll();
      this.game.startPlay(this.next);
    }
  }

  updateLook(dt) {
    // ガラスの 床：↓ か ボタンで ま下を 見る（ひとことの とちゅうでも）。見ている あいだは まわらない
    let tap = false;
    for (const p of input.fresh()) if (this.floorBtn.contains(p.sx, p.sy)) { p.role = 'none'; tap = true; }
    if (tap || input.hit(this.floor ? KEY.up : KEY.down) || (this.floor && input.hit(KEY.confirm))) { this.toggleFloor(); return; }
    if (this.floor) {
      for (const p of input.fresh()) p.role = 'none';
      if (this.say && Math.floor((this.say.t - dt) * 18) < Math.floor(this.say.t * 18) && shownChars(this.say.t) <= totalChars(this.say.lines)) audio.sfx('voice');
      return;
    }
    // ゆびや マウス：よこに ひっぱると まわる。うごかさずに はなすと「おした」
    for (const p of input.fresh()) { p.role = 'tenbo'; p.data.lx = p.x; p.data.far = 0; p.data.t0 = this.now; }
    let tapAt = null; // おした 向き
    for (const p of input.withRole('tenbo')) {
      p.data.far = Math.max(p.data.far, Math.abs(p.x - p.sx) + Math.abs(p.y - p.sy));
      if (p.up && p.data.far < 6 && this.now - p.data.t0 < 0.6) tapAt = this.ang + (p.sx - screen.W / 2) / this.PW;
    }
    let pick = tapAt !== null ? this.spotNear(tapAt, TAPR) : null;
    if (tapAt === null && input.hit(KEY.confirm)) pick = this.spotNear(this.ang, NEAR);
    if (pick) { this.choose(pick); if (this.phase !== 'look') return; }
    if (this.say && Math.floor((this.say.t - dt) * 18) < Math.floor(this.say.t * 18) && shownChars(this.say.t) > 0 && shownChars(this.say.t) <= totalChars(this.say.lines)) audio.sfx('voice');
    // ひとことの あいだは 止まる（読みおわって HOLD 秒 たったら また まわれる）。その 見どころを まん中へ すっと よせる
    const busy = this.say?.stop && this.say.t < typeTime(this.say.lines) + HOLD;
    if (busy) {
      if (this.say.a !== null) { this.ang += wrap(this.say.a - this.ang) * Math.min(1, dt * 5); this.ang -= Math.floor(this.ang); }
      for (const p of input.withRole('tenbo')) p.data.lx = p.x;
      return;
    }
    // ← → で まわる
    const k = (input.down(KEY.right) ? 1 : 0) - (input.down(KEY.left) ? 1 : 0);
    this.ang += k * TURN * dt;
    for (const p of input.withRole('tenbo')) {
      this.ang -= (p.x - p.data.lx) / this.PW;
      p.data.lx = p.x;
    }
    this.ang -= Math.floor(this.ang);
    // 1しゅう 見わたしたら 国技館へ 向きを よせて 目じるし
    this.bins.add(Math.floor(this.ang * BINS) % BINS);
    if (!this.focus && this.bins.size >= BINS) {
      this.focus = true;
      audio.sfx('ui');
      this.speak(input.lastDevice === 'keyboard' ? 'tenbo.focusKey' : 'tenbo.focusTouch', true, SPOTS.find((sp) => sp.id === 'kokugikan').a);
    }
  }

  // 向き a に いちばん ちかい 見どころ（r しゅう いない）
  spotNear(a, r) {
    let s = null;
    for (const sp of SPOTS) {
      const d = Math.abs(wrap(sp.a - a));
      if (d < r && (!s || d < Math.abs(wrap(s.a - a)))) s = sp;
    }
    return s;
  }

  // 見どころを おした：ひとこと。目じるしの 出た 国技館なら ファクタの セリフ → ワープ
  choose(s) {
    if (s.id === 'kokugikan' && this.focus) {
      this.phase = 'talk';
      this.t = 0;
      this.say = null;
      input.releaseAll();
      this.talk = { pages: tr(this.again ? 'tenbo.short' : 'tenbo.lines'), i: 0, t: 0 };
      audio.sfx('ui');
      return;
    }
    audio.sfx('ui');
    this.heard.add(s.id);
    this.speak(s.id === 'kokugikan' ? 'tenbo.spot.kokugikanEarly' : `tenbo.spot.${s.id}`, true, s.a);
  }

  updateTalk(dt) {
    const d = this.talk;
    d.t += dt;
    const lines = d.pages[d.i];
    if (d.t > 0.05 && Math.floor((d.t - dt) * 18) < Math.floor(d.t * 18) && shownChars(d.t) <= totalChars(lines)) audio.sfx('voice');
    let go = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; go = true; }
    if (!go || d.t < 0.25) return;
    if (shownChars(d.t) < totalChars(lines)) { d.t = 99; return; }
    audio.sfx('ui');
    d.i++;
    d.t = 0;
    if (d.i >= d.pages.length) {
      const sv = this.game.save;
      sv.seenIntro = [...new Set([...(sv.seenIntro ?? []), 'tenbo'])];
      save(sv);
      this.phase = 'warp';
      this.t = 0;
      audio.sfx('catch');
    }
  }

  // かく ときは 向きを 1ドット きざみに そろえる（見どころを まん中へ よせる とちゅうで、山・ビル・目じるしが 1つずつ ちがう ところで
  // 四捨五入されて ばらばらに ゆれていた。2026-12-24 ユーザー）
  draw(ctx) {
    const real = this.ang;
    this.ang = Math.round(real * this.PW) / this.PW;
    try { this.drawScene(ctx); } finally { this.ang = real; }
  }

  drawScene(ctx) {
    const W = screen.W;
    const H = screen.H;
    if (this.phase === 'up') {
      // エレベーター：街の 上に 空の 色が かぶさっていく
      const k = Math.min(1, this.t / UP);
      this.play.draw(ctx);
      ctx.fillStyle = `rgba(150,200,240,${k})`;
      ctx.fillRect(0, 0, W, H);
      drawText(ctx, tr('tenbo.up'), W / 2, H / 2 - 4, { font: 'small', color: UI.white, outline: UI.ink, align: 'center' });
      return;
    }
    if (this.floor) {
      if (SPR.tenbo?.drawFloor) SPR.tenbo.drawFloor(ctx, W, H, this.now);
      else this.drawFloorTemp(ctx, W, H);
    } else if (SPR.tenbo?.drawPano) SPR.tenbo.drawPano(ctx, W, H, this.now, this.ang, this.PW);
    else this.drawPano(ctx, W, H);
    const w = Math.min(W - 16, 300);
    const h = 3 * 10 + 8;
    const bx = Math.round(W / 2 - w / 2);
    const boxY = H - h - 8 - 22; // ことばの わく（その 下に「したを 見る」ボタン）
    if (this.phase === 'look') {
      // 「したを 見る」／「もどる」ボタン（ことばの わくの 下の まん中。2026-12-24 ユーザー）
      const bw = 72;
      this.floorBtn.place(Math.round(W / 2 - bw / 2), H - 18 - 6, bw, 18);
      this.floorBtn.draw(ctx);
      // 見わたす あいだの 矢印（左右の はしで ゆっくり 点めつ）
      if (!this.floor && Math.floor(this.now * 2) % 2 === 0) {
        const my = Math.round(H / 2) - 16;
        for (let i = 0; i < 7; i++) {
          ctx.fillStyle = UI.ink;
          ctx.fillRect(8 + i, my - i - 1, 2, i * 2 + 4);
          ctx.fillRect(W - 10 - i, my - i - 1, 2, i * 2 + 4);
          ctx.fillStyle = UI.white;
          ctx.fillRect(9 + i, my - i, 1, i * 2 + 2);
          ctx.fillRect(W - 10 - i, my - i, 1, i * 2 + 2);
        }
      }
      if (!this.floor) this.drawHints(ctx, W);
      if (this.focus && !this.floor) this.drawMark(ctx, W);
      if (this.say) drawVoiceBox(ctx, this.say.lines, { x: bx, y: boxY, w, t: this.say.t, now: this.now, align: 'left' });
    } else if (this.phase === 'talk') {
      this.drawMark(ctx, W);
      drawVoiceBox(ctx, this.talk.pages[this.talk.i], { x: bx, y: boxY, w, t: this.talk.t, now: this.now, align: 'left', more: true });
    } else {
      const k = Math.min(1, this.t / WARP);
      ctx.fillStyle = `rgba(255,250,240,${k})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // まだ しゃべっていない 見どころの 目じるし（目じるしの 出た 国技館は drawMark）
  drawHints(ctx, W) {
    for (const sp of SPOTS) {
      if (this.heard.has(sp.id) || (sp.id === 'kokugikan' && this.focus)) continue;
      const p = spotPos(sp, this.now);
      const x = Math.round(W / 2 + wrap(p.a - this.ang) * this.PW);
      if (x > -10 && x < W + 10) drawSpotHint(ctx, x, p.y, this.now);
    }
  }

  // 国技館の 目じるし：やねから 小さな キラキラが のぼって きえる（ウィルニャの キラキラと 同じ 絵。1秒 8コマで 2ドットずつ）
  drawMark(ctx, W) {
    const a = SPOTS.find((sp) => sp.id === 'kokugikan').a;
    const x = Math.round(W / 2 + wrap(a - this.ang) * this.PW);
    if (x < -40 || x > W + 40) return;
    const ky = riverY(a) + 14; // 国技館の 下の やね（art/skytree.js）
    const t = Math.floor(this.now * 8) / 8;
    for (const [dx, ph] of MARK_RISE) {
      const k = (t * 0.6 + ph) % 1;
      drawSpark(ctx, x + dx, ky - 8 - Math.floor(k * 12) * 2, k < 0.15 ? 1 : k < 0.7 ? 2 : k < 0.9 ? 1 : 0);
    }
  }

  // かりの ガラスの 床（ベタぬり）：ま上から 見た まち
  drawFloorTemp(ctx, W, H) {
    ctx.fillStyle = '#8a9098';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c8ccd4';
    for (let y = 6; y < H; y += 34) for (let x = 6; x < W; x += 40) ctx.fillRect(x, y, 28, 22);
    ctx.fillStyle = '#5a6a7a';
    for (let x = 0; x < W; x += Math.round(W / 4)) ctx.fillRect(x, 0, 2, H);
    ctx.fillRect(0, Math.round(H / 2), W, 2);
  }

  // かりの ながめ（ベタぬり）：空・とおくの まち・川、見どころは かんたんな 形
  drawPano(ctx, W, H) {
    const PW = this.PW;
    const sx = (a) => Math.round(W / 2 + wrap(a - this.ang) * PW); // 向き a の 画面の x
    ctx.fillStyle = '#9ccfee';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c8e4f6';
    ctx.fillRect(0, 44, W, 20);
    // 海（南）
    const ux = sx(0.47);
    ctx.fillStyle = '#5a98c8';
    ctx.fillRect(ux - 110, 60, 220, 10);
    // 富士山（西南西）・つくば山（北東）
    const fx = sx(0.68);
    ctx.fillStyle = '#7a8aa8';
    for (let i = 0; i < 24; i++) ctx.fillRect(fx - i * 2, 40 + i, i * 4 + 1, 1);
    ctx.fillStyle = '#f6f8fa';
    for (let i = 0; i < 7; i++) ctx.fillRect(fx - i * 2, 40 + i, i * 4 + 1, 1);
    const tx = sx(0.08);
    ctx.fillStyle = '#8a9a9a';
    for (let i = 0; i < 10; i++) { ctx.fillRect(tx - 10 - i, 54 + i, i * 2 + 1, 1); ctx.fillRect(tx + 6 - i, 52 + i, i * 2 + 1, 1); }
    // とおくの ビル（1しゅう つながる）
    ctx.fillStyle = '#a8b4c4';
    for (let i = 0; i < PW / 12; i++) {
      const x = sx(i * 12 / PW);
      if (x < -12 || x > W) continue;
      const bh = 8 + ((i * 13) % 18);
      ctx.fillRect(x, 74 - bh, 10, bh);
    }
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(0, 74, W, H - 74);
    // 川
    ctx.fillStyle = '#6aa8d8';
    ctx.fillRect(0, 94, W, 8);
    // あさくさ（赤い 門）
    const ax = sx(0.77);
    ctx.fillStyle = '#c83a2a';
    ctx.fillRect(ax - 8, 108, 16, 4);
    ctx.fillRect(ax - 6, 112, 3, 8);
    ctx.fillRect(ax + 3, 112, 3, 8);
    // 国技館（みどりの やね）
    const kx = sx(0.6);
    ctx.fillStyle = '#e8e4dc';
    ctx.fillRect(kx - 22, 116, 44, 12);
    ctx.fillStyle = '#4a9a7a';
    ctx.fillRect(kx - 26, 108, 52, 8);
    ctx.fillRect(kx - 18, 102, 36, 6);
    // まどの わく（動かない）
    ctx.fillStyle = '#5a6a7a';
    ctx.fillRect(0, 0, W, 4);
    ctx.fillRect(Math.round(W / 3) - 1, 0, 2, H);
    ctx.fillRect(Math.round((W * 2) / 3) - 1, 0, 2, H);
  }
}
