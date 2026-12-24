// 桜の 花びら（5ドット。先が 切れこむ。4つの 向き。もも色 2色・白なし。見くらべで ユーザーが 案P1 2026-12-25）
// てらまりんぐ画面（scenes/ringing.js）と サクヤヒメ戦（game/sakuya.js）で つかう
const PETAL = ['oo.oo', 'ooooo', 'ooooo', '.ooo.', '..o..'];
const PETAL_ROT = (() => {
  const rot = (rows) => [...rows[0]].map((_, i) => rows.map((r) => r[r.length - 1 - i]).join(''));
  const a = [PETAL];
  for (let i = 0; i < 3; i++) a.push(rot(a[a.length - 1]));
  return a.map((rows) => rows.flatMap((r, y) => [...r].map((ch, x) => (ch === 'o' ? [x, y] : null)).filter(Boolean)));
})();
export const PETAL_COL = ['#f8c0d4', '#ee98b4'];
// q：{ x, y, c（色 0/1）, o（向き 0〜3）}
export function drawPetal(g, q) {
  g.fillStyle = PETAL_COL[q.c];
  for (const [x, y] of PETAL_ROT[q.o]) g.fillRect(q.x + x, q.y + y, 1, 1);
}
// 花びらの 1まい（いつも 同じ ならび：i から きまる）
export function petalAt(i, W, H) {
  const r = (k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  return { x: Math.floor(r(1) * (W + 8)) - 4, y: Math.floor(r(2) * (H + 8)) - 4, c: r(3) < 0.5 ? 0 : 1, o: Math.floor(r(4) * 4) };
}
