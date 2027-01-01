// 小物の ふちを 新しい 背景に そろえる：こげ茶（INK）の ふちを、その ところの 色の こい 色に 変える（きまりは art/machi.js と 同じ）
// 変えるのは 外がわから つながって いる 線と、中の 四角い わく（窓など）。字・目・タイヤなどは そのまま

import { makeCanvas } from '../core/renderer.js';

const DARK = 0x2a1d17, NEAR = 3; // NEAR：なんドット先までの 色を 見るか（広めに 見て、しまの ところで 線の 色が ちらつかないように）
// 人と いっしょに 動く もの・人が のって いる ものは 人と 同じ ふちの まま。土俵は 会場の 絵と ひとそろい。エスカレーターの 手すりは 本物も 黒
const KEEP = new Set(['jinrikisha', 'swanBoat', 'benchSleeper', 'benchSleeperB', 'dohyo', 'tsuriyane', 'masu', 'escalator']);
const TEXT = new Set(['yamagoya', 'yubinkyoku', 'fujikan', 'ginmeikan', 'tokyoya']);

// thick：これより 太い INK（thick×thick が ぜんぶ INK）は 線では なく 色の ついた 面と みなす
// inner：外の 線から 中へ たどる とき、これより みじかい 線は 字と みなして のこす（わくに 字が ふれて いる 看板だけ 11）
export function softLine(img, thick = 3, inner = 1, INK = DARK) {
  const { width: W, height: H } = img, [c, x] = makeCanvas(W, H);
  x.drawImage(img, 0, 0);
  const data = x.getImageData(0, 0, W, H), d = data.data, N = W * H;
  const col = new Int32Array(N); // -1：すけて いる
  for (let i = 0; i < N; i++) col[i] = d[i * 4 + 3] < 255 ? -1 : (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2];
  const at = (a, b) => (a < 0 || b < 0 || a >= W || b >= H ? -1 : col[b * W + a]);
  const ink = (a, b) => at(a, b) === INK;
  // 太い ところ（タイヤ・屋台の 柱など）は 線では ない
  const fat = new Uint8Array(N), T2 = thick * thick;
  for (let b = 0; b + thick <= H; b++) for (let a = 0; a + thick <= W; a++) {
    let all = true;
    for (let k = 0; k < T2 && all; k++) all = ink(a + (k % thick), b + Math.floor(k / thick));
    if (all) for (let k = 0; k < T2; k++) fat[(b + Math.floor(k / thick)) * W + a + (k % thick)] = 1;
  }
  // まっすぐ つづく 長さ（看板の 字は 1画が 8ドットまで、わくに ふれると 10ドット）
  const run = (a, b) => { let p = 1, q = 1; for (let k = 1; ink(a - k, b); k++) p++; for (let k = 1; ink(a + k, b); k++) p++; for (let k = 1; ink(a, b - k); k++) q++; for (let k = 1; ink(a, b + k); k++) q++; return Math.max(p, q); };
  const line = new Uint8Array(N), st = [];
  const put = (a, b) => { const i = b * W + a; if (ink(a, b) && !line[i] && !fat[i]) { line[i] = 1; st.push(a, b); } };
  const walk = () => { while (st.length) { const b = st.pop(), a = st.pop(); for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (ink(p, q) && run(p, q) >= inner) put(p, q); } };
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) if (at(a - 1, b) < 0 || at(a + 1, b) < 0 || at(a, b - 1) < 0 || at(a, b + 1) < 0) put(a, b);
  walk();
  const frames = []; // 1つの 色に そろえる わく
  // 中に ある 四角い わく（窓など）：左上の かどから 右・下へ たどって、4辺が つながって いる もの
  for (let b = 0; b < H - 6; b++) for (let a = 0; a < W - 6; a++) {
    if (!ink(a, b) || ink(a - 1, b) || ink(a, b - 1)) continue;
    let w = 1, h = 1; while (ink(a + w, b)) w++; while (ink(a, b + h)) h++;
    if (w < 7 || h < 7 || ink(a + 1, b + 1)) continue;
    let ok = true;
    for (let k = 0; k < w && ok; k++) ok = ink(a + k, b + h - 1);
    for (let k = 0; k < h && ok; k++) ok = ink(a + w - 1, b + k);
    if (ok) { frames.push([a, b, w, h]); for (let k = 0; k < w; k++) { put(a + k, b); put(a + k, b + h - 1); } for (let k = 0; k < h; k++) { put(a, b + k); put(a + w - 1, b + k); } }
  }
  // となりの 色を えらぶ → まっすぐな 1本・1つの わくは いちばん 多い 色に そろえる
  const near = new Int32Array(N).fill(-1), most = (w) => { let best = -1, top = 0; for (const [k, v] of w) if (v > top) { top = v; best = k; } return best; };
  const add = (w, k, v = 1) => { if (k >= 0) w.set(k, (w.get(k) ?? 0) + v); };
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    if (!line[b * W + a]) continue;
    const w = new Map();
    for (let q = -NEAR; q <= NEAR; q++) for (let p = -NEAR; p <= NEAR; p++) { const k = at(a + p, b + q); if (k !== INK) add(w, k, NEAR * 2 + 1 - Math.abs(p) - Math.abs(q)); }
    near[b * W + a] = most(w);
  }
  const on = (a, b) => a >= 0 && b >= 0 && a < W && b < H && line[b * W + a], out = near.slice();
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    if (!on(a, b)) continue;
    let l = a, e = a, u = b, v = b;
    while (on(l - 1, b)) l--; while (on(e + 1, b)) e++; while (on(a, u - 1)) u--; while (on(a, v + 1)) v++;
    const w = new Map();
    if (e - l >= v - u) for (let k = l; k <= e; k++) add(w, near[b * W + k]); else for (let k = u; k <= v; k++) add(w, near[k * W + a]);
    if (Math.max(e - l, v - u) > 3) out[b * W + a] = most(w);
  }
  for (const [a, b, fw, fh] of frames) {
    const ids = []; for (let k = 0; k < fw; k++) ids.push(b * W + a + k, (b + fh - 1) * W + a + k); for (let k = 0; k < fh; k++) ids.push((b + k) * W + a, (b + k) * W + a + fw - 1);
    // 外が かべなら かべの 色（左右の 窓で そろう）、外が すけて いれば 中の 色
    const ring = (g) => { const w = new Map(); let air = 0; const see = (p, q) => { const k = at(p, q); if (k < 0) air++; else if (k !== INK) add(w, k); }; for (let k = 0; k < fw; k++) { see(a + k, b - g); see(a + k, b + fh - 1 + g); } for (let k = 0; k < fh; k++) { see(a - g, b + k); see(a + fw - 1 + g, b + k); } return [w, air]; };
    const [wall, air] = ring(1), w = air || !wall.size ? ring(-1)[0] : wall;
    if (!w.size) continue;
    const c0 = most(w); for (const i of ids) if (line[i]) out[i] = c0;
  }
  for (let i = 0; i < N; i++) if (line[i] && out[i] >= 0) for (const [j, sh] of [[0, 16], [1, 8], [2, 0]]) d[i * 4 + j] = Math.round(((out[i] >> sh) & 255) * 0.55);
  x.putImageData(data, 0, 0);
  return c;
}

export function softenProps(props) {
  for (const [id, p] of Object.entries(props)) {
    if (KEEP.has(id) || !p.img) continue;
    const soft = (im) => softLine(im, id.startsWith('gacha') ? 4 : 3, TEXT.has(id) ? 11 : 1, id === 'water' ? 0x3a2a20 : DARK); // ガチャガチャの 台の さかいは 3ドットの 線
    const frames = p.frames?.map(soft);
    props[id] = { ...p, img: frames ? frames[Math.max(0, p.frames.indexOf(p.img))] : soft(p.img), ...(frames && { frames }) };
  }
}
