// にっき：1回あそぶごとに 1ページ。ウィルニャが てらまるを 見ていて 書く（てらまるは しゃべらない）。
// 保存データの archive.diary に、文ではなく「何があったか」を のこす。文は 読むときに i18n の diary.* から作る
// （言葉を かえても 前の ページも かわる）。

import { tr } from '../i18n/index.js';

const KEEP = 60; // のこしておく ページ数（古いものから 消す）
const MAX_LINES = 4; // 1ページの 文の数（はじめの「〇〇へ いった」の ほか）

// あそび終わりに 1ページ書く
export function writeDiary(sv, stageId, st, newBest) {
  const log = st.log ?? { met: {}, firstMet: [], found: [], firstFound: [] };
  const day = (sv.archive?.day ?? 0) + 1;
  const charmed = Object.values(log.met).reduce((a, b) => a + b, 0);
  // いちばん たくさん メロメロにした相手（2回いじょう）
  const top = Object.entries(log.met).sort((a, b) => b[1] - a[1])[0];
  const page = {
    day,
    stage: stageId,
    charmed,
    friend: top && top[1] >= 2 ? top[0] : null,
    firstMet: log.firstMet.slice(0, 2),
    found: [...new Set(log.found)],
    firstFound: log.firstFound,
    faint: (st.faints ?? 0) > 0,
    best: !!newBest,
    boss: st.boss ? (st.boss.won ? 'win' : 'lose') : null,
    bossKind: st.boss?.kind ?? null,
  };
  sv.archive = { ...sv.archive, day, diary: [...(sv.archive?.diary ?? []), page].slice(-KEEP) };
  return page;
}

const who = (id) => tr(`target.${id}.name`);
const what = (id) => tr(`find.${id}`);

// ページの 文（上から順に）
export function diaryLines(p) {
  const out = [];
  const bk = ['oyabun', 'yokozuna'].includes(p.bossKind) ? p.bossKind : 'boss';
  if (p.boss) out.push(tr(p.boss === 'win' ? `diary.${bk}Win` : `diary.${bk}Lose`));
  for (const id of p.firstMet) out.push(tr('diary.firstMet', { name: who(id) }));
  for (const id of p.firstFound) out.push(tr('diary.firstFound', { name: what(id) }));
  const old = p.found.filter((id) => !p.firstFound.includes(id));
  if (old.length) out.push(tr('diary.found', { name: old.map(what).join(tr('diary.and')) }));
  if (p.friend && !p.firstMet.includes(p.friend)) out.push(tr('diary.friend', { name: who(p.friend) }));
  if (p.faint) out.push(tr('diary.faint'));
  if (p.best) out.push(tr('diary.best'));
  // 書くことが 少ない日は、メロメロにした数
  if (out.length < MAX_LINES) out.splice(p.boss ? 1 : 0, 0, p.charmed > 0 ? tr('diary.charmed', { n: p.charmed }) : tr('diary.none'));
  return [tr('diary.went', { stage: tr(`stage.${p.stage}`) }), ...out.slice(0, MAX_LINES)];
}
