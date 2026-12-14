// パンチの れんしゅう（?try=punch。ステージ選択には 出ない かくしステージ renshu）
//
// すもうの かいじょうで、パン屋さん（ふつうの 足ぶみ）→ おやぶん（「おやおや！」）→ よこづな（しこ）の じゅんに、
// てらまりんぐ画面で パンチだけを ためせる。時間・お水・ご飯は なし。てらまるパンチは おぼえている あつかい（保存は しない）。
// メロメロに したら つぎの 相手、画面から 出たり おしだされたりしたら 同じ 相手で もう一度。
// てらまりんぐ画面の 上に やりかたを 出しつづけ、よろけさせられる 一瞬には 立っている 足の 上に「いま！」（scenes/ringing.js）。
// ずかん・にっきには のこさない。やめるときは ポーズから。

import { screen } from '../core/renderer.js';
import { input, KEY } from '../core/input.js';
import { drawText } from '../core/text.js';
import { UI } from '../art/palette.js';
import { drawVoiceBox, shownChars, totalChars } from './voice.js';
import { Target } from './target.js';
import { audio } from '../core/audio.js';
import { tr } from '../i18n/index.js';

const ORDER = ['baker', 'oyabun', 'yokozuna'];

export class PunchPractice {
  constructor(play) {
    this.play = play;
    this.practice = true;
    this.feverLearned = true;
    this.voiceLearned = false;
    this.punchLearned = true;
    this.honki = false; // よこづなは ほんきに ならない（しこ だけ）
    this.dialog = null;
    this.judge = null;
    this.now = 0;
    this.i = 0; // いまの 相手（ORDER の 番号）
    this.cur = null;
    this.wait = 0;
    const o = play.town.stage.yokozuna;
    this.cx = o.x;
    this.cy = o.y;
    this.say(tr('renshu.open'));
  }

  say(pages, done) { this.dialog = { pages: pages.map((lines) => ({ lines })), i: 0, t: 0, done }; }

  update(dt) {
    this.now += dt;
    if (this.dialog) { this.updateDialog(dt); return true; }
    return false;
  }

  updateDialog(dt) {
    const d = this.dialog;
    d.t += dt;
    if (d.t > 0.05 && Math.floor((d.t - dt) * 18) < Math.floor(d.t * 18) && shownChars(d.t) <= totalChars(d.pages[d.i].lines)) audio.sfx('voice');
    let next = input.hit(KEY.confirm);
    for (const p of input.fresh()) { p.role = 'none'; next = true; }
    if (!next || d.t < 0.25) return;
    if (shownChars(d.t) < totalChars(d.pages[d.i].lines)) { d.t = 99; return; }
    audio.sfx('ui');
    d.i++;
    d.t = 0;
    if (d.i >= d.pages.length) {
      this.dialog = null;
      input.releaseAll();
      d.done?.();
    }
  }

  // 相手が いなければ 出して、すぐ てらまりんぐへ。おわったら（勝ち → つぎ、ほかは もう一度）少し まって つぎ
  tick(dt) {
    const P = this.play;
    if (this.dialog) return;
    if (this.cur && !this.cur.held) {
      if (this.cur.charmed) this.i = (this.i + 1) % ORDER.length;
      P.spawner.targets = P.spawner.targets.filter((t) => t !== this.cur);
      this.cur = null;
      this.wait = 0.6;
    }
    if (this.cur) return;
    this.wait -= dt;
    if (this.wait > 0) return;
    const t = new Target(ORDER[this.i], this.cx, this.cy);
    t.flip = false;
    t.driven = true;
    P.spawner.targets.push(t);
    P.cat.x = P.cat.px = this.cx;
    P.cat.y = P.cat.py = this.cy + 32;
    this.cur = t;
    P.ringWith(t);
  }

  guards() { return false; }
  repel() { return false; }
  camFocus() { return { x: this.cx, y: this.cy }; }
  callable() { return false; }
  onHonki() {}
  onTsuppari() {}
  onOut() {}
  addStomp() { return 0; }
  toPile(t) { t.charmed = true; }
  startJudge() { this.play.finishPlay(); }

  things() { return []; }
  drawZone() {}
  drawHud() {}
  drawBanner() {}

  // てらまりんぐ画面の 上に やりかた（2行）
  drawRingHelp(ctx) {
    const W = screen.W;
    drawText(ctx, tr('renshu.help1'), W / 2, 34, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
    drawText(ctx, tr('renshu.help2'), W / 2, 44, { font: 'small', color: UI.ink, outline: UI.white, align: 'center' });
  }

  drawOverlay(ctx) {
    const d = this.dialog;
    if (!d) return;
    const W = screen.W;
    const H = screen.H;
    const w = Math.min(W - 16, 300);
    const h = 3 * 10 + 8;
    drawVoiceBox(ctx, d.pages[d.i].lines, { x: Math.round(W / 2 - w / 2), y: H - h - 8, w, t: d.t, now: this.now, align: 'left', more: true });
  }
}
